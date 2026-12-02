/* Mobile menu for the research preview. Builds the panel from the desktop nav. */
(function () {
  var nav = document.querySelector(".nav");
  if (!nav) return;
  var inner = nav.querySelector(".nav__inner");
  var links = nav.querySelector(".nav__links");
  if (!inner || !links) return;
  var cta = nav.querySelector(".nav__cta");

  var burger = document.createElement("button");
  burger.type = "button";
  burger.className = "nav__burger";
  burger.setAttribute("aria-label", "Toggle navigation menu");
  burger.setAttribute("aria-expanded", "false");
  burger.innerHTML = "<span></span><span></span><span></span>";
  inner.appendChild(burger);

  var panel = document.createElement("div");
  panel.className = "nav__mobile";
  panel.appendChild(links.cloneNode(true));
  if (cta) panel.appendChild(cta.cloneNode(true));
  nav.appendChild(panel);

  function close() {
    nav.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
  }

  burger.addEventListener("click", function () {
    var open = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  });

  panel.addEventListener("click", function (e) {
    if (e.target.closest("a")) close();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") close();
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 980) close();
  });
})();
