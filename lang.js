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

// Keep the project links and phone navigation dismissible with mouse or keyboard.
document.addEventListener("DOMContentLoaded", function () {
  var bar = document.querySelector(".bar-top");
  var menu = bar.querySelector(".menu-btn");
  var project = bar.querySelector("details");
  function showMenu(open) {
    bar.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
  }
  document.addEventListener("focusin", function (e) {
    if (!project.contains(e.target)) project.open = false;
    if (!bar.contains(e.target)) showMenu(false);
  });
  document.addEventListener("click", function (e) {
    if (!project.contains(e.target)) project.open = false;
    if (menu.contains(e.target)) showMenu(!bar.classList.contains("open"));
    else if (!bar.contains(e.target) || e.target.closest("a")) showMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (project.open) {
      project.open = false;
      project.querySelector("summary").focus();
    } else if (bar.classList.contains("open")) {
      showMenu(false);
      menu.focus();
    }
  });
});
