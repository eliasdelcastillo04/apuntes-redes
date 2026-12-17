(function () {
  "use strict";

  const notes = Array.isArray(window.APUNTES) ? window.APUNTES : [];
  let activeNoteId = notes[0] ? notes[0].id : null;
  let searchQuery = "";

  const topbar = document.getElementById("topbar");
  const sidebar = document.getElementById("sidebar");
  const sidebarBackdrop = document.getElementById("sidebarBackdrop");
  const menuToggle = document.getElementById("menuToggle");
  const notesNav = document.getElementById("notesNav");
  const outlineNav = document.getElementById("outlineNav");
  const outlineSection = document.getElementById("outlineSection");
  const noteArticle = document.getElementById("noteArticle");
  const noteMeta = document.getElementById("noteMeta");
  const notePagination = document.getElementById("notePagination");
  const searchInput = document.getElementById("searchInput");
  const copyMdBtn = document.getElementById("copyMdBtn");
  const themeToggle = document.getElementById("themeToggle");

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function slugify(text) {
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "seccion";
  }

  function renderInline(text) {
    const codeSpans = [];
    let safe = text.replace(/`([^`]+)`/g, function (_, code) {
      const idx = codeSpans.length;
      codeSpans.push("<code>" + escapeHtml(code) + "</code>");
      return "\u0000CODE" + idx + "\u0000";
    });

    safe = escapeHtml(safe);
    safe = safe.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    safe = safe.replace(/\*([^*]+)\*/g, "<em>$1</em>");

    safe = safe.replace(/\u0000CODE(\d+)\u0000/g, function (_, idx) {
      return codeSpans[Number(idx)];
    });
    return safe;
  }

  function parseTable(lines, startIdx) {
    const headerCells = lines[startIdx]
      .trim()
      .replace(/^\||\|$/g, "")
      .split("|")
      .map((c) => c.trim());

    let i = startIdx + 2; // skip separator row
    const rows = [];
    while (i < lines.length && lines[i].trim().startsWith("|")) {
      const cells = lines[i]
        .trim()
        .replace(/^\||\|$/g, "")
        .split("|")
        .map((c) => c.trim());
      rows.push(cells);
      i++;
    }

    let html = '<div class="table-wrap"><table><thead><tr>';
    for (const cell of headerCells) {
      html += "<th>" + renderInline(cell) + "</th>";
    }
    html += "</tr></thead><tbody>";
    for (const row of rows) {
      html += "<tr>";
      for (let c = 0; c < headerCells.length; c++) {
        html += "<td>" + renderInline(row[c] || "") + "</td>";
      }
      html += "</tr>";
    }
    html += "</tbody></table></div>";
    return { html, nextIdx: i };
  }

  function renderMarkdown(md) {
    const lines = md.replace(/\r\n/g, "\n").split("\n");
    const headings = [];
    const out = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      // Fenced code block
      if (trimmed.startsWith("```")) {
        const codeLines = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith("```")) {
          codeLines.push(lines[i]);
          i++;
        }
        i++; // skip closing fence
        out.push("<pre><code>" + escapeHtml(codeLines.join("\n")) + "</code></pre>");
        continue;
      }

      // Horizontal rule
      if (/^---+$/.test(trimmed)) {
        out.push("<hr>");
        i++;
        continue;
      }

      // Headings
      const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const rawText = headingMatch[2].trim();
        const id = slugify(rawText);
        if (level === 2) {
          headings.push({ id, text: rawText });
        }
        out.push(`<h${level} id="${id}">${renderInline(rawText)}</h${level}>`);
        i++;
        continue;
      }

      // Table
      if (
        trimmed.startsWith("|") &&
        i + 1 < lines.length &&
        /^\|?[\s:-]+\|/.test(lines[i + 1].trim())
      ) {
        const parsed = parseTable(lines, i);
        out.push(parsed.html);
        i = parsed.nextIdx;
        continue;
      }

      // Blockquote
      if (trimmed.startsWith(">")) {
        const quoteLines = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) {
          quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
          i++;
        }
        out.push("<blockquote><p>" + renderInline(quoteLines.join(" ")) + "</p></blockquote>");
        continue;
      }

      // Unordered list (supports 1 nested level, - or *)
      if (/^[-*]\s+/.test(trimmed)) {
        let listHtml = "<ul>";
        while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
          const indentMatch = /^(\s*)/.exec(lines[i]);
          const indent = indentMatch[1].length;
          if (indent >= 2) {
            if (listHtml.endsWith("</li>")) {
              listHtml = listHtml.slice(0, -5);
            }
            const isOrdered = /^\s{2,}\d+\.\s+/.test(lines[i]);
            const tag = isOrdered ? "ol" : "ul";
            listHtml += `<${tag}>`;
            while (
              i < lines.length &&
              (isOrdered ? /^\s{2,}\d+\.\s+/.test(lines[i]) : /^\s{2,}[-*]\s+/.test(lines[i]))
            ) {
              const subText = lines[i].replace(/^\s*(?:[-*]|\d+\.)\s+/, "");
              listHtml += "<li>" + renderInline(subText) + "</li>";
              i++;
            }
            listHtml += `</${tag}></li>`;
          } else if (/^[-*]\s+/.test(lines[i].trim())) {
            const content = lines[i].replace(/^\s*[-*]\s+/, "");
            listHtml += "<li>" + renderInline(content) + "</li>";
            i++;
          } else {
            break;
          }
        }
        listHtml += "</ul>";
        out.push(listHtml);
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(trimmed)) {
        let listHtml = "<ol>";
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          const itemText = lines[i].replace(/^\s*\d+\.\s+/, "");
          listHtml += "<li>" + renderInline(itemText) + "</li>";
          i++;
        }
        listHtml += "</ol>";
        out.push(listHtml);
        continue;
      }

      // Paragraph
      const paraLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,4}\s+|---+$|```|>|\|\s*|\s*[-*]\s+|\s*\d+\.\s+)/.test(lines[i].trim())
      ) {
        paraLines.push(lines[i].trim());
        i++;
      }
      out.push("<p>" + renderInline(paraLines.join(" ")) + "</p>");
    }

    return { html: out.join("\n"), headings };
  }

  function getFilteredNotes() {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.markdown.toLowerCase().includes(q)
    );
  }

  function renderSidebar() {
    const filtered = getFilteredNotes();
    notesNav.innerHTML = "";

    if (filtered.length === 0) {
      const p = document.createElement("p");
      p.className = "note-meta";
      p.textContent = "Sin resultados para tu búsqueda.";
      notesNav.appendChild(p);
      return;
    }

    filtered.forEach((note, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "note-link" + (note.id === activeNoteId ? " is-active" : "");
      btn.textContent = `${index + 1}. ${note.title}`;
      btn.addEventListener("click", () => {
        selectNote(note.id);
        closeSidebar();
      });
      notesNav.appendChild(btn);
    });
  }

  function renderOutline(headings) {
    outlineNav.innerHTML = "";
    if (!headings.length) {
      outlineSection.hidden = true;
      return;
    }
    outlineSection.hidden = false;
    headings.forEach((h) => {
      const a = document.createElement("a");
      a.className = "outline-link";
      a.href = "#" + h.id;
      a.textContent = h.text;
      a.addEventListener("click", closeSidebar);
      outlineNav.appendChild(a);
    });
  }

  function renderPagination(currentIndex) {
    notePagination.innerHTML = "";
    if (notes.length <= 1) {
      notePagination.hidden = true;
      return;
    }
    notePagination.hidden = false;

    const prev = notes[currentIndex - 1];
    const next = notes[currentIndex + 1];

    if (prev) {
      const prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "page-btn";
      prevBtn.textContent = "← " + prev.title;
      prevBtn.addEventListener("click", () => selectNote(prev.id));
      notePagination.appendChild(prevBtn);
    } else {
      notePagination.appendChild(document.createElement("span"));
    }

    if (next) {
      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "page-btn";
      nextBtn.textContent = next.title + " →";
      nextBtn.addEventListener("click", () => selectNote(next.id));
      notePagination.appendChild(nextBtn);
    }
  }

  function selectNote(id) {
    const idx = notes.findIndex((n) => n.id === id);
    const note = idx >= 0 ? notes[idx] : notes[0];
    if (!note) {
      noteArticle.innerHTML = '<p class="empty-state">Todavía no hay apuntes cargados.</p>';
      noteMeta.textContent = "";
      return;
    }

    activeNoteId = note.id;
    const { html, headings } = renderMarkdown(note.markdown);
    noteArticle.innerHTML = html;
    noteMeta.textContent = `Apunte ${idx + 1} de ${notes.length} · Actualizado ${note.date}`;

    renderSidebar();
    renderOutline(headings);
    renderPagination(idx);

    if (window.location.hash !== "#" + note.id) {
      history.replaceState(null, "", "#" + note.id);
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  // Mobile sidebar drawer
  function openSidebar() {
    sidebar.classList.add("is-open");
    sidebarBackdrop.hidden = false;
    menuToggle.setAttribute("aria-expanded", "true");
  }

  function closeSidebar() {
    sidebar.classList.remove("is-open");
    sidebarBackdrop.hidden = true;
    menuToggle.setAttribute("aria-expanded", "false");
  }

  const mobileMq = window.matchMedia("(max-width: 960px)");

  function applyDesktopSidebar(collapsed) {
    document.body.classList.toggle("is-sidebar-collapsed", collapsed);
    if (!mobileMq.matches) {
      menuToggle.setAttribute("aria-expanded", String(!collapsed));
      menuToggle.setAttribute(
        "aria-label",
        collapsed ? "Mostrar índice de apuntes" : "Ocultar índice de apuntes"
      );
    }
    try {
      localStorage.setItem("redes-apuntes-sidebar-collapsed", collapsed ? "1" : "0");
    } catch {
      // ignore storage errors
    }
  }

  const savedCollapsed = (() => {
    try {
      return localStorage.getItem("redes-apuntes-sidebar-collapsed") === "1";
    } catch {
      return false;
    }
  })();
  applyDesktopSidebar(savedCollapsed);

  menuToggle.addEventListener("click", () => {
    if (mobileMq.matches) {
      if (sidebar.classList.contains("is-open")) {
        closeSidebar();
      } else {
        openSidebar();
      }
    } else {
      const next = !document.body.classList.contains("is-sidebar-collapsed");
      applyDesktopSidebar(next);
    }
  });
  sidebarBackdrop.addEventListener("click", closeSidebar);

  // Scroll header separation
  window.addEventListener(
    "scroll",
    () => {
      topbar.classList.toggle("is-scrolled", window.scrollY > 8);
    },
    { passive: true }
  );

  // Search
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    const filtered = getFilteredNotes();
    renderSidebar();
    if (filtered.length > 0 && !filtered.some((n) => n.id === activeNoteId)) {
      selectNote(filtered[0].id);
    }
  });

  // Copy Markdown
  copyMdBtn.addEventListener("click", async () => {
    const note = notes.find((n) => n.id === activeNoteId);
    if (!note) return;
    try {
      await navigator.clipboard.writeText(note.markdown);
      copyMdBtn.textContent = "Copiado";
      setTimeout(() => {
        copyMdBtn.textContent = "Copiar Markdown";
      }, 1800);
    } catch {
      copyMdBtn.textContent = "Error al copiar";
      setTimeout(() => {
        copyMdBtn.textContent = "Copiar Markdown";
      }, 1800);
    }
  });

  // Theme toggle
  const layoutEl = document.getElementById("top");
  const modeSwitch = document.getElementById("modeSwitch");
  const explorerView = document.getElementById("explorerView");
  const explorerFrame = document.getElementById("explorerFrame");

  function syncExplorerTheme(theme) {
    if (!explorerFrame || !explorerFrame.contentWindow) return;
    const targetOrigin =
      window.location.origin && window.location.origin !== "null"
        ? window.location.origin
        : "*";
    explorerFrame.contentWindow.postMessage(
      { type: "osi-set-theme", theme },
      targetOrigin
    );
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    syncExplorerTheme(theme);
    try {
      localStorage.setItem("redes-apuntes-theme", theme);
    } catch {
      // ignore storage errors
    }
  }

  const savedTheme = (() => {
    try {
      return localStorage.getItem("redes-apuntes-theme");
    } catch {
      return null;
    }
  })();
  const prefersDark =
    window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(savedTheme || (prefersDark ? "dark" : "light"));

  if (explorerFrame) {
    explorerFrame.addEventListener("load", () => {
      const current = document.documentElement.getAttribute("data-theme") || "dark";
      syncExplorerTheme(current);
    });
  }

  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
  });

  // Mode switch (notes <-> explorer)
  function setMode(mode, updateHash) {
    const isExplorer = mode === "explorer";
    if (layoutEl) layoutEl.hidden = isExplorer;
    if (explorerView) explorerView.hidden = !isExplorer;
    document.body.classList.toggle("is-explorer-mode", isExplorer);
    if (isExplorer) {
      closeSidebar();
      const current = document.documentElement.getAttribute("data-theme") || "dark";
      syncExplorerTheme(current);
    }
    if (modeSwitch) {
      modeSwitch.querySelectorAll("[data-mode]").forEach((btn) => {
        const active = btn.dataset.mode === mode;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
        btn.tabIndex = active ? 0 : -1;
      });
    }
    if (updateHash) {
      const nextHash = isExplorer ? "#explorador-osi" : "#" + (activeNoteId || "top");
      if (window.location.hash !== nextHash) {
        history.pushState(null, "", nextHash);
      }
    }
  }

  if (modeSwitch) {
    modeSwitch.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-mode]");
      if (!btn) return;
      setMode(btn.dataset.mode, true);
    });
  }

  const brandHome = document.getElementById("brandHome");
  if (brandHome) {
    brandHome.addEventListener("click", () => setMode("notes", false));
  }

  window.addEventListener("hashchange", () => {
    const h = window.location.hash.replace(/^#/, "");
    if (h === "explorador-osi") {
      setMode("explorer", false);
    } else {
      setMode("notes", false);
      if (notes.some((n) => n.id === h) && h !== activeNoteId) {
        selectNote(h);
      }
    }
  });

  // Initialize from hash if present
  const hashId = window.location.hash.replace(/^#/, "");
  const initial = notes.some((n) => n.id === hashId) ? hashId : activeNoteId;
  selectNote(initial);
  setMode(hashId === "explorador-osi" ? "explorer" : "notes", false);
})();
