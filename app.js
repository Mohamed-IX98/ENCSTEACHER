(function () {
  const data = window.PAGE_DATA;
  const common = window.AppCommon;
  if (!data || !common) return;

  const sections = Array.isArray(data.sections) ? data.sections : [];

  const els = {
    heroBadge: document.getElementById("hero-badge"),
    heroHeadline: document.getElementById("hero-headline"),
    heroParagraph: document.getElementById("hero-paragraph"),
    heroCta: document.getElementById("hero-cta"),
    infoUni: document.getElementById("info-uni"),
    infoFaculty: document.getElementById("info-faculty"),
    infoDept: document.getElementById("info-dept"),
    infoCount: document.getElementById("info-count"),
    iconCardsGrid: document.getElementById("icon-cards-grid"),
    emptySearch: document.getElementById("empty-search"),
    topicSearch: document.getElementById("topic-search"),
    randomBtn: document.getElementById("random-topic-btn"),
    teamCountBadge: document.getElementById("team-count-badge"),
    toggleAllBtn: document.getElementById("toggle-all-preview"),
    allPreviewGrid: document.getElementById("all-preview-grid")
  };

  function populateHero() {
    common.populateBrand(data);
    els.heroBadge.textContent = data.hero.badge;
    els.heroHeadline.textContent = data.hero.headline;
    els.heroParagraph.textContent = data.hero.explanatoryParagraph;
    els.heroCta.textContent = data.hero.ctaLabel;
    els.infoUni.textContent = data.university;
    els.infoFaculty.textContent = data.faculty;
    els.infoDept.textContent = data.department;
    els.infoCount.textContent = `${sections.length} ${sections.length === 1 ? "Member / Page" : "Members / Pages"}`;
    els.teamCountBadge.textContent = String(sections.length);
    const metricNum = document.getElementById("metric-team-num");
    if (metricNum) metricNum.textContent = String(sections.length);
  }

  function initHeroTabs() {
    const tabs = document.querySelectorAll(".hero-tab");
    const overviewPanel = document.getElementById("tab-overview");
    const skillsPanel = document.getElementById("tab-skills");
    if (!tabs.length || !overviewPanel || !skillsPanel) return;

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.getAttribute("data-tab");
        tabs.forEach((t) => {
          const isActive = t === tab;
          t.classList.toggle("active", isActive);
          t.setAttribute("aria-selected", String(isActive));
        });
        overviewPanel.classList.toggle("hidden", target !== "overview");
        skillsPanel.classList.toggle("hidden", target !== "skills");
      });
    });
  }

  function initHeroConstellation() {
    const canvas = document.getElementById("hero-canvas");
    const hero = document.getElementById("hero-section");
    if (!canvas || !hero) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (common.prefersLite()) {
      canvas.remove();
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = null;
    let visible = true;
    const mouse = { x: null, y: null, radius: 140 };

    function resize() {
      width = canvas.width = hero.offsetWidth;
      height = canvas.height = hero.offsetHeight;
      const count = Math.min(30, Math.max(16, Math.floor((width * height) / 34000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.55,
        vy: (Math.random() - 0.5) * 0.55,
        r: Math.random() * 2 + 1.4
      }));
    }

    hero.addEventListener(
      "pointermove",
      (e) => {
        const rect = hero.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
      },
      { passive: true }
    );

    hero.addEventListener("pointerleave", () => {
      mouse.x = null;
      mouse.y = null;
    });

    window.addEventListener("resize", resize);
    resize();

    function tick() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // Draw node
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
        ctx.fill();

        // Connect nearby nodes
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 115) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(224, 242, 254, ${(1 - dist / 115) * 0.25})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        // Connect to mouse cursor in real time
        if (mouse.x !== null && mouse.y !== null) {
          const mdx = p.x - mouse.x;
          const mdy = p.y - mouse.y;
          const mdist = Math.hypot(mdx, mdy);
          if (mdist < mouse.radius) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - mdist / mouse.radius) * 0.55})`;
            ctx.lineWidth = 1.25;
            ctx.stroke();
          }
        }
      }

      if (visible && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    function start() {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible) start();
        else if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      }).observe(hero);
    }

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) start();
    });

    start();
  }

  function renderIconCards(filterQuery) {
    const query = (filterQuery || "").trim().toLowerCase();
    const filtered = sections.filter((sec) => {
      if (!query) return true;
      return (
        sec.menuTitle.toLowerCase().includes(query) ||
        sec.heading.toLowerCase().includes(query) ||
        sec.authorName.toLowerCase().includes(query) ||
        (sec.tagline || "").toLowerCase().includes(query)
      );
    });

    els.iconCardsGrid.innerHTML = "";
    els.emptySearch.classList.toggle("hidden", filtered.length > 0);

    filtered.forEach((sec, visibleIdx) => {
      const originalIndex = sections.indexOf(sec);
      const card = document.createElement("a");
      card.href = common.getTopicUrl(sec.id);
      card.className = "icon-card";
      card.style.setProperty("--card-index", String(visibleIdx));

      const topRow = document.createElement("div");
      topRow.className = "icon-card-top";

      const iconWrap = document.createElement("div");
      iconWrap.className = "icon-bubble";
      iconWrap.appendChild(common.createIconElement(sec));

      const numBadge = document.createElement("span");
      numBadge.className = "icon-card-num";
      numBadge.textContent = `0${originalIndex + 1}`.slice(-2);

      topRow.appendChild(iconWrap);
      topRow.appendChild(numBadge);

      const title = document.createElement("h3");
      title.className = "icon-card-title";
      title.textContent = sec.menuTitle;

      const tagline = document.createElement("p");
      tagline.className = "icon-card-tagline";
      tagline.textContent = sec.tagline || sec.heading;

      const footer = document.createElement("div");
      footer.className = "icon-card-footer";

      const authorWrap = document.createElement("div");
      authorWrap.className = "icon-card-author";

      const avatar = document.createElement("span");
      avatar.className = "author-avatar author-avatar-sm";
      avatar.textContent = common.getInitials(sec.authorName, originalIndex);

      const authorName = document.createElement("span");
      authorName.textContent = sec.authorName;

      authorWrap.appendChild(avatar);
      authorWrap.appendChild(authorName);

      const goLabel = document.createElement("span");
      goLabel.className = "icon-card-go";
      goLabel.textContent = "Open →";

      footer.appendChild(authorWrap);
      footer.appendChild(goLabel);

      card.appendChild(topRow);
      card.appendChild(title);
      card.appendChild(tagline);
      card.appendChild(footer);

      els.iconCardsGrid.appendChild(card);
    });
  }

  function renderAllPreview() {
    els.allPreviewGrid.innerHTML = "";
    sections.forEach((sec) => {
      const card = document.createElement("article");
      card.className = "section-card";

      const head = document.createElement("div");
      head.className = "section-card-head";

      const icon = document.createElement("span");
      icon.className = "panel-icon";
      icon.appendChild(common.createIconElement(sec));

      const title = document.createElement("h3");
      title.textContent = sec.heading;

      head.appendChild(icon);
      head.appendChild(title);

      const p = document.createElement("p");
      p.textContent = sec.paragraph;

      const footer = document.createElement("div");
      footer.className = "section-card-author";
      footer.append("By ");
      const strong = document.createElement("strong");
      strong.textContent = sec.authorName;
      footer.appendChild(strong);
      footer.append(" • ");

      const link = document.createElement("a");
      link.href = common.getTopicUrl(sec.id);
      link.className = "inline-topic-link";
      link.textContent = "Open Page →";
      footer.appendChild(link);

      card.appendChild(head);
      card.appendChild(p);
      card.appendChild(footer);
      els.allPreviewGrid.appendChild(card);
    });
  }

  function bindEvents() {
    if (els.topicSearch) {
      els.topicSearch.addEventListener("input", (e) => {
        renderIconCards(e.target.value);
      });
    }

    if (els.randomBtn) {
      els.randomBtn.addEventListener("click", () => {
        if (sections.length === 0) return;
        const randomIndex = Math.floor(Math.random() * sections.length);
        common.navigateWithTransition(common.getTopicUrl(sections[randomIndex].id));
      });
    }

    if (els.toggleAllBtn) {
      els.toggleAllBtn.addEventListener("click", () => {
        if (!els.allPreviewGrid.childElementCount) renderAllPreview();
        const isHidden = els.allPreviewGrid.classList.toggle("hidden");
        els.toggleAllBtn.textContent = isHidden
          ? "📄 Show All Paragraphs Summary"
          : "✖ Hide Paragraphs Summary";
      });
    }
  }

  function init() {
    common.initTheme();
    common.initMobileNav();
    common.initPageTransitions();
    common.initCursorGradient();
    common.initLiquidTrail();
    populateHero();
    initHeroTabs();
    initHeroConstellation();
    common.renderTopMenu(sections, null);
    renderIconCards("");
    bindEvents();
  }

  init();
})();
