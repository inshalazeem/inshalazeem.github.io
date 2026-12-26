(function () {
  "use strict";

  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
   * Utilities
   * ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatCurrency(val) {
    const sign = val > 0 ? "+" : val < 0 ? "-" : "";
    return sign + "$" + Math.abs(Math.round(val)).toLocaleString("en-US");
  }

  let toastTimer = null;
  function showToast(message) {
    const toast = $("#toast");
    const msgEl = $("#toast-message");
    if (!toast || !msgEl) return;
    msgEl.textContent = message;
    toast.classList.remove("hidden");
    toast.classList.add("flex");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add("hidden");
      toast.classList.remove("flex");
    }, 3200);
  }

  function copyToClipboard(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => fallbackCopy(text, successMsg)
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch (e) {
      showToast("Email: " + text);
    }
    document.body.removeChild(ta);
  }

  function socialIconSvg(name) {
    const lower = name.toLowerCase();
    if (lower.includes("resume") || lower.includes("pdf")) {
      return '<svg class="size-4 shrink-0" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/></svg>';
    }
    if (lower.includes("email") || lower.includes("mail")) {
      return '<svg class="size-4 shrink-0" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>';
    }
    if (lower.includes("phone")) {
      return '<svg class="size-4 shrink-0" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
    }
    if (lower.includes("github")) {
      return '<svg class="size-4 shrink-0" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.18-.02-2.14-3.2.69-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11.06 11.06 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.24 2.75.12 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.26 5.67.42.36.79 1.07.79 2.15 0 1.56-.01 2.81-.01 3.19 0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>';
    }
    if (lower.includes("linkedin")) {
      return '<svg class="size-4 shrink-0" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"/></svg>';
    }
    return '<svg class="size-4 shrink-0" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';
  }

  function attachSpotlightListeners(root = document) {
    $$(".spotlight-card", root).forEach((card) => {
      if (card.dataset.spotlightBound === "1") return;
      card.dataset.spotlightBound = "1";
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
        card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
      });
    });
  }

  /* ------------------------------------------------------------------------
   * Scroll Choreography & Intersection Reveal Engine
   * ------------------------------------------------------------------------ */
  let revealObserver = null;

  function observeReveals(root = document) {
    const targets = $$("[data-reveal]:not(.is-revealed)", root);
    if (!targets.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-revealed");
              if (entry.target.dataset.countTrigger === "1") {
                runImpactCountUps();
              }
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.02, rootMargin: "0px 0px 80px 0px" }
      );
    }

    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94) {
        el.classList.add("is-revealed");
        if (el.dataset.countTrigger === "1") runImpactCountUps();
      } else {
        revealObserver.observe(el);
      }
    });
  }

  let countUpsStarted = false;
  function runImpactCountUps() {
    if (countUpsStarted) return;
    countUpsStarted = true;
    const counters = $$("[data-count-target]");
    if (prefersReducedMotion) return;

    counters.forEach((el) => {
      const target = parseFloat(el.dataset.countTarget);
      const prefix = el.dataset.prefix || "";
      const suffix = el.dataset.suffix || "";
      const decimals = parseInt(el.dataset.decimals || "0", 10);
      const duration = 850;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = target * eased;
        el.textContent = `${prefix}${current.toFixed(decimals)}${suffix}`;
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = `${prefix}${target.toFixed(decimals)}${suffix}`;
        }
      }
      requestAnimationFrame(tick);
    });
  }

  function initScrollChoreography() {
    const progressBar = $("#scroll-progress-bar");
    const pipeLine = $("#pipeline-active-line");
    const pipeFill = $("#pipeline-progress-fill");
    const pipeBadge = $("#pipeline-stage-badge");
    const pipeCaption = $("#pipeline-active-caption");
    const expLine = $("#exp-active-line");
    const archSection = $("#architecture");
    const expSection = $("#experience");
    const parallaxEls = $$("[data-parallax]");
    const railItems = $$("[data-rail]");
    const dockItems = $$("[data-dock]");
    const navLinks = $$(".nav-link");
    const mobileLinks = $$(".mobile-nav-link");
    const chapterIds = ["hero", "architecture", "projects", "lab", "skills", "experience", "credentials", "contact"];
    const dockIds = ["hero", "projects", "lab", "skills", "contact"];

    let ticking = false;
    let manualNavLockUntil = 0;

    function activateGlassLink(targetHref) {
      manualNavLockUntil = Date.now() + 650;
      const syncSet = (els) => {
        els.forEach((el) => {
          const isMatch = el.getAttribute("href") === targetHref;
          el.classList.toggle("is-active", isMatch);
          if (isMatch) {
            el.classList.remove("is-glass-flash");
            void el.offsetWidth;
            el.classList.add("is-glass-flash");
          }
        });
      };
      syncSet(navLinks);
      syncSet(mobileLinks);
      syncSet(dockItems);
    }

    [...navLinks, ...mobileLinks, ...dockItems].forEach((link) => {
      link.addEventListener("click", () => {
        const href = link.getAttribute("href");
        if (href) activateGlassLink(href);
      });
    });

    function updateScrollEffects() {
      ticking = false;
      const scrollTop = window.scrollY || window.pageYOffset;
      const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollTop / docHeight));

      if (progressBar) progressBar.style.width = `${(ratio * 100).toFixed(2)}%`;

      if (archSection && pipeLine) {
        const rect = archSection.getBoundingClientRect();
        const startOffset = window.innerHeight * 0.65;
        const totalSpan = Math.max(1, rect.height - window.innerHeight * 0.25);
        const p = prefersReducedMotion ? 1 : Math.min(1, Math.max(0, (startOffset - rect.top) / totalSpan));
        pipeLine.style.strokeDashoffset = String((1 - p) * 800);
        if (pipeFill) pipeFill.style.width = `${Math.max(10, Math.round(p * 100))}%`;

        const stages = $$(".pipeline-stage-card");
        if (stages.length) {
          const activeIdx = Math.min(stages.length - 1, Math.floor(p * stages.length));
          const stageObj = data.pipelineStages[activeIdx];
          if (pipeBadge && stageObj) pipeBadge.textContent = `Stage ${stageObj.step} / 0${stages.length}`;
          if (pipeCaption && stageObj) pipeCaption.textContent = stageObj.title;
          stages.forEach((card, idx) => {
            const dot = $(".pipeline-node-dot", card);
            const isLit = idx <= activeIdx;
            card.classList.toggle("is-stage-active", idx === activeIdx);
            if (dot) {
              dot.style.backgroundColor = isLit ? "var(--accent-signal)" : "var(--bg-surface)";
              dot.style.borderColor = isLit ? "var(--accent-signal)" : "var(--border-strong)";
            }
          });
        }
      }

      if (expSection && expLine) {
        const rect = expSection.getBoundingClientRect();
        const startOffset = window.innerHeight * 0.72;
        const totalSpan = Math.max(1, rect.height * 0.85);
        const p = prefersReducedMotion ? 1 : Math.min(1, Math.max(0, (startOffset - rect.top) / totalSpan));
        expLine.style.strokeDashoffset = String((1 - p) * 600);

        const expCards = $$(".exp-role-card");
        expCards.forEach((card, idx) => {
          const threshold = idx / Math.max(1, expCards.length);
          const dot = $(".exp-node-dot", card);
          if (dot) {
            const lit = p >= threshold;
            dot.style.backgroundColor = lit ? "var(--accent-primary)" : "var(--bg-surface)";
            dot.style.borderColor = lit ? "var(--accent-primary)" : "var(--border-strong)";
          }
        });
      }

      if (!prefersReducedMotion) {
        parallaxEls.forEach((el) => {
          const factor = parseFloat(el.dataset.parallax || "12");
          const rect = el.getBoundingClientRect();
          const centerNorm = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
          el.style.setProperty("--parallax-offset", (centerNorm * factor).toFixed(1));
        });
      }

      if (Date.now() > manualNavLockUntil) {
        let currentId = "hero";
        for (const id of chapterIds) {
          const sec = document.getElementById(id);
          if (sec && sec.getBoundingClientRect().top <= window.innerHeight * 0.42) {
            currentId = id;
          }
        }
        railItems.forEach((item) => item.classList.toggle("is-active", item.dataset.rail === currentId));
        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === "#" + currentId);
        });
        mobileLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === "#" + currentId);
        });

        let dockId = "hero";
        for (const id of dockIds) {
          const sec = document.getElementById(id);
          if (sec && sec.getBoundingClientRect().top <= window.innerHeight * 0.48) {
            dockId = id;
          }
        }
        dockItems.forEach((item) => item.classList.toggle("is-active", item.dataset.dock === dockId));
      }
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateScrollEffects);
        }
      },
      { passive: true }
    );
    updateScrollEffects();
  }

  /* ------------------------------------------------------------------------
   * Interactive Gradient Descent Contour Canvas (Hero)
   * ------------------------------------------------------------------------ */
  function initLossSurfaceCanvas() {
    const canvas = $("#loss-surface-canvas");
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");
    const adamReadout = $("#opt-telemetry-adam");
    const sgdReadout = $("#opt-telemetry-sgd");
    const resetBtn = $("#reset-optimizer-btn");

    const W = canvas.width;
    const H = canvas.height;
    const toPxX = (w1) => ((w1 + 2.6) / 5.2) * W;
    const toPxY = (w2) => ((1.6 - w2) / 3.2) * H;
    const toW1 = (px) => (px / W) * 5.2 - 2.6;
    const toW2 = (py) => 1.6 - (py / H) * 3.2;

    function lossFn(w1, w2) {
      return 0.38 * w1 * w1 + 2.1 * w2 * w2 + 0.25 * Math.sin(1.4 * w1) * Math.sin(1.8 * w2);
    }

    function gradFn(w1, w2) {
      const dw1 = 0.76 * w1 + 0.25 * 1.4 * Math.cos(1.4 * w1) * Math.sin(1.8 * w2);
      const dw2 = 4.2 * w2 + 0.25 * 1.8 * Math.sin(1.4 * w1) * Math.cos(1.8 * w2);
      return [dw1, dw2];
    }

    let animFrame = null;
    let adamState = null;
    let sgdState = null;

    function computeColors() {
      return {
        bg: "#11140E",
        contour: "rgba(245, 246, 238, 0.14)",
        axis: "rgba(245, 246, 238, 0.22)",
        adam: "#BEF264",
        sgd: "#FB923C",
        minDot: "#34D399",
        label: "#A6B094",
      };
    }

    function seedTrajectory(w1Start, w2Start) {
      cancelAnimationFrame(animFrame);
      adamState = { w1: w1Start, w2: w2Start, m1: 0, m2: 0, v1: 0, v2: 0, step: 0, path: [[w1Start, w2Start]] };
      sgdState = { w1: w1Start, w2: w2Start, vx: 0, vy: 0, step: 0, path: [[w1Start, w2Start]] };

      if (prefersReducedMotion) {
        for (let i = 0; i < 65; i++) stepOptimizers();
        drawScene();
        return;
      }

      let frameTick = 0;
      function loop() {
        frameTick++;
        if (frameTick % 2 === 0 && adamState.step < 75) {
          stepOptimizers();
        }
        drawScene();
        if (adamState.step < 75) {
          animFrame = requestAnimationFrame(loop);
        }
      }
      animFrame = requestAnimationFrame(loop);
    }

    function stepOptimizers() {
      adamState.step += 1;
      const t = adamState.step;
      const [g1, g2] = gradFn(adamState.w1, adamState.w2);
      const b1 = 0.88;
      const b2 = 0.99;
      const lrAdam = 0.13;
      adamState.m1 = b1 * adamState.m1 + (1 - b1) * g1;
      adamState.m2 = b1 * adamState.m2 + (1 - b1) * g2;
      adamState.v1 = b2 * adamState.v1 + (1 - b2) * g1 * g1;
      adamState.v2 = b2 * adamState.v2 + (1 - b2) * g2 * g2;
      const m1Hat = adamState.m1 / (1 - Math.pow(b1, t));
      const m2Hat = adamState.m2 / (1 - Math.pow(b1, t));
      const v1Hat = adamState.v1 / (1 - Math.pow(b2, t));
      const v2Hat = adamState.v2 / (1 - Math.pow(b2, t));
      adamState.w1 -= lrAdam * (m1Hat / (Math.sqrt(v1Hat) + 1e-6));
      adamState.w2 -= lrAdam * (m2Hat / (Math.sqrt(v2Hat) + 1e-6));
      adamState.path.push([adamState.w1, adamState.w2]);

      sgdState.step += 1;
      const [sg1, sg2] = gradFn(sgdState.w1, sgdState.w2);
      const mu = 0.84;
      const lrSgd = 0.065;
      sgdState.vx = mu * sgdState.vx - lrSgd * sg1;
      sgdState.vy = mu * sgdState.vy - lrSgd * sg2;
      sgdState.w1 += sgdState.vx;
      sgdState.w2 += sgdState.vy;
      sgdState.path.push([sgdState.w1, sgdState.w2]);
    }

    function drawScene() {
      const c = computeColors();
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = c.bg;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = c.axis;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, H / 2);
      ctx.lineTo(W, H / 2);
      ctx.moveTo(W / 2, 0);
      ctx.lineTo(W / 2, H);
      ctx.stroke();

      const levels = [0.18, 0.45, 0.9, 1.5, 2.3, 3.4, 4.8];
      ctx.strokeStyle = c.contour;
      ctx.lineWidth = 1.1;
      levels.forEach((lvl) => {
        const rx = (Math.sqrt(lvl / 0.38) / 5.2) * W;
        const ry = (Math.sqrt(lvl / 2.1) / 3.2) * H;
        ctx.beginPath();
        ctx.ellipse(W / 2, H / 2, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      });

      ctx.fillStyle = c.minDot;
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "600 10px 'JetBrains Mono', monospace";
      ctx.fillStyle = c.label;
      ctx.fillText("w*", W / 2 + 8, H / 2 - 6);

      const drawPath = (path, color) => {
        if (!path.length) return;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        path.forEach(([w1, w2], idx) => {
          const px = toPxX(w1);
          const py = toPxY(w2);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();

        const last = path[path.length - 1];
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(toPxX(last[0]), toPxY(last[1]), 4.5, 0, Math.PI * 2);
        ctx.fill();
      };

      if (sgdState) drawPath(sgdState.path, c.sgd);
      if (adamState) drawPath(adamState.path, c.adam);

      if (adamReadout && adamState) {
        const lAdam = lossFn(adamState.w1, adamState.w2);
        adamReadout.textContent = `Adam L(w): ${lAdam.toFixed(3)} · step ${adamState.step}`;
      }
      if (sgdReadout && sgdState) {
        const lSgd = lossFn(sgdState.w1, sgdState.w2);
        sgdReadout.textContent = `SGD+Mom: ${lSgd.toFixed(3)}`;
      }
    }

    canvas.addEventListener("click", (e) => {
      const rect = canvas.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * W;
      const py = ((e.clientY - rect.top) / rect.height) * H;
      seedTrajectory(toW1(px), toW2(py));
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        const w1 = (Math.random() > 0.5 ? 1 : -1) * (1.4 + Math.random() * 0.9);
        const w2 = (Math.random() > 0.5 ? 1 : -1) * (0.85 + Math.random() * 0.5);
        seedTrajectory(w1, w2);
      });
    }

    seedTrajectory(-2.05, 1.18);
  }

  /* ------------------------------------------------------------------------
   * Theme & Navigation
   * ------------------------------------------------------------------------ */
  function initThemeAndNav() {
    const toggleBtn = $("#theme-toggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const isDark = document.documentElement.classList.toggle("dark");
        try {
          localStorage.setItem("ds-portfolio-theme", isDark ? "dark" : "light");
        } catch (e) {}
      });
    }

    const mobileBtn = $("#mobile-menu-btn");
    const mobileMenu = $("#mobile-menu");
    const iconMenu = $("#icon-menu");
    const iconClose = $("#icon-close");

    function setMobileOpen(open) {
      if (!mobileMenu || !mobileBtn) return;
      mobileMenu.classList.toggle("hidden", !open);
      mobileBtn.setAttribute("aria-expanded", String(open));
      if (iconMenu) iconMenu.classList.toggle("hidden", open);
      if (iconClose) iconClose.classList.toggle("hidden", !open);
    }

    if (mobileBtn) {
      mobileBtn.addEventListener("click", () => {
        const isOpen = mobileBtn.getAttribute("aria-expanded") === "true";
        setMobileOpen(!isOpen);
      });
    }

    $$(".mobile-nav-link").forEach((link) => {
      link.addEventListener("click", () => setMobileOpen(false));
    });

    document.addEventListener("click", (e) => {
      if (
        mobileMenu &&
        !mobileMenu.classList.contains("hidden") &&
        !e.target.closest("header")
      ) {
        setMobileOpen(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setMobileOpen(false);
    });
  }

  /* ------------------------------------------------------------------------
   * Profile, Marquee, Impact Bento, Hero Telemetry & Pipeline Stages
   * ------------------------------------------------------------------------ */
  function renderProfile() {
    const p = data.profile;
    document.title = `${p.name} — ${p.role}`;
    const navInitials = $("#nav-initials");
    if (navInitials) navInitials.textContent = p.initials;
    $("#nav-name").textContent = p.name;
    $("#hero-availability").textContent = p.availability;
    $("#hero-role").textContent = p.role;
    $("#hero-headline").textContent = p.headline;
    $("#hero-subheadline").textContent = p.subheadline;
    $("#hero-resume-btn").href = p.resumeUrl;
    $("#contact-email-link").textContent = p.email;
    $("#contact-email-link").href = "mailto:" + p.email;
    $("#contact-phone-link").textContent = p.phone;
    $("#contact-phone-link").href = "tel:" + p.phone.replace(/\s+/g, "");
    $("#contact-location").textContent = p.location;
    $("#footer-name").textContent = p.name;
    $("#footer-year").textContent = String(new Date().getFullYear());

    const socialsWrap = $("#hero-socials");
    socialsWrap.innerHTML = p.socials
      .map(
        (s) => `
      <a
        href="${escapeHtml(s.url)}"
        ${s.url.startsWith("http") || s.url.endsWith(".pdf") ? 'target="_blank" rel="noopener noreferrer"' : ""}
        class="inline-flex items-center gap-2 min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-lg surface-subtle surface-subtle-hover text-xs font-medium text-secondary-ink hover:text-ink cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-600"
      >
        ${socialIconSvg(s.name)}
        <span>${escapeHtml(s.name)}</span>
        <span class="font-mono-num text-[11px] text-muted-ink hidden sm:inline">${escapeHtml(s.handle)}</span>
      </a>`
      )
      .join("");

    const copyHero = $("#copy-email-hero");
    const copyContact = $("#copy-email-contact");
    if (copyHero) {
      copyHero.addEventListener("click", () => {
        copyToClipboard(p.email, "Email copied: " + p.email);
        const label = $("#copy-email-hero-label");
        if (label) {
          label.textContent = "Copied!";
          setTimeout(() => (label.textContent = "Copy Email"), 2000);
        }
      });
    }
    if (copyContact) {
      copyContact.addEventListener("click", () =>
        copyToClipboard(p.email, "Email copied: " + p.email)
      );
    }
  }

  function renderMarqueeAndImpact() {
    const marqueeEl = $("#metrics-marquee");
    if (marqueeEl && data.marqueeMetrics) {
      const itemsHtml = data.marqueeMetrics
        .map(
          (m) => `
        <span class="inline-flex items-center gap-3 px-5">
          <span class="size-1.5 rounded-full shrink-0" style="background-color: var(--accent-signal)"></span>
          <span>${escapeHtml(m)}</span>
        </span>`
        )
        .join("");
      marqueeEl.innerHTML = itemsHtml + itemsHtml;
    }

    const grid = $("#impact-grid");
    grid.innerHTML = data.impactMetrics
      .map((item, idx) => {
        const displayVal = `${item.prefix}${item.numericValue.toFixed(item.decimals)}${item.suffix}`;
        return `
        <article
          data-reveal="scale"
          data-count-trigger="1"
          style="--reveal-delay: ${idx * 85}ms"
          class="surface-card spotlight-card rounded-2xl p-5 space-y-2"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-medium text-muted-ink">${escapeHtml(item.label)}</span>
            <span class="badge-emerald px-2 py-0.5 rounded-full text-[11px] font-mono-num font-semibold shrink-0">${escapeHtml(item.delta)}</span>
          </div>
          <div
            data-count-target="${item.numericValue}"
            data-prefix="${escapeHtml(item.prefix)}"
            data-suffix="${escapeHtml(item.suffix)}"
            data-decimals="${item.decimals}"
            class="font-display font-mono-num text-3xl font-extrabold text-ink"
          >${escapeHtml(displayVal)}</div>
          <p class="text-xs text-muted-ink leading-relaxed">${escapeHtml(item.detail)}</p>
        </article>`;
      })
      .join("");
  }

  function renderPipelineStages() {
    const list = $("#pipeline-stages-list");
    if (!list || !data.pipelineStages) return;

    list.innerHTML = data.pipelineStages
      .map(
        (st, idx) => `
      <article
        data-reveal
        style="--reveal-delay: ${idx * 70}ms"
        class="pipeline-stage-card surface-card spotlight-card rounded-2xl p-5 sm:p-6 relative transition-colors duration-300"
      >
        <span
          class="pipeline-node-dot absolute -left-[25px] sm:-left-[33px] top-6 size-4 rounded-full border-2 transition-colors duration-300"
          style="border-color: var(--border-strong); background-color: var(--bg-surface)"
          aria-hidden="true"
        ></span>
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span class="font-mono-num text-xs font-semibold text-signal">STAGE ${escapeHtml(st.step)}</span>
          <span class="badge-accent px-2.5 py-0.5 rounded-full text-[11px] font-mono-num font-semibold">${escapeHtml(st.tag)}</span>
        </div>
        <h3 class="font-display text-lg font-bold text-ink mb-1.5">${escapeHtml(st.title)}</h3>
        <p class="text-sm text-muted-ink leading-relaxed mb-3">${escapeHtml(st.summary)}</p>
        <div class="font-mono-num text-[11px] text-secondary-ink">${escapeHtml(st.tools)}</div>
      </article>`
      )
      .join("");
  }

  function renderHeroTelemetry() {
    const t = data.heroTelemetry;
    $("#telemetry-model-name").textContent = t.modelName;
    $("#telemetry-m1-label").textContent = t.metricOneLabel;
    $("#telemetry-m1-val").textContent = t.metricOneValue;
    $("#telemetry-m2-label").textContent = t.metricTwoLabel;
    $("#telemetry-m2-val").textContent = t.metricTwoValue;
    $("#telemetry-m3-label").textContent = t.metricThreeLabel;
    $("#telemetry-m3-val").textContent = t.metricThreeValue;

    const container = $("#hero-roc-container");
    const readout = $("#roc-hover-readout");
    const W = 220;
    const H = 84;
    const pad = { top: 8, right: 8, bottom: 8, left: 8 };
    const cw = W - pad.left - pad.right;
    const ch = H - pad.top - pad.bottom;

    const x = (r) => pad.left + r * cw;
    const y = (p) => pad.top + (1 - p) * ch;

    const pathD = t.rocPoints
      .map((pt, idx) => `${idx === 0 ? "M" : "L"}${x(pt[0]).toFixed(1)},${y(pt[1]).toFixed(1)}`)
      .join(" ");
    const areaD = `${pathD} L${x(t.rocPoints[t.rocPoints.length - 1][0]).toFixed(1)},${y(0).toFixed(1)} L${x(0).toFixed(1)},${y(0).toFixed(1)} Z`;

    const pointsMarkup = t.rocPoints
      .slice(1, -1)
      .map(
        (pt) => `
      <circle
        cx="${x(pt[0]).toFixed(1)}"
        cy="${y(pt[1]).toFixed(1)}"
        r="3.5"
        fill="var(--bg-surface)"
        stroke="var(--accent-primary)"
        stroke-width="2"
        class="roc-node cursor-pointer"
        tabindex="0"
        data-recall="${pt[0].toFixed(2)}"
        data-prec="${pt[1].toFixed(2)}"
        aria-label="Recall ${pt[0].toFixed(2)}, Precision ${pt[1].toFixed(2)}"
      />`
      )
      .join("");

    container.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="w-full h-auto overflow-visible" role="img" aria-label="Switchgear YOLOv8 Precision-Recall Envelope">
        <path d="${areaD}" fill="var(--accent-primary)" fill-opacity="0.14" />
        <path d="${pathD}" fill="none" stroke="var(--accent-primary)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        ${pointsMarkup}
      </svg>`;

    $$(".roc-node", container).forEach((node) => {
      const updateReadout = () => {
        readout.textContent = `R ${node.dataset.recall} · P ${node.dataset.prec}`;
      };
      node.addEventListener("mouseenter", updateReadout);
      node.addEventListener("focus", updateReadout);
    });
  }

  /* ------------------------------------------------------------------------
   * Key Projects Grid & Architecture Preview
   * ------------------------------------------------------------------------ */
  let activeCategory = "All";

  function renderFilters() {
    const wrap = $("#project-filters");
    wrap.innerHTML = data.projectCategories
      .map((cat) => {
        const isSelected = cat === activeCategory;
        return `
        <button
          type="button"
          data-category="${escapeHtml(cat)}"
          aria-pressed="${isSelected}"
          class="filter-btn shrink-0 min-h-[44px] sm:min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-600 ${
            isSelected
              ? "btn-olive-primary font-semibold"
              : "surface-subtle surface-subtle-hover text-secondary-ink hover:text-ink"
          }"
        >
          ${escapeHtml(cat)}
        </button>`;
      })
      .join("");

    $$(".filter-btn", wrap).forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.category;
        renderFilters();
        renderProjectsGrid();
      });
    });
  }

  function renderProjectsGrid() {
    const grid = $("#projects-grid");
    const filtered =
      activeCategory === "All"
        ? data.projects
        : data.projects.filter((p) => p.category === activeCategory);

    grid.innerHTML = filtered
      .map((proj, idx) => {
        const isFlagship = activeCategory === "All" && (idx === 0 || proj.id === "invoflow-app");
        const primaryOutcome = proj.outcomes[0];

        if (isFlagship) {
          const flagshipLabel = proj.id === "invoflow-app" ? "LIVE INTERACTIVE APP" : "FEATURED PROJECT";
          return `
          <article
            data-reveal="scale"
            style="--reveal-delay: 40ms"
            class="md:col-span-2 surface-card surface-card-interactive spotlight-card rounded-2xl p-6 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
          >
            <div class="lg:col-span-7 flex flex-col justify-between gap-4">
              <div class="space-y-3">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="badge-signal px-2.5 py-0.5 rounded-full text-[11px] font-mono-num font-semibold">${flagshipLabel}</span>
                  <span class="badge-accent px-2.5 py-0.5 rounded-full text-xs font-medium">${escapeHtml(proj.category)}</span>
                  <span class="font-mono-num text-xs text-muted-ink">${escapeHtml(proj.year)}</span>
                </div>
                <h3 class="font-display text-xl sm:text-2xl font-bold text-ink leading-snug">${escapeHtml(proj.title)}</h3>
                <p class="text-sm text-muted-ink leading-relaxed">${escapeHtml(proj.summary)}</p>
              </div>

              <div class="flex flex-wrap gap-1.5">
                ${proj.stack
                  .map(
                    (tech) =>
                      `<span class="px-2.5 py-0.5 rounded-md surface-subtle text-[11px] font-mono-num text-secondary-ink">${escapeHtml(tech)}</span>`
                  )
                  .join("")}
              </div>
            </div>

            <div class="lg:col-span-5 flex flex-col justify-between gap-4 surface-subtle rounded-xl p-4 sm:p-5">
              <div class="space-y-2.5">
                <div class="text-[11px] font-mono-num uppercase tracking-wider text-muted-ink">Verified Outcomes</div>
                ${proj.outcomes
                  .map(
                    (o) => `
                  <div class="flex items-center justify-between gap-3 text-xs font-mono-num py-1.5 border-b olive-rule last:border-b-0">
                    <span class="text-secondary-ink">${escapeHtml(o.label)}</span>
                    <span class="text-emerald-accent font-bold shrink-0">${escapeHtml(o.value)}</span>
                  </div>`
                  )
                  .join("")}
              </div>

              <div class="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  data-project-id="${escapeHtml(proj.id)}"
                  class="open-case-study flex-1 min-h-[44px] px-4 py-2 rounded-xl btn-olive-primary font-semibold text-sm flex items-center justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-600"
                >
                  <span>Inspect Architecture &amp; Outcomes</span>
                  <svg class="size-4 shrink-0" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M5 12h14M12 5l7 7-7 7"></path>
                  </svg>
                </button>
                ${
                  proj.links?.demo
                    ? `<a
                        href="${escapeHtml(proj.links.demo)}"
                        class="min-h-[44px] px-4 py-2 rounded-xl btn-olive-subtle font-semibold text-sm inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-600"
                      >
                        <span>Try Mobile App &darr;</span>
                      </a>`
                    : ""
                }
              </div>
            </div>
          </article>`;
        }

        return `
        <article
          data-reveal="scale"
          style="--reveal-delay: ${Math.min(idx, 5) * 70}ms"
          class="surface-card surface-card-interactive spotlight-card rounded-2xl p-6 flex flex-col justify-between gap-5"
        >
          <div class="space-y-4">
            <div class="flex items-center justify-between gap-2">
              <span class="badge-accent px-2.5 py-1 rounded-full text-xs font-medium">${escapeHtml(proj.category)}</span>
              <span class="font-mono-num text-xs text-muted-ink">${escapeHtml(proj.year)}</span>
            </div>

            <div class="space-y-2">
              <div class="inline-flex items-center gap-1.5 text-xs font-mono-num font-semibold text-emerald-accent">
                <svg class="size-3.5" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline>
                  <polyline points="16 7 22 7 22 13"></polyline>
                </svg>
                <span>${escapeHtml(proj.metricBadge)}</span>
              </div>
              <h3 class="font-display text-lg font-bold text-ink leading-snug">${escapeHtml(proj.title)}</h3>
              <p class="text-sm text-muted-ink leading-relaxed">${escapeHtml(proj.summary)}</p>
            </div>

            ${
              primaryOutcome
                ? `
            <div class="surface-subtle rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-mono-num">
              <span class="text-muted-ink">${escapeHtml(primaryOutcome.label)}</span>
              <span class="text-emerald-accent font-semibold">${escapeHtml(primaryOutcome.value)}</span>
            </div>`
                : ""
            }
          </div>

          <div class="space-y-4 pt-2 border-t olive-rule">
            <div class="flex flex-wrap gap-1.5">
              ${proj.stack
                .slice(0, 4)
                .map(
                  (tech) =>
                    `<span class="px-2 py-0.5 rounded-md surface-subtle text-[11px] font-mono-num text-secondary-ink">${escapeHtml(tech)}</span>`
                )
                .join("")}
            </div>

            <div class="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                data-project-id="${escapeHtml(proj.id)}"
                class="open-case-study flex-1 min-h-[44px] px-4 py-2 rounded-xl btn-olive-subtle font-semibold text-sm flex items-center justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-600"
              >
                <span>Inspect System Details</span>
                <svg class="size-4 shrink-0" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M5 12h14M12 5l7 7-7 7"></path>
                </svg>
              </button>
              ${
                proj.links?.demo
                  ? `<a
                      href="${escapeHtml(proj.links.demo)}"
                      class="min-h-[44px] px-4 py-2 rounded-xl btn-olive-primary font-semibold text-sm inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-600"
                    >
                      <span>Try Live Mobile App</span>
                    </a>`
                  : ""
              }
            </div>
          </div>
        </article>`;
      })
      .join("");

    $$(".open-case-study", grid).forEach((btn) => {
      btn.addEventListener("click", () => openProjectModal(btn.dataset.projectId, btn));
    });

    attachSpotlightListeners(grid);
    observeReveals(grid);
  }

  /* ------------------------------------------------------------------------
   * Project Modal + SVG System Architecture Flow
   * ------------------------------------------------------------------------ */
  let lastFocusedTrigger = null;

  function renderArchitectureDiagram(steps) {
    const container = $("#modal-arch-container");
    if (!container || !steps?.length) return;

    const nodeW = 148;
    const gap = 28;
    const padX = 12;
    const W = padX * 2 + steps.length * nodeW + (steps.length - 1) * gap;
    const H = 86;

    const nodesMarkup = steps
      .map((label, idx) => {
        const x = padX + idx * (nodeW + gap);
        const y = 14;
        const arrow =
          idx < steps.length - 1
            ? `<line x1="${x + nodeW}" y1="${y + 29}" x2="${x + nodeW + gap - 6}" y2="${y + 29}" stroke="var(--accent-signal)" stroke-width="2" />
               <polygon points="${x + nodeW + gap - 7},${y + 24} ${x + nodeW + gap},${y + 29} ${x + nodeW + gap - 7},${y + 34}" fill="var(--accent-signal)" />`
            : "";

        return `
          <rect x="${x}" y="${y}" width="${nodeW}" height="58" rx="10" fill="var(--bg-surface)" stroke="var(--border-strong)" stroke-width="1.5" />
          <text x="${x + 12}" y="${y + 21}" fill="var(--accent-primary)" font-size="10" font-weight="600" font-family="JetBrains Mono, monospace">0${idx + 1}</text>
          <text x="${x + 12}" y="${y + 40}" fill="var(--text-primary)" font-size="11" font-weight="600" font-family="IBM Plex Sans, sans-serif">${escapeHtml(label.length > 21 ? label.slice(0, 20) + "…" : label)}</text>
          ${arrow}
        `;
      })
      .join("");

    const mobileFlowMarkup = steps
      .map(
        (label, idx) => `
      <div class="flex items-center gap-3">
        <span class="size-7 rounded-lg brand-monogram font-mono-num text-[11px] font-bold flex items-center justify-center shrink-0">0${idx + 1}</span>
        <div class="flex-1 rounded-xl px-3.5 py-2.5 surface-card text-xs font-medium text-ink">${escapeHtml(label)}</div>
      </div>`
      )
      .join("");

    container.innerHTML = `
      <div class="sm:hidden space-y-2">${mobileFlowMarkup}</div>
      <div class="hidden sm:block overflow-x-auto">
        <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="min-w-[600px] w-full h-auto" role="img" aria-label="System Architecture Flow">
          ${nodesMarkup}
        </svg>
      </div>`;
  }

  function openProjectModal(projectId, triggerEl) {
    const proj = data.projects.find((p) => p.id === projectId);
    if (!proj) return;
    lastFocusedTrigger = triggerEl || document.activeElement;

    $("#modal-category").textContent = proj.category;
    $("#modal-year").textContent = proj.year;
    $("#modal-metric").textContent = proj.metricBadge;
    $("#modal-title").textContent = proj.title;
    $("#modal-dataset").textContent = proj.dataset;
    $("#modal-problem").textContent = proj.problem;
    $("#modal-approach").innerHTML = proj.approach.map((step) => `<li>${escapeHtml(step)}</li>`).join("");

    renderArchitectureDiagram(proj.architectureSteps);

    $("#modal-outcomes-mobile").innerHTML = proj.outcomes
      .map(
        (o) => `
      <div class="surface-subtle rounded-xl p-3.5 space-y-1">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-medium text-ink">${escapeHtml(o.label)}</span>
          <span class="font-mono-num text-sm font-bold text-emerald-accent shrink-0">${escapeHtml(o.value)}</span>
        </div>
        <p class="text-xs text-muted-ink">${escapeHtml(o.detail)}</p>
      </div>`
      )
      .join("");

    $("#modal-outcomes-body").innerHTML = proj.outcomes
      .map(
        (o) => `
      <tr>
        <td class="px-4 py-3 text-ink font-medium">${escapeHtml(o.label)}</td>
        <td class="px-4 py-3 text-emerald-accent font-semibold">${escapeHtml(o.value)}</td>
        <td class="px-4 py-3 text-muted-ink font-sans">${escapeHtml(o.detail)}</td>
      </tr>`
      )
      .join("");

    $("#modal-stack").innerHTML = proj.stack
      .map((s) => `<span class="px-2.5 py-1 rounded-lg surface-subtle text-xs font-mono-num text-secondary-ink">${escapeHtml(s)}</span>`)
      .join("");

    const linkEntries = [];
    if (proj.links?.demo) linkEntries.push({ label: "Launch Mobile Simulator", href: proj.links.demo, isHashJump: true });
    if (proj.links?.standalone) linkEntries.push({ label: "Open Fullscreen Demo", href: proj.links.standalone });
    if (proj.links?.resume) linkEntries.push({ label: "View Resume PDF", href: proj.links.resume });

    $("#modal-links").innerHTML = linkEntries
      .map(
        (l) => `
      <a
        href="${escapeHtml(l.href)}"
        ${l.isHashJump ? 'data-close-modal-jump="1"' : 'target="_blank" rel="noopener noreferrer"'}
        class="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl btn-olive-primary text-xs font-semibold cursor-pointer"
      >
        <span>${escapeHtml(l.label)}</span>
        <svg class="size-3.5" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M7 17 17 7M7 7h10v10"></path>
        </svg>
      </a>`
      )
      .join("");

    $$('[data-close-modal-jump="1"]', $("#modal-links")).forEach((a) => {
      a.addEventListener("click", () => {
        closeProjectModal();
      });
    });

    const modal = $("#project-modal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.body.style.overflow = "hidden";
    $("#modal-close-btn").focus();
  }

  function closeProjectModal() {
    const modal = $("#project-modal");
    if (modal.classList.contains("hidden")) return;
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.body.style.overflow = "";
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
  }

  function initModalEvents() {
    const modal = $("#project-modal");
    const closeBtn = $("#modal-close-btn");
    if (closeBtn) closeBtn.addEventListener("click", closeProjectModal);
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeProjectModal();
      });
    }

    const certModal = $("#cert-modal");
    const certCloseBtn = $("#cert-modal-close");
    if (certCloseBtn) certCloseBtn.addEventListener("click", closeCertModal);
    if (certModal) {
      certModal.addEventListener("click", (e) => {
        if (e.target === certModal) closeCertModal();
      });
    }

    const certDownloadBtn = $("#cert-download-btn");
    if (certDownloadBtn) {
      certDownloadBtn.addEventListener("click", () => {
        if (activeCert) downloadCertificate(activeCert);
      });
    }

    const certShareBtn = $("#cert-share-btn");
    if (certShareBtn) {
      certShareBtn.addEventListener("click", () => {
        if (activeCert) shareCertificate(activeCert);
      });
    }

    const certCopyBtn = $("#cert-copy-link-btn");
    if (certCopyBtn) {
      certCopyBtn.addEventListener("click", () => {
        if (!activeCert) return;
        copyToClipboard(getCertShareUrl(activeCert), "Certificate link copied to clipboard!");
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeProjectModal();
        closeCertModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
   * Interactive CV Confidence Threshold Explorer
   * ------------------------------------------------------------------------ */
  let activeScenarioId = data.labScenarios[0]?.id;
  let currentThreshold = data.labScenarios[0]?.defaultThreshold || 0.50;

  function computeMetrics(point, scenario) {
    const { tp, fp, fn, tn } = point;
    const total = tp + fp + fn + tn;
    const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
    const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
    const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
    const netValue = tp * scenario.tpValue + fp * scenario.fpValue + fn * scenario.fnValue;
    const flaggedPct = ((tp + fp) / total) * 100;
    return { precision, recall, f1, netValue, flaggedPct };
  }

  function getOptimalPoint(scenario) {
    return scenario.curve.reduce(
      (best, pt) => {
        const m = computeMetrics(pt, scenario);
        return m.netValue > best.netValue ? { point: pt, netValue: m.netValue } : best;
      },
      { point: scenario.curve[0], netValue: -Infinity }
    );
  }

  function findClosestCurvePoint(scenario, threshold) {
    return scenario.curve.reduce((closest, pt) =>
      Math.abs(pt.t - threshold) < Math.abs(closest.t - threshold) ? pt : closest
    );
  }

  function renderLabScenarios() {
    const wrap = $("#lab-scenarios");
    wrap.innerHTML = data.labScenarios
      .map((sc) => {
        const active = sc.id === activeScenarioId;
        return `
        <button
          type="button"
          data-scenario-id="${escapeHtml(sc.id)}"
          aria-pressed="${active}"
          class="lab-scenario-btn shrink-0 min-h-[44px] sm:min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-600 ${
            active
              ? "btn-olive-primary font-semibold"
              : "surface-subtle surface-subtle-hover text-secondary-ink hover:text-ink"
          }"
        >
          ${escapeHtml(sc.name)}
        </button>`;
      })
      .join("");

    $$(".lab-scenario-btn", wrap).forEach((btn) => {
      btn.addEventListener("click", () => {
        activeScenarioId = btn.dataset.scenarioId;
        const sc = data.labScenarios.find((s) => s.id === activeScenarioId);
        currentThreshold = sc.defaultThreshold;
        const slider = $("#threshold-slider");
        if (slider) slider.value = currentThreshold.toFixed(2);
        renderLabScenarios();
        renderLabState();
      });
    });
  }

  function renderLabChart(scenario, activePoint, optimalInfo) {
    const container = $("#lab-value-chart");
    const W = 540;
    const H = 240;
    const pad = { top: 20, right: 44, bottom: 32, left: 56 };
    const cw = W - pad.left - pad.right;
    const ch = H - pad.top - pad.bottom;

    const evaluated = scenario.curve.map((pt) => ({
      t: pt.t,
      ...computeMetrics(pt, scenario),
    }));

    const netVals = evaluated.map((e) => e.netValue);
    const minNet = Math.min(...netVals) * 1.05;
    const maxNet = Math.max(...netVals) * 1.1;
    const netSpan = maxNet - minNet || 1;

    const x = (t) => pad.left + ((t - 0.1) / 0.8) * cw;
    const yNet = (v) => pad.top + (1 - (v - minNet) / netSpan) * ch;
    const yF1 = (f1) => pad.top + (1 - f1) * ch;

    const netPath = evaluated
      .map((e, i) => `${i === 0 ? "M" : "L"}${x(e.t).toFixed(1)},${yNet(e.netValue).toFixed(1)}`)
      .join(" ");
    const f1Path = evaluated
      .map((e, i) => `${i === 0 ? "M" : "L"}${x(e.t).toFixed(1)},${yF1(e.f1).toFixed(1)}`)
      .join(" ");

    const activeX = x(activePoint.t).toFixed(1);
    const activeMetrics = computeMetrics(activePoint, scenario);
    const activeNetY = yNet(activeMetrics.netValue).toFixed(1);
    const activeF1Y = yF1(activeMetrics.f1).toFixed(1);
    const optX = x(optimalInfo.point.t).toFixed(1);

    const yGrid = [0, 0.25, 0.5, 0.75, 1.0]
      .map((ratio) => {
        const val = minNet + netSpan * ratio;
        const py = yNet(val).toFixed(1);
        const kVal = val / 1000;
        const kSign = kVal > 0 ? "+" : kVal < 0 ? "-" : "";
        const kLabel = `${kSign}$${Math.abs(kVal).toFixed(1)}k`;
        return `
          <line x1="${pad.left}" y1="${py}" x2="${W - pad.right}" y2="${py}" stroke="var(--border-strong)" stroke-opacity="0.45" stroke-width="1" />
          <text x="${pad.left - 8}" y="${Number(py) + 3}" text-anchor="end" fill="var(--text-muted)" font-size="10" font-family="JetBrains Mono, monospace">${kLabel}</text>
        `;
      })
      .join("");

    const f1Ticks = [0, 0.5, 1.0]
      .map(
        (v) =>
          `<text x="${W - pad.right + 8}" y="${(yF1(v) + 3).toFixed(1)}" fill="var(--accent-secondary)" font-size="10" font-family="JetBrains Mono, monospace">${v.toFixed(1)}</text>`
      )
      .join("");

    const xTicks = [0.1, 0.3, 0.5, 0.7, 0.9]
      .map(
        (t) =>
          `<text x="${x(t).toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="var(--text-muted)" font-size="10" font-family="JetBrains Mono, monospace">${t.toFixed(1)}</text>`
      )
      .join("");

    const hitTargets = evaluated
      .map(
        (e) => `
      <circle
        cx="${x(e.t).toFixed(1)}"
        cy="${yNet(e.netValue).toFixed(1)}"
        r="14"
        fill="transparent"
        class="lab-chart-hit cursor-pointer"
        data-t="${e.t.toFixed(2)}"
      />`
      )
      .join("");

    container.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="w-full h-auto overflow-visible" role="img" aria-label="Simulated net value and F1 score across confidence cutoffs">
        ${yGrid}
        ${f1Ticks}
        <line x1="${optX}" y1="${pad.top}" x2="${optX}" y2="${H - pad.bottom}" stroke="var(--accent-signal)" stroke-dasharray="3 3" stroke-width="1.6" />
        <text x="${optX}" y="${pad.top - 6}" text-anchor="middle" fill="var(--accent-signal)" font-size="9.5" font-family="JetBrains Mono, monospace">Optimal (${optimalInfo.point.t.toFixed(2)})</text>
        <path d="${f1Path}" fill="none" stroke="var(--accent-secondary)" stroke-width="2.2" stroke-dasharray="5 4" stroke-linecap="round" />
        <path d="${netPath}" fill="none" stroke="var(--accent-primary)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        <line x1="${activeX}" y1="${pad.top}" x2="${activeX}" y2="${H - pad.bottom}" stroke="var(--accent-primary)" stroke-width="1.5" stroke-opacity="0.7" />
        <circle cx="${activeX}" cy="${activeF1Y}" r="4.5" fill="var(--bg-surface)" stroke="var(--accent-secondary)" stroke-width="2.5" />
        <circle cx="${activeX}" cy="${activeNetY}" r="6" fill="var(--accent-primary)" stroke="var(--bg-surface)" stroke-width="2.5" />
        ${hitTargets}
        ${xTicks}
      </svg>`;

    $$(".lab-chart-hit", container).forEach((el) => {
      el.addEventListener("click", () => {
        currentThreshold = parseFloat(el.dataset.t);
        const slider = $("#threshold-slider");
        if (slider) slider.value = currentThreshold.toFixed(2);
        renderLabState();
      });
    });
  }

  function renderLabState() {
    const scenario = data.labScenarios.find((s) => s.id === activeScenarioId);
    if (!scenario) return;

    const pt = findClosestCurvePoint(scenario, currentThreshold);
    const metrics = computeMetrics(pt, scenario);
    const optimal = getOptimalPoint(scenario);

    $("#lab-scenario-title").textContent = scenario.name;
    $("#lab-scenario-auc").textContent = `Sim AUC ${scenario.auc.toFixed(3)}`;
    $("#lab-scenario-subtitle").textContent = scenario.subtitle;
    $("#lab-scenario-desc").textContent = scenario.description;
    $("#threshold-value-label").textContent = pt.t.toFixed(2);

    const netEl = $("#lab-kpi-net");
    netEl.textContent = formatCurrency(metrics.netValue);
    netEl.classList.toggle("text-emerald-accent", metrics.netValue >= 0);
    netEl.classList.toggle("text-rose-400", metrics.netValue < 0);

    $("#lab-kpi-optimal-note").textContent =
      Math.abs(pt.t - optimal.point.t) < 0.01
        ? "Peak simulated cutoff"
        : `Max ${formatCurrency(optimal.netValue)} @ ${optimal.point.t.toFixed(2)}`;

    $("#lab-kpi-precision").textContent = (metrics.precision * 100).toFixed(1) + "%";
    $("#lab-kpi-recall").textContent = (metrics.recall * 100).toFixed(1) + "%";
    $("#lab-kpi-f1").textContent = metrics.f1.toFixed(3);
    $("#lab-kpi-flagged").textContent = `${metrics.flaggedPct.toFixed(1)}% items flagged`;

    $("#cm-unit-legend").textContent = `TP ${formatCurrency(scenario.tpValue)} · FP ${formatCurrency(scenario.fpValue)} · FN ${formatCurrency(scenario.fnValue)}`;
    $("#cm-tp").textContent = pt.tp;
    $("#cm-fp").textContent = pt.fp;
    $("#cm-fn").textContent = pt.fn;
    $("#cm-tn").textContent = pt.tn;
    $("#cm-tp-val").textContent = formatCurrency(pt.tp * scenario.tpValue);
    $("#cm-fp-val").textContent = formatCurrency(pt.fp * scenario.fpValue);
    $("#cm-fn-val").textContent = formatCurrency(pt.fn * scenario.fnValue);

    const maxW = Math.max(...scenario.topSignals.map((f) => f.weight));
    $("#lab-shap-bars").innerHTML = scenario.topSignals
      .map(
        (f) => `
      <div class="space-y-1">
        <div class="flex items-center justify-between text-xs font-mono-num">
          <span class="text-secondary-ink truncate pr-2">${escapeHtml(f.name)}</span>
          <span class="text-ink font-semibold shrink-0">${(f.weight * 100).toFixed(0)}%</span>
        </div>
        <div class="h-2 rounded-full bar-track overflow-hidden">
          <div class="h-full rounded-full bar-accent-fill transition-all duration-300" style="width: ${((f.weight / maxW) * 100).toFixed(1)}%"></div>
        </div>
      </div>`
      )
      .join("");

    renderLabChart(scenario, pt, optimal);
  }

  function initThresholdLab() {
    const slider = $("#threshold-slider");
    const optBtn = $("#btn-optimal-threshold");
    const decBtn = $("#btn-thresh-dec");
    const incBtn = $("#btn-thresh-inc");

    function setThreshold(nextVal) {
      currentThreshold = Math.min(0.90, Math.max(0.10, Math.round(nextVal * 20) / 20));
      if (slider) slider.value = currentThreshold.toFixed(2);
      renderLabState();
    }

    if (slider) {
      slider.value = currentThreshold.toFixed(2);
      slider.addEventListener("input", () => {
        currentThreshold = parseFloat(slider.value);
        renderLabState();
      });
    }
    if (decBtn) decBtn.addEventListener("click", () => setThreshold(currentThreshold - 0.05));
    if (incBtn) incBtn.addEventListener("click", () => setThreshold(currentThreshold + 0.05));
    if (optBtn) {
      optBtn.addEventListener("click", () => {
        const scenario = data.labScenarios.find((s) => s.id === activeScenarioId);
        const optimal = getOptimalPoint(scenario);
        setThreshold(optimal.point.t);
      });
    }
    renderLabScenarios();
    renderLabState();
  }

  /* ------------------------------------------------------------------------
   * Skills, Experience, Education, Certifications, Languages & Contact
   * ------------------------------------------------------------------------ */
  function renderSkills() {
    $("#skills-grid").innerHTML = data.skills
      .map(
        (group, idx) => `
      <article data-reveal="scale" style="--reveal-delay: ${idx * 75}ms" class="surface-card spotlight-card rounded-2xl p-6 flex flex-col justify-between gap-5">
        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2">
            <h3 class="font-display text-lg font-bold text-ink">${escapeHtml(group.domain)}</h3>
            <span class="badge-signal px-2.5 py-0.5 rounded-full text-[11px] font-mono-num font-semibold shrink-0">${escapeHtml(group.focus)}</span>
          </div>
          <p class="text-sm text-muted-ink leading-relaxed">${escapeHtml(group.summary)}</p>
        </div>

        <div class="flex flex-wrap gap-2 pt-3 border-t olive-rule">
          ${group.tags
            .map(
              (tag) =>
                `<span class="px-3 py-1.5 rounded-lg surface-subtle text-xs font-mono-num text-secondary-ink">${escapeHtml(tag)}</span>`
            )
            .join("")}
        </div>
      </article>`
      )
      .join("");
  }

  function renderExperienceAndEducation() {
    $("#experience-list").innerHTML = data.experience
      .map(
        (job, idx) => `
      <article
        data-reveal
        style="--reveal-delay: ${idx * 80}ms"
        class="exp-role-card surface-card spotlight-card rounded-2xl p-6 space-y-3 relative"
      >
        <span
          class="exp-node-dot absolute -left-[25px] sm:-left-[31px] top-7 size-3.5 rounded-full border-2 transition-colors duration-300"
          style="border-color: var(--border-strong); background-color: var(--bg-surface)"
          aria-hidden="true"
        ></span>
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 class="font-display text-lg font-bold text-ink">${escapeHtml(job.role)}</h3>
            <p class="text-sm font-medium text-accent">${escapeHtml(job.company)} · <span class="text-muted-ink font-normal">${escapeHtml(job.location)}</span></p>
          </div>
          <span class="font-mono-num text-xs px-3 py-1 rounded-full surface-subtle text-secondary-ink self-start sm:self-center shrink-0">
            ${escapeHtml(job.period)}
          </span>
        </div>
        <ul class="space-y-2 text-sm text-secondary-ink list-disc pl-5">
          ${job.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}
        </ul>
      </article>`
      )
      .join("");

    $("#education-list").innerHTML = data.education
      .map(
        (edu, idx) => `
      <article data-reveal="scale" style="--reveal-delay: ${idx * 90}ms" class="surface-card spotlight-card rounded-2xl p-5 space-y-2">
        <span class="font-mono-num text-xs text-signal font-semibold">${escapeHtml(edu.year)}</span>
        <h4 class="font-display text-base font-bold text-ink leading-snug">${escapeHtml(edu.degree)}</h4>
        <p class="text-sm font-medium text-secondary-ink">${escapeHtml(edu.school)}</p>
        <p class="text-xs text-muted-ink leading-relaxed">${escapeHtml(edu.focus)}</p>
      </article>`
      )
      .join("");
  }

  let activeCert = null;
  let lastFocusedCertTrigger = null;

  function getCertShareUrl(cert) {
    if (!cert || !cert.url) return "https://inshalazeem.github.io/#credentials";
    if (window.location.origin && window.location.origin.startsWith("http")) {
      return new URL(cert.url, window.location.href).href;
    }
    return "https://inshalazeem.github.io/" + cert.url.replace(/^\.\//, "");
  }

  function triggerBlobDownload(href, fileName) {
    const a = document.createElement("a");
    a.href = href;
    a.download = fileName;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  async function downloadCertificate(cert) {
    if (!cert || !cert.url) return;
    const fileName = cert.fileName || (cert.title + " Certificate.pdf");
    try {
      if (window.location.protocol !== "file:") {
        const res = await fetch(cert.url);
        if (res.ok) {
          const blob = await res.blob();
          const objectUrl = URL.createObjectURL(blob);
          triggerBlobDownload(objectUrl, fileName);
          setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
          showToast("Downloading " + fileName);
          return;
        }
      }
    } catch {
      // Fall back to direct download link
    }
    triggerBlobDownload(cert.url, fileName);
    showToast("Downloading " + fileName);
  }

  async function shareCertificate(cert) {
    if (!cert || !cert.url) return;
    const shareUrl = getCertShareUrl(cert);
    const shareTitle = `${cert.title} Certificate — ${data.profile.name}`;
    const shareText = `Check out ${data.profile.name}'s ${cert.title} certificate from ${cert.issuer}: ${shareUrl}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: shareTitle, text: shareText, url: shareUrl });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    copyToClipboard(shareUrl, "Certificate link copied to clipboard!");
  }

  function openCertModal(cert, triggerEl) {
    if (!cert || !cert.url) return;
    activeCert = cert;
    lastFocusedCertTrigger = triggerEl || document.activeElement;

    $("#cert-modal-category").textContent = cert.category;
    $("#cert-modal-title").textContent = cert.title;
    $("#cert-modal-meta").textContent = cert.issuedDate
      ? `Issued by ${cert.issuer} · ${cert.issuedDate}`
      : `Issued by ${cert.issuer}`;
    $("#cert-modal-file").textContent = cert.fileName || cert.url.replace(/^\.\//, "");
    $("#cert-modal-id").textContent = cert.credentialNo || "Verified";

    const shareUrl = getCertShareUrl(cert);
    const msg = `${data.profile.name} — ${cert.title} Certificate (${cert.issuer}): ${shareUrl}`;
    const waLink = $("#cert-whatsapp-link");
    const mailLink = $("#cert-email-link");
    if (waLink) waLink.href = "https://wa.me/?text=" + encodeURIComponent(msg);
    if (mailLink) {
      mailLink.href =
        "mailto:?subject=" +
        encodeURIComponent(`${data.profile.name} — ${cert.title} Certificate`) +
        "&body=" +
        encodeURIComponent(msg);
    }

    const modal = $("#cert-modal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.body.style.overflow = "hidden";
    $("#cert-download-btn").focus();
  }

  function closeCertModal() {
    const modal = $("#cert-modal");
    if (!modal || modal.classList.contains("hidden")) return;
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.body.style.overflow = "";
    activeCert = null;
    if (lastFocusedCertTrigger && typeof lastFocusedCertTrigger.focus === "function") {
      lastFocusedCertTrigger.focus();
    }
  }

  function renderCredentials() {
    const grid = $("#certifications-grid");
    grid.innerHTML = data.certifications
      .map((cert, idx) => {
        const hasUrl = Boolean(cert.url);
        const tag = hasUrl ? "button" : "article";
        const btnAttrs = hasUrl
          ? `type="button" data-cert-idx="${idx}" aria-label="Download or share ${escapeHtml(cert.title)} certificate"`
          : "";
        const cardClasses = hasUrl
          ? "surface-card surface-card-interactive spotlight-card rounded-2xl p-5 flex flex-col justify-between gap-3 text-left w-full cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-500"
          : "surface-card spotlight-card rounded-2xl p-5 flex flex-col justify-between gap-3 text-left";
        const footerLink = hasUrl
          ? `<div class="pt-2 border-t olive-rule flex items-center justify-between text-[11px] font-mono-num text-accent font-semibold">
               <span>Download or Share</span>
               <svg class="size-3.5 transition-transform group-hover:scale-110" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                 <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                 <polyline points="7 10 12 15 17 10"></polyline>
                 <line x1="12" y1="15" x2="12" y2="3"></line>
               </svg>
             </div>`
          : "";

        return `
      <${tag} ${btnAttrs} data-reveal="scale" style="--reveal-delay: ${idx * 65}ms" class="${cardClasses}">
        <div class="space-y-3 w-full">
          <div class="flex items-center justify-between gap-2">
            <span class="badge-accent px-2.5 py-0.5 rounded-full text-[11px] font-mono-num font-semibold">${escapeHtml(cert.category)}</span>
            <svg class="size-4 text-emerald-accent shrink-0" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="8" r="6"></circle>
              <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"></path>
            </svg>
          </div>
          <div>
            <h3 class="font-display text-base font-bold text-ink ${hasUrl ? "group-hover:text-accent transition-colors" : ""}">${escapeHtml(cert.title)}</h3>
            <p class="text-xs font-mono-num text-muted-ink mt-0.5">Issued by ${escapeHtml(cert.issuer)}</p>
          </div>
        </div>
        ${footerLink}
      </${tag}>`;
      })
      .join("");

    $$("[data-cert-idx]", grid).forEach((btn) => {
      btn.addEventListener("click", () => {
        const cert = data.certifications[Number(btn.dataset.certIdx)];
        if (cert) openCertModal(cert, btn);
      });
    });

    $("#languages-list").innerHTML = data.languages
      .map(
        (lang) => `
      <div class="surface-subtle rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs">
        <span class="font-semibold text-ink">${escapeHtml(lang.name)}</span>
        <span class="font-mono-num text-accent">${escapeHtml(lang.level)}</span>
      </div>`
      )
      .join("");
  }

  function initContactForm() {
    const form = $("#contact-form");
    const feedback = $("#form-feedback");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#input-name").value.trim();
      const email = $("#input-email").value.trim();
      const topic = $("#input-topic").value;
      const message = $("#input-message").value.trim();

      if (!name || !email || !email.includes("@") || !message) {
        feedback.textContent = "Please enter your name, a valid email address, and a brief message.";
        feedback.className = "text-xs font-medium text-rose-400";
        return;
      }

      const subject = encodeURIComponent(`[Portfolio Inquiry: ${topic}] from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`);
      const mailtoUrl = `mailto:${data.profile.email}?subject=${subject}&body=${body}`;

      feedback.textContent = "Opening your default email client with a pre-filled draft...";
      feedback.className = "text-xs font-medium text-emerald-accent";
      showToast("Draft prepared for " + data.profile.email);
      window.location.href = mailtoUrl;
    });
  }

  function initOffscreenAnimationPause() {
    const marqueeTrack = $("#metrics-marquee");
    const marqueeWrap = marqueeTrack ? marqueeTrack.closest(".marquee-wrap") : null;
    const statusDots = $$(".status-dot");
    let gameOpen = false;

    const visibilityMap = new WeakMap();
    const syncPauseState = (el) => {
      if (!el) return;
      const inView = visibilityMap.has(el) ? visibilityMap.get(el) : true;
      el.classList.toggle("is-offscreen", !inView || document.hidden || gameOpen);
    };

    const syncAll = () => {
      if (marqueeTrack) syncPauseState(marqueeTrack);
      statusDots.forEach(syncPauseState);
    };

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const target = entry.target === marqueeWrap ? marqueeTrack : entry.target;
            if (target) {
              visibilityMap.set(target, entry.isIntersecting);
              syncPauseState(target);
            }
          });
        },
        { threshold: 0.01 }
      );
      if (marqueeWrap && marqueeTrack) io.observe(marqueeWrap);
      statusDots.forEach((dot) => io.observe(dot));
    }

    document.addEventListener("visibilitychange", syncAll);
    window.addEventListener("botgame:state", (e) => {
      gameOpen = Boolean(e && e.detail && e.detail.open);
      syncAll();
    });
  }

  function initMobilePhoneShowcase() {
    const iframe = $("#invoflow-iframe");
    const tabsWrap = $("#phone-screen-tabs");
    const resetBtn = $("#phone-reset-btn");
    const fileWarning = $("#phone-file-warning");
    if (!iframe) return;

    if (window.location.protocol === "file:" && fileWarning) {
      fileWarning.classList.remove("hidden");
      fileWarning.classList.add("flex");
    }

    function syncTabButtons(activeTab) {
      if (!tabsWrap) return;
      $$(".phone-tab-btn", tabsWrap).forEach((btn) => {
        const isMatch = btn.dataset.phoneTab === activeTab;
        btn.classList.toggle("btn-olive-primary", isMatch);
        btn.classList.toggle("font-semibold", isMatch);
        btn.classList.toggle("surface-subtle", !isMatch);
        btn.classList.toggle("surface-subtle-hover", !isMatch);
        btn.classList.toggle("text-secondary-ink", !isMatch);
        btn.classList.toggle("font-medium", !isMatch);
      });
    }

    if (tabsWrap) {
      $$(".phone-tab-btn", tabsWrap).forEach((btn) => {
        btn.addEventListener("click", () => {
          const tab = btn.dataset.phoneTab;
          if (!tab) return;
          syncTabButtons(tab);
          try {
            if (iframe.contentWindow) {
              iframe.contentWindow.location.hash = "#" + tab;
              return;
            }
          } catch (e) {}
          iframe.src = "./invoflow-app/index.html#" + tab;
        });
      });
    }

    iframe.addEventListener("load", () => {
      try {
        const win = iframe.contentWindow;
        if (!win) return;
        const syncFromIframe = () => {
          const h = (win.location.hash || "#dashboard").replace(/^#/, "").split("&")[0];
          if (h) syncTabButtons(h);
        };
        win.addEventListener("hashchange", syncFromIframe);
        syncFromIframe();
      } catch (e) {}
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", async () => {
        try {
          localStorage.removeItem("ledgerflow_workspace_v1");
          localStorage.removeItem("ledgerflow_ui_theme");
          localStorage.removeItem("ledgerflow_theme");
          localStorage.removeItem("invoflow_app_icon");
        } catch (e) {}
        try {
          if (window.indexedDB) {
            await new Promise((resolve) => {
              const req = window.indexedDB.deleteDatabase("ledgerflow_db");
              req.onsuccess = resolve;
              req.onerror = resolve;
              req.onblocked = resolve;
            });
          }
        } catch (e) {}
        syncTabButtons("dashboard");
        iframe.src = "./invoflow-app/index.html#dashboard";
        showToast("Invoflow demo data reset to sample catalog");
      });
    }
  }

  /* ------------------------------------------------------------------------
   * Initialize Portfolio & Scroll Engine
   * ------------------------------------------------------------------------ */
  initThemeAndNav();
  renderProfile();
  renderMarqueeAndImpact();
  renderPipelineStages();
  renderHeroTelemetry();
  initLossSurfaceCanvas();
  renderFilters();
  renderProjectsGrid();
  initMobilePhoneShowcase();
  initModalEvents();
  initThresholdLab();
  renderSkills();
  renderExperienceAndEducation();
  renderCredentials();
  initContactForm();
  attachSpotlightListeners(document);
  observeReveals(document);
  initScrollChoreography();
  initOffscreenAnimationPause();
})();
