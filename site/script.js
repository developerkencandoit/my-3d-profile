// Mobile menu: opens and closes the navigation drawer.
(function () {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;

  function setOpen(open) {
    document.body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  toggle.addEventListener("click", function () {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setOpen(false); // close after choosing a link
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });

  // if the window grows to desktop size, make sure the drawer is closed
  window.matchMedia("(min-width: 961px)").addEventListener("change", function (m) {
    if (m.matches) setOpen(false);
  });

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
