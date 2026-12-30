(function () {
  var root = document.documentElement;
  var storedTheme = localStorage.getItem("theme");
  if (storedTheme === "light" || storedTheme === "dark") {
    root.setAttribute("data-theme", storedTheme);
  } else {
    root.setAttribute("data-theme", "system");
  }

  var themeBtn = document.querySelector("[data-theme-toggle]");
  function themeIsDark() {
    var current = root.getAttribute("data-theme");
    if (current === "dark") return true;
    if (current === "light") return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  if (themeBtn) {
    themeBtn.setAttribute("aria-pressed", themeIsDark() ? "true" : "false");
    themeBtn.addEventListener("click", function () {
      var current = root.getAttribute("data-theme");
      var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      var resolved = current === "system" ? (prefersDark ? "dark" : "light") : current;
      var next = resolved === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
      themeBtn.setAttribute("aria-pressed", next === "dark" ? "true" : "false");
    });
  }

  document.querySelectorAll("[data-set-lang]").forEach(function (link) {
    link.addEventListener("click", function () {
      localStorage.setItem("lang", link.getAttribute("data-set-lang"));
    });
  });

  var avatar = document.querySelector("[data-avatar]");
  if (avatar) {
    fetch("/photo.jpg", { method: "HEAD" })
      .then(function (res) {
        if (!res.ok) return;
        var photo = new Image();
        photo.onload = function () {
          avatar.textContent = "";
          photo.alt = avatar.getAttribute("data-photo-alt") || "";
          avatar.appendChild(photo);
        };
        photo.src = "/photo.jpg";
      })
      .catch(function () {});
  }

  var cv = document.querySelector("[data-cv]");
  if (cv) {
    fetch("/cv.pdf", { method: "HEAD" })
      .then(function (res) {
        if (res.ok) cv.hidden = false;
      })
      .catch(function () {});
  }
})();
