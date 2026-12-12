// English / 中文 toggle. Only the choice is remembered, in this browser.
(function () {
  var KEY = "cc-lang", h = document.documentElement, v;
  h.classList.add("js");          // animations only start from a hidden state when JS is on
  try { v = localStorage.getItem(KEY); } catch (e) {}
  if (v !== "zh") v = "en";       // English unless the reader pressed 中文
  function set(x) {
    h.classList.toggle("zh", x === "zh");
    h.lang = x === "zh" ? "zh-Hans" : "en";
    try { localStorage.setItem(KEY, x); } catch (e) {}
    document.querySelectorAll("[data-setlang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.setlang === x));
    });
  }
  set(v);
  document.addEventListener("DOMContentLoaded", function () { set(v); });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-setlang]");
    if (b) { v = b.dataset.setlang; set(v); }
  });
})();

// Phone menu: the nav folds behind one button on small screens.
document.addEventListener("click", function (e) {
  var b = e.target.closest && e.target.closest(".menu-btn");
  if (!b) return;
  var open = b.closest(".bar-top").classList.toggle("open");
  b.setAttribute("aria-expanded", String(open));
});
