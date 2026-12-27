// Mermaid v11 initializer synchronized with Paper / Night CSS tokens.
(function () {
  "use strict";
  if (typeof mermaid === "undefined") return;

  const diagrams = Array.from(document.querySelectorAll(".mermaid"));
  if (diagrams.length === 0) return;

  // Preserve original diagram source for live Paper <-> Night re-rendering.
  diagrams.forEach((el) => {
    const raw = (el.textContent || "")
      .replace(/%%\{[\s\S]*?\}%%/g, "")
      .trim();
    el.dataset.mermaidSource = raw;
  });

  function buildConfig() {
    const style = getComputedStyle(document.documentElement);
    const tok = (name) => style.getPropertyValue(name).trim();
    const isNight = document.documentElement.dataset.theme === "night";

    return {
      startOnLoad: false,
      theme: "base",
      look: "classic",
      securityLevel: "loose",
      themeVariables: {
        darkMode: isNight,
        background: tok("--bg"),
        primaryColor: tok("--bg2"),
        primaryTextColor: tok("--text"),
        primaryBorderColor: tok("--sage"),
        secondaryColor: tok("--bg3"),
        secondaryTextColor: tok("--text"),
        secondaryBorderColor: tok("--brass"),
        tertiaryColor: tok("--bg2"),
        tertiaryTextColor: tok("--text"),
        tertiaryBorderColor: tok("--border2"),
        lineColor: tok("--sage"),
        textColor: tok("--text"),
        mainBkg: tok("--bg2"),
        nodeBorder: tok("--sage"),
        edgeLabelBackground: tok("--bg"),
        clusterBkg: tok("--bg3"),
        clusterBorder: tok("--border2"),
        actorBkg: tok("--bg2"),
        actorBorder: tok("--sage"),
        actorTextColor: tok("--text"),
        signalColor: tok("--text2"),
        signalTextColor: tok("--text"),
        noteBkgColor: tok("--bg3"),
        noteTextColor: tok("--text"),
        noteBorderColor: tok("--brass"),
        fontFamily: tok("--font-sans") || "Geist, sans-serif",
        fontSize: "14px",
      },
      flowchart: {
        useMaxWidth: true,
        htmlLabels: true,
        curve: "basis",
        padding: 14,
      },
      sequence: {
        useMaxWidth: true,
        actorMargin: 48,
        boxMargin: 10,
      },
    };
  }

  let renderSeq = 0;
  async function renderAll() {
    const seq = ++renderSeq;
    mermaid.initialize(buildConfig());
    for (const el of diagrams) {
      if (seq !== renderSeq) return;
      const source = el.dataset.mermaidSource || "";
      if (!source) continue;
      el.removeAttribute("data-processed");
      el.textContent = source;
    }
    try {
      await mermaid.run({ nodes: diagrams });
    } catch (err) {
      console.error("Mermaid render error:", err);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderAll, { once: true });
  } else {
    renderAll();
  }

  // Re-render diagrams cleanly when Paper/Night mode toggles.
  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.attributeName === "data-theme") {
        renderAll();
        break;
      }
    }
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
})();
