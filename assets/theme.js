// Dark mode, switched by the lamp pull cord. The choice is remembered in this browser.
(() => {
  const root = document.documentElement;
  let dark = false;
  try { dark = localStorage.getItem("shelf-theme") === "dark"; } catch {}
  if (dark) root.dataset.theme = "dark";
  document.addEventListener("DOMContentLoaded", () => {
    const cord = document.querySelector(".lamp-cord");
    const sync = () => {
      cord.setAttribute("aria-pressed", String(dark));
      cord.querySelector(".lamp-hint").textContent = dark ? "Lights on" : "Lights off";
    };
    sync();
    cord.addEventListener("click", () => {
      dark = !dark;
      if (dark) root.dataset.theme = "dark"; else delete root.dataset.theme;
      try { localStorage.setItem("shelf-theme", dark ? "dark" : "light"); } catch {}
      cord.classList.remove("tug"); void cord.offsetWidth; cord.classList.add("tug");
      sync();
    });
  });
})();
