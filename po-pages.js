/* ==========================================================================
   PO Attainment (Section 03) & PO Evaluation / Countermeasures (Section 04)
   ISO 5457 Swiss Mechanical & Thermofluid Engineering Monograph
   Data Source: window.PORTFOLIO_DATA (data.js)
   ========================================================================== */

(function () {
  "use strict";

  const PALETTE = {
    ink: "#15181c",
    inkMuted: "#555c66",
    rule: "#d5cfc4",
    grid: "#e7e2d8",
    surface: "#ffffff",
    vermilion: "#c83e1d",
    cobalt: "#1b4d7a",
    mono: '"IBM Plex Mono", ui-monospace, Consolas, monospace',
    sans: '"IBM Plex Sans", system-ui, -apple-system, sans-serif'
  };

  function padPO(num) {
    return "PO" + String(num).padStart(2, "0");
  }

  function formatPoId(poId) {
    const match = String(poId || "").match(/(\d+)/);
    return match ? padPO(Number(match[1])) : String(poId || "");
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function gradeToneClass(grade) {
    const g = String(grade || "").trim().toUpperCase();
    if (g.startsWith("A") || g === "BAND 7.0" || g === "POSTER") {
      return "grade-chip grade-chip--high";
    }
    if (g.startsWith("C")) {
      return "grade-chip grade-chip--low";
    }
    return "grade-chip";
  }

  function openEvidenceSafe(ev) {
    if (!ev) return;
    if (typeof window.openEvidenceModal === "function") {
      window.openEvidenceModal(ev);
      return;
    }
    const fallbackUrl = ev.pdf || ev.img;
    if (fallbackUrl) {
      window.open(fallbackUrl, "_blank", "noopener");
    }
  }

  /* ========================================================================
     PAGE 1: PO ATTAINMENT (po-attainment.html)
     ======================================================================== */

  function initPOAttainment(data) {
    const root = document.getElementById("poAttainmentRoot");
    if (!root) return;

    const pos = data.pos || [];
    const evidences = data.evidences || {};

    renderFig01BarPlot(pos);
    renderClusterSummary(pos);
    renderClusterTabPanels(pos, evidences);
    initAccessibleTabs(root);
    initEvidencePlateClicks(root, evidences);
    handleInitialHash(root);
  }

  function renderFig01BarPlot(pos) {
    const mount = document.getElementById("poBarChartMount");
    const readout = document.getElementById("poChartReadout");
    if (!mount || !pos.length) return;

    const W = 980;
    const H = 358;
    const padL = 68;
    const padR = 28;
    const padT = 32;
    const padB = 64;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const colW = plotW / pos.length;
    const barW = Math.min(34, colW * 0.48);

    const yFor = (pct) => padT + plotH * (1 - pct / 100);
    const xCenter = (idx) => padL + colW * idx + colW / 2;

    const gridLevels = [0, 20, 40, 60, 80, 100];
    let gridSvg = "";
    gridLevels.forEach((lvl) => {
      const y = yFor(lvl);
      const isZero = lvl === 0;
      const isThreshold = lvl === 60;
      gridSvg += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="${isZero ? PALETTE.ink : isThreshold ? "#7a828c" : PALETTE.grid}" stroke-width="${isZero ? "1.5" : isThreshold ? "1.2" : "1"}"${isThreshold ? ' stroke-dasharray="5 4"' : ""} />`;
      gridSvg += `<line x1="${padL - 6}" y1="${y.toFixed(1)}" x2="${padL}" y2="${y.toFixed(1)}" stroke="${PALETTE.ink}" stroke-width="1" />`;
      gridSvg += `<text x="${padL - 11}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-family='${PALETTE.mono}' font-size="11" fill="${PALETTE.inkMuted}">${lvl}%</text>`;
    });

    // 60% OBE Threshold callout label placed cleanly above plot area (zero bar overlap)
    const y60 = yFor(60);
    gridSvg += `<text x="${W - padR}" y="${(padT - 10).toFixed(1)}" text-anchor="end" font-family='${PALETTE.mono}' font-size="9.5" letter-spacing="0.06em" fill="${PALETTE.inkMuted}">--- 60% OBE BENCHMARK</text>`;

    // Y-axis spine and rotated title
    gridSvg += `<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="${PALETTE.ink}" stroke-width="1.5" />`;
    gridSvg += `<line x1="${padL}" y1="${padT}" x2="${W - padR}" y2="${padT}" stroke="${PALETTE.rule}" stroke-width="1" />`;
    gridSvg += `<line x1="${W - padR}" y1="${padT}" x2="${W - padR}" y2="${padT + plotH}" stroke="${PALETTE.rule}" stroke-width="1" />`;
    gridSvg += `<text x="18" y="${(padT + plotH / 2).toFixed(1)}" text-anchor="middle" font-family='${PALETTE.mono}' font-size="10.5" letter-spacing="0.1em" fill="${PALETTE.inkMuted}" transform="rotate(-90 18 ${(padT + plotH / 2).toFixed(1)})">ATTAINMENT (%)</text>`;

    // Bars & x-axis ticks
    let barsSvg = "";
    const linePts = [];

    pos.forEach((po, idx) => {
      const cx = xCenter(idx);
      const barTop = yFor(po.quantPct);
      const barH = padT + plotH - barTop;
      const fill = po.isLowest ? PALETTE.vermilion : PALETTE.cobalt;
      const code = padPO(po.num);

      const qualY = yFor(po.qualPct);
      linePts.push(`${cx.toFixed(1)},${qualY.toFixed(1)}`);

      barsSvg += `<g class="fig01-col" data-po-id="${escapeHtml(po.id)}" tabindex="0" role="button" aria-label="${code} ${escapeHtml(po.shortTitle)}: Quantitative ${po.quantPct}%, Qualitative ${po.qualScore.toFixed(1)} out of 5 (${po.qualPct}%)">`;
      // Invisible hover column band
      barsSvg += `<rect class="fig01-hover-band" x="${(padL + colW * idx).toFixed(1)}" y="${padT}" width="${colW.toFixed(1)}" height="${plotH}" fill="transparent" />`;
      // Bar
      barsSvg += `<rect x="${(cx - barW / 2).toFixed(1)}" y="${barTop.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" fill="${fill}" />`;
      // Quantitative numeric label cleanly placed inside lower-middle of bar (zero collision with qualitative polyline)
      const quantLabelY = padT + plotH - 12;
      barsSvg += `<text x="${cx.toFixed(1)}" y="${quantLabelY.toFixed(1)}" text-anchor="middle" font-family='${PALETTE.mono}' font-size="10" font-weight="600" fill="${PALETTE.surface}">${po.quantPct}%</text>`;
      // Bottom tick
      barsSvg += `<line x1="${cx.toFixed(1)}" y1="${padT + plotH}" x2="${cx.toFixed(1)}" y2="${padT + plotH + 6}" stroke="${po.isLowest ? PALETTE.vermilion : PALETTE.ink}" stroke-width="${po.isLowest ? "1.5" : "1"}" />`;
      // X-axis PO code
      barsSvg += `<text x="${cx.toFixed(1)}" y="${padT + plotH + 22}" text-anchor="middle" font-family='${PALETTE.mono}' font-size="11.5" font-weight="600" fill="${po.isLowest ? PALETTE.vermilion : PALETTE.ink}">${code}</text>`;
      // Sub-label: Qual score
      barsSvg += `<text x="${cx.toFixed(1)}" y="${padT + plotH + 38}" text-anchor="middle" font-family='${PALETTE.mono}' font-size="9.5" fill="${po.isLowest ? PALETTE.vermilion : PALETTE.inkMuted}">${po.qualScore.toFixed(1)}/5</text>`;
      if (po.isLowest) {
        barsSvg += `<text x="${cx.toFixed(1)}" y="${padT + plotH + 52}" text-anchor="middle" font-family='${PALETTE.mono}' font-size="8.5" font-weight="600" fill="${PALETTE.vermilion}">GAP #${po.lowestRank}</text>`;
      }
      barsSvg += `<title>${code} · ${escapeHtml(po.shortTitle)} — Quant: ${po.quantPct}% | Qual: ${po.qualScore.toFixed(1)}/5 (${po.qualPct}%)</title>`;
      barsSvg += `</g>`;
    });

    // Qualitative polyline + hollow circular markers
    let lineSvg = `<polyline points="${linePts.join(" ")}" fill="none" stroke="${PALETTE.vermilion}" stroke-width="2.2" stroke-linejoin="round" pointer-events="none" />`;
    pos.forEach((po, idx) => {
      const cx = xCenter(idx);
      const cy = yFor(po.qualPct);
      lineSvg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5" fill="${PALETTE.surface}" stroke="${PALETTE.vermilion}" stroke-width="2.2" pointer-events="none" />`;
    });

    mount.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;" role="img" aria-label="Bar and line engineering plot comparing Quantitative percentage attainment against Qualitative percentage attainment for PO01 through PO12.">
        <rect x="0" y="0" width="${W}" height="${H}" fill="${PALETTE.surface}" />
        ${gridSvg}
        ${barsSvg}
        ${lineSvg}
      </svg>
    `;

    const poById = new Map(pos.map((p) => [p.id, p]));
    const cols = mount.querySelectorAll(".fig01-col");

    function updateReadout(po) {
      if (!readout || !po) return;
      const code = padPO(po.num);
      const statusText = po.isLowest
        ? `<span class="is-gap">PRIORITY GAP #${po.lowestRank}</span>`
        : `<span>${escapeHtml(po.cluster.toUpperCase())} CLUSTER</span>`;

      readout.innerHTML = `
        <div>
          <span class="readout-label">${code}</span>
          <strong>${escapeHtml(po.shortTitle)}</strong>
        </div>
        <div>
          <span class="readout-label">Quant</span><strong>${po.quantPct}%</strong>
          &nbsp;&nbsp;
          <span class="readout-label">Qual</span><strong>${po.qualScore.toFixed(1)} / 5.0 (${po.qualPct}%)</strong>
          &nbsp;&nbsp;
          ${statusText}
        </div>
      `;
    }

    cols.forEach((col) => {
      const po = poById.get(col.dataset.poId);
      const band = col.querySelector(".fig01-hover-band");
      const activateVisual = () => {
        cols.forEach((c) => {
          const b = c.querySelector(".fig01-hover-band");
          if (b) b.setAttribute("fill", "transparent");
        });
        if (band) band.setAttribute("fill", "rgba(27, 77, 122, 0.055)");
        updateReadout(po);
      };
      const jumpToPO = () => {
        if (!po) return;
        // Switch to All 12 POs tab and jump directly to that PO entry
        const allTab = document.getElementById("tab-all");
        if (allTab && allTab.getAttribute("aria-selected") !== "true") {
          allTab.click();
        }
        const target = document.getElementById("po-" + po.id);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      };

      col.addEventListener("mouseenter", activateVisual);
      col.addEventListener("focus", activateVisual);
      col.addEventListener("click", jumpToPO);
      col.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          jumpToPO();
        }
      });
    });
  }

  function renderClusterSummary(pos) {
    const mount = document.getElementById("poClusterSummary");
    if (!mount || !pos.length) return;

    const clusters = [
      { key: "Cognitive", label: "Cognitive Cluster", poCodes: "PO01, PO02, PO04" },
      { key: "Technical", label: "Technical Cluster", poCodes: "PO03, PO05" },
      { key: "Soft", label: "Soft Skills Cluster", poCodes: "PO09, PO10" },
      { key: "Professional", label: "Professional Cluster", poCodes: "PO06, PO07, PO08, PO11, PO12" }
    ];

    mount.innerHTML = clusters
      .map((c) => {
        const items = pos.filter((p) => p.cluster === c.key);
        const avgQuant = items.length
          ? (items.reduce((s, p) => s + p.quantPct, 0) / items.length).toFixed(1)
          : "0.0";
        const avgQual = items.length
          ? (items.reduce((s, p) => s + p.qualScore, 0) / items.length).toFixed(2)
          : "0.00";
        return `
          <div class="cluster-cell">
            <div class="cluster-cell-head">
              <span>${escapeHtml(c.label)}</span>
              <span class="cluster-cell-pos">${escapeHtml(c.poCodes)}</span>
            </div>
            <div class="cluster-cell-metrics">
              <span class="cluster-cell-quant">${avgQuant}%</span>
              <span class="cluster-cell-qual">Mean Qual ${avgQual} / 5.0</span>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderClusterTabPanels(pos, evidences) {
    const panels = document.querySelectorAll('#poAttainmentRoot [role="tabpanel"]');
    panels.forEach((panel) => {
      const inner = panel.querySelector(".tabpanel-inner");
      if (!inner) return;
      const cluster = panel.dataset.cluster || "all";
      const filtered = cluster === "all" ? pos : pos.filter((p) => p.cluster === cluster);
      const idPrefix = cluster === "all" ? "po-" : `po-${cluster.toLowerCase()}-`;

      const railItemsHtml = filtered
        .map((po, idx) => {
          const code = padPO(po.num);
          const lowestCls = po.isLowest ? " is-lowest" : "";
          const activeCls = idx === 0 ? " is-active" : "";
          return `
            <li>
              <a class="po-rail-link${lowestCls}${activeCls}" href="#${idPrefix}${escapeHtml(po.id)}" data-rail-target="${idPrefix}${escapeHtml(po.id)}">
                <span class="po-rail-code">${code}</span>
                <span class="po-rail-name">${escapeHtml(po.shortTitle)}</span>
                <span class="po-rail-score">${po.quantPct}%</span>
              </a>
            </li>
          `;
        })
        .join("");

      const entriesHtml = filtered
        .map((po) => renderPOEntryHtml(po, evidences, idPrefix))
        .join("");

      inner.innerHTML = `
        <div class="po-monograph-layout">
          <aside class="po-rail" aria-label="Quick index for ${escapeHtml(cluster === "all" ? "all 12 Programme Outcomes" : cluster + " cluster")}">
            <h3 class="po-rail-title">Index · ${filtered.length} ${filtered.length === 1 ? "Outcome" : "Outcomes"}</h3>
            <ul class="po-rail-list">
              ${railItemsHtml}
            </ul>
            <p class="po-rail-note">
              <span>Vermilion</span> marks the 3 lowest-attained POs (PO11, PO03, PO06) addressed in Section 04.
            </p>
          </aside>
          <div class="po-dossier-stream">
            ${entriesHtml}
          </div>
        </div>
      `;

      attachRailScrollSpy(inner);
    });
  }

  function renderPOEntryHtml(po, evidences, idPrefix) {
    const code = padPO(po.num);
    const lowestClass = po.isLowest ? " is-lowest" : "";

    const modulesRows = (po.modules || [])
      .map(
        (m) => `
        <tr>
          <td class="po-module-code">${escapeHtml(m.code)}</td>
          <td>${escapeHtml(m.name)}</td>
          <td class="po-module-grade"><span class="${gradeToneClass(m.grade)}">${escapeHtml(m.grade)}</span></td>
        </tr>
      `
      )
      .join("");

    const platesHtml = (po.evidenceRefs || [])
      .map((refKey) => {
        const ev = evidences[refKey];
        if (!ev) return "";
        return `
          <button type="button" class="evidence-plate-btn" data-ev-key="${escapeHtml(refKey)}" aria-label="Inspect ${escapeHtml(ev.code)}: ${escapeHtml(ev.title)}">
            <div class="evidence-thumb-frame">
              <img src="${escapeHtml(ev.img)}" alt="${escapeHtml(ev.title)}" loading="lazy" decoding="async" />
            </div>
            <div class="evidence-plate-body">
              <div class="evidence-plate-meta">
                <span class="evidence-plate-code">${escapeHtml(ev.code)}</span>
                <span class="evidence-plate-type">${escapeHtml(ev.type)}</span>
              </div>
              <span class="evidence-plate-title">${escapeHtml(ev.title)}</span>
              <span class="evidence-plate-cta">Inspect Plate →</span>
            </div>
          </button>
        `;
      })
      .join("");

    return `
      <article id="${idPrefix}${escapeHtml(po.id)}" class="po-entry${lowestClass}">
        <header class="po-entry-head">
          <div>
            <div class="po-entry-meta">
              <span class="po-code-tag">${code}</span>
              <span class="po-cluster-tag">${escapeHtml(po.cluster)} Cluster</span>
              ${po.isLowest ? `<span class="po-priority-tag">Priority Gap #${po.lowestRank}</span>` : ""}
            </div>
            <h2>${code} — ${escapeHtml(po.shortTitle)}</h2>
          </div>

          <div class="po-scores-block" aria-label="${code} attainment scores">
            <div class="po-score-cell">
              <span class="po-score-label">Quantitative</span>
              <span class="po-score-value">${po.quantPct}%</span>
            </div>
            <div class="po-score-cell">
              <span class="po-score-label">Qualitative</span>
              <span class="po-score-value">${po.qualScore.toFixed(1)} / 5.0</span>
            </div>
          </div>
        </header>

        <div class="po-definition-inset">
          <span class="po-subsection-label">Official Taylor's University PO Definition</span>
          <blockquote>${escapeHtml(po.definition)}</blockquote>
        </div>

        <div class="po-module-block">
          <span class="po-subsection-label">Verified Academic Modules &amp; Industrial Evidence</span>
          <div class="po-module-table-wrap">
            <table class="po-module-table">
              <thead>
                <tr>
                  <th scope="col">Code</th>
                  <th scope="col">Module / Engineering Activity</th>
                  <th scope="col" style="text-align:right;">Grade / Record</th>
                </tr>
              </thead>
              <tbody>
                ${modulesRows}
              </tbody>
            </table>
          </div>
        </div>

        <div class="po-elaboration">
          <span class="po-subsection-label">Engineering Elaboration &amp; Attainment Evidence</span>
          <p>${escapeHtml(po.elaboration)}</p>
        </div>

        <div class="po-evidence-section">
          <span class="po-subsection-label">Supporting Visual Evidence Plates — Click to Inspect</span>
          <div class="evidence-plates">
            ${platesHtml}
          </div>
        </div>

        <div class="po-lesson-block">
          <span class="po-subsection-label">Engineering Lesson Learned</span>
          <p>${escapeHtml(po.lessonLearned)}</p>
        </div>
      </article>
    `;
  }

  function attachRailScrollSpy(container) {
    if (!("IntersectionObserver" in window)) return;
    const entries = Array.from(container.querySelectorAll(".po-entry"));
    const links = Array.from(container.querySelectorAll(".po-rail-link"));
    if (!entries.length || !links.length) return;

    const linkMap = new Map(links.map((l) => [l.dataset.railTarget, l]));

    const observer = new IntersectionObserver(
      (obsEntries) => {
        obsEntries.forEach((entry) => {
          if (entry.isIntersecting) {
            const targetLink = linkMap.get(entry.target.id);
            if (targetLink) {
              links.forEach((l) => l.classList.remove("is-active"));
              targetLink.classList.add("is-active");
            }
          }
        });
      },
      { rootMargin: "-18% 0px -68% 0px", threshold: 0 }
    );

    entries.forEach((el) => observer.observe(el));
  }

  function initAccessibleTabs(root) {
    const tablist = root.querySelector('.tabs-bar[role="tablist"]');
    if (!tablist) return;

    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const panels = Array.from(root.querySelectorAll('[role="tabpanel"]'));
    if (!tabs.length || !panels.length) return;

    const hasNativeFocusgroup = Object.hasOwn(HTMLElement.prototype, "focusGroup");

    function selectTab(selectedTab, options) {
      const opts = options || {};
      const selectedCluster = selectedTab.dataset.cluster;

      tabs.forEach((tab) => {
        const isSelected = tab === selectedTab;
        tab.setAttribute("aria-selected", String(isSelected));
        tab.toggleAttribute("focusgroupstart", isSelected);
        if (!hasNativeFocusgroup) {
          tab.tabIndex = isSelected ? 0 : -1;
        }
      });

      panels.forEach((panel) => {
        const isMatch = panel.dataset.cluster === selectedCluster;
        if (isMatch) {
          panel.removeAttribute("hidden");
        } else {
          panel.hidden = "until-found";
        }
      });

      if (opts.focus) {
        selectedTab.focus();
      }

      if (typeof selectedTab.scrollIntoView === "function") {
        try {
          selectedTab.scrollIntoView({ block: "nearest", inline: "nearest", container: "nearest" });
        } catch (_err) {
          selectedTab.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
      }
    }

    // Initialize roving tabindex fallback for browsers without native focusgroup
    if (!hasNativeFocusgroup) {
      tabs.forEach((tab) => {
        tab.tabIndex = tab.getAttribute("aria-selected") === "true" ? 0 : -1;
      });
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => {
        selectTab(tab, { focus: false });
      });

      // Selection follows focus when moving via native focusgroup or keyboard fallback
      tab.addEventListener("focus", () => {
        if (tab.getAttribute("aria-selected") !== "true") {
          selectTab(tab, { focus: false });
        }
      });

      if (!hasNativeFocusgroup) {
        tab.addEventListener("keydown", (e) => {
          let nextIdx = null;
          if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
          else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
          else if (e.key === "Home") nextIdx = 0;
          else if (e.key === "End") nextIdx = tabs.length - 1;

          if (nextIdx !== null) {
            e.preventDefault();
            selectTab(tabs[nextIdx], { focus: true });
          }
        });
      }
    });

    // Sync active tab when native Find-in-Page matches hidden="until-found" content
    panels.forEach((panel) => {
      panel.addEventListener("beforematch", () => {
        const cluster = panel.dataset.cluster;
        const matchingTab = tabs.find((t) => t.dataset.cluster === cluster);
        if (matchingTab) {
          selectTab(matchingTab, { focus: false });
        }
      });
    });

    // Fallback for scroll-edge fade masks when scroll-driven animations aren't supported
    if (
      "IntersectionObserver" in window &&
      (!window.CSS || !CSS.supports("animation-timeline", "scroll()"))
    ) {
      const first = tablist.firstElementChild;
      const last = tablist.lastElementChild;
      if (first && last) {
        const fadeObs = new IntersectionObserver(
          (entries) => {
            entries.forEach(({ target, intersectionRatio }) => {
              tablist.classList.toggle(
                target === first ? "more-start" : "more-end",
                intersectionRatio < 1
              );
            });
          },
          { root: tablist, threshold: 1, rootMargin: "1px" }
        );
        fadeObs.observe(first);
        fadeObs.observe(last);
      }
    }
  }

  function initEvidencePlateClicks(root, evidences) {
    root.addEventListener("click", (e) => {
      const btn = e.target.closest(".evidence-plate-btn");
      if (!btn) return;
      const ev = evidences[btn.dataset.evKey];
      openEvidenceSafe(ev);
    });
  }

  function handleInitialHash(root) {
    if (!window.location.hash) return;
    const id = window.location.hash.slice(1);
    const target = document.getElementById(id);
    if (!target) return;

    // Ensure the containing panel is visible
    const panel = target.closest('[role="tabpanel"]');
    if (panel && panel.hasAttribute("hidden")) {
      const matchingTab = root.querySelector(`[role="tab"][data-cluster="${panel.dataset.cluster}"]`);
      if (matchingTab) matchingTab.click();
    }
    requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: "auto", block: "start" });
    });
  }

  /* ========================================================================
     PAGE 2: PO EVALUATION & COUNTERMEASURES (po-evaluation.html)
     ======================================================================== */

  function initPOEvaluation(data) {
    const root = document.getElementById("poEvalRoot");
    if (!root) return;

    const pos = data.pos || [];
    const countermeasures = data.countermeasures || [];

    renderEvalKpis(pos);
    renderEvalTable(pos);
    renderFig02PolarPlot(pos);
    renderCountermeasureSheets(countermeasures, pos);
  }

  function renderEvalKpis(pos) {
    const mount = document.getElementById("evalKpiStrip");
    if (!mount || !pos.length) return;

    const meanQual = (pos.reduce((s, p) => s + p.qualScore, 0) / pos.length).toFixed(2);
    const meanQuant = (pos.reduce((s, p) => s + p.quantPct, 0) / pos.length).toFixed(1);
    const peak = pos.reduce((best, p) => (p.qualScore > best.qualScore ? p : best), pos[0]);
    const lowest = pos
      .filter((p) => p.isLowest)
      .sort((a, b) => (a.lowestRank || 99) - (b.lowestRank || 99));

    const lowestSummary = lowest
      .map((p) => `${padPO(p.num)} (${p.qualScore.toFixed(1)})`)
      .join(" · ");

    mount.innerHTML = `
      <div class="eval-kpi-cell">
        <span class="eval-kpi-label">Mean Qualitative Score</span>
        <div class="eval-kpi-val eval-kpi-val--cobalt">${meanQual} / 5.00</div>
        <span class="eval-kpi-sub">Across all 12 Washington Accord POs</span>
      </div>
      <div class="eval-kpi-cell">
        <span class="eval-kpi-label">Mean Quantitative Attainment</span>
        <div class="eval-kpi-val">${meanQuant}%</div>
        <span class="eval-kpi-sub">Benchmarked against 104 / 136 credits</span>
      </div>
      <div class="eval-kpi-cell">
        <span class="eval-kpi-label">Peak Technical Strength</span>
        <div class="eval-kpi-val eval-kpi-val--cobalt">${padPO(peak.num)} · ${peak.qualScore.toFixed(1)}/5</div>
        <span class="eval-kpi-sub">${escapeHtml(peak.shortTitle)} (${peak.quantPct}%)</span>
      </div>
      <div class="eval-kpi-cell">
        <span class="eval-kpi-label">3 Lowest Priority Targets</span>
        <div class="eval-kpi-val eval-kpi-val--vermilion">${escapeHtml(lowestSummary)}</div>
        <span class="eval-kpi-sub">Addressed in Part B Countermeasures</span>
      </div>
    `;
  }

  let syncEvalSelection = null;

  function renderEvalTable(pos) {
    const tbody = document.getElementById("poEvalTableBody");
    if (!tbody || !pos.length) return;

    tbody.innerHTML = pos
      .map((po) => {
        const code = padPO(po.num);
        const pctWidth = Math.round((po.qualScore / 5) * 100);
        const statusHtml = po.isLowest
          ? `<span class="status-stamp status-stamp--gap">Priority #${po.lowestRank}</span>`
          : po.qualScore >= 4.2
          ? `<span class="status-stamp">Strong</span>`
          : `<span class="status-stamp">Attained</span>`;

        return `
          <tr data-po-id="${escapeHtml(po.id)}" class="${po.isLowest ? "is-lowest" : ""}">
            <th scope="row">${code}</th>
            <td>
              <a class="po-eval-outcome-link" href="po-attainment.html#po-${escapeHtml(po.id)}">${escapeHtml(po.shortTitle)}</a>
            </td>
            <td><span class="cluster-pill">${escapeHtml(po.cluster)}</span></td>
            <td><span class="quant-mono">${po.quantPct}%</span></td>
            <td>
              <span class="rating-cell">
                <span>${po.qualScore.toFixed(1)}</span>
                <span class="rating-bar-track" aria-hidden="true">
                  <span class="rating-bar-fill" style="width:${pctWidth}%;"></span>
                </span>
              </span>
            </td>
            <td>${statusHtml}</td>
          </tr>
        `;
      })
      .join("");

    tbody.querySelectorAll("tr[data-po-id]").forEach((row) => {
      const poId = row.dataset.poId;
      row.addEventListener("mouseenter", () => {
        if (typeof syncEvalSelection === "function") syncEvalSelection(poId);
      });
      row.addEventListener("click", (e) => {
        if (e.target.closest("a")) return;
        if (typeof syncEvalSelection === "function") syncEvalSelection(poId);
      });
    });
  }

  function renderFig02PolarPlot(pos) {
    const mount = document.getElementById("poRadarMount");
    const readout = document.getElementById("radarReadout");
    if (!mount || !pos.length) return;

    const size = 480;
    const cx = 240;
    const cy = 240;
    const maxR = 162;
    const count = pos.length;

    const angleFor = (idx) => -Math.PI / 2 + (idx * 2 * Math.PI) / count;
    const pointFor = (idx, score) => {
      const a = angleFor(idx);
      const r = (score / 5) * maxR;
      return {
        x: cx + r * Math.cos(a),
        y: cy + r * Math.sin(a)
      };
    };

    // Concentric coordinate rings (1.0 through 5.0)
    let ringsSvg = "";
    [1, 2, 3, 4, 5].forEach((lvl) => {
      const r = (lvl / 5) * maxR;
      const isRef = lvl === 3;
      const isOuter = lvl === 5;
      ringsSvg += `<circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="none" stroke="${isOuter ? PALETTE.ink : isRef ? "#889099" : PALETTE.rule}" stroke-width="${isOuter ? "1.35" : isRef ? "1.2" : "0.9"}"${isRef ? ' stroke-dasharray="4 3"' : ""} />`;
      // Scale label offset slightly right of vertical axis
      ringsSvg += `<rect x="${cx + 4}" y="${(cy - r - 8).toFixed(1)}" width="24" height="12" fill="${PALETTE.surface}" fill-opacity="0.88" />`;
      ringsSvg += `<text x="${cx + 6}" y="${(cy - r + 1.5).toFixed(1)}" font-family='${PALETTE.mono}' font-size="9.5" fill="${isRef ? PALETTE.ink : PALETTE.inkMuted}">${lvl}.0</text>`;
    });

    // Radial spokes & outer labels
    let spokesSvg = "";
    const polyPts = [];

    pos.forEach((po, idx) => {
      const a = angleFor(idx);
      const outerX = cx + maxR * Math.cos(a);
      const outerY = cy + maxR * Math.sin(a);
      const tickX = cx + (maxR + 7) * Math.cos(a);
      const tickY = cy + (maxR + 7) * Math.sin(a);
      const labelR = maxR + 30;
      const lx = cx + labelR * Math.cos(a);
      const ly = cy + labelR * Math.sin(a);

      spokesSvg += `<line x1="${cx}" y1="${cy}" x2="${outerX.toFixed(1)}" y2="${outerY.toFixed(1)}" stroke="${po.isLowest ? "rgba(200, 62, 29, 0.35)" : PALETTE.grid}" stroke-width="${po.isLowest ? "1.25" : "1"}" />`;
      spokesSvg += `<line x1="${outerX.toFixed(1)}" y1="${outerY.toFixed(1)}" x2="${tickX.toFixed(1)}" y2="${tickY.toFixed(1)}" stroke="${po.isLowest ? PALETTE.vermilion : PALETTE.ink}" stroke-width="${po.isLowest ? "1.6" : "1"}" />`;

      const pt = pointFor(idx, po.qualScore);
      polyPts.push(`${pt.x.toFixed(1)},${pt.y.toFixed(1)}`);

      const code = padPO(po.num);
      const labelColor = po.isLowest ? PALETTE.vermilion : PALETTE.ink;
      const subColor = po.isLowest ? PALETTE.vermilion : PALETTE.inkMuted;

      spokesSvg += `
        <text x="${lx.toFixed(1)}" y="${(ly - 2).toFixed(1)}" text-anchor="middle" font-family='${PALETTE.mono}' font-size="11.5" font-weight="600" fill="${labelColor}">${code}</text>
        <text x="${lx.toFixed(1)}" y="${(ly + 11).toFixed(1)}" text-anchor="middle" font-family='${PALETTE.mono}' font-size="9.5" fill="${subColor}">${po.qualScore.toFixed(1)}</text>
      `;
    });

    // Attainment polygon
    const polySvg = `<polygon points="${polyPts.join(" ")}" fill="rgba(27, 77, 122, 0.16)" stroke="${PALETTE.cobalt}" stroke-width="2.25" stroke-linejoin="round" />`;

    // Center crosshair
    const centerSvg = `
      <line x1="${cx - 5}" y1="${cy}" x2="${cx + 5}" y2="${cy}" stroke="${PALETTE.inkMuted}" stroke-width="1" />
      <line x1="${cx}" y1="${cy - 5}" x2="${cx}" y2="${cy + 5}" stroke="${PALETTE.inkMuted}" stroke-width="1" />
    `;

    // Interactive vertex markers
    let nodesSvg = "";
    pos.forEach((po, idx) => {
      const pt = pointFor(idx, po.qualScore);
      const code = padPO(po.num);
      const statusLabel = po.isLowest ? `Priority Gap ${po.lowestRank}` : `${po.cluster} cluster`;

      nodesSvg += `<g class="radar-node" data-po-id="${escapeHtml(po.id)}" data-x="${pt.x.toFixed(1)}" data-y="${pt.y.toFixed(1)}" tabindex="0" role="button" style="cursor:pointer;" aria-label="${code} ${escapeHtml(po.shortTitle)}: ${po.qualScore.toFixed(1)} out of 5, Quantitative ${po.quantPct}%, ${statusLabel}">`;
      // Generous invisible pointer hit target
      nodesSvg += `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="17" fill="transparent" />`;

      if (po.isLowest) {
        // Vermilion target reticle marker for the 3 lowest POs
        nodesSvg += `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="10.5" fill="rgba(200, 62, 29, 0.13)" stroke="${PALETTE.vermilion}" stroke-width="1.5" />`;
        nodesSvg += `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="5" fill="${PALETTE.vermilion}" stroke="${PALETTE.surface}" stroke-width="1.5" />`;
      } else {
        nodesSvg += `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="5.5" fill="${PALETTE.cobalt}" stroke="${PALETTE.surface}" stroke-width="1.5" />`;
      }

      nodesSvg += `<title>${code} · ${escapeHtml(po.shortTitle)}: ${po.qualScore.toFixed(1)}/5 (${po.quantPct}%)</title>`;
      nodesSvg += `</g>`;
    });

    // Active focus halo ring (repositioned dynamically)
    const activeHaloSvg = `<circle id="radarActiveHalo" cx="${cx}" cy="${cy}" r="14.5" fill="none" stroke="${PALETTE.ink}" stroke-width="1.5" stroke-dasharray="3 2" opacity="0" pointer-events="none" />`;

    mount.innerHTML = `
      <svg viewBox="0 0 ${size} ${size}" style="width:100%;max-width:480px;height:auto;display:block;" role="img" aria-label="12-axis polar spider-web plot of Programme Outcomes PO01 to PO12 on a 1.0 to 5.0 scale, highlighting PO11, PO03, and PO06 as the three lowest priority outcomes.">
        <rect x="0" y="0" width="${size}" height="${size}" fill="${PALETTE.surface}" />
        ${ringsSvg}
        ${spokesSvg}
        ${centerSvg}
        ${polySvg}
        ${activeHaloSvg}
        ${nodesSvg}
      </svg>
    `;

    const poById = new Map(pos.map((p) => [p.id, p]));
    const halo = mount.querySelector("#radarActiveHalo");
    const nodes = mount.querySelectorAll(".radar-node");
    const tableRows = document.querySelectorAll("#poEvalTableBody tr[data-po-id]");

    function selectPO(poId) {
      const po = poById.get(poId);
      if (!po) return;

      const node = mount.querySelector(`.radar-node[data-po-id="${poId}"]`);
      if (node && halo) {
        halo.setAttribute("cx", node.dataset.x);
        halo.setAttribute("cy", node.dataset.y);
        halo.setAttribute("stroke", po.isLowest ? PALETTE.vermilion : PALETTE.cobalt);
        halo.setAttribute("opacity", "1");
      }

      tableRows.forEach((tr) => {
        tr.classList.toggle("is-highlighted", tr.dataset.poId === poId);
      });

      if (readout) {
        const code = padPO(po.num);
        readout.classList.toggle("is-lowest", Boolean(po.isLowest));
        const cmLink = po.isLowest
          ? `<a class="link-vermilion" href="#cm-${escapeHtml(po.id)}">Jump to Priority #${po.lowestRank} Countermeasure ↓</a>`
          : "";
        readout.innerHTML = `
          <div class="radar-readout-top">
            <div class="radar-readout-title">
              <span class="radar-readout-code">${code}</span>${escapeHtml(po.shortTitle)}
            </div>
            <div class="radar-readout-metrics">
              Qual <strong>${po.qualScore.toFixed(1)}/5.0</strong> · Quant <strong>${po.quantPct}%</strong>
            </div>
          </div>
          <p class="radar-readout-lesson">${escapeHtml(po.lessonLearned)}</p>
          <div class="radar-readout-links">
            <a href="po-attainment.html#po-${escapeHtml(po.id)}">Open ${code} Evidence Dossier →</a>
            ${cmLink}
          </div>
        `;
      }
    }

    syncEvalSelection = selectPO;

    nodes.forEach((node) => {
      const poId = node.dataset.poId;
      node.addEventListener("mouseenter", () => selectPO(poId));
      node.addEventListener("focus", () => selectPO(poId));
      node.addEventListener("click", () => selectPO(poId));
      node.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectPO(poId);
        }
      });
    });

    // Default to Priority #1 lowest PO (PO11) so instrument readout is immediately populated
    const defaultPO = pos.find((p) => p.lowestRank === 1) || pos[0];
    if (defaultPO) {
      selectPO(defaultPO.id);
    }
  }

  function renderCountermeasureSheets(countermeasures, pos) {
    const mount = document.getElementById("countermeasuresMount");
    if (!mount || !countermeasures.length) return;

    const poById = new Map(pos.map((p) => [p.id, p]));

    mount.innerHTML = countermeasures
      .map((cm) => {
        const formattedCode = formatPoId(cm.poId);
        const rankStr = String(cm.rank).padStart(2, "0");
        const linkedPo = poById.get(cm.poId);
        const clusterLabel = linkedPo ? `${linkedPo.cluster} Cluster` : "OBE Outcome";

        return `
          <article id="cm-${escapeHtml(cm.poId)}" class="cm-sheet" aria-labelledby="cm-title-${escapeHtml(cm.poId)}">
            <header class="cm-sheet-head">
              <div>
                <div class="cm-head-tags">
                  <span class="cm-priority-stamp">PRIORITY ${rankStr}</span>
                  <span class="cm-po-stamp">${formattedCode}</span>
                  <span>${escapeHtml(clusterLabel)}</span>
                </div>
                <h3 id="cm-title-${escapeHtml(cm.poId)}">${formattedCode} — ${escapeHtml(cm.title)}</h3>
              </div>

              <div class="cm-metrics-box" aria-label="${formattedCode} attainment target">
                <div class="cm-metric-cell">
                  <span class="cm-metric-k">Current Attainment</span>
                  <span class="cm-metric-v">${escapeHtml(cm.currentScore)}</span>
                </div>
                <div class="cm-metric-cell">
                  <span class="cm-metric-k">2027–2030 Target</span>
                  <span class="cm-metric-v cm-metric-v--target">≥ 4.0 / 5 (80%)</span>
                </div>
              </div>
            </header>

            <div class="cm-sheet-body">
              <div class="cm-root-cause">
                <div class="cm-spec-label">
                  <strong>01 · Evidence Root Cause</strong>
                  <span>DIAGNOSTIC AUDIT</span>
                </div>
                <p class="cm-spec-text">${escapeHtml(cm.rootCause)}</p>
              </div>

              <div class="cm-horizons-grid">
                <div class="cm-horizon-card">
                  <div class="cm-spec-label">
                    <strong>02 · Short-Term Countermeasure</strong>
                    <span class="cm-horizon-tag">Dec 2026 – Sept 2027</span>
                  </div>
                  <p class="cm-spec-text">${escapeHtml(cm.shortTerm)}</p>
                </div>

                <div class="cm-horizon-card cm-horizon-card--long">
                  <div class="cm-spec-label">
                    <strong>03 · Long-Term Countermeasure</strong>
                    <span class="cm-horizon-tag">2027 – 2030</span>
                  </div>
                  <p class="cm-spec-text">${escapeHtml(cm.longTerm)}</p>
                </div>
              </div>
            </div>

            <footer class="cm-sheet-foot">
              <span>SHEET REF · CM-${rankStr} / ${formattedCode} · KARIM ELGEDAWY (ID: 0367306)</span>
              <a href="po-attainment.html#po-${escapeHtml(cm.poId)}">Inspect Verified ${formattedCode} Evidence →</a>
            </footer>
          </article>
        `;
      })
      .join("");
  }

  /* ========================================================================
     BOOTSTRAP
     ======================================================================== */

  document.addEventListener("DOMContentLoaded", () => {
    const data = window.PORTFOLIO_DATA;
    if (!data) return;

    initPOAttainment(data);
    initPOEvaluation(data);
  });
})();
