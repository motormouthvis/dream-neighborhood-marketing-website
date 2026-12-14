/* Install page: one app at a time (progressive: every app shows without JavaScript), Copy buttons. */
(function () {
  var root = document.documentElement;
  root.classList.remove("no-js");
  root.classList.add("js");
  var panels = Array.prototype.slice.call(document.querySelectorAll(".cn-panel"));
  var chips = Array.prototype.slice.call(document.querySelectorAll(".cn-chip"));
  if (!panels.length) return;
  function show(id, scroll) {
    if (!panels.some(function (p) { return p.id === id; })) id = panels[0].id;
    panels.forEach(function (p) { p.classList.toggle("on", p.id === id); });
    chips.forEach(function (c) {
      var on = c.getAttribute("data-app") === id;
      c.classList.toggle("on", on);
      c.setAttribute("aria-selected", on ? "true" : "false");
    });
    if (scroll) { var el = document.getElementById("steps"); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }
  }
  chips.forEach(function (c) {
    c.addEventListener("click", function (e) {
      e.preventDefault();
      var id = c.getAttribute("data-app");
      if (history.replaceState) history.replaceState(null, "", "#" + id);
      show(id, false);
    });
  });
  window.addEventListener("hashchange", function () { show(location.hash.slice(1), false); });
  show(location.hash.slice(1), false);

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-copy]");
    if (!b) return;
    var text = b.getAttribute("data-copy");
    var done = function () { var old = b.textContent; b.textContent = "Copied"; b.classList.add("copied"); setTimeout(function () { b.textContent = old; b.classList.remove("copied"); }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
    else { var t = document.createElement("textarea"); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); done(); } catch (x) {} document.body.removeChild(t); }
  });
})();
