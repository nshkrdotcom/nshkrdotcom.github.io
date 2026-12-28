(function () {
  "use strict";

  const root = document.documentElement;
  const toggle = document.getElementById("theme-toggle");
  let stored;
  try { stored = localStorage.getItem("nshkr-theme"); } catch (e) { /* Storage may be unavailable. */ }
  const initial = stored === "night" ? "night" : "paper";

  function applyTheme(theme, persist) {
    root.dataset.theme = theme;
    if (persist) {
      try { localStorage.setItem("nshkr-theme", theme); } catch (e) { /* The theme still works for this visit. */ }
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "night" ? "#121714" : "#f7f5ef");
    if (toggle) {
      toggle.setAttribute("aria-label", theme === "night" ? "Switch to paper theme" : "Switch to night theme");
    }
  }

  applyTheme(initial, false);

  if (toggle) {
    toggle.addEventListener("click", () => {
      applyTheme(root.dataset.theme === "night" ? "paper" : "night", true);
    });
  }

  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-navigation");
  if (navToggle && nav) {
    navToggle.hidden = false;
    function setNavigation(open) {
      nav.classList.toggle("open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    }
    navToggle.addEventListener("click", () => setNavigation(navToggle.getAttribute("aria-expanded") !== "true"));
    nav.addEventListener("click", (event) => { if (event.target.closest("a")) setNavigation(false); });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        setNavigation(false);
        navToggle.focus();
      }
    });
    document.addEventListener("click", (event) => {
      if (!nav.contains(event.target) && !navToggle.contains(event.target)) setNavigation(false);
    });
  }

  // Deep links into the register must reveal their containing disclosure.
  function revealFragment() {
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { return; }
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    let parent = target;
    let opened = false;
    while (parent) {
      if (parent.tagName === "DETAILS" && !parent.open) { parent.open = true; opened = true; }
      parent = parent.parentElement;
    }
    if (opened) target.scrollIntoView({ block: "start", behavior: "instant" });
  }
  revealFragment();
  window.addEventListener("hashchange", revealFragment);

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
