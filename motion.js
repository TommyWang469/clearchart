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
