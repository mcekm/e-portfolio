// Shared Shell for Karim Elgedawy's ENG60204 E-Portfolio
// - Responsive single-tree <header class="site-header"> navbar (modern-web-guidance: navbar)
// - ISO 5457 Engineering Drawing Title-Block Footer (.iso-footer)
// - Native <dialog id="evidenceDialog" closedby="any"> light-dismiss modal + Safari fallback
// - Interactive 2D Buoyancy-Driven Thermal Plume & Potential-Flow Streamline Canvas (#cfdCanvas)

(function () {
  "use strict";

  // MANDATORY (modern-web-guidance: navbar): Conditionally load popover polyfill only when unsupported
  if (typeof HTMLElement !== "undefined" && !Object.hasOwn(HTMLElement.prototype, "popover")) {
    import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(function () {});
  }

  const NAV_ITEMS = [
    { num: "01", label: "Home", href: "index.html" },
    { num: "02", label: "Profile & SWOT", href: "about.html" },
    { num: "03", label: "PO Attainment", href: "po-attainment.html" },
    { num: "04", label: "PO Evaluation", href: "po-evaluation.html" },
    { num: "05", label: "Creative Resume", href: "creative-resume.html" }
  ];

  function getCurrentPageFile() {
    const raw = (window.location.pathname || "").split("/").pop();
    if (!raw || raw === "") return "index.html";
    return raw.toLowerCase();
  }

  // --------------------------------------------------------------------------
  // 1. Mount Shared Responsive Navbar into #site-header-mount
  // --------------------------------------------------------------------------
  function mountHeader() {
    const mount = document.getElementById("site-header-mount");
    if (!mount) return;

    const current = getCurrentPageFile();

    const linksMarkup = NAV_ITEMS.map(function (item) {
      const isCurrent = item.href.toLowerCase() === current;
      const ariaCurrent = isCurrent ? ' aria-current="page"' : "";
      return (
        '<li><a href="' +
        item.href +
        '"' +
        ariaCurrent +
        '><span class="nav-num">' +
        item.num +
        "</span><span>" +
        item.label +
        "</span></a></li>"
      );
    }).join("");

    const mainEl = document.querySelector("main");
    let skipTarget = "main-content";
    if (mainEl) {
      if (mainEl.id) {
        skipTarget = mainEl.id;
      } else {
        mainEl.id = skipTarget;
      }
    }

    mount.innerHTML =
      '<a class="skip-link" href="#' + skipTarget + '">Skip to main content</a>' +
      '<header class="site-header" id="siteHeader">' +
      '  <div class="header-inner" id="headerInner">' +
      '    <a class="site-logo" href="index.html">' +
      '      <span class="site-logo__mark">KE</span>' +
      '      <span class="site-logo__name">Karim Elgedawy</span>' +
      '      <span class="site-logo__code">ENG60204 · 0367306</span>' +
      "    </a>" +
      '    <nav class="site-nav" aria-label="Primary">' +
      '      <button class="menu-button" type="button" popovertarget="site-menu" popovertargetaction="toggle" aria-controls="site-menu">' +
      '        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">' +
      '          <line x1="2" y1="4" x2="14" y2="4"></line>' +
      '          <line x1="2" y1="8" x2="14" y2="8"></line>' +
      '          <line x1="2" y1="12" x2="14" y2="12"></line>' +
      "        </svg>" +
      "        <span>Index</span>" +
      "      </button>" +
      '      <ul id="site-menu" class="site-menu" popover="auto">' +
      linksMarkup +
      "      </ul>" +
      "    </nav>" +
      "  </div>" +
      "</header>";

    const header = document.getElementById("siteHeader");
    const inner = document.getElementById("headerInner");
    const menu = document.getElementById("site-menu");
    if (!header || !inner || !menu) return;

    let lastCollapsedWidth = -1;
    let rafId = 0;

    function isMenuOpen() {
      try {
        return menu.matches(":popover-open") || menu.classList.contains(":popover-open");
      } catch (e) {
        return menu.classList.contains(":popover-open");
      }
    }

    function syncNavbarLayout(force) {
      const currentWidth = header.clientWidth;
      const isCurrentlyWide = header.classList.contains("is-wide");

      // Avoid layout thrashing: when collapsed, only re-measure if header grew (or forced)
      if (!force && !isCurrentlyWide && lastCollapsedWidth > 0 && currentWidth <= lastCollapsedWidth) {
        return;
      }

      const wasOpen = !isCurrentlyWide && isMenuOpen();

      header.classList.add("is-measuring");
      header.classList.add("is-wide");
      menu.removeAttribute("popover");

      const fits = inner.scrollWidth <= inner.clientWidth + 1;

      if (fits) {
        lastCollapsedWidth = -1;
      } else {
        header.classList.remove("is-wide");
        menu.setAttribute("popover", "auto");
        lastCollapsedWidth = currentWidth;
        if (wasOpen && typeof menu.showPopover === "function") {
          try {
            menu.showPopover();
          } catch (e) {
            // Ignore if popover cannot be re-opened
          }
        }
      }

      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(function () {
        header.classList.remove("is-measuring");
      });
    }

    // Initial measurement
    syncNavbarLayout(true);

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(function () {
        syncNavbarLayout(false);
      });
      ro.observe(header);
      ro.observe(menu);
    } else {
      window.addEventListener("resize", function () {
        syncNavbarLayout(true);
      });
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        syncNavbarLayout(true);
      });
    }
  }

  // --------------------------------------------------------------------------
  // 2. Mount Shared ISO 5457 Engineering Drawing Title-Block Footer
  // --------------------------------------------------------------------------
  function mountFooter() {
    const mount = document.getElementById("site-footer-mount");
    if (!mount) return;

    const student = (window.PORTFOLIO_DATA && window.PORTFOLIO_DATA.student) || {
      fullName: "Karim Samir Abdelkader Mohamed Elgedawy",
      studentId: "0367306",
      programme: "Bachelor of Mechanical Engineering with Honours",
      institution: "Taylor's University, Malaysia (Washington Accord Accredited)",
      moduleCode: "ENG60204",
      moduleName: "Professional Engineers and Society",
      lecturer: "Ir. Ts. Dr. Nagentrau Muniandy",
      submissionDate: "29 November 2026"
    };

    const current = getCurrentPageFile();
    const sheetIdx = Math.max(
      1,
      NAV_ITEMS.findIndex(function (n) {
        return n.href.toLowerCase() === current;
      }) + 1
    );
    const sheetLabel = "SHEET 0" + sheetIdx + " / 05";

    const footerLinks = NAV_ITEMS.map(function (item) {
      return '<a href="' + item.href + '">' + item.num + " " + item.label + "</a>";
    }).join("");

    mount.innerHTML =
      '<footer class="iso-footer" aria-label="Engineering Drawing Title Block">' +
      '  <div class="container">' +
      '    <div class="iso-titleblock">' +
      '      <div class="iso-titleblock__top">' +
      '        <div class="iso-cell">' +
      '          <span class="iso-cell__label">Document Title</span>' +
      '          <span class="iso-cell__val">' +
      student.moduleCode +
      " — " +
      student.moduleName +
      " E-Portfolio</span>" +
      "        </div>" +
      '        <div class="iso-cell">' +
      '          <span class="iso-cell__label">Prepared By</span>' +
      '          <span class="iso-cell__val">' +
      student.fullName +
      "</span>" +
      "        </div>" +
      '        <div class="iso-cell">' +
      '          <span class="iso-cell__label">Assessor / Lecturer</span>' +
      '          <span class="iso-cell__val">' +
      student.lecturer +
      "</span>" +
      "        </div>" +
      '        <div class="iso-cell">' +
      '          <span class="iso-cell__label">Institution</span>' +
      '          <span class="iso-cell__val">Taylor\'s University · School of Engineering</span>' +
      "        </div>" +
      "      </div>" +
      '      <div class="iso-titleblock__bottom">' +
      '        <div class="iso-cell">' +
      '          <span class="iso-cell__label">Drawing No.</span>' +
      '          <span class="iso-cell__val iso-cell__val--mono">DWG NO: TU-ENG60204-0367306</span>' +
      "        </div>" +
      '        <div class="iso-cell">' +
      '          <span class="iso-cell__label">Date of Issue</span>' +
      '          <span class="iso-cell__val iso-cell__val--mono">DATE: 29 NOV 2026</span>' +
      "        </div>" +
      '        <div class="iso-cell">' +
      '          <span class="iso-cell__label">Revision / Scale</span>' +
      '          <span class="iso-cell__val iso-cell__val--mono">REV 2.0 · SCALE 1:1</span>' +
      "        </div>" +
      '        <div class="iso-cell">' +
      '          <span class="iso-cell__label">Sheet Index</span>' +
      '          <span class="iso-cell__val iso-cell__val--mono">' +
      sheetLabel +
      "</span>" +
      "        </div>" +
      "      </div>" +
      "    </div>" +
      '    <div class="iso-footer__nav">' +
      '      <span>ISO 5457 MONOGRAPH FORMAT · WASHINGTON ACCORD HONOURS TRACK · ALL DATA VERIFIED</span>' +
      '      <nav class="iso-footer__links" aria-label="Footer navigation">' +
      footerLinks +
      "      </nav>" +
      "    </div>" +
      "  </div>" +
      "</footer>";
  }

  // --------------------------------------------------------------------------
  // 3. Shared Native Light-Dismiss Evidence Modal (<dialog id="evidenceDialog">)
  // --------------------------------------------------------------------------
  function ensureEvidenceDialog() {
    let dialog = document.getElementById("evidenceDialog");
    if (dialog) return dialog;

    dialog = document.createElement("dialog");
    dialog.id = "evidenceDialog";
    dialog.className = "ev-dialog";
    dialog.setAttribute("closedby", "any");
    dialog.setAttribute("aria-labelledby", "dialogTitle");

    dialog.innerHTML =
      '<div class="ev-dialog__shell">' +
      '  <div class="ev-dialog__head">' +
      '    <div class="ev-dialog__meta">' +
      '      <span class="fig-label" id="dialogCode">APPENDIX</span>' +
      '      <h2 class="ev-dialog__title" id="dialogTitle">Evidence Plate</h2>' +
      '      <p class="ev-dialog__subtitle" id="dialogSubtitle"></p>' +
      "    </div>" +
      '    <form method="dialog">' +
      '      <button type="submit" class="ev-dialog__close" aria-label="Close evidence plate">ESC · CLOSE</button>' +
      "    </form>" +
      "  </div>" +
      '  <div class="ev-dialog__body">' +
      '    <img id="dialogImg" class="ev-dialog__img" src="" alt="">' +
      "  </div>" +
      '  <div class="ev-dialog__foot">' +
      '    <span id="dialogType">VERIFIED RECORD</span>' +
      '    <a id="dialogPdfLink" class="btn btn-secondary" href="#" target="_blank" rel="noopener" hidden>Open Original PDF ↗</a>' +
      "  </div>" +
      "</div>";

    document.body.appendChild(dialog);

    // MANDATORY (modern-web-guidance: light-dismiss-a-dialog): Safari fallback when closedBy is unsupported
    if (typeof HTMLDialogElement !== "undefined" && !("closedBy" in HTMLDialogElement.prototype)) {
      dialog.addEventListener("click", function (event) {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isDialogContent =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (isDialogContent) return;
        dialog.close();
      });
    }

    return dialog;
  }

  window.openEvidenceModal = function (evOrId) {
    let ev = evOrId;
    if (typeof evOrId === "string" && window.PORTFOLIO_DATA && window.PORTFOLIO_DATA.evidences) {
      ev = window.PORTFOLIO_DATA.evidences[evOrId];
    }
    if (!ev) return;

    const dialog = ensureEvidenceDialog();
    const codeEl = document.getElementById("dialogCode");
    const titleEl = document.getElementById("dialogTitle");
    const subEl = document.getElementById("dialogSubtitle");
    const imgEl = document.getElementById("dialogImg");
    const typeEl = document.getElementById("dialogType");
    const pdfEl = document.getElementById("dialogPdfLink");

    if (codeEl) codeEl.textContent = (ev.code || "PLATE") + (ev.type ? " · " + ev.type.toUpperCase() : "");
    if (titleEl) titleEl.textContent = ev.title || "Verified Evidence";
    if (subEl) subEl.textContent = ev.subtitle || "";
    if (imgEl) {
      imgEl.src = ev.img || "";
      imgEl.alt = ev.title || "Evidence document";
    }
    if (typeEl) {
      typeEl.textContent = "VERIFIED RECORD · CLICK OUTSIDE OR PRESS ESC TO DISMISS";
    }
    if (pdfEl) {
      if (ev.pdf) {
        pdfEl.href = ev.pdf;
        pdfEl.hidden = false;
      } else {
        pdfEl.href = "#";
        pdfEl.hidden = true;
      }
    }

    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  };

  // --------------------------------------------------------------------------
  // 4. Interactive 2-Mode FYP Thermal Flow Canvas (#cfdCanvas)
  //    Mode "fyp": Stepped Aluminum Heatsink + Multi-Inlet Solar Chimney
  //    Mode "baseline": Uncooled Baseline PV Panel (Trapped Heat Pocket)
  // --------------------------------------------------------------------------
  function initCfdCanvas() {
    const canvas = document.getElementById("cfdCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Palette — Swiss ISO technical drafting on white plate
    const COL_PAPER = "#ffffff";
    const COL_GRID = "#ece7dc";
    const COL_RULE = "#d8d2c6";
    const COL_INK = "#15181c";
    const COL_INK_MUTED = "#4b525c";
    const COL_INK_FAINT = "#6c737d";
    const COL_AL_FILL = "#d8dde3";
    const COL_AL_HI = "#eef1f5";
    const COL_WALL_FILL = "#efece4";

    const RGB_COBALT = [27, 77, 122];     // #1b4d7a — cool ambient inflow
    const RGB_AMBER = [214, 130, 28];     // #d6821c — active heating zone
    const RGB_VERMILION = [200, 62, 29];  // #c83e1d — buoyant warm exhaust / trapped heat

    const READOUT_COPY = {
      fyp: "MODE: FYP DESIGN — Cool air enters main & secondary inlets, flows across stepped aluminum fins, and carries heat away by natural buoyancy.",
      baseline: "MODE: UNCOOLED BASELINE — Heat traps beneath the solar panel with weak natural air movement, raising panel operating temperature."
    };

    const modeButtons = Array.prototype.slice.call(document.querySelectorAll("[data-cfd-mode]"));
    const readoutEl = document.getElementById("cfdModeReadout");

    let activeMode = "fyp";
    let modeMix = 1;           // 0 = baseline, 1 = fyp
    let transitionStartMix = 1;
    let transitionTargetMix = 1;
    let transitionElapsed = 1;
    const TRANSITION_DURATION = 0.45; // seconds

    let width = 920;
    let height = 380;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = { active: false, x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    let flowPhase = 0;

    function clamp(v, lo, hi) {
      return v < lo ? lo : v > hi ? hi : v;
    }

    function lerp(a, b, t) {
      return a + (b - a) * t;
    }

    function smoothstep(edge0, edge1, x) {
      const t = clamp((x - edge0) / Math.max(1e-6, edge1 - edge0), 0, 1);
      return t * t * (3 - 2 * t);
    }

    // 3-stop perceptual thermal ramp: cobalt -> warm amber -> vermilion
    function thermalColor(t, alpha) {
      const c = clamp(Number.isFinite(t) ? t : 0, 0, 1);
      const a = clamp(Number.isFinite(alpha) ? alpha : 1, 0, 1);
      let r, g, b;
      if (c < 0.54) {
        const u = c / 0.54;
        r = Math.round(lerp(RGB_COBALT[0], RGB_AMBER[0], u));
        g = Math.round(lerp(RGB_COBALT[1], RGB_AMBER[1], u));
        b = Math.round(lerp(RGB_COBALT[2], RGB_AMBER[2], u));
      } else {
        const u = (c - 0.54) / 0.46;
        r = Math.round(lerp(RGB_AMBER[0], RGB_VERMILION[0], u));
        g = Math.round(lerp(RGB_AMBER[1], RGB_VERMILION[1], u));
        b = Math.round(lerp(RGB_AMBER[2], RGB_VERMILION[2], u));
      }
      return "rgba(" + r + "," + g + "," + b + "," + a.toFixed(3) + ")";
    }

    function syncModeUi() {
      for (let i = 0; i < modeButtons.length; i++) {
        const btn = modeButtons[i];
        const m = (btn.getAttribute("data-cfd-mode") || "").toLowerCase();
        const isCurrent = m === activeMode;
        btn.setAttribute("aria-pressed", isCurrent ? "true" : "false");
        btn.classList.toggle("is-active", isCurrent);
      }
      if (readoutEl) {
        readoutEl.textContent = READOUT_COPY[activeMode] || READOUT_COPY.fyp;
      }
    }

    function setMode(nextMode) {
      const normalized = nextMode === "baseline" ? "baseline" : "fyp";
      if (normalized === activeMode && Math.abs(modeMix - (normalized === "fyp" ? 1 : 0)) < 0.001) {
        syncModeUi();
        return;
      }
      activeMode = normalized;
      const target = activeMode === "fyp" ? 1 : 0;
      syncModeUi();

      if (reducedMotion) {
        modeMix = target;
        transitionStartMix = target;
        transitionTargetMix = target;
        transitionElapsed = TRANSITION_DURATION;
        drawFrame(0);
      } else {
        transitionStartMix = modeMix;
        transitionTargetMix = target;
        transitionElapsed = 0;
      }
    }

    for (let i = 0; i < modeButtons.length; i++) {
      modeButtons[i].addEventListener("click", function () {
        const requested = (this.getAttribute("data-cfd-mode") || "").toLowerCase();
        if (requested === "fyp" || requested === "baseline") {
          setMode(requested);
        }
      });
    }

    // Initialize default button states and readout
    syncModeUi();

    // Geometry helper computed fresh per frame for responsive sizing
    function buildGeometry() {
      const compact = width < 580;
      const cx = width * (compact ? 0.45 : 0.465);
      const cy = height * 0.475;
      const angle = -0.34; // ~19.5 deg inclined PV module (lower-left to upper-right)
      const tx = Math.cos(angle);
      const ty = Math.sin(angle);
      // Normal pointing into the underside duct (down-right)
      const nx = -Math.sin(angle);
      const ny = Math.cos(angle);

      const panelLen = clamp(Math.min(width * (compact ? 0.48 : 0.45), height * 1.15), 145, 460);
      const pvThick = clamp(panelLen * 0.032, 9, 13.5);
      const ductH = clamp(height * 0.185, 42, 72);
      const wallThick = clamp(panelLen * 0.017, 5, 7.5);
      const scale = clamp(width / 920, 0.58, 1.08);

      function toWorld(sFrac, nPx) {
        return {
          x: cx + sFrac * panelLen * tx + nPx * nx,
          y: cy + sFrac * panelLen * ty + nPx * ny
        };
      }

      function toLocal(wx, wy) {
        const dx = wx - cx;
        const dy = wy - cy;
        const sPx = dx * tx + dy * ty;
        const nPx = dx * nx + dy * ny;
        return {
          sFrac: sPx / Math.max(panelLen, 1),
          nPx: nPx
        };
      }

      return {
        compact: compact,
        cx: cx,
        cy: cy,
        angle: angle,
        tx: tx,
        ty: ty,
        nx: nx,
        ny: ny,
        panelLen: panelLen,
        pvThick: pvThick,
        ductH: ductH,
        wallThick: wallThick,
        scale: scale,
        toWorld: toWorld,
        toLocal: toLocal
      };
    }

    // Smooth Catmull-Rom interpolation across waypoints with bounded pointer deflection
    function sampleStreamline(waypoints, samplesPerSeg, g) {
      if (!waypoints || waypoints.length < 2) return [];
      const n = waypoints.length;
      const pts = [];
      const px = pointer.x * width;
      const py = pointer.y * height;
      const deflectRadius = Math.max(54, width * 0.082);
      const sigma2 = deflectRadius * deflectRadius * 0.34;

      for (let i = 0; i < n - 1; i++) {
        const p0 = waypoints[Math.max(0, i - 1)];
        const p1 = waypoints[i];
        const p2 = waypoints[i + 1];
        const p3 = waypoints[Math.min(n - 1, i + 2)];
        const steps = i === n - 2 ? samplesPerSeg : samplesPerSeg;
        for (let k = 0; k < steps; k++) {
          const t = k / steps;
          const t2 = t * t;
          const t3 = t2 * t;

          let x =
            0.5 *
            (2 * p1.x +
              (-p0.x + p2.x) * t +
              (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
              (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
          let y =
            0.5 *
            (2 * p1.y +
              (-p0.y + p2.y) * t +
              (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
              (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
          const theta = clamp(lerp(p1.theta, p2.theta, t), 0, 1);
          const speed = lerp(p1.speed || 1, p2.speed || 1, t);

          if (pointer.active) {
            const dx = x - px;
            const dy = y - py;
            const r2 = dx * dx + dy * dy;
            if (r2 < deflectRadius * deflectRadius * 2.2) {
              const w = Math.exp(-r2 / sigma2);
              const dist = Math.sqrt(r2 + 28);
              const push = w * 13 * g.scale;
              x += (dx / dist) * push;
              y += (dy / dist) * push;
            }
          }

          pts.push({ x: x, y: y, theta: theta, speed: speed, cumLen: 0 });
        }
      }

      // Add final endpoint
      const last = waypoints[n - 1];
      let lx = last.x;
      let ly = last.y;
      if (pointer.active) {
        const dx = lx - px;
        const dy = ly - py;
        const r2 = dx * dx + dy * dy;
        const w = Math.exp(-r2 / sigma2);
        const dist = Math.sqrt(r2 + 28);
        const push = w * 13 * g.scale;
        lx += (dx / dist) * push;
        ly += (dy / dist) * push;
      }
      pts.push({ x: lx, y: ly, theta: clamp(last.theta, 0, 1), speed: last.speed || 1, cumLen: 0 });

      // Compute cumulative arc length for smooth tracer placement
      let total = 0;
      for (let j = 1; j < pts.length; j++) {
        total += Math.hypot(pts[j].x - pts[j - 1].x, pts[j].y - pts[j - 1].y);
        pts[j].cumLen = total;
      }

      return pts;
    }

    function drawArrowhead(x, y, ang, size, fillStyle) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.fillStyle = fillStyle;
      ctx.beginPath();
      ctx.moveTo(size * 1.15, 0);
      ctx.lineTo(-size * 0.72, -size * 0.56);
      ctx.lineTo(-size * 0.42, 0);
      ctx.lineTo(-size * 0.72, size * 0.56);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function renderStreamline(pts, opts, tPhase) {
      if (!pts || pts.length < 3) return;
      const alphaScale = clamp(opts.alpha, 0, 1);
      if (alphaScale <= 0.01) return;

      const lineW = opts.lineWidth || 1.5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = lineW;

      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1];
        const p1 = pts[i];
        // Subtle fade at very start and very end so lines emerge and dissipate cleanly
        const frac = i / (pts.length - 1);
        const edgeFade = smoothstep(0, 0.08, frac) * (1 - smoothstep(0.90, 1.0, frac));
        const segAlpha = alphaScale * (0.28 + 0.72 * edgeFade);
        ctx.strokeStyle = thermalColor(p1.theta, segAlpha);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }

      // Gliding directional arrowheads along streamline (accelerated by buoyancy)
      const totalLen = pts[pts.length - 1].cumLen;
      if (totalLen < 24 || !opts.tracerCount) return;

      const count = opts.tracerCount;
      const speedMul = opts.tracerSpeed || 1;
      const phaseBase = Number.isFinite(tPhase) ? tPhase : 0;

      for (let c = 0; c < count; c++) {
        let u = (phaseBase * 0.036 * speedMul + opts.phaseOffset + c / count) % 1;
        if (u < 0) u += 1;
        // Slight buoyancy acceleration mapping (moves faster in upper/exit section when accelerated)
        const accel = opts.buoyancyAccel ? Math.pow(u, 0.86) : u;
        const targetDist = accel * totalLen;

        // Find enclosing segment safely
        let idx = 1;
        while (idx < pts.length - 1 && pts[idx].cumLen < targetDist) {
          idx++;
        }
        const a = pts[Math.max(0, idx - 1)];
        const b = pts[Math.min(pts.length - 1, idx)];
        if (!a || !b) continue;

        const segLen = Math.max(1e-5, b.cumLen - a.cumLen);
        const f = clamp((targetDist - a.cumLen) / segLen, 0, 1);
        const x = lerp(a.x, b.x, f);
        const y = lerp(a.y, b.y, f);
        const theta = lerp(a.theta, b.theta, f);
        const ang = Math.atan2(b.y - a.y, b.x - a.x);

        const edgeFade = smoothstep(0.03, 0.14, accel) * (1 - smoothstep(0.86, 0.97, accel));
        if (edgeFade <= 0.05) continue;

        drawArrowhead(
          x,
          y,
          ang,
          (opts.arrowSize || 4.8) * (0.85 + 0.18 * (b.speed || 1)),
          thermalColor(theta, alphaScale * edgeFade * 0.95)
        );
      }
    }

    // 1. Crisp Swiss ISO Drafting Grid Background
    function drawBackgroundGrid() {
      ctx.fillStyle = COL_PAPER;
      ctx.fillRect(0, 0, width, height);

      const step = 28;
      ctx.strokeStyle = COL_GRID;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = step; x < width; x += step) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = step; y < height; y += step) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();

      // Subtle architectural corner registration marks
      const m = 10;
      const tick = 8;
      ctx.strokeStyle = COL_RULE;
      ctx.lineWidth = 1;
      ctx.beginPath();
      // Top-left
      ctx.moveTo(m, m + tick);
      ctx.lineTo(m, m);
      ctx.lineTo(m + tick, m);
      // Top-right
      ctx.moveTo(width - m - tick, m);
      ctx.lineTo(width - m, m);
      ctx.lineTo(width - m, m + tick);
      // Bottom-left
      ctx.moveTo(m, height - m - tick);
      ctx.lineTo(m, height - m);
      ctx.lineTo(m + tick, height - m);
      // Bottom-right
      ctx.moveTo(width - m - tick, height - m);
      ctx.lineTo(width - m, height - m);
      ctx.lineTo(width - m, height - m - tick);
      ctx.stroke();
    }

    // 2. Thermal Field Halos (Trapped Heat vs. Buoyant Exhaust Plume)
    function drawThermalField(g, mix) {
      const baseAlpha = 1 - mix;
      const fypAlpha = mix;

      // BASELINE: Intense trapped vermilion heat pocket directly beneath & along PV backplate
      if (baseAlpha > 0.01) {
        const hotSpots = [
          { s: -0.14, n: g.pvThick * 0.5 + 14, rx: g.panelLen * 0.34, ry: g.ductH * 0.78, a: 0.24 },
          { s: 0.14, n: g.pvThick * 0.5 + 12, rx: g.panelLen * 0.38, ry: g.ductH * 0.85, a: 0.27 },
          { s: 0.02, n: g.pvThick * 0.5 + 26, rx: g.panelLen * 0.44, ry: g.ductH * 0.96, a: 0.14 },
          { s: 0.44, n: -6, rx: g.panelLen * 0.26, ry: g.ductH * 0.65, a: 0.10 }
        ];
        ctx.save();
        for (let i = 0; i < hotSpots.length; i++) {
          const hs = hotSpots[i];
          const p = g.toWorld(hs.s, hs.n);
          const grad = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, hs.rx);
          grad.addColorStop(0, "rgba(200, 62, 29," + (hs.a * baseAlpha).toFixed(3) + ")");
          grad.addColorStop(0.55, "rgba(214, 130, 28," + (hs.a * 0.48 * baseAlpha).toFixed(3) + ")");
          grad.addColorStop(1, "rgba(200, 62, 29, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, hs.rx, hs.ry, g.angle, 0, Math.PI * 2);
          ctx.fill();
        }

        // Subtle dashed isothermal pocket outline beneath uncooled panel
        const pCenter = g.toWorld(0.02, g.pvThick * 0.5 + g.ductH * 0.36);
        ctx.save();
        ctx.translate(pCenter.x, pCenter.y);
        ctx.rotate(g.angle);
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = "rgba(200, 62, 29," + (0.34 * baseAlpha).toFixed(3) + ")";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(0, 0, g.panelLen * 0.40, g.ductH * 0.36, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        ctx.restore();
      }

      // FYP DESIGN: Cool cobalt inlet zone + swept warm plume cleanly exiting upper-right
      if (fypAlpha > 0.01) {
        // Subtle cool cobalt intake wash around primary & secondary inlets
        const coolSpots = [
          { s: -0.58, n: g.ductH * 0.65, r: g.ductH * 1.15, a: 0.08 },
          { s: -0.18, n: g.ductH * 1.25, r: g.ductH * 0.95, a: 0.075 },
          { s: 0.20, n: g.ductH * 1.25, r: g.ductH * 0.95, a: 0.07 }
        ];
        for (let i = 0; i < coolSpots.length; i++) {
          const cs = coolSpots[i];
          const p = g.toWorld(cs.s, cs.n);
          const grad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, cs.r);
          grad.addColorStop(0, "rgba(27, 77, 122," + (cs.a * fypAlpha).toFixed(3) + ")");
          grad.addColorStop(1, "rgba(27, 77, 122, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, cs.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Warm buoyant exhaust plume sweeping cleanly out upper-right
        const exhaustExit = g.toWorld(0.58, g.ductH * 0.38);
        const exhaustRise = {
          x: exhaustExit.x + g.panelLen * 0.24,
          y: exhaustExit.y - g.ductH * 0.85
        };
        const plumeGrad = ctx.createRadialGradient(
          exhaustExit.x,
          exhaustExit.y,
          6,
          exhaustRise.x,
          exhaustRise.y,
          g.panelLen * 0.38
        );
        plumeGrad.addColorStop(0, "rgba(214, 130, 28," + (0.13 * fypAlpha).toFixed(3) + ")");
        plumeGrad.addColorStop(0.45, "rgba(200, 62, 29," + (0.095 * fypAlpha).toFixed(3) + ")");
        plumeGrad.addColorStop(1, "rgba(200, 62, 29, 0)");
        ctx.fillStyle = plumeGrad;
        ctx.beginPath();
        ctx.ellipse(
          (exhaustExit.x + exhaustRise.x) * 0.5,
          (exhaustExit.y + exhaustRise.y) * 0.5,
          g.panelLen * 0.34,
          g.ductH * 0.92,
          -0.65,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }

    // 3. Incoming Solar Irradiance Rays (4 crisp amber dashed rays onto PV glass)
    function drawSolarRays(g, tPhase) {
      const rayFracs = [-0.34, -0.20, -0.06, 0.08];
      const rayLen = clamp(height * 0.22, 54, 88);
      // Rays arrive from top-left angling onto the tilted PV upper face
      const dirX = 0.42;
      const dirY = 0.907;
      const dashOffset = reducedMotion ? 0 : -(tPhase * 3.8);

      ctx.save();
      ctx.strokeStyle = "rgba(201, 130, 30, 0.78)";
      ctx.lineWidth = 1.35;
      ctx.setLineDash([5, 4]);
      ctx.lineDashOffset = dashOffset;

      let firstStart = null;
      let lastStart = null;

      for (let i = 0; i < rayFracs.length; i++) {
        const hit = g.toWorld(rayFracs[i], -g.pvThick * 0.5 - 9);
        const start = {
          x: hit.x - dirX * rayLen,
          y: hit.y - dirY * rayLen
        };
        if (i === 0) firstStart = start;
        if (i === rayFracs.length - 1) lastStart = start;

        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(hit.x, hit.y);
        ctx.stroke();

        // Crisp arrowhead at panel arrival
        drawArrowhead(hit.x, hit.y, Math.atan2(dirY, dirX), 4.4, "rgba(201, 130, 30, 0.90)");
      }
      ctx.restore();

      return { firstStart: firstStart, lastStart: lastStart };
    }

    // 4. Streamlines for Both Modes (Smoothly cross-faded by modeMix)
    function drawFypStreamlines(g, tPhase, alpha) {
      if (alpha <= 0.01) return;
      const dH = g.ductH;
      const pLen = g.panelLen;

      // Helper to convert (sFrac, nPx) + optional world offset (ox, oy) to waypoint
      function wp(sFrac, nPx, theta, speed, ox, oy) {
        const p = g.toWorld(sFrac, nPx);
        return {
          x: p.x + (ox || 0),
          y: p.y + (oy || 0),
          theta: theta,
          speed: speed
        };
      }

      // A) 4 Primary Main Inlet Streamlines (bottom-left inlet -> across stepped fins -> buoyant exhaust)
      const mainLanes = [
        { nIn: dH * 0.25, nMid: dH * 0.34, nOut: dH * 0.42, exitLift: 1.55, w: 1.55, offset: 0.12 },
        { nIn: dH * 0.46, nMid: dH * 0.52, nOut: dH * 0.56, exitLift: 1.32, w: 1.75, offset: 0.44 },
        { nIn: dH * 0.66, nMid: dH * 0.68, nOut: dH * 0.69, exitLift: 1.12, w: 1.45, offset: 0.71 },
        { nIn: dH * 0.84, nMid: dH * 0.82, nOut: dH * 0.81, exitLift: 0.92, w: 1.30, offset: 0.28 }
      ];

      for (let i = 0; i < mainLanes.length; i++) {
        const ln = mainLanes[i];
        const pts = sampleStreamline(
          [
            wp(-0.88, ln.nIn + (i - 1.5) * 9, 0.0, 0.85, -pLen * 0.04, 14),
            wp(-0.66, ln.nIn + (i - 1.5) * 3, 0.02, 0.95, 0, 5),
            wp(-0.46, ln.nIn, 0.08, 1.05),
            wp(-0.18, lerp(ln.nIn, ln.nMid, 0.55), 0.28, 1.15),
            wp(0.14, ln.nMid, 0.52, 1.28),
            wp(0.42, ln.nOut, 0.78, 1.42),
            wp(0.58, ln.nOut - 4, 0.90, 1.55, pLen * 0.04, -dH * 0.22 * ln.exitLift),
            wp(0.76, ln.nOut - 10, 0.97, 1.65, pLen * 0.09, -dH * 0.78 * ln.exitLift),
            wp(0.92, ln.nOut - 14, 1.0, 1.72, pLen * 0.12, -dH * 1.45 * ln.exitLift)
          ],
          10,
          g
        );
        renderStreamline(
          pts,
          {
            alpha: alpha * (i === 1 ? 0.90 : 0.76),
            lineWidth: ln.w,
            tracerCount: 3,
            tracerSpeed: 1.22,
            phaseOffset: ln.offset,
            arrowSize: 4.8,
            buoyancyAccel: true
          },
          tPhase
        );
      }

      // B) 2 Secondary Inlet #1 Streamlines (cool cobalt air rising briskly through lower-wall Gap 1)
      const sec1 = [
        { sGap: -0.21, nTrack: dH * 0.58, exitLift: 1.22, offset: 0.18 },
        { sGap: -0.15, nTrack: dH * 0.73, exitLift: 1.04, offset: 0.63 }
      ];
      for (let i = 0; i < sec1.length; i++) {
        const s = sec1[i];
        const pts = sampleStreamline(
          [
            wp(s.sGap - 0.04, dH * 1.82, 0.0, 0.85, -6, 4),
            wp(s.sGap - 0.02, dH * 1.38, 0.0, 1.02),
            wp(s.sGap, dH * 0.98, 0.04, 1.18),
            wp(s.sGap + 0.12, s.nTrack + 2, 0.24, 1.26),
            wp(0.16, s.nTrack, 0.54, 1.36),
            wp(0.46, s.nTrack - 2, 0.80, 1.48),
            wp(0.64, s.nTrack - 8, 0.93, 1.60, pLen * 0.05, -dH * 0.36 * s.exitLift),
            wp(0.84, s.nTrack - 14, 1.0, 1.70, pLen * 0.10, -dH * 1.15 * s.exitLift)
          ],
          10,
          g
        );
        renderStreamline(
          pts,
          {
            alpha: alpha * 0.86,
            lineWidth: i === 0 ? 1.65 : 1.4,
            tracerCount: 3,
            tracerSpeed: 1.28,
            phaseOffset: s.offset,
            arrowSize: 4.7,
            buoyancyAccel: true
          },
          tPhase
        );
      }

      // C) 2 Secondary Inlet #2 Streamlines (fresh cool cobalt air sweeping up through lower-wall Gap 2)
      const sec2 = [
        { sGap: 0.17, nTrack: dH * 0.64, exitLift: 1.14, offset: 0.35 },
        { sGap: 0.23, nTrack: dH * 0.79, exitLift: 0.96, offset: 0.82 }
      ];
      for (let i = 0; i < sec2.length; i++) {
        const s = sec2[i];
        const pts = sampleStreamline(
          [
            wp(s.sGap - 0.04, dH * 1.82, 0.0, 0.85, -4, 4),
            wp(s.sGap - 0.02, dH * 1.36, 0.0, 1.05),
            wp(s.sGap, dH * 0.98, 0.04, 1.22),
            wp(s.sGap + 0.11, s.nTrack + 2, 0.32, 1.34),
            wp(0.48, s.nTrack - 2, 0.68, 1.48),
            wp(0.66, s.nTrack - 8, 0.88, 1.60, pLen * 0.05, -dH * 0.34 * s.exitLift),
            wp(0.86, s.nTrack - 14, 0.98, 1.70, pLen * 0.10, -dH * 1.06 * s.exitLift)
          ],
          10,
          g
        );
        renderStreamline(
          pts,
          {
            alpha: alpha * 0.86,
            lineWidth: i === 0 ? 1.65 : 1.4,
            tracerCount: 2,
            tracerSpeed: 1.32,
            phaseOffset: s.offset,
            arrowSize: 4.7,
            buoyancyAccel: true
          },
          tPhase
        );
      }

      // D) Subtle upper-surface ambient slip line (pure visual context)
      const slipPts = sampleStreamline(
        [
          wp(-0.82, -g.pvThick * 0.5 - 16, 0.0, 0.75, 0, 8),
          wp(-0.42, -g.pvThick * 0.5 - 18, 0.04, 0.8),
          wp(0.05, -g.pvThick * 0.5 - 20, 0.10, 0.85),
          wp(0.48, -g.pvThick * 0.5 - 22, 0.18, 0.90),
          wp(0.84, -g.pvThick * 0.5 - 28, 0.25, 0.95, 16, -24)
        ],
        8,
        g
      );
      renderStreamline(
        slipPts,
        {
          alpha: alpha * 0.26,
          lineWidth: 1.05,
          tracerCount: 1,
          tracerSpeed: 0.75,
          phaseOffset: 0.5,
          arrowSize: 3.8,
          buoyancyAccel: false
        },
        tPhase
      );
    }

    function drawBaselineStreamlines(g, tPhase, alpha) {
      if (alpha <= 0.01) return;
      const dH = g.ductH;
      const pLen = g.panelLen;

      function wp(sFrac, nPx, theta, speed, ox, oy) {
        const p = g.toWorld(sFrac, nPx);
        return {
          x: p.x + (ox || 0),
          y: p.y + (oy || 0),
          theta: theta,
          speed: speed
        };
      }

      // Sparse, sluggish warm drift lines trapped beneath the uncooled panel
      const sluggish = [
        {
          pts: [
            wp(-0.56, dH * 0.36, 0.35, 0.35, 0, 6),
            wp(-0.26, dH * 0.24, 0.78, 0.28),
            wp(0.04, dH * 0.28, 0.95, 0.25),
            wp(0.32, dH * 0.22, 0.98, 0.28),
            wp(0.56, dH * 0.16, 0.96, 0.35, 10, -14),
            wp(0.76, dH * 0.04, 0.88, 0.40, 24, -42)
          ],
          w: 1.5,
          offset: 0.15
        },
        {
          pts: [
            wp(-0.44, dH * 0.62, 0.42, 0.30),
            wp(-0.14, dH * 0.48, 0.84, 0.26),
            wp(0.16, dH * 0.52, 0.94, 0.26),
            wp(0.44, dH * 0.40, 0.94, 0.32),
            wp(0.68, dH * 0.24, 0.86, 0.38, 18, -32),
            wp(0.86, dH * 0.10, 0.78, 0.42, 30, -58)
          ],
          w: 1.35,
          offset: 0.58
        },
        {
          pts: [
            wp(-0.26, dH * 0.42, 0.82, 0.24),
            wp(-0.08, dH * 0.64, 0.88, 0.22),
            wp(0.14, dH * 0.66, 0.90, 0.22),
            wp(0.28, dH * 0.46, 0.94, 0.24),
            wp(0.14, dH * 0.34, 0.98, 0.22)
          ],
          w: 1.15,
          offset: 0.33
        }
      ];

      for (let i = 0; i < sluggish.length; i++) {
        const sl = sluggish[i];
        const sampled = sampleStreamline(sl.pts, 10, g);
        renderStreamline(
          sampled,
          {
            alpha: alpha * (i === 2 ? 0.56 : 0.74),
            lineWidth: sl.w,
            tracerCount: i === 2 ? 1 : 2,
            tracerSpeed: 0.34, // noticeably sluggish natural movement
            phaseOffset: sl.offset,
            arrowSize: 4.3,
            buoyancyAccel: false
          },
          tPhase
        );
      }

      // 2 Weak ambient air lines drifting lazily underneath without cooling the panel
      const lazyAmbient = [
        {
          pts: [
            wp(-0.82, dH * 1.32, 0.0, 0.40, -pLen * 0.04, 6),
            wp(-0.32, dH * 1.24, 0.08, 0.38),
            wp(0.16, dH * 1.14, 0.18, 0.38),
            wp(0.60, dH * 0.98, 0.28, 0.42, 16, -12)
          ],
          offset: 0.22
        },
        {
          pts: [
            wp(-0.74, dH * 1.72, 0.0, 0.36, -pLen * 0.02, 8),
            wp(-0.20, dH * 1.66, 0.04, 0.36),
            wp(0.28, dH * 1.56, 0.10, 0.36),
            wp(0.66, dH * 1.40, 0.16, 0.38, 14, -8)
          ],
          offset: 0.74
        }
      ];

      for (let i = 0; i < lazyAmbient.length; i++) {
        const la = lazyAmbient[i];
        const sampled = sampleStreamline(la.pts, 9, g);
        renderStreamline(
          sampled,
          {
            alpha: alpha * 0.46,
            lineWidth: 1.15,
            tracerCount: 1,
            tracerSpeed: 0.32,
            phaseOffset: la.offset,
            arrowSize: 4.0,
            buoyancyAccel: false
          },
          tPhase
        );
      }
    }

    // 5. Mechanical Hardware: PV Panel + Stepped Aluminum Heatsink + Multi-Inlet Chimney Wall
    function drawHardware(g, mix) {
      const halfL = g.panelLen * 0.5;
      const pvH = g.pvThick;
      const dH = g.ductH;
      const wallH = g.wallThick;
      const hwEase = smoothstep(0.02, 0.98, mix);

      ctx.save();
      ctx.translate(g.cx, g.cy);
      ctx.rotate(g.angle);

      // A) FYP: 7 Distinct Stepped Aluminum Heatsink Fins attached beneath PV backplate
      if (hwEase > 0.01) {
        const finCount = 7;
        const finW = clamp(g.panelLen * 0.0145, 4.2, 6.2);
        // 7 progressive stepped lengths (ascending along flow direction to disrupt thermal boundary layer)
        const finLengthFracs = [0.22, 0.27, 0.33, 0.39, 0.45, 0.51, 0.57];

        ctx.save();
        ctx.globalAlpha = hwEase;

        // Aluminum base spreader strip bonded to PV backplate
        const baseH = 3.2;
        ctx.fillStyle = COL_AL_FILL;
        ctx.fillRect(-halfL * 0.92, pvH * 0.5, g.panelLen * 0.92, baseH);
        ctx.strokeStyle = COL_INK;
        ctx.lineWidth = 1.1;
        ctx.strokeRect(-halfL * 0.92, pvH * 0.5, g.panelLen * 0.92, baseH);

        for (let i = 0; i < finCount; i++) {
          const u = i / (finCount - 1);
          const fx = lerp(-halfL * 0.82, halfL * 0.82, u);
          const fh = dH * finLengthFracs[i] * (0.25 + 0.75 * hwEase);

          // Metallic fin body
          ctx.fillStyle = COL_AL_FILL;
          ctx.fillRect(fx - finW * 0.5, pvH * 0.5 + baseH, finW, fh);

          // Subtle metallic highlight strip on leading face
          ctx.fillStyle = COL_AL_HI;
          ctx.fillRect(fx - finW * 0.5 + 0.8, pvH * 0.5 + baseH + 0.6, finW * 0.34, Math.max(0, fh - 1.2));

          // Crisp graphite outline
          ctx.strokeStyle = COL_INK;
          ctx.lineWidth = 1.2;
          ctx.strokeRect(fx - finW * 0.5, pvH * 0.5 + baseH, finW, fh);
        }
        ctx.restore();
      }

      // B) FYP: Multi-Inlet Solar Chimney Lower Wall (3 solid segments with 2 open secondary inlet gaps)
      if (hwEase > 0.01) {
        // Fractional spans along [-0.5, +0.5]
        const segments = [
          [-0.49, -0.26],
          [-0.10, 0.12],
          [0.28, 0.52]
        ];
        const slideOffset = (1 - hwEase) * 14;
        const wallY = dH + slideOffset;

        ctx.save();
        ctx.globalAlpha = hwEase;
        for (let s = 0; s < segments.length; s++) {
          const x0 = segments[s][0] * g.panelLen;
          const x1 = segments[s][1] * g.panelLen;
          const segW = x1 - x0;

          // Solid insulated duct wall fill
          ctx.fillStyle = COL_WALL_FILL;
          ctx.fillRect(x0, wallY, segW, wallH);

          // Subtle ISO 45-deg technical cross-hatching inside wall section
          ctx.save();
          ctx.beginPath();
          ctx.rect(x0, wallY, segW, wallH);
          ctx.clip();
          ctx.strokeStyle = "rgba(21, 24, 28, 0.22)";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          for (let hx = x0 - wallH; hx < x1 + wallH; hx += 6) {
            ctx.moveTo(hx, wallY + wallH);
            ctx.lineTo(hx + wallH, wallY);
          }
          ctx.stroke();
          ctx.restore();

          // Crisp graphite outline
          ctx.strokeStyle = COL_INK;
          ctx.lineWidth = 1.45;
          ctx.strokeRect(x0, wallY, segW, wallH);
        }

        // Subtle inlet-gap dimension ticks (framing the 2 secondary inlets cleanly)
        const gaps = [
          [-0.26, -0.10],
          [0.12, 0.28]
        ];
        ctx.strokeStyle = "rgba(27, 77, 122, 0.55)";
        ctx.lineWidth = 1;
        for (let k = 0; k < gaps.length; k++) {
          const gx0 = gaps[k][0] * g.panelLen + 2;
          const gx1 = gaps[k][1] * g.panelLen - 2;
          ctx.beginPath();
          ctx.moveTo(gx0, wallY + wallH + 4);
          ctx.lineTo(gx0, wallY + wallH + 8);
          ctx.moveTo(gx1, wallY + wallH + 4);
          ctx.lineTo(gx1, wallY + wallH + 8);
          ctx.stroke();
        }
        ctx.restore();
      }

      // C) Tilted Photovoltaic (PV) Panel Cross-Section
      // Backplate thermal color band — intensely vermilion in baseline, noticeably cooler in FYP!
      const thermalGrad = ctx.createLinearGradient(-halfL, 0, halfL, 0);
      if (mix < 0.5) {
        // Baseline hot backplate gradient (interpolates smoothly with mix)
        thermalGrad.addColorStop(0, thermalColor(lerp(0.84, 0.26, mix * 2), 0.95));
        thermalGrad.addColorStop(0.55, thermalColor(lerp(0.98, 0.44, mix * 2), 0.98));
        thermalGrad.addColorStop(1, thermalColor(lerp(0.94, 0.58, mix * 2), 0.96));
      } else {
        const u = (mix - 0.5) * 2;
        thermalGrad.addColorStop(0, thermalColor(lerp(0.26, 0.14, u), 0.90));
        thermalGrad.addColorStop(0.55, thermalColor(lerp(0.44, 0.30, u), 0.92));
        thermalGrad.addColorStop(1, thermalColor(lerp(0.58, 0.48, u), 0.92));
      }

      // Outer structural frame
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-halfL, -pvH * 0.5, g.panelLen, pvH);

      // Upper silicon PV cell & tempered glass band
      const glassH = pvH * 0.52;
      ctx.fillStyle = "#1e2e40";
      ctx.fillRect(-halfL, -pvH * 0.5, g.panelLen, glassH);

      // Subtle PV cell grid ticks along upper silicon layer
      ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      for (let c = 1; c < 8; c++) {
        const cxTick = -halfL + (c / 8) * g.panelLen;
        ctx.moveTo(cxTick, -pvH * 0.5 + 1);
        ctx.lineTo(cxTick, -pvH * 0.5 + glassH - 1);
      }
      ctx.stroke();

      // Lower backsheet thermal band (clearly reflects operating temperature difference!)
      ctx.fillStyle = thermalGrad;
      ctx.fillRect(-halfL, -pvH * 0.5 + glassH, g.panelLen, pvH - glassH);

      // Crisp graphite panel border
      ctx.strokeStyle = COL_INK;
      ctx.lineWidth = 1.65;
      ctx.strokeRect(-halfL, -pvH * 0.5, g.panelLen, pvH);

      // Subtle baseline heat-stress highlight along top/bottom of uncooled panel
      if (1 - mix > 0.05) {
        ctx.strokeStyle = "rgba(200, 62, 29," + (0.65 * (1 - mix)).toFixed(3) + ")";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-halfL, pvH * 0.5 + 2);
        ctx.lineTo(halfL, pvH * 0.5 + 2);
        ctx.stroke();
      }

      ctx.restore();
    }

    // 6. Clean Swiss ISO Callout Helper (with subtle white halo backing, zero text overlap)
    function drawCallout(text, x, y, opts) {
      const alpha = opts && opts.alpha !== undefined ? clamp(opts.alpha, 0, 1) : 1;
      if (alpha <= 0.02) return;

      const compact = width < 580;
      const fontSize = compact ? 9 : 10;
      const align = (opts && opts.align) || "left";
      const color = (opts && opts.color) || COL_INK;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '600 ' + fontSize + 'px "IBM Plex Mono", Consolas, monospace';
      const tw = ctx.measureText(text).width;
      const padX = 5;
      const boxH = fontSize + 6;

      let tx = x;
      if (align === "right") tx = x - tw;
      else if (align === "center") tx = x - tw * 0.5;

      // Clamp neatly inside canvas margins
      tx = clamp(tx, 14, Math.max(14, width - tw - 14));
      const ty = clamp(y, 16, height - 10);

      // Optional crisp elbow leader line with subtle white halo underneath
      // Auto-selects the nearest box edge so leaders never cross through label text
      if (opts && opts.target) {
        let anchorX;
        let anchorY = ty - fontSize * 0.32;
        if (opts.target.x < tx - 4) {
          anchorX = tx - padX;
        } else if (opts.target.x > tx + tw + 4) {
          anchorX = tx + tw + padX;
        } else {
          anchorX = tx + tw * 0.5;
          anchorY = opts.target.y > ty ? ty + 4 : ty - fontSize - 2;
        }
        const elbowX = opts.elbowX !== undefined ? opts.elbowX : lerp(anchorX, opts.target.x, 0.35);
        const elbowY = opts.elbowY !== undefined ? opts.elbowY : anchorY;

        ctx.strokeStyle = "rgba(255, 255, 255, 0.88)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(anchorX, anchorY);
        ctx.lineTo(elbowX, elbowY);
        ctx.lineTo(opts.target.x, opts.target.y);
        ctx.stroke();

        ctx.strokeStyle = opts.leaderColor || COL_INK_FAINT;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(anchorX, anchorY);
        ctx.lineTo(elbowX, elbowY);
        ctx.lineTo(opts.target.x, opts.target.y);
        ctx.stroke();

        // Crisp dot at target end
        ctx.fillStyle = opts.leaderColor || color;
        ctx.beginPath();
        ctx.arc(opts.target.x, opts.target.y, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crisp clean backing so drafting grid never obscures typography
      ctx.fillStyle = "rgba(255, 255, 255, 0.90)";
      ctx.fillRect(tx - padX, ty - fontSize - 2, tw + padX * 2, boxH);

      ctx.fillStyle = color;
      ctx.fillText(text, tx, ty);
      ctx.restore();
    }

    function drawCallouts(g, rayInfo, mix) {
      const fypLabelAlpha = smoothstep(0.30, 0.95, mix);
      const baseLabelAlpha = smoothstep(0.30, 0.95, 1 - mix);

      // 1) SOLAR IRRADIANCE (top-left above incoming rays)
      const rayCenterX =
        rayInfo && rayInfo.firstStart && rayInfo.lastStart
          ? (rayInfo.firstStart.x + rayInfo.lastStart.x) * 0.5
          : width * 0.24;
      const rayTopY =
        rayInfo && rayInfo.firstStart && rayInfo.lastStart
          ? Math.min(rayInfo.firstStart.y, rayInfo.lastStart.y) - 10
          : 26;
      drawCallout("SOLAR IRRADIANCE", rayCenterX, Math.max(20, rayTopY), {
        align: "center",
        color: "#9a600e"
      });

      // 2) PV PANEL (above upper-right section of panel, clear of solar rays)
      const pvTarget = g.toWorld(0.30, -g.pvThick * 0.5 - 2);
      const pvLabelPos = g.toWorld(0.30, -g.pvThick * 0.5 - (g.compact ? 26 : 34));
      drawCallout("PV PANEL", pvLabelPos.x, Math.max(22, pvLabelPos.y), {
        align: "center",
        color: COL_INK,
        target: pvTarget,
        elbowX: pvLabelPos.x,
        elbowY: Math.max(22, pvLabelPos.y) + 6
      });

      // 3) FYP-MODE CALLOUTS
      if (fypLabelAlpha > 0.02) {
        // BUOYANT WARM EXHAUST (top-right, cleanly above exiting plume)
        const exTarget = g.toWorld(0.68, g.ductH * 0.12);
        const exLabelX = width - 18;
        const exLabelY = g.compact ? 22 : 26;
        const exPt = { x: exTarget.x + 20, y: Math.max(exLabelY + 18, exTarget.y - g.ductH * 0.55) };
        drawCallout("BUOYANT WARM EXHAUST", exLabelX, exLabelY, {
          align: "right",
          color: "#a83217",
          alpha: fypLabelAlpha,
          leaderColor: "rgba(200, 62, 29, 0.65)",
          target: exPt,
          elbowX: Math.min(exLabelX - (g.compact ? 116 : 138), exPt.x + 18),
          elbowY: exLabelY - 3
        });

        // STEPPED AL HEATSINK (right-mid open zone pointing cleanly up-left to upper stepped fin)
        const finTarget = g.toWorld(0.41, g.pvThick * 0.5 + g.ductH * 0.34);
        const finLabelX = width - 18;
        const finLabelY = clamp(g.toWorld(0.46, g.ductH * 1.65).y, height * 0.54, height - 52);
        drawCallout("STEPPED AL HEATSINK", finLabelX, finLabelY, {
          align: "right",
          color: COL_INK,
          alpha: fypLabelAlpha,
          target: finTarget,
          elbowX: Math.min(finLabelX - (g.compact ? 112 : 134), finTarget.x + 28),
          elbowY: finLabelY - 3
        });

        // COOL AIR INLETS (bottom-left / under-duct clear band)
        const inletCenter = g.toWorld(-0.22, g.ductH * 1.85);
        const inletLabelX = clamp(inletCenter.x, 86, width * 0.52);
        const inletLabelY = height - 11;
        drawCallout("COOL AIR INLETS", inletLabelX, inletLabelY, {
          align: "center",
          color: "#1b4d7a",
          alpha: fypLabelAlpha
        });

        // Subtle small ticks pointing from COOL AIR INLETS toward main & secondary intake zones
        ctx.save();
        ctx.globalAlpha = fypLabelAlpha * 0.65;
        ctx.strokeStyle = "#1b4d7a";
        ctx.lineWidth = 1;
        const gap1Mark = g.toWorld(-0.18, g.ductH * 1.25);
        const mainMark = g.toWorld(-0.56, g.ductH * 0.95);
        if (gap1Mark.y < inletLabelY - 20) {
          ctx.beginPath();
          ctx.moveTo(inletLabelX + 18, inletLabelY - 13);
          ctx.lineTo(gap1Mark.x, gap1Mark.y + 8);
          ctx.stroke();
        }
        if (mainMark.y < inletLabelY - 16 && !g.compact) {
          ctx.beginPath();
          ctx.moveTo(inletLabelX - 46, inletLabelY - 13);
          ctx.lineTo(mainMark.x, mainMark.y + 12);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4) BASELINE-MODE CALLOUTS
      if (baseLabelAlpha > 0.02) {
        // TRAPPED HEAT ZONE (pointing directly into the hot red pocket beneath PV panel)
        const trapTarget = g.toWorld(0.08, g.pvThick * 0.5 + g.ductH * 0.32);
        const trapLabelX = width - 18;
        const trapLabelY = clamp(height * 0.68, height * 0.54, height - 52);
        drawCallout("TRAPPED HEAT ZONE", trapLabelX, trapLabelY, {
          align: "right",
          color: "#a83217",
          alpha: baseLabelAlpha,
          leaderColor: "rgba(200, 62, 29, 0.72)",
          target: trapTarget,
          elbowX: Math.min(trapLabelX - (g.compact ? 106 : 126), trapTarget.x + 42),
          elbowY: trapLabelY - 3
        });

        // WEAK CONVECTION (top-right near sluggish drift)
        const weakTarget = g.toWorld(0.70, g.ductH * 0.05);
        const weakLabelX = width - 18;
        const weakLabelY = g.compact ? 22 : 26;
        const wkPt = { x: weakTarget.x + 12, y: Math.max(weakLabelY + 22, weakTarget.y - 16) };
        drawCallout("WEAK CONVECTION", weakLabelX, weakLabelY, {
          align: "right",
          color: COL_INK_MUTED,
          alpha: baseLabelAlpha,
          target: wkPt,
          elbowX: Math.min(weakLabelX - (g.compact ? 94 : 112), wkPt.x + 18),
          elbowY: weakLabelY - 3
        });
      }
    }

    // 7. Qualitative Thermal Probe HUD (NO invented temperature numbers)
    function evaluateQualitativeTheta(wx, wy, g, mix) {
      const loc = g.toLocal(wx, wy);
      const s = loc.sFrac;
      const n = loc.nPx;

      // FYP thermal field estimate
      let thetaFyp = 0.06;
      if (s > -0.52 && s < 0.55 && n >= -g.pvThick && n <= g.ductH * 1.15) {
        const along = clamp((s + 0.48) / 0.98, 0, 1);
        const prox = 1 - clamp(Math.abs(n - g.ductH * 0.42) / (g.ductH * 0.85), 0, 1);
        thetaFyp = clamp(0.12 + along * 0.78 * (0.45 + 0.55 * prox), 0, 0.96);
      } else if (s >= 0.50) {
        const exhaustP = g.toWorld(0.68, g.ductH * 0.1);
        const distEx = Math.hypot(wx - (exhaustP.x + 28), wy - (exhaustP.y - g.ductH * 0.5));
        thetaFyp = clamp(0.92 * Math.exp(-(distEx * distEx) / (g.panelLen * g.panelLen * 0.095)), 0.08, 0.96);
      }

      // Baseline trapped-heat field estimate
      let thetaBase = 0.06;
      const sClamped = clamp(s, -0.48, 0.48);
      const dsPx = (s - sClamped) * g.panelLen;
      const dnPx = n - (g.pvThick * 0.5 + g.ductH * 0.28);
      const pocketDist2 = (dsPx * dsPx) / (g.panelLen * g.panelLen * 0.09) + (dnPx * dnPx) / (g.ductH * g.ductH * 0.42);
      thetaBase = clamp(0.98 * Math.exp(-pocketDist2 * 1.4), 0.05, 0.98);

      return lerp(thetaBase, thetaFyp, mix);
    }

    function drawProbeHud(g, mix) {
      if (!pointer.active) return;
      const px = pointer.x * width;
      const py = pointer.y * height;

      // Subtle crosshair
      ctx.save();
      ctx.strokeStyle = "rgba(21, 24, 28, 0.36)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px - 8, py + 0.5);
      ctx.lineTo(px + 8, py + 0.5);
      ctx.moveTo(px + 0.5, py - 8);
      ctx.lineTo(px + 0.5, py + 8);
      ctx.stroke();

      ctx.strokeStyle = "rgba(21, 24, 28, 0.22)";
      ctx.beginPath();
      ctx.arc(px, py, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const theta = evaluateQualitativeTheta(px, py, g, mix);
      let stateLabel;
      if (mix >= 0.5) {
        if (theta < 0.26) stateLabel = "COOL INFLOW";
        else if (theta < 0.62) stateLabel = "HEATING ZONE";
        else stateLabel = "WARM EXHAUST";
      } else {
        if (theta < 0.26) stateLabel = "COOL INFLOW";
        else if (theta < 0.62) stateLabel = "HEATING ZONE";
        else stateLabel = "TRAPPED HEAT";
      }

      const text = "PROBE · " + stateLabel;
      ctx.save();
      ctx.font = '500 10px "IBM Plex Mono", Consolas, monospace';
      const tw = ctx.measureText(text).width + 28;
      const bh = 22;
      const bx = width - tw - 14;
      const by = height - bh - 12;

      ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
      ctx.fillRect(bx, by, tw, bh);
      ctx.strokeStyle = COL_INK;
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 0.5, by + 0.5, tw, bh);

      // Qualitative thermal dot
      ctx.fillStyle = thermalColor(theta, 0.95);
      ctx.beginPath();
      ctx.arc(bx + 10, by + bh * 0.5, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = COL_INK;
      ctx.fillText(text, bx + 19, by + 14.2);
      ctx.restore();
    }

    function drawFrame(tPhase) {
      if (width < 10 || height < 10) return;
      const g = buildGeometry();
      const mix = clamp(modeMix, 0, 1);

      drawBackgroundGrid();
      drawThermalField(g, mix);
      drawBaselineStreamlines(g, tPhase, 1 - mix);
      drawFypStreamlines(g, tPhase, mix);
      const rayInfo = drawSolarRays(g, tPhase);
      drawHardware(g, mix);
      drawCallouts(g, rayInfo, mix);
      drawProbeHud(g, mix);
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(reducedMotion ? 0 : flowPhase);
    }

    canvas.addEventListener("pointermove", function (e) {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;
      pointer.tx = clamp((e.clientX - rect.left) / rect.width, 0.03, 0.97);
      pointer.ty = clamp((e.clientY - rect.top) / rect.height, 0.04, 0.96);
      pointer.active = true;
      if (reducedMotion) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
        drawFrame(0);
      }
    });

    canvas.addEventListener("pointerleave", function () {
      pointer.active = false;
      if (reducedMotion) drawFrame(0);
    });

    resize();
    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(resize).observe(canvas.parentElement || canvas);
    } else {
      window.addEventListener("resize", resize);
    }

    if (reducedMotion) {
      drawFrame(0);
      return;
    }

    let lastTime = performance.now();
    function tick(now) {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      // Smooth 0.45s cubic ease-in-out mode transition
      if (transitionElapsed < TRANSITION_DURATION) {
        transitionElapsed = Math.min(TRANSITION_DURATION, transitionElapsed + dt);
        const u = smoothstep(0, 1, transitionElapsed / TRANSITION_DURATION);
        modeMix = lerp(transitionStartMix, transitionTargetMix, u);
      } else {
        modeMix = transitionTargetMix;
      }

      flowPhase += dt * 10;
      pointer.x += (pointer.tx - pointer.x) * 0.16;
      pointer.y += (pointer.ty - pointer.y) * 0.16;

      drawFrame(flowPhase);
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // --------------------------------------------------------------------------
  // Bootstrap on DOMContentLoaded
  // --------------------------------------------------------------------------
  function boot() {
    mountHeader();
    mountFooter();
    ensureEvidenceDialog();
    initCfdCanvas();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
