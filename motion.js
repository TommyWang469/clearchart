// ClearChart: plays each small animation once, when it scrolls into view.
// With reduced motion (or an old browser) everything is shown in its final state at once.
(function () {
  var els = document.querySelectorAll(".mark, .days");
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !("IntersectionObserver" in window)) {
    els.forEach(function (e) { e.classList.add("in"); });
    return;
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.6 });
  els.forEach(function (e) { io.observe(e); });
})();

// Long pages get an "On this page" index, built from their section headings.
(function () {
  var hs = document.querySelectorAll("main > section h2");
  var head = document.querySelector("main > .page-head .wrap");
  if (hs.length < 5 || !head) return;
  var nav = document.createElement("nav");
  nav.className = "toc";
  nav.setAttribute("aria-label", "On this page");
  nav.innerHTML = '<p class="toc-h"><span class="en">On this page</span><span class="zh">本页内容</span></p><ul></ul>';
  var ul = nav.querySelector("ul");
  hs.forEach(function (h, i) {
    var sec = h.closest("section"), t = h;
    if (!h.id && sec.id && sec.querySelector("h2") === h) t = sec;
    else if (!h.id) h.id = "s" + (i + 1);
    var a = document.createElement("a");
    a.href = "#" + t.id;
    a.innerHTML = h.innerHTML.replace(/<span class="tag[^]*?<\/span><\/span>\s*/, "");
    var li = document.createElement("li"); li.appendChild(a); ul.appendChild(li);
  });
  head.appendChild(nav);
})();
