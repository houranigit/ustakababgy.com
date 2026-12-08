const menuFilters = document.querySelector(".menu-filters");
const menuSearch = document.getElementById("menu-search");
const locationPicker = document.getElementById("menu-location");
const locationValue = document.getElementById("menu-location-value");
const locationOptions = locationPicker.querySelectorAll("[data-menu-location]");
const menuResults = document.getElementById("menu-results");
const menuCategories = document.getElementById("menu-categories");
const categoryPicker = document.getElementById("menu-category-picker");
const categoryCurrent = document.getElementById("menu-category-current");
const categoryLinks = document.getElementById("menu-category-links");

function normalize(text) {
  return text.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

const menuSections = [...document.querySelectorAll(".menu-section")].map(section => {
  const link = categoryLinks.querySelector(`a[href="#${section.id}"]`);
  const title = section.querySelector("h2").textContent;
  const branch = link.querySelector("small")?.textContent;
  return {
    section,
    link,
    label: title === "Refreshers" && branch ? `${title} · ${branch}` : title,
    lists: [...section.querySelectorAll(".menu-items")].map(list => ({
      list,
      items: [...list.querySelectorAll(".menu-item")].map(item => ({
        item,
        text: normalize(`${title} ${item.textContent}`)
      }))
    }))
  };
});

let selectedLocation = "";
let activeCategory = null;
let categoryFrame = 0;

function updateCurrentCategory() {
  categoryFrame = 0;
  const readingLine = Math.max(0, menuCategories.getBoundingClientRect().bottom) + 32;
  let current = null;

  for (const category of menuSections) {
    if (category.section.hidden) continue;
    if (current && category.section.getBoundingClientRect().top > readingLine) break;
    current = category;
  }

  if (current === activeCategory) return;
  activeCategory?.link.removeAttribute("aria-current");
  current?.link.setAttribute("aria-current", "location");
  categoryCurrent.textContent = current?.label ?? "";
  activeCategory = current;
}

function scheduleCurrentCategory() {
  if (!categoryFrame) categoryFrame = requestAnimationFrame(updateCurrentCategory);
}

function updateMenu() {
  const query = normalize(menuSearch.value.trim());
  const terms = query ? query.split(/\s+/) : [];
  let hasMatches = false;

  for (const { section, link, lists } of menuSections) {
    const location = section.dataset.location;
    const available = !selectedLocation || !location || location === selectedLocation;
    let sectionHasMatches = false;

    for (const { list, items } of lists) {
      let listHasMatches = false;

      for (const { item, text } of items) {
        item.hidden = !available || !terms.every(term => text.includes(term));
        listHasMatches ||= !item.hidden;
      }

      list.hidden = !listHasMatches;
      sectionHasMatches ||= listHasMatches;
    }

    section.hidden = !sectionHasMatches;
    link.parentElement.hidden = section.hidden;
    hasMatches ||= sectionHasMatches;
  }

  menuCategories.hidden = !hasMatches;
  menuResults.textContent = hasMatches ? "" : "No dishes found. Try another search or location.";
  scheduleCurrentCategory();
}

function selectLocation(button) {
  selectedLocation = button.dataset.menuLocation;
  locationValue.textContent = button.textContent.trim();
  for (const option of locationOptions) {
    option.setAttribute("aria-pressed", String(option === button));
  }
  updateMenu();
}

function closePicker(picker, restoreFocus = false) {
  if (!picker.open) return;
  picker.open = false;
  if (restoreFocus) picker.querySelector("summary").focus({ preventScroll: true });
}

for (const picker of [locationPicker, categoryPicker]) {
  picker.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !picker.open) return;
    event.preventDefault();
    closePicker(picker, true);
  });
  picker.addEventListener("focusout", event => {
    if (event.relatedTarget && !picker.contains(event.relatedTarget)) closePicker(picker);
  });
}

document.addEventListener("click", event => {
  if (!locationPicker.contains(event.target)) closePicker(locationPicker);
  if (!categoryPicker.contains(event.target)) closePicker(categoryPicker);
});

