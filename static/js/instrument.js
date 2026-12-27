(function () {
  "use strict";

  const root = document.documentElement;
  const toggle = document.getElementById("theme-toggle");
  const stored = localStorage.getItem("nshkr-theme");
  const preferredNight = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const initial = stored || (preferredNight ? "night" : "paper");

  function applyTheme(theme) {
    root.dataset.theme = theme;
    localStorage.setItem("nshkr-theme", theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "night" ? "#121714" : "#f7f5ef");
    if (toggle) {
      toggle.setAttribute("aria-label", theme === "night" ? "Switch to paper theme" : "Switch to night theme");
    }
  }

  applyTheme(initial);

  if (toggle) {
    toggle.addEventListener("click", () => {
      applyTheme(root.dataset.theme === "night" ? "paper" : "night");
    });
  }

  const outline = document.getElementById("reading-outline");
  const prose = document.querySelector(".reading-shell .prose");
  if (outline && prose) {
    const headings = Array.from(prose.querySelectorAll("h2[id], h3[id]"));
    const list = outline.querySelector("ol");
    if (headings.length >= 3 && list) {
      headings.forEach((heading) => {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = "#" + heading.id;
        link.textContent = heading.childNodes[0] ? heading.childNodes[0].textContent.trim() : heading.textContent.trim();
        if (heading.tagName === "H3") link.style.paddingLeft = "10px";
        item.appendChild(link);
        list.appendChild(item);
      });
      outline.hidden = false;

      if ("IntersectionObserver" in window) {
        const links = Array.from(list.querySelectorAll("a"));
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              links.forEach((link) => {
                link.classList.toggle("is-active", link.getAttribute("href") === "#" + entry.target.id);
              });
            });
          },
          { rootMargin: "-20% 0px -70% 0px" }
        );
        headings.forEach((heading) => observer.observe(heading));
      }
    }
  }
})();
