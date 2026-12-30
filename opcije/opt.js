(function () {
  "use strict";
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function all(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function seen(el, fn, margin) {
    var io = new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: margin || "0px 0px -20% 0px" });
    io.observe(el);
  }

  // parts of the apps: they fly in, follow the pointer a little and can be moved around
  all("[data-table]").forEach(function (table) {
    var pieces = Array.prototype.slice.call(table.querySelectorAll(".piece"));
    pieces.forEach(function (p, i) {
      p.style.setProperty("--n", i);
      var x = 0, y = 0, from = null, moved = false;
      p.addEventListener("dragstart", function (e) { e.preventDefault(); });
      p.addEventListener("pointerdown", function (e) {
        if (e.pointerType !== "mouse" || e.button) return;
        from = { x: e.clientX - x, y: e.clientY - y, sx: e.clientX, sy: e.clientY }; moved = false; p.setPointerCapture(e.pointerId);
      });
      p.addEventListener("pointermove", function (e) {
        if (!from) return;
        if (!moved && Math.hypot(e.clientX - from.sx, e.clientY - from.sy) < 5) return;
        moved = true; p.classList.add("held"); x = e.clientX - from.x; y = e.clientY - from.y;
        p.style.setProperty("--dx", x + "px"); p.style.setProperty("--dy", y + "px");
      });
      p.addEventListener("pointerup", function () { from = null; p.classList.remove("held"); });
      p.addEventListener("click", function (e) { if (moved) { e.preventDefault(); moved = false; } });
    });
    seen(table, function () { requestAnimationFrame(function () { table.classList.add("in"); }); });
    if (!still) table.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse" || table.querySelector(".held")) return;
      table.style.setProperty("--mx", (0.5 - e.clientX / innerWidth) * 2); table.style.setProperty("--my", (0.5 - e.clientY / innerHeight) * 2);
    });
  });

  // 27,000 counts up once
  all("[data-count]").forEach(function (el) {
    if (still) return;
    var end = +el.dataset.count, text = el.textContent, f = new Intl.NumberFormat("sl-SI", { useGrouping: true });
    el.textContent = f.format(0);
    seen(el, function () {
      var t0 = performance.now();
      (function step(t) {
        var k = Math.min(1, (t - t0) / 1600); el.textContent = k < 1 ? f.format(Math.round(end * (1 - Math.pow(1 - k, 4)))) : text;
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    });
  });

  // option 3: the visit is a call
  var timer = document.querySelector("[data-timer]");
  if (timer) {
    var start = 0, sum = document.querySelector("[data-sum]"), rest = sum.textContent;
    var clock = function () { var s = Math.floor((Date.now() - start) / 1000); return ("0" + Math.floor(s / 60)).slice(-2) + ":" + ("0" + s % 60).slice(-2); };
    var tick = function () { if (start) { timer.textContent = clock(); sum.textContent = "Klic traja " + clock(); } };
    var answer = function () { if (!start) { start = Date.now(); document.body.classList.add("live-call"); tick(); } };
    setInterval(tick, 1000);
    document.querySelector("[data-yes]").addEventListener("click", answer);
    document.querySelector("[data-no]").addEventListener("click", function () { if (!start) sum.textContent = "Prav, brez klica"; });
    document.querySelector("[data-end]").addEventListener("click", function () { start = 0; timer.textContent = ""; sum.textContent = rest; document.body.classList.remove("live-call"); });
    new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting) answer(); }, { rootMargin: "-50% 0px -50% 0px" }).observe(document.getElementById("helpdesk"));
  }
})();
