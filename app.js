// ClearChart: connects the form on index.html to letter.js.
// Nothing is sent anywhere and nothing typed is saved: the letter is rebuilt in memory on every change.
(function () {
  var form = document.getElementById("req");
  var $ = function (id) { return document.getElementById(id); };
  var zh = function () { return document.documentElement.classList.contains("zh"); };

  function today() {
    var t = new Date();
    return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
  }

  function fields() {
    var kind = form.querySelector("input[name=kind]:checked").value;
    return {
      kind: kind,
      forChild: form.querySelector("input[name=who]:checked").value === "child",
      clinic: $("clinic").value.trim(), patient: $("patient").value.trim(), dob: $("dob").value.trim(),
      from: $("from").value, to: $("to").value,
      requester: $("requester").value.trim(), phone: $("phone").value.trim(),
      items: Array.from(form.querySelectorAll('[data-kind="' + kind + '"] input[name=item]:checked')).map(function (b) { return b.value; }),
    };
  }

  var calUrl;
  function render() {
    var f = fields();
    $("copied").textContent = "";
    form.querySelectorAll("[data-kind]").forEach(function (g) { g.hidden = g.dataset.kind !== f.kind; });
    var L = buildLetter(f);
    $("subject").value = L.subject;
    $("body").value = L.body;
    $("mail").href = "mailto:?subject=" + encodeURIComponent(L.subject) + "&body=" + encodeURIComponent(L.body);
    var t = today(), d10 = addDays(t, 10), d15 = addDays(t, 15);
    var zd = function (iso) { var p = iso.split("-"); return p[0] + "年" + (+p[1]) + "月" + (+p[2]) + "日"; };
    $("due").innerHTML = zh()
      ? "如果诊所今天收到，截止日期是 <b>" + zd(d15) + "</b>。请在 <b>" + zd(d10) + "</b> 检查是否收到。"
      : "If the clinic receives it today, its deadline is <b>" + fmt(d15) + "</b>. Check on <b>" + fmt(d10) + "</b>.";
    if (calUrl) URL.revokeObjectURL(calUrl);
    calUrl = URL.createObjectURL(new Blob([ics(t)], { type: "text/calendar" }));
    $("cal").href = calUrl;
  }

  $("copy").addEventListener("click", function () {
    var text = $("subject").value + "\n\n" + $("body").value;
    var done = function () { $("copied").textContent = zh() ? "已复制。粘贴到邮件中发送给诊所。" : "Copied. Paste it into an email to the clinic."; };
    var fallback = function () {   // older browsers, or clipboard permission refused
      var t = document.createElement("textarea"); t.value = text; document.body.appendChild(t); t.select();
      try { if (document.execCommand("copy")) done(); } catch (e) {} t.remove();
    };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  });

  form.addEventListener("input", render);
  form.addEventListener("change", render);
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  document.addEventListener("click", function (e) { if (e.target.closest("[data-setlang]")) render(); });
  var st = $("starter");
  if (st) st.addEventListener("submit", function (e) {
    e.preventDefault();
    ["kind", "who"].forEach(function (n) {
      var v = st.querySelector("input[name=s-" + n + "]:checked").value;
      form.querySelector("input[name=" + n + "][value=" + v + "]").checked = true;
    });
    render();
    var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    form.scrollIntoView({ behavior: still ? "auto" : "smooth" });
    form.querySelector("input[type=text]").focus({ preventScroll: true });
  });
  render();
})();
