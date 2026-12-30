(function () {
  var storedTheme = localStorage.getItem("theme");
  document.documentElement.classList.add("js");
  document.documentElement.setAttribute(
    "data-theme",
    storedTheme === "light" || storedTheme === "dark" ? storedTheme : "system"
  );
  // the project sections are tall only when they are animated (js/shows.js keeps this up to date)
  if (window.matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 480px)").matches) {
    document.documentElement.classList.add("motion");
  }
})();
