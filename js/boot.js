(function () {
  var storedTheme = localStorage.getItem("theme");
  document.documentElement.setAttribute(
    "data-theme",
    storedTheme === "light" || storedTheme === "dark" ? storedTheme : "system"
  );
})();
