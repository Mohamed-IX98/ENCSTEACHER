(function () {
  const data = window.PAGE_DATA;
  const common = window.AppCommon;
  if (!data || !common) return;

  const sections = Array.isArray(data.sections) ? data.sections : [];

  function getRequestedIndex() {
    if (sections.length === 0) return -1;
    const params = new URLSearchParams(window.location.search);
    const idFromQuery = params.get("id");
    const idFromHash = window.location.hash.replace(/^#/, "");
    const targetId = idFromQuery || idFromHash;

    if (!targetId) return 0;
    const idx = sections.findIndex((s) => s.id === targetId);
    return idx !== -1 ? idx : 0;
  }

  function estimateReadTime(text) {
    const words = (text || "").trim().split(/\s+/).filter(Boolean).length;
    const mins = Math.max(1, Math.round(words / 180));
    return `⏱️ ${mins} min read (${words} words)`;
  }

  function renderTopic(index) {
    if (index < 0 || sections.length === 0) {
      document.getElementById("topic-heading").textContent = "No Topics Found";
      document.getElementById("topic-paragraph").textContent =
        "Please add at least one member section in team-data.js.";
      return;
    }

    const sec = sections[index];
    document.title = `${sec.menuTitle} | ${data.department}`;

    common.populateBrand(data);
    common.renderTopMenu(sections, sec.id);

    document.getElementById("crumb-title").textContent = sec.menuTitle;
    const topicIconEl = document.getElementById("topic-icon");
    topicIconEl.innerHTML = "";
    topicIconEl.appendChild(common.createIconElement(sec));
    document.getElementById("topic-step").textContent = `Topic ${index + 1} of ${sections.length}`;
    document.getElementById("topic-read-time").textContent = estimateReadTime(sec.paragraph);
    document.getElementById("topic-tagline").textContent = sec.tagline || data.department;
    document.getElementById("topic-heading").textContent = sec.heading;
    document.getElementById("topic-paragraph").textContent = sec.paragraph;

    const highlightsBox = document.getElementById("highlights-box");
    const highlightsList = document.getElementById("highlights-list");
    highlightsList.innerHTML = "";

    if (Array.isArray(sec.highlights) && sec.highlights.length > 0) {
      highlightsBox.classList.remove("hidden");
      sec.highlights.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        highlightsList.appendChild(li);
      });
    } else {
      highlightsBox.classList.add("hidden");
    }

    document.getElementById("author-avatar").textContent = common.getInitials(sec.authorName, index);
    document.getElementById("author-name").textContent = sec.authorName;
    document.getElementById("author-role").textContent = sec.authorRole || "Group Member";

    // Copy button
    const copyBtn = document.getElementById("copy-btn");
    copyBtn.addEventListener("click", async () => {
      const textToCopy = `${sec.heading}\n\n${sec.paragraph}\n\n— ${sec.authorName}`;
      try {
        await navigator.clipboard.writeText(textToCopy);
        copyBtn.textContent = "✓ Copied!";
      } catch (_) {
        copyBtn.textContent = "✓ Ready to Select";
      }
      setTimeout(() => {
        copyBtn.textContent = "📋 Copy Paragraph";
      }, 2000);
    });

    // Previous & Next page links
    const prevIndex = (index - 1 + sections.length) % sections.length;
    const nextIndex = (index + 1) % sections.length;

    const prevLink = document.getElementById("prev-topic-link");
    const nextLink = document.getElementById("next-topic-link");
    prevLink.href = common.getTopicUrl(sections[prevIndex].id);
    nextLink.href = common.getTopicUrl(sections[nextIndex].id);

    document.getElementById("prev-topic-title").textContent =
      `${sections[prevIndex].icon || ""} ${sections[prevIndex].menuTitle}`.trim();
    document.getElementById("next-topic-title").textContent =
      `${sections[nextIndex].icon || ""} ${sections[nextIndex].menuTitle}`.trim();

    // Quick icon strip at bottom
    const strip = document.getElementById("quick-icon-strip");
    strip.innerHTML = "";
    sections.forEach((item) => {
      const a = document.createElement("a");
      a.href = common.getTopicUrl(item.id);
      a.className = `quick-icon-pill${item.id === sec.id ? " active" : ""}`;

      const iconSpan = document.createElement("span");
      iconSpan.className = "quick-pill-emoji";
      iconSpan.textContent = item.icon || "📌";

      const labelSpan = document.createElement("span");
      labelSpan.textContent = item.menuTitle;

      a.appendChild(iconSpan);
      a.appendChild(labelSpan);
      strip.appendChild(a);
    });
  }

  function initReadingProgress() {
    const bar = document.getElementById("reading-progress");
    if (!bar) return;

    function update() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 100;
      bar.style.width = `${pct}%`;
    }

    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  function init() {
    common.initTheme();
    common.initMobileNav();
    common.initPageTransitions();
    common.initCursorGradient();
    common.initLiquidTrail();
    initReadingProgress();
    const index = getRequestedIndex();
    renderTopic(index);
    common.initExternalLibs();
  }

  init();
})();
