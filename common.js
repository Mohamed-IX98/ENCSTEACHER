(function () {
  const STORAGE_KEY = "du_cs_theme";

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.textContent = isDark ? "☀️" : "🌙";
      btn.setAttribute("aria-pressed", String(isDark));
    }
  }

  function initTheme() {
    let saved = "light";
    try {
      saved = localStorage.getItem(STORAGE_KEY) || "light";
    } catch (_) {}
    applyTheme(saved);

    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
        const next = current === "dark" ? "light" : "dark";
        applyTheme(next);
        try {
          localStorage.setItem(STORAGE_KEY, next);
        } catch (_) {}
      });
    }
  }

  function initMobileNav() {
    const toggle = document.getElementById("menu-toggle");
    const nav = document.getElementById("main-nav");
    if (!toggle || !nav) return;

    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  function getTopicUrl(id) {
    return `topic.html?id=${encodeURIComponent(id)}`;
  }

  function getInitials(name, fallbackIndex) {
    const clean = (name || "").replace(/\(.*?\)/g, "").trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    if (parts.length === 1 && parts[0].length >= 2) {
      return parts[0].slice(0, 2).toUpperCase();
    }
    return `M${fallbackIndex + 1}`;
  }

  function renderTopMenu(sections, activeId) {
    const list = document.getElementById("top-menu-list");
    if (!list) return;
    list.innerHTML = "";

    sections.forEach((sec) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = getTopicUrl(sec.id);
      a.className = `nav-link${sec.id === activeId ? " active" : ""}`;
      a.textContent = `${sec.icon || ""} ${sec.menuTitle}`.trim();
      li.appendChild(a);
      list.appendChild(li);
    });
  }

  function populateBrand(data) {
    const uni = document.getElementById("brand-uni");
    const fac = document.getElementById("brand-faculty");
    if (uni) uni.textContent = data.university;
    if (fac) fac.textContent = data.faculty;
  }

  function navigateWithTransition(url) {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.location.href = url;
      return;
    }
    document.body.classList.add("page-leaving");
    setTimeout(() => {
      window.location.href = url;
    }, 200);
    // If the browser blocks or stalls the navigation, bring the page back instead of
    // leaving the visitor on a blank, faded screen.
    setTimeout(() => {
      document.body.classList.remove("page-leaving");
    }, 1500);
  }

  function initPageTransitions() {
    // Restore visibility if user navigates back via browser bfcache
    window.addEventListener("pageshow", () => {
      document.body.classList.remove("page-leaving");
    });

    document.addEventListener("click", (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const link = e.target.closest("a[href]");
      if (!link) return;

      const href = link.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || link.target === "_blank") {
        return;
      }

      if (/\.html(\?|#|$)/i.test(href)) {
        e.preventDefault();
        navigateWithTransition(link.href);
      }
    });
  }

  const ICON_PATHS = {
    "graduation-cap":
      '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
    "code-2": '<path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/>',
    monitor:
      '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
    users:
      '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    cpu:
      '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/>',
    compass:
      '<path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"/><circle cx="12" cy="12" r="10"/>'
  };

  function createIconElement(sec) {
    const paths = sec.lucideIcon ? ICON_PATHS[sec.lucideIcon] : null;
    if (paths) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "2");
      svg.setAttribute("stroke-linecap", "round");
      svg.setAttribute("stroke-linejoin", "round");
      svg.setAttribute("aria-hidden", "true");
      svg.innerHTML = paths;
      return svg;
    }
    const span = document.createElement("span");
    span.textContent = sec.icon || "📌";
    return span;
  }

  function prefersLite() {
    return (
      window.matchMedia("(max-width: 900px)").matches ||
      window.matchMedia("(pointer: coarse)").matches
    );
  }

  function initCursorGradient() {
    if (
      (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) ||
      prefersLite()
    ) {
      return;
    }

    const root = document.documentElement;
    let rafId = null;
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;
    let activeCard = null;

    // Create full-page flowing Mesh Gradient container
    const meshContainer = document.createElement("div");
    meshContainer.className = "mesh-gradient-bg";
    meshContainer.setAttribute("aria-hidden", "true");
    meshContainer.innerHTML = `
      <div class="mesh-blob mesh-blob-1"></div>
      <div class="mesh-blob mesh-blob-2"></div>
      <div class="mesh-blob mesh-blob-3"></div>
      <div class="mesh-blob mesh-blob-4"></div>
    `;
    document.body.prepend(meshContainer);

    const blobs = [
      { el: meshContainer.querySelector(".mesh-blob-1"), x: targetX, y: targetY, ease: 0.065, offsetX: 0, offsetY: 0, phase: 0 },
      { el: meshContainer.querySelector(".mesh-blob-2"), x: targetX, y: targetY, ease: 0.038, offsetX: 140, offsetY: -80, phase: 1.6 },
      { el: meshContainer.querySelector(".mesh-blob-3"), x: targetX, y: targetY, ease: 0.022, offsetX: -160, offsetY: 110, phase: 3.1 },
      { el: meshContainer.querySelector(".mesh-blob-4"), x: window.innerWidth * 0.8, y: window.innerHeight * 0.75, ease: 0.014, offsetX: 90, offsetY: 140, phase: 4.7 }
    ];

    let time = 0;

    function animateMesh() {
      time += 0.014;

      const pctX = Math.max(0, Math.min(100, (blobs[0].x / window.innerWidth) * 100));
      const pctY = Math.max(0, Math.min(100, (blobs[0].y / window.innerHeight) * 100));
      root.style.setProperty("--mouse-x", `${blobs[0].x.toFixed(1)}px`);
      root.style.setProperty("--mouse-y", `${blobs[0].y.toFixed(1)}px`);
      root.style.setProperty("--mouse-x-pct", `${pctX.toFixed(2)}%`);
      root.style.setProperty("--mouse-y-pct", `${pctY.toFixed(2)}%`);

      for (let i = 0; i < blobs.length; i++) {
        const b = blobs[i];
        const waveX = Math.sin(time + b.phase) * 42;
        const waveY = Math.cos(time * 0.85 + b.phase) * 34;
        const destX = targetX + b.offsetX + waveX;
        const destY = targetY + b.offsetY + waveY;

        b.x += (destX - b.x) * b.ease;
        b.y += (destY - b.y) * b.ease;

        b.el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }

      if (activeCard) {
        const rect = activeCard.getBoundingClientRect();
        activeCard.style.setProperty("--card-x", `${targetX - rect.left}px`);
        activeCard.style.setProperty("--card-y", `${targetY - rect.top}px`);
      }

      if (document.hidden) {
        rafId = null;
        return;
      }
      rafId = window.requestAnimationFrame(animateMesh);
    }

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && rafId === null) {
        rafId = window.requestAnimationFrame(animateMesh);
      }
    });

    window.addEventListener(
      "pointermove",
      (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        activeCard = e.target.closest
          ? e.target.closest(".icon-card, .topic-hero-card, .section-card, .page-nav-card")
          : null;
      },
      { passive: true }
    );

    rafId = window.requestAnimationFrame(animateMesh);
  }

  function initLiquidTrail() {
    if (
      (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) ||
      (window.matchMedia && !window.matchMedia("(pointer: fine)").matches)
    ) {
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.className = "liquid-trail-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let particles = [];
    const mouse = { x: 0, y: 0, px: 0, py: 0, hasPrev: false };

    // #3B82F6 (Blue) -> #D946EF (Fuchsia) -> #06B6D4 (Cyan)
    const colorChoices = [
      { h: 217, s: 91, l: 60 },   // #3B82F6
      { h: 292, s: 84, l: 61 },   // #D946EF
      { h: 189, s: 94, l: 43 }    // #06B6D4
    ];
    let colorStep = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    window.addEventListener(
      "pointermove",
      (e) => {
        if (!mouse.hasPrev) {
          mouse.px = e.clientX;
          mouse.py = e.clientY;
          mouse.x = e.clientX;
          mouse.y = e.clientY;
          mouse.hasPrev = true;
          return;
        }

        mouse.px = mouse.x;
        mouse.py = mouse.y;
        mouse.x = e.clientX;
        mouse.y = e.clientY;

        const dx = mouse.x - mouse.px;
        const dy = mouse.y - mouse.py;
        const speed = Math.hypot(dx, dy);
        const count = Math.min(Math.ceil(speed / 5), 12);

        for (let i = 0; i < count; i++) {
          const c = colorChoices[colorStep % colorChoices.length];
          colorStep++;
          particles.push({
            x: mouse.x,
            y: mouse.y,
            vx: dx * 0.04 + (Math.random() - 0.5) * 2,
            vy: dy * 0.04 + (Math.random() - 0.5) * 2,
            size: Math.random() * 35 + 15,
            life: 1,
            h: c.h,
            s: c.s,
            l: c.l
          });
        }

        if (particles.length > 500) {
          particles.splice(0, particles.length - 500);
        }

        start();
      },
      { passive: true }
    );

    let running = false;

    function animate() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      ctx.globalCompositeOperation = isDark ? "lighter" : "source-over";

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.97;
        p.vy *= 0.97;
        p.life -= 0.011;
        p.size *= 0.995;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        const alpha1 = isDark ? p.life * 0.16 : p.life * 0.12;
        const alpha2 = isDark ? p.life * 0.06 : p.life * 0.04;

        gradient.addColorStop(0, `hsla(${p.h}, ${p.s}%, ${p.l}%, ${alpha1})`);
        gradient.addColorStop(0.5, `hsla(${p.h}, ${p.s}%, ${Math.max(50, p.l - 8)}%, ${alpha2})`);
        gradient.addColorStop(1, "transparent");

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = "source-over";

      if (particles.length === 0 || document.hidden) {
        running = false;
        return;
      }
      window.requestAnimationFrame(animate);
    }

    function start() {
      if (running) return;
      running = true;
      window.requestAnimationFrame(animate);
    }

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && particles.length > 0) start();
    });
  }

  window.AppCommon = {
    initTheme,
    initMobileNav,
    initPageTransitions,
    initCursorGradient,
    initLiquidTrail,
    navigateWithTransition,
    createIconElement,
    prefersLite,
    getTopicUrl,
    getInitials,
    renderTopMenu,
    populateBrand
  };
})();
