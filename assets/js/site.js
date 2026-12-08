    /* ================================================================
       EASY-EDIT SETTINGS
       Direct Square ordering URLs for each restaurant location.
       ================================================================ */
    const SITE_CONFIG = {
      orderUrls: {
        roundRock: "https://www.ustakababgy.com/s/order?location=LVRP8E1CBBB6W",
        austin: "https://www.ustakababgy.com/s/order?location=Q1VFS96HMRRGY"
      },
      cateringCategory: "IAJUNPSZWPATSL645W27CNSG"
    };

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const header = document.getElementById("siteHeader");
    const menuToggle = header.querySelector("[data-open-nav]");
    const progressBar = document.querySelector(".scroll-progress__bar");
    const mobileOrderBar = document.getElementById("mobileOrderBar");
    const hero = document.querySelector(".hero");
    const storyMedia = document.querySelector(".story-media");
    const storyVideo = storyMedia?.querySelector("video");
    const orderSheet = document.getElementById("orderSheet");
    const navSheet = document.getElementById("navSheet");
    const sheetBackground = document.querySelectorAll(".skip-link, .site-shell, .mobile-order-bar");
    const orderSheetTitle = document.getElementById("orderSheetTitle");
    const orderSheetDescription = document.getElementById("orderSheetDescription");
    const orderSheetCopy = {
      order: ["Choose Your Location", "Pick the restaurant you want to order from."],
      menu: ["View the Full Menu", "Choose a location to see its menu and prices."],
      catering: ["View Catering", "Choose a location to see its catering menu."]
    };
    let activeSheet = null;
    let sheetTrigger = null;
    let orderMode = "order";
    let ticking = false;

    document.getElementById("currentYear").textContent = new Date().getFullYear();
    requestAnimationFrame(() => document.body.classList.add("is-loaded"));

    function updateScrollEffects() {
      const y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progressBar.style.width = `${Math.min(100, (y / max) * 100)}%`;
      header.classList.toggle("is-scrolled", y > 18);

      if (!reducedMotion) {
        const heroHeight = hero.offsetHeight;
        if (y <= heroHeight + 100) {
          hero.style.setProperty("--hero-parallax", `${Math.min(90, y * 0.13)}px`);
          hero.style.setProperty("--hero-scale", `${1.08 + Math.min(0.035, y / 18000)}`);
        }
      }

      ticking = false;
    }

    function requestScrollUpdate() {
      if (!ticking) {
        requestAnimationFrame(updateScrollEffects);
        ticking = true;
      }
    }

    window.addEventListener("scroll", requestScrollUpdate, { passive: true });
    window.addEventListener("resize", requestScrollUpdate, { passive: true });
    updateScrollEffects();

    // Reveal elements when they enter the viewport.
    const revealElements = document.querySelectorAll("[data-reveal]");
    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealElements.forEach(el => el.classList.add("is-visible"));
    } else {
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.14, rootMargin: "0px 0px -7%" });
      revealElements.forEach(el => revealObserver.observe(el));
    }

    // Show the mobile sticky order bar after the hero is mostly gone.
    if ("IntersectionObserver" in window) {
      const heroObserver = new IntersectionObserver(([entry]) => {
        mobileOrderBar.classList.toggle("is-visible", !entry.isIntersecting);
      }, { threshold: 0.08 });
      heroObserver.observe(hero);
    } else {
      mobileOrderBar.classList.add("is-visible");
    }

    if (storyVideo && !reducedMotion && "IntersectionObserver" in window) {
      const poster = storyMedia.querySelector("img");

      const storyVideoObserver = new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio < .25) {
          storyVideo.pause();
          return;
        }

        if (storyVideo.hidden) {
          storyVideo.poster = poster.src;
          storyVideo.src = storyVideo.dataset.src;
          storyVideo.hidden = false;
        }
        storyVideo.play().catch(() => {});
      }, { threshold: .25 });

      storyVideo.addEventListener("error", () => {
        storyVideo.hidden = true;
        storyVideoObserver.disconnect();
      }, { once: true });

      storyVideoObserver.observe(storyMedia);
    }

    function hideSheet(sheet) {
      sheet.inert = true;
      sheet.classList.remove("is-open");
      sheet.setAttribute("aria-hidden", "true");
    }

    function openSheet(sheet, trigger) {
      const previousSheet = activeSheet;
      if (!previousSheet) sheetTrigger = trigger;
      activeSheet = sheet;
      sheet.inert = false;
      sheet.classList.add("is-open");
      sheet.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-locked");
      sheet.querySelector(".sheet__panel").focus({ preventScroll: true });
      if (previousSheet && previousSheet !== sheet) hideSheet(previousSheet);
      sheetBackground.forEach(element => { element.inert = true; });
      menuToggle.setAttribute("aria-expanded", String(sheet === navSheet));
    }

    function closeSheet() {
      if (!activeSheet) return;
      document.body.classList.remove("is-locked");
      sheetBackground.forEach(element => { element.inert = false; });
      menuToggle.setAttribute("aria-expanded", "false");
      sheetTrigger?.focus({ preventScroll: true });
      hideSheet(activeSheet);
      activeSheet = null;
      sheetTrigger = null;
    }

    document.querySelectorAll("[data-open-order]").forEach(button => {
      button.addEventListener("click", () => {
        orderMode = button.dataset.openOrder || "order";
        const [title, description] = orderSheetCopy[orderMode];
        orderSheetTitle.textContent = title;
        orderSheetDescription.textContent = description;
        openSheet(orderSheet, button);
      });
    });

    menuToggle.addEventListener("click", () => openSheet(navSheet, menuToggle));
    document.querySelectorAll("[data-close-sheet], [data-nav-link]").forEach(element => {
      element.addEventListener("click", closeSheet);
    });

    document.querySelectorAll("[data-order-location]").forEach(button => {
      button.addEventListener("click", () => {
        const orderUrl = SITE_CONFIG.orderUrls[button.dataset.orderLocation];
        if (!orderUrl) return;
        const url = new URL(orderUrl);
        if (activeSheet === orderSheet && orderMode === "catering") {
          url.hash = SITE_CONFIG.cateringCategory;
        }
        window.open(url, "_blank", "noopener,noreferrer");
        closeSheet();
      });
    });

    document.addEventListener("keydown", event => {
      if (!activeSheet) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeSheet();
      }
      if (event.key === "Tab") {
        const panel = activeSheet.querySelector(".sheet__panel");
        const focusable = panel.querySelectorAll("a[href], button:not([disabled])");
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const focused = document.activeElement;
        if (event.shiftKey && (focused === first || focused === panel)) {
          event.preventDefault();
          last.focus();
        }
        if (!event.shiftKey && focused === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    // Square hosts this homepage inside a cross-origin iframe.
    if (window.top !== window) {
      const squareOrigin = "https://www.ustakababgy.com";
      const sections = ["#home", "#favorites", "#story", "#locations"];
      const readyMessage = { type: "usta-home-ready" };
      let readyRetries = 0;

      // The embedded page can load before Square installs its message listener.
      const readyTimer = window.setInterval(() => {
        window.top.postMessage(readyMessage, squareOrigin);
        if (++readyRetries === 8) window.clearInterval(readyTimer);
      }, 750);

      window.addEventListener("message", ({ origin, source, data }) => {
        if (origin !== squareOrigin || source !== window.top || data?.type !== "usta-home-section") return;
        if (!sections.includes(data.hash)) return;
        window.clearInterval(readyTimer);
        if (data.hash === window.location.hash) return;
        const section = document.getElementById(data.hash.slice(1));
        if (!section) return;
        window.history.replaceState(window.history.state, "", data.hash);

        const scrollToSection = () => {
          if (window.location.hash !== data.hash) return;
          const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
          const top = window.scrollY + section.getBoundingClientRect().top - scrollPadding;
          window.scrollTo({ top, behavior: "instant" });
        };

        if (document.readyState === "complete") scrollToSection();
        else window.addEventListener("load", scrollToSection, { once: true });
      });

      window.addEventListener("hashchange", () => {
        const hash = window.location.hash;
        if (sections.includes(hash)) window.top.postMessage({ type: "usta-home-section", hash }, squareOrigin);
      });

      window.top.postMessage(readyMessage, squareOrigin);
    }

    // Desktop-only magnetic buttons.
    if (finePointer && !reducedMotion) {
      document.querySelectorAll(".magnetic").forEach(button => {
        button.addEventListener("pointermove", event => {
          const rect = button.getBoundingClientRect();
          const x = event.clientX - rect.left - rect.width / 2;
          const y = event.clientY - rect.top - rect.height / 2;
          button.style.transform = `translate3d(${x * 0.09}px, ${y * 0.12}px, 0)`;
        });
        button.addEventListener("pointerleave", () => { button.style.transform = ""; });
      });

      document.querySelectorAll("[data-tilt]").forEach(card => {
        card.addEventListener("pointermove", event => {
          const rect = card.getBoundingClientRect();
          const px = (event.clientX - rect.left) / rect.width;
          const py = (event.clientY - rect.top) / rect.height;
          card.style.setProperty("--mx", `${px * 100}%`);
          card.style.setProperty("--my", `${py * 100}%`);
          card.style.setProperty("--rx", `${(0.5 - py) * 2.2}deg`);
          card.style.setProperty("--ry", `${(px - 0.5) * 2.6}deg`);
        });
        card.addEventListener("pointerleave", () => {
          card.style.setProperty("--rx", "0deg");
          card.style.setProperty("--ry", "0deg");
        });
      });
    }
