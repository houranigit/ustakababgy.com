(function () {
  "use strict";

  const squareOrigin = "https://www.ustakababgy.com";

  document.querySelectorAll("[data-square-action]").forEach((button) => {
    button.addEventListener("click", () => {
      window.top.postMessage({
        source: "usta-order-shell",
        action: button.dataset.squareAction
      }, squareOrigin);
    });
  });

  document.querySelectorAll("[data-current-year]").forEach((node) => {
    node.textContent = new Date().getFullYear();
  });
})();
