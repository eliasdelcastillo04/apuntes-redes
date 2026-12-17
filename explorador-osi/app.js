(function () {
  "use strict";

  const SIM = window.OSI_SIM_DATA;
  const THEORY = window.OSI_THEORY_DATA;
  if (!SIM || !THEORY) return;

  const SPEEDS = [0.5, 1, 2];
  const state = {
    view: "simulator",
    stage: "topology",
    stepIdx: 0,
    selectedPduIdx: null,
    playing: false,
    speedIdx: 1,
    timerId: null,
    drawerOpen: false,
    examRevealed: new Set(),
    examChecks: {}
  };

  // DOM refs
  const htmlEl = document.documentElement;
  const mobileStepsBtn = document.getElementById("mobileStepsBtn");
  const stepsSidebar = document.getElementById("stepsSidebar");
  const stepsBackdrop = document.getElementById("stepsBackdrop");
  const stepsList = document.getElementById("stepsList");
  const osiStrip = document.getElementById("osiStrip");
  const viewTabs = document.getElementById("viewTabs");
  const themeToggle = document.getElementById("themeToggle");

  const viewSimulator = document.getElementById("viewSimulator");
  const viewTheory = document.getElementById("viewTheory");
  const viewExam = document.getElementById("viewExam");

  const stageTabs = document.getElementById("stageTabs");
  const topologyPanel = document.getElementById("topologyPanel");
  const pduPanel = document.getElementById("pduPanel");
  const osiDiagramSvg = document.getElementById("osiDiagramSvg");
  const pduBar = document.getElementById("pduBar");
  const pduBreakdown = document.getElementById("pduBreakdown");

  const stepBadge = document.getElementById("stepBadge");
  const stepCommType = document.getElementById("stepCommType");
  const stepTitle = document.getElementById("stepTitle");
  const stepNarrative = document.getElementById("stepNarrative");
  const stepDeviceState = document.getElementById("stepDeviceState");

  const prevBtn = document.getElementById("prevBtn");
  const playBtn = document.getElementById("playBtn");
  const nextBtn = document.getElementById("nextBtn");
  const resetBtn = document.getElementById("resetBtn");
  const speedBtn = document.getElementById("speedBtn");
  const packetFlowBody = document.getElementById("packetFlowBody");

  const theoryNav = document.getElementById("theoryNav");
  const theoryContent = document.getElementById("theoryContent");

  const examProgress = document.getElementById("examProgress");
  const examCards = document.getElementById("examCards");

  const layerColorMap = {};
  SIM.osiLayers.forEach((l) => {
    layerColorMap[l.num] = l.color;
  });

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getLayerColor(layerNum) {
    return layerColorMap[layerNum] || "#38bdf8";
  }

  // -------------------- THEME --------------------
  function applyTheme(theme) {
    const isLight = theme === "light";
    htmlEl.setAttribute("data-theme", isLight ? "light" : "dark");
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(isLight));
      themeToggle.setAttribute("aria-label", isLight ? "Cambiar a tema oscuro" : "Cambiar a tema claro");
      const icon = themeToggle.querySelector(".theme-toggle__icon");
      if (icon) icon.textContent = isLight ? "☀" : "☾";
    }
    try {
      localStorage.setItem("osi-explorer-theme", isLight ? "light" : "dark");
    } catch (_) {}
  }

  function initTheme() {
    let saved = "dark";
    try {
      const s = localStorage.getItem("osi-explorer-theme");
      if (s === "light" || s === "dark") saved = s;
    } catch (_) {}
    applyTheme(saved);
  }

  // -------------------- DRAWER --------------------
  function setDrawer(open) {
    state.drawerOpen = Boolean(open);
    if (stepsSidebar) stepsSidebar.classList.toggle("is-open", state.drawerOpen);
    if (stepsBackdrop) {
      stepsBackdrop.classList.toggle("is-open", state.drawerOpen);
      stepsBackdrop.setAttribute("aria-hidden", String(!state.drawerOpen));
    }
    if (mobileStepsBtn) {
      mobileStepsBtn.setAttribute("aria-expanded", String(state.drawerOpen));
    }
  }

  // -------------------- VIEWS & STAGES --------------------
  function setView(viewName) {
    state.view = viewName;
    if (viewName !== "simulator") stopPlayback();
    setDrawer(false);

    viewSimulator.hidden = viewName !== "simulator";
    viewTheory.hidden = viewName !== "theory";
    viewExam.hidden = viewName !== "exam";

    if (mobileStepsBtn) {
      mobileStepsBtn.style.visibility = viewName === "simulator" ? "visible" : "hidden";
    }

    viewTabs.querySelectorAll("[data-view]").forEach((btn) => {
      const active = btn.dataset.view === viewName;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
      btn.tabIndex = active ? 0 : -1;
    });
  }

  function setStage(stageName) {
    state.stage = stageName;
    topologyPanel.hidden = stageName !== "topology";
    pduPanel.hidden = stageName !== "pdu";

    stageTabs.querySelectorAll("[data-stage]").forEach((btn) => {
      const active = btn.dataset.stage === stageName;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
      btn.tabIndex = active ? 0 : -1;
    });
  }

  // -------------------- PLAYBACK --------------------
  function stopPlayback() {
    state.playing = false;
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
    updatePlayBtn();
  }

  function startPlayback() {
    if (state.stepIdx >= SIM.steps.length - 1) {
      state.stepIdx = 0;
      renderCurrentStep();
    }
    state.playing = true;
    updatePlayBtn();
    const delay = Math.round(2400 / SPEEDS[state.speedIdx]);
    if (state.timerId) clearInterval(state.timerId);
    state.timerId = setInterval(() => {
      if (state.stepIdx < SIM.steps.length - 1) {
        goToStep(state.stepIdx + 1);
      } else {
        stopPlayback();
      }
    }, delay);
  }

  function updatePlayBtn() {
    if (!playBtn) return;
    playBtn.setAttribute("aria-pressed", String(state.playing));
    playBtn.setAttribute("aria-label", state.playing ? "Pausar simulación" : "Reproducir simulación");
    const icons = playBtn.querySelectorAll("span");
    if (icons[0]) icons[0].textContent = state.playing ? "⏸" : "▶";
    if (icons[1]) icons[1].textContent = state.playing ? "Pausar" : "Reproducir";
  }

  function goToStep(idx) {
    const clamped = Math.max(0, Math.min(SIM.steps.length - 1, idx));
    state.stepIdx = clamped;
    state.selectedPduIdx = null;
    renderCurrentStep();
  }

  // -------------------- RENDER: STEPS LIST --------------------
  function renderStepsList() {
    stepsList.innerHTML = SIM.steps
      .map((step, idx) => {
        const isActive = idx === state.stepIdx;
        const isDone = idx < state.stepIdx;
        const primaryLayer = step.activeLayers[0] || 3;
        const lc = getLayerColor(primaryLayer);
        return `<li>
          <button type="button"
            class="step-item${isActive ? " is-active" : ""}${isDone ? " is-done" : ""}"
            data-step-idx="${idx}"
            data-step-id="${step.id}"
            style="--lc:${lc}"
            ${isActive ? 'aria-current="step"' : ""}>
            <span class="step-num">${isDone ? "✓" : step.id}</span>
            <span class="step-body">
              <span class="step-title">${esc(step.shortTitle)}</span>
              <span class="step-meta">
                <span class="step-pdu">${esc(step.pduName)}</span>
                <span>L${esc(step.activeLayers.join(","))}</span>
              </span>
            </span>
          </button>
        </li>`;
      })
      .join("");
  }

  // -------------------- RENDER: OSI STRIP --------------------
  function renderOsiStrip(step) {
    const activeSet = new Set(step.activeLayers);
    osiStrip.querySelectorAll("[data-layer]").forEach((el) => {
      const num = Number(el.dataset.layer);
      const isAct = activeSet.has(num);
      el.classList.toggle("is-active", isAct);
      el.setAttribute("data-active", String(isAct));
    });
  }

  // -------------------- RENDER: SVG OSI TOPOLOGY --------------------
  function renderTopologySvg(step) {
    const nodes = SIM.scenario.nodes;
    const nodeWidth = 196;
    const positions = {
      hostA: 26,
      switch1: 264,
      router1: 502,
      hostB: 740
    };
    const topY = 74;
    const layerH = 38;
    const layerGap = 5;
    const layers = SIM.osiLayers; // 7 down to 1

    const primaryLayer = step.activeLayers[0] || 3;
    const activeColor = getLayerColor(primaryLayer);

    // Physical links at L1 level
    const l1CenterY = topY + 6 * (layerH + layerGap) + layerH / 2;
    const edges = [
      { from: "hostA", to: "switch1", label: "UTP · 192.168.1.0/24" },
      { from: "switch1", to: "router1", label: "UTP · Enlace LAN" },
      { from: "router1", to: "hostB", label: "UTP · 10.0.0.0/24" }
    ];

    const linksSvg = edges
      .map((edge) => {
        const x1 = positions[edge.from] + nodeWidth;
        const x2 = positions[edge.to];
        const midX = (x1 + x2) / 2;
        const isTransit =
          step.transitEdge &&
          step.transitEdge.from === edge.from &&
          step.transitEdge.to === edge.to;

        let pillSvg = "";
        if (isTransit) {
          pillSvg = `
            <g class="transit-pill">
              <rect x="${midX - 38}" y="${l1CenterY - 26}" width="76" height="20" rx="10"
                fill="${activeColor}" opacity="0.95"></rect>
              <text x="${midX}" y="${l1CenterY - 12}" text-anchor="middle"
                fill="#0b1020" font-size="9.5" font-weight="700" font-family="JetBrains Mono, monospace">
                ${esc(step.pduName.toUpperCase())} ▶
              </text>
            </g>`;
        }

        return `
          <g class="diagram-link${isTransit ? " is-active" : ""}">
            <line x1="${x1}" y1="${l1CenterY}" x2="${x2}" y2="${l1CenterY}"
              stroke="${isTransit ? activeColor : "currentColor"}"
              stroke-opacity="${isTransit ? "1" : "0.35"}"
              stroke-width="${isTransit ? "3.2" : "1.8"}"
              stroke-dasharray="${isTransit ? "6 4" : "none"}" />
            <circle cx="${x1}" cy="${l1CenterY}" r="3.5" fill="${isTransit ? activeColor : "currentColor"}" opacity="0.7" />
            <circle cx="${x2}" cy="${l1CenterY}" r="3.5" fill="${isTransit ? activeColor : "currentColor"}" opacity="0.7" />
            ${pillSvg}
          </g>`;
      })
      .join("");

    // Peer-to-peer logical arc at top (L4/L7 End-to-End)
    const hostACenter = positions.hostA + nodeWidth / 2;
    const hostBCenter = positions.hostB + nodeWidth / 2;
    const peerArcSvg = `
      <g opacity="0.85">
        <path d="M ${hostACenter} 46 Q 480 6 ${hostBCenter} 46"
          fill="none" stroke="#10b981" stroke-width="1.4" stroke-dasharray="5 5" />
        <rect x="355" y="12" width="250" height="22" rx="11"
          fill="var(--surface, #11182d)" stroke="#10b981" stroke-width="1" />
        <text x="480" y="26.5" text-anchor="middle" fill="#10b981"
          font-size="10.5" font-weight="600" font-family="JetBrains Mono, monospace">
          L4–L7 · Comunicación Extremo a Extremo
        </text>
      </g>`;

    // Hop-by-hop legend at bottom
    const bottomY = topY + 7 * (layerH + layerGap) + 22;
    const hopLegendSvg = `
      <g>
        <line x1="${positions.hostA + 16}" y1="${bottomY}" x2="${positions.router1 + nodeWidth / 2 - 8}" y2="${bottomY}"
          stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="4 4" />
        <text x="${(positions.hostA + positions.router1 + nodeWidth / 2) / 2}" y="${bottomY + 15}"
          text-anchor="middle" fill="#f59e0b" font-size="10" font-family="JetBrains Mono, monospace">
          Trama 1 (Salto LAN 192.168.1.0/24): MAC AA:01 → BB:01
        </text>
        <line x1="${positions.router1 + nodeWidth / 2 + 8}" y1="${bottomY}" x2="${positions.hostB + nodeWidth - 16}" y2="${bottomY}"
          stroke="#3b82f6" stroke-width="1.5" stroke-dasharray="4 4" />
        <text x="${(positions.router1 + nodeWidth / 2 + positions.hostB + nodeWidth) / 2}" y="${bottomY + 15}"
          text-anchor="middle" fill="#3b82f6" font-size="10" font-family="JetBrains Mono, monospace">
          Trama 2 (Salto LAN 10.0.0.0/24): MAC CC:01 → DD:50
        </text>
      </g>`;

    // Nodes + 7-layer stacks
    const nodesSvg = nodes
      .map((node) => {
        const x = positions[node.id];
        const isNodeActive = step.activeNode === node.id;
        const activeLayerSet = new Set(isNodeActive ? step.activeLayers : []);

        const stackBlocks = layers
          .map((layer, rowIdx) => {
            const y = topY + rowIdx * (layerH + layerGap);
            const implemented = layer.num <= node.maxLayer;
            const isLayerActive = isNodeActive && activeLayerSet.has(layer.num);

            if (!implemented) {
              return `
                <g opacity="0.28">
                  <rect x="${x + 10}" y="${y}" width="${nodeWidth - 20}" height="${layerH}" rx="6"
                    fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="4 3" />
                  <text x="${x + nodeWidth / 2}" y="${y + 23}" text-anchor="middle"
                    fill="currentColor" font-size="10" font-family="JetBrains Mono, monospace">
                    L${layer.num} · No procesa
                  </text>
                </g>`;
            }

            const fill = isLayerActive ? layer.color : "var(--surface-2, rgba(148,163,184,0.09))";
            const textFill = isLayerActive ? "#0b1020" : "currentColor";
            const stroke = isLayerActive ? layer.color : "currentColor";
            const strokeOp = isLayerActive ? "1" : "0.28";

            return `
              <g>
                <rect x="${x + 10}" y="${y}" width="${nodeWidth - 20}" height="${layerH}" rx="6"
                  fill="${fill}" stroke="${stroke}" stroke-opacity="${strokeOp}"
                  stroke-width="${isLayerActive ? "2" : "1"}" />
                <text x="${x + 20}" y="${y + 23}" fill="${textFill}"
                  font-size="10.5" font-weight="700" font-family="JetBrains Mono, monospace">
                  L${layer.num}
                </text>
                <text x="${x + 44}" y="${y + 23}" fill="${textFill}"
                  font-size="11" font-weight="${isLayerActive ? "700" : "500"}" font-family="IBM Plex Sans, sans-serif">
                  ${esc(layer.name)}
                </text>
              </g>`;
          })
          .join("");

        const dirLabel = isNodeActive
          ? step.direction === "down"
            ? "↓ Encapsulando"
            : step.direction === "up"
            ? "↑ Desencapsulando"
            : "⇄ Procesando / Reenvío"
          : node.role;

        return `
          <g class="diagram-node${isNodeActive ? " is-active" : ""}" style="--lc:${activeColor}">
            <rect class="node-box" x="${x}" y="${topY - 26}" width="${nodeWidth}" height="${7 * (layerH + layerGap) + 34}" rx="12"
              fill="var(--surface, #11182d)"
              stroke="${isNodeActive ? activeColor : "currentColor"}"
              stroke-opacity="${isNodeActive ? "0.95" : "0.22"}"
              stroke-width="${isNodeActive ? "2" : "1"}" />
            <text x="${x + nodeWidth / 2}" y="${topY - 10}" text-anchor="middle"
              fill="${isNodeActive ? activeColor : "currentColor"}"
              font-size="12" font-weight="700" font-family="IBM Plex Sans, sans-serif">
              ${esc(node.label)} (L1–L${node.maxLayer})
            </text>
            ${stackBlocks}
            <text x="${x + nodeWidth / 2}" y="${topY + 7 * (layerH + layerGap) + 2}" text-anchor="middle"
              fill="${isNodeActive ? activeColor : "currentColor"}" opacity="${isNodeActive ? "1" : "0.65"}"
              font-size="9.5" font-family="JetBrains Mono, monospace">
              ${esc(dirLabel)}
            </text>
          </g>`;
      })
      .join("");

    osiDiagramSvg.setAttribute("viewBox", "0 0 962 435");
    osiDiagramSvg.innerHTML = peerArcSvg + linksSvg + nodesSvg + hopLegendSvg;
  }

  // -------------------- RENDER: PDU BAR & BREAKDOWN --------------------
  function renderPduInspector(step) {
    const segs = step.pduSegments || [];
    const totalBytes = segs.reduce((sum, s) => sum + (Number(s.bytes) || 1), 0) || 1;

    pduBar.innerHTML = segs
      .map((seg, idx) => {
        const lc = getLayerColor(seg.layer);
        const weight = Math.max(12, Math.round(((Number(seg.bytes) || 1) / totalBytes) * 100));
        const isSelected = state.selectedPduIdx === idx;
        return `
          <button type="button"
            class="pdu-seg is-${esc(seg.role)}${seg.changed ? " is-changed" : ""}${isSelected ? " is-active" : ""}"
            data-role="${esc(seg.role)}"
            data-seg-idx="${idx}"
            style="--lc:${lc}; flex-grow:${weight}"
            aria-pressed="${String(isSelected)}">
            <span>L${seg.layer} · ${esc(seg.label)}</span>
            <small class="pdu-seg-bytes">${esc(seg.bytes)} B${seg.changed ? " · CAMBIA" : ""}</small>
          </button>`;
      })
      .join("");

    const filtered =
      state.selectedPduIdx !== null && segs[state.selectedPduIdx]
        ? [{ seg: segs[state.selectedPduIdx], idx: state.selectedPduIdx }]
        : segs.map((seg, idx) => ({ seg, idx }));

    pduBreakdown.innerHTML = filtered
      .map(({ seg }) => {
        const lc = getLayerColor(seg.layer);
        const roleTag =
          seg.role === "header" ? "HEADER" : seg.role === "trailer" ? "TRAILER" : "PAYLOAD";
        const fieldsHtml = (seg.fields || [])
          .map(
            (f) => `
            <li class="pdu-field${f.example ? " is-example" : ""}" data-example="${String(Boolean(f.example))}">
              <div class="pdu-field-head">
                <span class="pdu-field-name">${esc(f.name)}</span>
                <span class="pdu-field-value">${esc(f.value)}${f.example ? ' <span class="example-tag">E.G.</span>' : ""}</span>
              </div>
              <p class="pdu-field-note">${esc(f.note)}</p>
            </li>`
          )
          .join("");

        return `
          <article class="pdu-segment-card" style="--lc:${lc}">
            <h4>L${seg.layer} · ${esc(seg.label)} (${esc(seg.bytes)} B · ${roleTag}${seg.changed ? " · Modificado en este salto" : ""})</h4>
            <ul class="pdu-fields">${fieldsHtml}</ul>
          </article>`;
      })
      .join("");
  }

  // -------------------- RENDER: RIGHT STEP DETAILS --------------------
  function renderStepDetails(step) {
    const primaryLayer = step.activeLayers[0] || 3;
    stepBadge.textContent = `Paso ${step.id} / ${SIM.steps.length} · ${step.pduName}`;
    stepBadge.style.setProperty("--lc", getLayerColor(primaryLayer));
    stepCommType.textContent = step.commScope;
    stepTitle.textContent = step.title;
    stepNarrative.textContent = step.narrative;

    const rowsHtml = (step.deviceStateRows || [])
      .map(
        (r) => `<tr><td>${esc(r.k)}</td><td>${esc(r.v)}</td></tr>`
      )
      .join("");

    stepDeviceState.innerHTML = `
      <div class="device-state-title">${esc(step.deviceStateTitle || "Estado")}</div>
      <div class="table-wrap">
        <table>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>`;
  }

  // -------------------- RENDER: BOTTOM PACKET FLOW TABLE --------------------
  function renderPacketFlow() {
    packetFlowBody.innerHTML = SIM.steps
      .map((step, idx) => {
        const r = step.flowRow;
        const isActive = idx === state.stepIdx;
        const isFuture = idx > state.stepIdx;
        const lc = getLayerColor(step.activeLayers[0] || 3);
        return `
          <tr class="flow-row${isActive ? " is-active" : ""}${isFuture ? " is-future" : ""}"
            data-step-idx="${idx}"
            style="--lc:${lc}"
            tabindex="0"
            aria-current="${isActive ? "step" : "false"}">
            <td>${esc(r.no)}</td>
            <td>${esc(r.stage)}</td>
            <td><code>${esc(r.macPair)}</code></td>
            <td><code>${esc(r.ipPair)}</code></td>
            <td><span class="pdu-pill" style="--lc:${lc}">${esc(r.pdu)}</span></td>
            <td>${esc(r.info)}</td>
            <td>${esc(r.bytes)} B</td>
          </tr>`;
      })
      .join("");

    const activeRow = packetFlowBody.querySelector("tr.is-active");
    if (activeRow) {
      activeRow.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }

  function renderCurrentStep() {
    const step = SIM.steps[state.stepIdx];
    if (!step) return;
    renderStepsList();
    renderOsiStrip(step);
    renderTopologySvg(step);
    renderPduInspector(step);
    renderStepDetails(step);
    renderPacketFlow();
    prevBtn.disabled = state.stepIdx === 0;
    nextBtn.disabled = state.stepIdx === SIM.steps.length - 1;
  }

  // -------------------- RENDER: THEORY VIEW --------------------
  function renderTheory() {
    theoryNav.innerHTML = THEORY.sections
      .map(
        (sec, i) =>
          `<a href="#sec-${esc(sec.id)}" class="${i === 0 ? "is-active" : ""}" data-sec-id="${esc(sec.id)}">${esc(sec.badge)} · ${esc(sec.title)}</a>`
      )
      .join("");

    theoryContent.innerHTML = THEORY.sections
      .map((sec) => {
        const blocksHtml = (sec.blocks || [])
          .map((b) => {
            if (b.type === "prose") {
              return `<div class="theory-block block-prose">
                ${b.heading ? `<h3>${esc(b.heading)}</h3>` : ""}
                ${(b.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join("")}
              </div>`;
            }
            if (b.type === "list") {
              return `<div class="theory-block block-list">
                ${b.heading ? `<h3>${esc(b.heading)}</h3>` : ""}
                <ul class="term-list">
                  ${(b.items || [])
                    .map(
                      (it) =>
                        `<li><strong class="list-term">${esc(it.term)}</strong><span class="list-desc">${esc(it.desc)}</span></li>`
                    )
                    .join("")}
                </ul>
              </div>`;
            }
            if (b.type === "diagram") {
              return `<figure class="theory-block block-diagram">
                ${b.heading ? `<h3>${esc(b.heading)}</h3>` : ""}
                <pre class="ascii-diagram"><code>${esc(b.ascii)}</code></pre>
                ${b.caption ? `<figcaption class="diagram-caption">${esc(b.caption)}</figcaption>` : ""}
              </figure>`;
            }
            if (b.type === "table") {
              return `<div class="theory-block block-table">
                ${b.heading ? `<h3>${esc(b.heading)}</h3>` : ""}
                <div class="table-wrap">
                  <table>
                    <thead><tr>${(b.headers || []).map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead>
                    <tbody>
                      ${(b.rows || [])
                        .map(
                          (row) =>
                            `<tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join("")}</tr>`
                        )
                        .join("")}
                    </tbody>
                  </table>
                </div>
              </div>`;
            }
            if (b.type === "callout") {
              return `<div class="theory-block block-callout callout" data-tone="${esc(b.tone || "info")}">
                <div class="callout-title">${esc(b.title)}</div>
                <p>${esc(b.text)}</p>
              </div>`;
            }
            return "";
          })
          .join("");

        return `<article class="theory-section" id="sec-${esc(sec.id)}">
          <header class="theory-head">
            <span class="theory-badge">${esc(sec.badge)}</span>
            <h2>${esc(sec.title)}</h2>
          </header>
          <p class="lead">${esc(sec.lead)}</p>
          ${blocksHtml}
        </article>`;
      })
      .join("");
  }

  // -------------------- RENDER: EXAM VIEW --------------------
  function updateExamProgress() {
    const total = THEORY.oralQuestions.length;
    const evaluated = state.examRevealed.size;
    examProgress.textContent = `${evaluated} de ${total} preguntas evaluadas`;
  }

  function renderExam() {
    examCards.innerHTML = THEORY.oralQuestions
      .map((q) => {
        const revealed = state.examRevealed.has(q.id);
        const checks = state.examChecks[q.id] || {};
        const answerHtml = (q.modelAnswer || [])
          .map((p) => `<p>${esc(p)}</p>`)
          .join("");
        const rubricHtml = (q.rubricPoints || [])
          .map((pt, idx) => {
            const checked = Boolean(checks[idx]);
            return `<li>
              <label>
                <input type="checkbox" data-q-id="${q.id}" data-r-idx="${idx}" ${checked ? "checked" : ""} />
                <span>${esc(pt)}</span>
              </label>
            </li>`;
          })
          .join("");

        return `<article class="exam-card${revealed ? " is-revealed" : ""}" data-q-card="${q.id}">
          <div class="exam-card-head">
            <span class="topic" data-topic="${esc(q.topic)}">Pregunta ${q.id} · ${esc(q.topic)}</span>
            <span class="status exam-status">${revealed ? "Evaluada" : "Pendiente"}</span>
          </div>
          <h3 class="question">${esc(q.question)}</h3>
          <textarea rows="3" placeholder="Anotá acá tu esquema de respuesta oral antes de revelar la respuesta modelo..." aria-label="Borrador de respuesta para la pregunta ${q.id}"></textarea>
          <div class="exam-card-actions">
            <button type="button" class="btn-primary" data-toggle-answer="${q.id}" aria-expanded="${String(revealed)}">
              ${revealed ? "Ocultar respuesta modelo" : "Ver respuesta modelo y rúbrica"}
            </button>
          </div>
          <div class="exam-answer" ${revealed ? "" : "hidden"}>
            <h4>Respuesta modelo de cátedra</h4>
            ${answerHtml}
            <h4>Checklist de rúbrica (¿mencionaste estos puntos?)</h4>
            <ul class="rubric-list">${rubricHtml}</ul>
          </div>
        </article>`;
      })
      .join("");

    updateExamProgress();
  }

  // -------------------- EVENTS --------------------
  viewTabs.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-view]");
    if (btn) setView(btn.dataset.view);
  });

  stageTabs.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-stage]");
    if (btn) setStage(btn.dataset.stage);
  });

  stepsList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-step-idx]");
    if (!btn) return;
    stopPlayback();
    goToStep(Number(btn.dataset.stepIdx));
    setDrawer(false);
  });

  pduBar.addEventListener("click", (e) => {
    const segBtn = e.target.closest("[data-seg-idx]");
    if (!segBtn) return;
    const idx = Number(segBtn.dataset.segIdx);
    state.selectedPduIdx = state.selectedPduIdx === idx ? null : idx;
    renderPduInspector(SIM.steps[state.stepIdx]);
  });

  packetFlowBody.addEventListener("click", (e) => {
    const row = e.target.closest("tr[data-step-idx]");
    if (!row) return;
    stopPlayback();
    goToStep(Number(row.dataset.stepIdx));
  });

  packetFlowBody.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const row = e.target.closest("tr[data-step-idx]");
    if (!row) return;
    e.preventDefault();
    stopPlayback();
    goToStep(Number(row.dataset.stepIdx));
  });

  prevBtn.addEventListener("click", () => {
    stopPlayback();
    goToStep(state.stepIdx - 1);
  });

  nextBtn.addEventListener("click", () => {
    stopPlayback();
    goToStep(state.stepIdx + 1);
  });

  resetBtn.addEventListener("click", () => {
    stopPlayback();
    goToStep(0);
  });

  playBtn.addEventListener("click", () => {
    if (state.playing) stopPlayback();
    else startPlayback();
  });

  speedBtn.addEventListener("click", () => {
    state.speedIdx = (state.speedIdx + 1) % SPEEDS.length;
    const sp = SPEEDS[state.speedIdx];
    speedBtn.textContent = `${sp}×`;
    speedBtn.setAttribute("aria-label", `Velocidad de reproducción: ${sp}×`);
    if (state.playing) startPlayback();
  });

  themeToggle.addEventListener("click", () => {
    const cur = htmlEl.getAttribute("data-theme") === "light" ? "light" : "dark";
    applyTheme(cur === "light" ? "dark" : "light");
  });

  if (mobileStepsBtn) {
    mobileStepsBtn.addEventListener("click", () => setDrawer(!state.drawerOpen));
  }
  if (stepsBackdrop) {
    stepsBackdrop.addEventListener("click", () => setDrawer(false));
  }

  theoryNav.addEventListener("click", (e) => {
    const link = e.target.closest("a[data-sec-id]");
    if (!link) return;
    theoryNav.querySelectorAll("a").forEach((a) => a.classList.remove("is-active"));
    link.classList.add("is-active");
  });

  examCards.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-toggle-answer]");
    if (!btn) return;
    const qId = Number(btn.dataset.toggleAnswer);
    if (state.examRevealed.has(qId)) state.examRevealed.delete(qId);
    else state.examRevealed.add(qId);
    renderExam();
  });

  examCards.addEventListener("change", (e) => {
    const cb = e.target.closest('input[type="checkbox"][data-q-id]');
    if (!cb) return;
    const qId = Number(cb.dataset.qId);
    const rIdx = Number(cb.dataset.rIdx);
    if (!state.examChecks[qId]) state.examChecks[qId] = {};
    state.examChecks[qId][rIdx] = cb.checked;
  });

  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    if (e.key === "Escape" && state.drawerOpen) {
      setDrawer(false);
      return;
    }
    if (e.key === "t" || e.key === "T") {
      const cur = htmlEl.getAttribute("data-theme") === "light" ? "light" : "dark";
      applyTheme(cur === "light" ? "dark" : "light");
      return;
    }
    if (state.view !== "simulator") return;

    if (e.key === " ") {
      e.preventDefault();
      if (state.playing) stopPlayback();
      else startPlayback();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stopPlayback();
      goToStep(state.stepIdx + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stopPlayback();
      goToStep(state.stepIdx - 1);
    }
  });

  // -------------------- EMBED MODE & THEME SYNC --------------------
  const isEmbedded = new URLSearchParams(window.location.search).get("embed") === "1";
  if (isEmbedded) {
    htmlEl.classList.add("is-embedded");
  }

  window.addEventListener("message", (e) => {
    if (e.origin !== window.location.origin && e.origin !== "null") return;
    if (!e.data || typeof e.data !== "object") return;
    if (e.data.type === "osi-set-theme" && (e.data.theme === "dark" || e.data.theme === "light")) {
      applyTheme(e.data.theme);
    }
  });

  // -------------------- INIT --------------------
  initTheme();
  renderTheory();
  renderExam();
  renderCurrentStep();
})();