for (const button of locationOptions) {
  button.addEventListener("click", event => {
    selectLocation(button);
    closePicker(locationPicker, event.detail === 0);
  });
}

categoryLinks.addEventListener("click", event => {
  if (event.target.closest("a")) closePicker(categoryPicker, event.detail === 0);
});

categoryPicker.addEventListener("toggle", () => {
  if (!categoryPicker.open || !activeCategory) return;
  const list = categoryLinks.getBoundingClientRect();
  const link = activeCategory.link.getBoundingClientRect();
  if (link.top < list.top || link.bottom > list.bottom) {
    categoryLinks.scrollTop += link.top - list.top;
  }
});

menuFilters.hidden = false;
menuFilters.addEventListener("submit", event => event.preventDefault());
menuSearch.addEventListener("input", updateMenu);

menuCategories.classList.add("is-enhanced");
scheduleCurrentCategory();
window.addEventListener("scroll", scheduleCurrentCategory, { passive: true });
window.addEventListener("hashchange", scheduleCurrentCategory);
window.addEventListener("resize", scheduleCurrentCategory);

const menuViewSwitch = document.querySelector(".menu-view-switch");
const menuViewButtons = menuViewSwitch.querySelectorAll("[data-menu-view]");
const menuContent = document.getElementById("menu-dishes");

function setMenuView(view) {
  menuContent.dataset.view = view;
  for (const button of menuViewButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.menuView === view));
  }
  scheduleCurrentCategory();
}

setMenuView("gallery");
menuViewSwitch.hidden = false;
for (const button of menuViewButtons) {
  button.addEventListener("click", () => setMenuView(button.dataset.menuView));
}

const menuTools = document.querySelector(".menu-tools");
const backToTop = document.getElementById("menu-back-to-top");
const menuBrand = document.querySelector(".menu-brand");

const menuToolsObserver = new IntersectionObserver(([entry]) => {
  backToTop.hidden = entry.boundingClientRect.bottom > 0;
});
menuToolsObserver.observe(menuTools);

backToTop.addEventListener("click", event => {
  if (event.detail === 0) {
    requestAnimationFrame(() => menuBrand.focus({ preventScroll: true }));
  }
});

const photoDialog = document.getElementById("menu-photo-dialog");

if (typeof photoDialog?.showModal === "function") {
  const photoTitle = document.getElementById("menu-photo-title");
  const photoImage = document.getElementById("menu-photo-image");
  const photoPrice = document.getElementById("menu-photo-price");
  const photoDescription = document.getElementById("menu-photo-description");
  let openedPhoto = null;
  let backdropPressed = false;

  function isPhotoBackdrop(event) {
    if (event.target !== photoDialog) return false;
    const { left, right, top, bottom } = photoDialog.getBoundingClientRect();
    return event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom;
  }

  menuContent.addEventListener("click", event => {
    const photo = event.target.closest(".menu-item__photo");
    if (!photo || photoDialog.open || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const item = photo.closest(".menu-item");
    const thumbnail = photo.querySelector("img");
    photoTitle.textContent = item.querySelector("h3").textContent;
    photoPrice.textContent = item.querySelector(".menu-item__price")?.textContent ?? "";
    photoDescription.textContent = item.querySelector(".menu-item__description")?.textContent ?? "";
    photoImage.src = thumbnail.currentSrc || thumbnail.src;
    photoImage.alt = thumbnail.alt;
    photoDialog.showModal();
    event.preventDefault();
    openedPhoto = photo;
  });

  photoDialog.addEventListener("pointerdown", event => {
    backdropPressed = event.isPrimary && event.button === 0 && isPhotoBackdrop(event);
  });

  photoDialog.addEventListener("click", event => {
    if (backdropPressed && event.detail > 0 && isPhotoBackdrop(event)) photoDialog.close();
    backdropPressed = false;
  });

  photoDialog.addEventListener("close", () => {
    backdropPressed = false;
    openedPhoto?.focus({ preventScroll: true });
    openedPhoto = null;
  });
}
