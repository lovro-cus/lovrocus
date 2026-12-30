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

  // ---------- the carons fall off above the email address ----------
  var fallen = one("[data-fallen]");
  if (fallen && !still.matches && "IntersectionObserver" in window) {
    fallen.classList.add("wait");
    var watch = new IntersectionObserver(function (entries) {
      if (!entries[entries.length - 1].isIntersecting) return;
      fallen.classList.remove("wait"); fallen.classList.add("drop"); watch.disconnect();
    }, { rootMargin: "0px 0px -12% 0px" });
    watch.observe(fallen);
  }

  // ---------- 27,000 calls: rows fill up while you scroll, the pointer finds a single call ----------
  var calls = one("[data-calls]");
  if (calls) {
    var TOTAL = 27000, sl = root.lang === "sl", format = new Intl.NumberFormat(sl ? "sl-SI" : "en-GB", { useGrouping: true });
    var count = document.createElement("b"), scale = document.createElement("ol"), frame = 0, pointed = 0;
    for (var k = 3; k <= 27; k += 3) {
      var mark = document.createElement("li");
      mark.textContent = format.format(k * 1000); mark.style.top = k / 27 * 100 + "%"; scale.appendChild(mark);
    }
    calls.appendChild(scale); calls.appendChild(count);

    // whole device pixels per tick, so the pattern stays even at every width
    var fit = function () {
      calls.style.removeProperty("--cx"); calls.style.removeProperty("--tick");
      var dpr = window.devicePixelRatio || 1, cols = TOTAL / +getComputedStyle(calls).getPropertyValue("--rows");
      var room = calls.parentNode.clientWidth - scale.offsetWidth, px = Math.max(2, Math.floor(room * dpr / cols));
      calls.style.setProperty("--cx", px / dpr + "px"); calls.style.setProperty("--tick", Math.max(1, Math.round(px * 0.4)) / dpr + "px");
      draw();
    };
    var draw = function () {
      frame = 0;
      var box = calls.getBoundingClientRect(), css = getComputedStyle(calls), rows = +css.getPropertyValue("--rows"), cols = TOTAL / rows, row = box.height / rows;
      var done = still.matches ? 1 : (window.innerHeight * 0.72 - box.top) / box.height;
      var full = Math.round(Math.max(0, Math.min(1, done)) * rows), n = full * cols;
      if (pointed) { n = pointed; full = Math.ceil(n / cols); }
      calls.style.setProperty("--full", full * row + "px");
      calls.style.setProperty("--y", full * row + "px");
      count.textContent = (pointed ? (sl ? "klic " : "call ") : "") + format.format(n) + (n === TOTAL && !pointed ? "+" : "");
    };
    var wake = function () { if (!frame) frame = requestAnimationFrame(draw); };
    calls.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var box = calls.getBoundingClientRect(), rows = +getComputedStyle(calls).getPropertyValue("--rows"), cols = TOTAL / rows;
      var col = Math.min(cols - 1, Math.max(0, Math.floor((e.clientX - box.left) / box.width * cols))), line = Math.min(rows - 1, Math.max(0, Math.floor((e.clientY - box.top) / box.height * rows)));
      pointed = line * cols + col + 1; wake();
    });
    calls.addEventListener("pointerleave", function () { pointed = 0; wake(); });
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", fit);
    fit();
  }
})();
