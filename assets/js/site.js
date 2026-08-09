    /* ================================================================
       EASY-EDIT SETTINGS
       Direct Square ordering URLs for each restaurant location.
       ================================================================ */
    const SITE_CONFIG = {
      orderUrls: {
        roundRock: "https://www.ustakababgy.com/s/order?location=LVRP8E1CBBB6W",
        austin: "https://www.ustakababgy.com/s/order?location=Q1VFS96HMRRGY"
      }
    };

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const header = document.getElementById("siteHeader");
    const progressBar = document.querySelector(".scroll-progress__bar");
    const mobileOrderBar = document.getElementById("mobileOrderBar");
    const hero = document.querySelector(".hero");
    const shared = document.querySelector(".shared");
    const storyMedia = document.querySelector(".story-media");
    let activeSheet = null;
    let lastFocusedElement = null;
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

        if (shared) {
          const rect = shared.getBoundingClientRect();
          const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
          const clamped = Math.max(0, Math.min(1, progress));
          shared.style.setProperty("--shared-parallax", `${-82 + clamped * 120}px`);
        }

        if (storyMedia) {
          const rect = storyMedia.getBoundingClientRect();
          const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
          const clamped = Math.max(0, Math.min(1, progress));
          storyMedia.style.setProperty("--story-parallax", `${-58 + clamped * 90}px`);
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

    function openSheet(sheet) {
      if (!sheet) return;
      if (activeSheet && activeSheet !== sheet) closeSheet(activeSheet, false);
      lastFocusedElement = document.activeElement;
      activeSheet = sheet;
      sheet.classList.add("is-open");
      sheet.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-locked");
      window.setTimeout(() => sheet.querySelector(".sheet__panel")?.focus(), 80);
    }

    function closeSheet(sheet = activeSheet, restoreFocus = true) {
      if (!sheet) return;
      sheet.classList.remove("is-open");
      sheet.setAttribute("aria-hidden", "true");
      document.body.classList.remove("is-locked");
      activeSheet = null;
      if (restoreFocus && lastFocusedElement instanceof HTMLElement) lastFocusedElement.focus({ preventScroll: true });
    }

    document.querySelectorAll("[data-open-order]").forEach(button => {
      button.addEventListener("click", () => openSheet(document.getElementById("orderSheet")));
    });

    document.querySelector("[data-open-nav]")?.addEventListener("click", () => openSheet(document.getElementById("navSheet")));
    document.querySelectorAll("[data-close-sheet]").forEach(button => button.addEventListener("click", () => closeSheet(button.closest(".sheet"))));
    document.querySelectorAll("[data-nav-link]").forEach(link => link.addEventListener("click", () => closeSheet(link.closest(".sheet"), false)));

    document.querySelectorAll("[data-order-location]").forEach(button => {
      button.addEventListener("click", () => {
        const location = button.dataset.orderLocation;
        const url = SITE_CONFIG.orderUrls[location];
        if (!url) return;
        window.open(url, "_blank", "noopener,noreferrer");
        closeSheet(activeSheet, false);
      });
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && activeSheet) closeSheet();
      if (event.key === "Tab" && activeSheet) {
        const focusable = [...activeSheet.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')];
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    });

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
