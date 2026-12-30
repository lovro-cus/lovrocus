(function () {
  "use strict";
  var root = document.documentElement;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");
  function one(selector) { return document.querySelector(selector); }

  // ---------- theme ----------
  var dark = window.matchMedia("(prefers-color-scheme: dark)"), themeBtn = one("[data-theme-toggle]");
  function isDark() {
    var theme = root.getAttribute("data-theme");
    return theme === "dark" || (theme !== "light" && dark.matches);
  }
  if (themeBtn) {
    themeBtn.setAttribute("aria-pressed", String(isDark()));
    themeBtn.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
      themeBtn.setAttribute("aria-pressed", String(next === "dark"));
    });
  }

  // ---------- language ----------
  document.querySelectorAll("[data-set-lang]").forEach(function (link) {
    link.addEventListener("click", function () { localStorage.setItem("lang", link.getAttribute("data-set-lang")); });
  });

  // ---------- photo and CV: shown only when the files exist ----------
  function exists(url, type, found) {
    fetch(url, { method: "HEAD" }).then(function (res) {
      if (res.ok && (res.headers.get("content-type") || "").indexOf(type) === 0) found();
    }).catch(function () {});
  }
  var avatar = one("[data-avatar]"), cv = one("[data-cv]");
  if (avatar) exists("/photo.jpg", "image/", function () {
    var photo = new Image();
    photo.alt = avatar.getAttribute("data-photo-alt") || "";
    photo.onload = function () { avatar.appendChild(photo); avatar.hidden = false; };
    photo.src = "/photo.jpg";
  });
  if (cv) exists("/cv.pdf", "application/pdf", function () { cv.hidden = false; });

  // ---------- the name in the header appears when the big one is gone ----------
  var header = one(".site-header"), name = one(".name");
  if (header && name && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      header.classList.toggle("at-top", entries[entries.length - 1].isIntersecting);
    }, { rootMargin: "-60px 0px 0px" }).observe(name);
  } else if (header) header.classList.remove("at-top");

  // runs once, when the element is well inside the screen
  function seen(el, run) {
    if (!("IntersectionObserver" in window)) return run();
    var watch = new IntersectionObserver(function (entries) {
      if (entries[entries.length - 1].isIntersecting) { watch.disconnect(); run(); }
    }, { rootMargin: "0px 0px -20% 0px" });
    watch.observe(el);
  }

  // ---------- the pieces around the name: they fly in, follow the pointer a little and can be moved with the mouse ----------
  document.querySelectorAll("[data-table]").forEach(function (table) {
    var pieces = [], mx = 0, my = 0, frame = 0;
    function put(p) { p.el.style.translate = "calc(-50% + " + (p.x + mx * p.d).toFixed(1) + "px) calc(-50% + " + (p.y + my * p.d).toFixed(1) + "px)"; }
    table.querySelectorAll(".piece").forEach(function (piece, i) {
      var x = 0, y = 0, from = null, moved = false, self = { el: piece, x: 0, y: 0, d: +getComputedStyle(piece).getPropertyValue("--d") || 0 };
      pieces.push(self);
      piece.style.setProperty("--n", i);
      piece.addEventListener("dragstart", function (e) { e.preventDefault(); });
      piece.addEventListener("pointerdown", function (e) {
        moved = false;
        if (e.pointerType !== "mouse" || e.button) return;
        from = { x: e.clientX, y: e.clientY }; piece.setPointerCapture(e.pointerId);
      });
      piece.addEventListener("pointermove", function (e) {
        if (!from) return;
        var dx = e.clientX - from.x, dy = e.clientY - from.y;
        if (!moved && Math.abs(dx) + Math.abs(dy) < 6) return;
        moved = true; piece.classList.add("held");
        self.x = x + dx; self.y = y + dy; put(self);
      });
      function drop(e) {
        if (from && moved) { x += e.clientX - from.x; y += e.clientY - from.y; }
        from = null; piece.classList.remove("held");
      }
      piece.addEventListener("pointerup", drop);
      piece.addEventListener("pointercancel", drop);
      // a moved piece is not a clicked link
      piece.addEventListener("click", function (e) { if (moved) e.preventDefault(); moved = false; });
    });
    seen(table, function () { requestAnimationFrame(function () { table.classList.add("in"); }); });
    table.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse" || still.matches || table.querySelector(".held")) return;
      mx = 1 - e.clientX / window.innerWidth * 2; my = 1 - e.clientY / window.innerHeight * 2;
      if (!frame) frame = requestAnimationFrame(function () { frame = 0; pieces.forEach(put); });
    });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (entries) {   // own layers only while the pieces are on the screen
      table.classList.toggle("near", entries[entries.length - 1].isIntersecting);
    }, { rootMargin: "30% 0px" }).observe(table);
  });

  // ---------- 27,000 calls: the number counts up once ----------
  document.querySelectorAll("[data-count]").forEach(function (el) {
    if (still.matches) return;
    var end = +el.getAttribute("data-count"), text = el.textContent;
    var format = new Intl.NumberFormat(root.lang === "sl" ? "sl-SI" : "en-GB", { useGrouping: true });
    el.textContent = "0";
    seen(el, function () {
      var start = performance.now();
      requestAnimationFrame(function step(now) {
        var part = Math.max(0, Math.min(1, (now - start) / 1600));
        el.textContent = part < 1 ? format.format(Math.round(end * (1 - Math.pow(1 - part, 4)))) : text;
        if (part < 1) requestAnimationFrame(step);
      });
    });
  });
})();
