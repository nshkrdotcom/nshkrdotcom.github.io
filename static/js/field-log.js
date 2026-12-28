(function () {
  "use strict";

  const stream = document.getElementById("field-log-stream");
  if (!stream) return;

  const chapters = Array.from(stream.querySelectorAll(".log-chapter"));
  const statusButtons = Array.from(document.querySelectorAll(".filter-pill[data-status]"));
  const domainSelect = document.getElementById("field-log-domain");
  const searchInput = document.getElementById("field-log-search");
  const summaryEl = document.getElementById("field-log-summary");
  const emptyEl = document.getElementById("field-log-empty");
  const resetBtn = document.getElementById("field-log-reset");
  const pagerEl = document.getElementById("field-log-pager");
  const moreBtn = document.getElementById("field-log-more");
  const allBtn = document.getElementById("field-log-all");
  const infiniteToggle = document.getElementById("field-log-infinite");
  const sentinel = document.getElementById("field-log-sentinel");
  const frontierButtons = Array.from(document.querySelectorAll(".frontier-filter-btn[data-filter-domain]"));
  const nowMonth = document.getElementById("field-log-now-month");

  const initialVisible = parseInt(stream.dataset.initialVisible || "4", 10);
  const pageSize = parseInt(stream.dataset.pageSize || "4", 10);

  let state = {
    status: "all",
    domain: "all",
    query: "",
    visibleLimit: initialVisible,
  };

  function isFiltered() {
    return state.status !== "all" || state.domain !== "all" || state.query.length > 0;
  }

  function render() {
    const filtering = isFiltered();
    let matchingChapters = [];
    let matchingEntries = 0;

    chapters.forEach((chapter) => {
      const entries = Array.from(chapter.querySelectorAll(".log-entry, .field-note"));
      let visibleInChapter = 0;

      entries.forEach((entry) => {
        const matchStatus = state.status === "all" || entry.dataset.status === state.status;
        const matchDomain = state.domain === "all" || entry.dataset.domain === state.domain;
        const matchQuery = !state.query || (entry.dataset.search || "").includes(state.query);
        const show = matchStatus && matchDomain && matchQuery;
        entry.hidden = !show;
        if (show) {
          visibleInChapter += 1;
          matchingEntries += 1;
        }
      });

      const extraDetails = chapter.querySelector(".log-chapter-extra");
      if (extraDetails) {
        const extraEntries = Array.from(extraDetails.querySelectorAll(".log-entry"));
        const visibleExtra = extraEntries.filter((e) => !e.hidden).length;
        if (filtering) {
          extraDetails.hidden = visibleExtra === 0;
          if (visibleExtra > 0) extraDetails.open = true;
        } else {
          extraDetails.hidden = false;
        }
      }

      if (visibleInChapter > 0) {
        matchingChapters.push(chapter);
      } else {
        chapter.hidden = true;
      }
    });

    const limit = filtering ? matchingChapters.length : state.visibleLimit;
    matchingChapters.forEach((chapter, idx) => {
      chapter.hidden = idx >= limit;
    });

    const shownChapters = Math.min(matchingChapters.length, limit);
    const remaining = Math.max(0, matchingChapters.length - shownChapters);

    if (summaryEl) {
      if (filtering) {
        summaryEl.textContent =
          matchingEntries +
          (matchingEntries === 1 ? " matching entry" : " matching entries") +
          " across " +
          matchingChapters.length +
          (matchingChapters.length === 1 ? " chapter" : " chapters");
      } else {
        summaryEl.textContent =
          "Showing " +
          shownChapters +
          " of " +
          matchingChapters.length +
          " monthly chapters · " +
          matchingEntries +
          " entries";
      }
    }

    if (emptyEl) {
      emptyEl.hidden = matchingChapters.length > 0;
    }

    if (pagerEl) {
      pagerEl.hidden = remaining === 0;
      if (moreBtn && remaining > 0) {
        const nextBatch = Math.min(pageSize, remaining);
        moreBtn.textContent =
          "Load " + nextBatch + " earlier " + (nextBatch === 1 ? "chapter" : "chapters") + " (" + remaining + " left)";
      }
      if (allBtn) {
        allBtn.textContent = "Show all " + matchingChapters.length + " chapters";
      }
    }
  }

  statusButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.status = btn.dataset.status || "all";
      statusButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      render();
    });
  });

  if (domainSelect) {
    domainSelect.addEventListener("change", () => {
      state.domain = domainSelect.value || "all";
      render();
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      state.query = searchInput.value.trim().toLowerCase();
      render();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      state.status = "all";
      state.domain = "all";
      state.query = "";
      state.visibleLimit = initialVisible;
      statusButtons.forEach((b) => b.classList.toggle("is-active", b.dataset.status === "all"));
      if (domainSelect) domainSelect.value = "all";
      if (searchInput) searchInput.value = "";
      render();
    });
  }

  if (moreBtn) {
    moreBtn.addEventListener("click", () => {
      state.visibleLimit += pageSize;
      render();
    });
  }

  if (allBtn) {
    allBtn.addEventListener("click", () => {
      state.visibleLimit = chapters.length;
      render();
    });
  }

  frontierButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const slug = btn.dataset.filterDomain || "all";
      state.domain = slug;
      state.status = "all";
      state.query = "";
      statusButtons.forEach((b) => b.classList.toggle("is-active", b.dataset.status === "all"));
      if (domainSelect) domainSelect.value = slug;
      if (searchInput) searchInput.value = "";
      render();
      const target = document.getElementById("field-log");
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  if (sentinel && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!infiniteToggle || !infiniteToggle.checked) return;
        if (isFiltered()) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting && state.visibleLimit < chapters.length) {
            state.visibleLimit += pageSize;
            render();
          }
        });
      },
      { rootMargin: "220px 0px" }
    );
    observer.observe(sentinel);
  }

  if (nowMonth && "IntersectionObserver" in window) {
    const monthObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting && !entry.target.hidden)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (!visible) return;
        const label = visible.target.querySelector(".log-month");
        if (label) nowMonth.textContent = label.textContent;
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0.1 }
    );
    chapters.forEach((chapter) => monthObserver.observe(chapter));
  }

  render();
})();
