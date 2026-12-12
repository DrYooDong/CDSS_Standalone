import { esc, showToast, formatLineRange, shortSourceLabel } from './dom-utils.js';
import { normalizeVietnamese } from '../core/icd-utils.js';
import { parseImportedFile } from '../core/import-manager.js';

function renderInlineMd(text) {
  let out = esc(text);
  // Inline code (`...`)
  out = out.replace(/`([^`]+)`/g, '<code class="md-code">$1</code>');
  // Bold (**...**)
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // Italic (*...*)
  out = out.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '<em>$1</em>');
  return out;
}

function splitMdTableRow(line) {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

/**
 * Renders Markdown lines to clean clinical Web HTML while preserving exact source line numbers
 * for highlighting cited paragraphs, headings, list items, and table rows.
 */
function renderMarkdownDocument(lines, { highlightStart, highlightEnd, searchQuery }) {
  const qNorm = normalizeVietnamese(searchQuery);
  const hlEnd = highlightEnd || highlightStart;
  const isRangeHit = (s, e) => Boolean(highlightStart && s <= hlEnd && e >= highlightStart);
  const isSearchHit = (text) => Boolean(qNorm && normalizeVietnamese(text).includes(qNorm));

  const out = [];
  let firstTargetId = null;
  let i = 0;

  const markTarget = (id, hl, hit) => {
    if (!firstTargetId && (hit || hl)) firstTargetId = id;
  };

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();
    const lineNo = i + 1;

    if (!trimmed) {
      i++;
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(trimmed)) {
      out.push('<hr class="md-hr" />');
      i++;
      continue;
    }

    // Headings (#, ##, ###)
    const hMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      const hl = isRangeHit(lineNo, lineNo);
      const hit = isSearchHit(trimmed);
      const id = `md-line-${lineNo}`;
      markTarget(id, hl, hit);
      const cls = `md-h${level}${hl ? ' md-highlighted' : hit ? ' md-search-hit' : ''}`;
      out.push(`<h${level} id="${id}" class="${cls}">${renderInlineMd(hMatch[2])}</h${level}>`);
      i++;
      continue;
    }

    // Blockquote (> ...)
    if (trimmed.startsWith('>')) {
      const startLn = lineNo;
      const qLines = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        qLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      const endLn = i;
      const joined = qLines.join('\n');
      const hl = isRangeHit(startLn, endLn);
      const hit = isSearchHit(joined);
      const id = `md-line-${startLn}`;
      markTarget(id, hl, hit);
      const cls = `md-callout${hl ? ' md-highlighted' : hit ? ' md-search-hit' : ''}`;
      const bodyHtml = qLines
        .map((ql) => (ql ? `<p>${renderInlineMd(ql)}</p>` : ''))
        .join('');
      out.push(`<blockquote id="${id}" class="${cls}">${bodyHtml}</blockquote>`);
      continue;
    }

    // Markdown pipe table
    if (trimmed.startsWith('|') && i + 1 < lines.length && /^\|\s*:?-+/.test(lines[i + 1].trim())) {
      const headers = splitMdTableRow(lines[i]);
      i += 2; // Skip header + separator
      const rowsHtml = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const rLineNo = i + 1;
        const rRaw = lines[i];
        const cells = splitMdTableRow(rRaw);
        const hl = isRangeHit(rLineNo, rLineNo);
        const hit = isSearchHit(rRaw);
        const id = `md-line-${rLineNo}`;
        markTarget(id, hl, hit);
        const cls = hl ? ' class="md-highlighted"' : hit ? ' class="md-search-hit"' : '';
        rowsHtml.push(
          `<tr id="${id}"${cls} data-line="${rLineNo}">${cells
            .map((cell, ci) => `<td${ci === 0 ? ' class="md-td-lead"' : ''}>${renderInlineMd(cell)}</td>`)
            .join('')}</tr>`
        );
        i++;
      }
      out.push(`
        <div class="md-table-wrap">
          <table class="md-table">
            <thead><tr>${headers.map((h) => `<th>${renderInlineMd(h)}</th>`).join('')}</tr></thead>
            <tbody>${rowsHtml.join('')}</tbody>
          </table>
        </div>
      `);
      continue;
    }

    // Unordered / Ordered list block
    if (/^(\s*[-*]\s+|\s*\d+\.\s+)/.test(raw)) {
      const isOrdered = /^\s*\d+\.\s+/.test(raw);
      const tag = isOrdered ? 'ol' : 'ul';
      const itemsHtml = [];
      while (i < lines.length && /^(\s*[-*]\s+|\s*\d+\.\s+)/.test(lines[i])) {
        const lNo = i + 1;
        const lRaw = lines[i];
        const text = lRaw.replace(/^\s*(?:[-*]|\d+\.)\s+/, '');
        const hl = isRangeHit(lNo, lNo);
        const hit = isSearchHit(lRaw);
        const id = `md-line-${lNo}`;
        markTarget(id, hl, hit);
        const cls = hl ? ' class="md-highlighted"' : hit ? ' class="md-search-hit"' : '';
        itemsHtml.push(`<li id="${id}"${cls}>${renderInlineMd(text)}</li>`);
        i++;
      }
      out.push(`<${tag} class="md-list">${itemsHtml.join('')}</${tag}>`);
      continue;
    }

    // Standard paragraph
    const hl = isRangeHit(lineNo, lineNo);
    const hit = isSearchHit(raw);
    const id = `md-line-${lineNo}`;
    markTarget(id, hl, hit);
    const cls = `md-p${hl ? ' md-highlighted' : hit ? ' md-search-hit' : ''}`;
    out.push(`<p id="${id}" class="${cls}">${renderInlineMd(trimmed)}</p>`);
    i++;
  }

  return { html: `<article class="md-doc">${out.join('')}</article>`, firstTargetId };
}

export function createSourceDrawer({ getSourcesMap }) {
  const backdrop = document.getElementById('source-drawer-backdrop');
  const drawer = document.getElementById('source-drawer');
  const closeBtn = document.getElementById('drawer-close');
  const titleEl = document.getElementById('drawer-title');
  const metaEl = document.getElementById('drawer-meta');
  const fileSelect = document.getElementById('drawer-file-select');
  const searchInput = document.getElementById('drawer-search-input');
  const contentEl = document.getElementById('drawer-content');
  const toolbarEl = drawer.querySelector('.drawer-toolbar');

  // Inject Formatted vs Raw toggle button into drawer toolbar
  let viewMode = 'formatted'; // 'formatted' | 'raw'
  const modeToggleBtn = document.createElement('button');
  modeToggleBtn.type = 'button';
  modeToggleBtn.className = 'btn btn-sm';
  modeToggleBtn.title = 'Chuyển đổi giữa chế độ đọc định dạng Web và nguyên văn từng dòng';
  toolbarEl.appendChild(modeToggleBtn);

  function syncModeButton() {
    modeToggleBtn.textContent = viewMode === 'formatted' ? 'Xem số dòng' : 'Đọc chuẩn Web';
  }
  syncModeButton();

  let currentFile = null;
  let highlightStart = null;
  let highlightEnd = null;
  let searchQuery = '';

  function syncFileSelect() {
    const map = getSourcesMap();
    const opts = Array.from(map.values())
      .map((doc) => `<option value="${esc(doc.file)}">${esc(doc.shortLabel || doc.file)}</option>`)
      .join('');
    fileSelect.innerHTML = opts;
    if (currentFile && map.has(currentFile)) {
      fileSelect.value = currentFile;
    }
  }

  function renderContent() {
    const map = getSourcesMap();
    const doc = map.get(currentFile);
    if (!doc) {
      contentEl.innerHTML = '<div class="empty-state">Không tìm thấy tài liệu nguồn.</div>';
      return;
    }

    titleEl.textContent = doc.title || doc.shortLabel || doc.file;
    const shaNote = doc.sha256 ? ` · SHA-256: ${doc.sha256.slice(0, 12)}` : ' · Tài liệu bổ sung cục bộ';
    const hlNote = highlightStart ? ` · Đối chiếu ${formatLineRange(highlightStart, highlightEnd)}` : '';
    metaEl.textContent = `${doc.file} · ${doc.lines.length} dòng${shaNote}${hlNote}`;

    if (viewMode === 'formatted') {
      contentEl.classList.remove('raw-mode');
      const { html, firstTargetId } = renderMarkdownDocument(doc.lines, {
        highlightStart,
        highlightEnd,
        searchQuery
      });
      contentEl.innerHTML = html;
      if (firstTargetId) {
        requestAnimationFrame(() => {
          document.getElementById(firstTargetId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      }
      return;
    }

    // Raw line-numbered audit mode
    contentEl.classList.add('raw-mode');
    const qNorm = normalizeVietnamese(searchQuery);
    const htmlParts = [];
    let firstTargetId = null;

    for (let i = 0; i < doc.lines.length; i++) {
      const lineNo = i + 1;
      const text = doc.lines[i];
      const isHighlighted = highlightStart && lineNo >= highlightStart && lineNo <= (highlightEnd || highlightStart);
      const isSearchHit = qNorm && normalizeVietnamese(text).includes(qNorm);

      let cls = 'source-line';
      if (isHighlighted) cls += ' highlighted';
      else if (isSearchHit) cls += ' search-hit';

      const rowId = `src-line-${lineNo}`;
      if (!firstTargetId && (isSearchHit || isHighlighted)) {
        firstTargetId = rowId;
      }

      htmlParts.push(
        `<div id="${rowId}" class="${cls}"><span class="source-lineno">${lineNo}</span><span class="source-text">${esc(text || ' ')}</span></div>`
      );
    }

    contentEl.innerHTML = htmlParts.join('');

    if (firstTargetId) {
      requestAnimationFrame(() => {
        document.getElementById(firstTargetId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
  }

  function open({ file, startLine = null, endLine = null }) {
    const map = getSourcesMap();
    currentFile = map.has(file) ? file : map.keys().next().value;
    highlightStart = startLine;
    highlightEnd = endLine || startLine;
    searchQuery = '';
    searchInput.value = '';
    syncFileSelect();
    renderContent();
    backdrop.classList.remove('hidden');
    drawer.classList.remove('hidden');
  }

  function close() {
    backdrop.classList.add('hidden');
    drawer.classList.add('hidden');
  }

  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', close);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.classList.contains('hidden')) {
      close();
    }
  });

  modeToggleBtn.addEventListener('click', () => {
    viewMode = viewMode === 'formatted' ? 'raw' : 'formatted';
    syncModeButton();
    renderContent();
  });

  fileSelect.addEventListener('change', () => {
    currentFile = fileSelect.value;
    highlightStart = null;
    highlightEnd = null;
    renderContent();
  });

  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value;
    renderContent();
  });

  return { open, close };
}

export function renderSourcesTab({ container, baseSources, customPacks, rules, onOpenSource, onAddPack, onRemovePack }) {
  const sampleJsonTemplate = JSON.stringify(
    {
      packName: 'Gói bổ sung nội viện (Mẫu)',
      sourceFile: '04-bo-sung-noi-vien.md',
      title: 'Quy định BHYT bổ sung của bệnh viện',
      items: [
        {
          id: 'custom-example-1',
          kind: 'thuoc',
          category: 'Thuốc bổ sung nội viện',
          name: 'Tên hoạt chất / thuốc mẫu',
          aliases: ['Biệt dược mẫu'],
          route: 'Uống',
          reimbursementRate: '100%',
          riskLevel: 'high',
          recommendedIcd: [
            { code: 'I10', label: 'Tăng huyết áp', role: 'primary', sourceFile: '04-bo-sung-noi-vien.md', line: 1 }
          ],
          excludedIcd: [],
          conditions: [
            { text: 'Ghi rõ điều kiện thanh toán trích từ văn bản gốc.', sourceFile: '04-bo-sung-noi-vien.md', startLine: 1, endLine: 1 }
          ],
          checklist: [],
          legalRefs: ['Thông tư / Công văn nội viện'],
          sources: [{ file: '04-bo-sung-noi-vien.md', section: 'Mục 1', startLine: 1, endLine: 1 }]
        }
      ]
    },
    null,
    2
  );

  container.innerHTML = `
    <div class="card" style="padding:16px; margin-bottom:14px;">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:12px;">
        <div>
          <h2 style="margin:0; font-size:16px;">Kho Tài liệu Gốc Đã Chuẩn hóa & Đối chiếu</h2>
          <div style="font-size:12.5px; color:var(--ink-3);">Mọi mã ICD-10, điều kiện thanh toán và cảnh báo loại trừ đều được kiểm định tự động khớp 100% với từng dòng tài liệu gốc.</div>
        </div>
        <span class="badge badge-pass">✓ Kiểm định nguồn 100% · Hoạt động Offline</span>
      </div>

      <div class="sources-grid">
        ${baseSources
          .map(
            (doc) => `
          <div class="card source-doc-card">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:6px;">
                <span class="badge badge-cls">${esc(doc.shortLabel)}</span>
                <span style="font-size:11px; color:var(--ink-3); font-family:var(--font-mono);">${doc.lines.length} dòng</span>
              </div>
              <div style="font-weight:700; font-size:13.5px; margin-bottom:4px;">${esc(doc.title)}</div>
              <div style="font-size:12px; color:var(--ink-2); margin-bottom:6px;">${esc(doc.scope)}</div>
              <div style="font-size:11px; color:var(--ink-3); font-family:var(--font-mono);">File: ${esc(doc.file)} · SHA-256: ${esc((doc.sha256 || '').slice(0, 12))}</div>
            </div>
            <div>
              <button class="btn btn-soft btn-sm js-open-full-source" data-file="${esc(doc.file)}">
                📄 Đọc tài liệu chuẩn Web
              </button>
            </div>
          </div>
        `
          )
          .join('')}
      </div>

      <div class="import-box">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-start; gap:10px;">
          <div style="max-width:660px;">
            <div style="font-weight:700; font-size:14px; color:var(--primary); margin-bottom:3px;">
              + Nạp thêm tài liệu gốc / quy định BHYT bổ sung (Lưu 100% cục bộ)
            </div>
            <div style="font-size:12.5px; color:var(--ink-2);">
              Hỗ trợ nạp file <strong>.json</strong> (cấu trúc chuẩn) hoặc file <strong>.md</strong> (chứa bảng phân tách bằng Tab hoặc <code>|</code> có mã ICD-10). Dữ liệu được lưu cục bộ trên trình duyệt, không gửi ra ngoài mạng.
            </div>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            <label class="btn btn-primary btn-sm" style="cursor:pointer;">
              ⬆ Chọn file .md / .json
              <input id="custom-pack-file-input" type="file" accept=".md,.txt,.json" style="display:none;" />
            </label>
            <button id="btn-download-json-template" class="btn btn-sm">⬇ Tải file JSON mẫu</button>
          </div>
        </div>

        ${
          customPacks.length > 0
            ? `
          <div style="margin-top:12px; display:flex; flex-direction:column; gap:6px;">
            ${customPacks
              .map(
                (p) => `
              <div class="selected-order-pill">
                <div>
                  <span class="badge badge-warn">Bổ sung cục bộ</span>
                  <strong style="margin-left:6px;">${esc(p.name)}</strong>
                  <span style="font-size:12px; color:var(--ink-3); margin-left:6px;">(${p.items.length} mục)</span>
                </div>
                <div style="display:flex; gap:6px;">
                  <button class="btn btn-sm js-open-full-source" data-file="${esc(p.sourceDoc.file)}">Xem tài liệu</button>
                  <button class="btn btn-danger-soft btn-sm js-remove-pack" data-pack-id="${esc(p.id)}">Xóa gói</button>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        `
            : ''
        }
      </div>
    </div>

    <div class="card" style="padding:16px; margin-bottom:14px;">
      <h2 style="margin:0 0 10px; font-size:16px;">Nguyên tắc Mã hóa ICD-10 & Pháp lý Cốt lõi</h2>
      ${(rules.codingPrinciples || [])
        .map(
          (p) => `
        <div class="card principle-card">
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
            <strong style="font-size:13.5px; color:var(--ink);">${esc(p.title)}</strong>
            <button class="source-btn js-open-source" title="${esc(p.source.file)}" data-file="${esc(p.source.file)}" data-start="${p.source.startLine}" data-end="${p.source.endLine}">
              📄 ${esc(shortSourceLabel(p.source.file))} · ${formatLineRange(p.source.startLine, p.source.endLine)}
            </button>
          </div>
          <div style="font-size:13px; color:var(--ink-2);">${esc(p.summary)}</div>
        </div>
      `
        )
        .join('')}
    </div>

    <div class="card" style="padding:16px;">
      <h2 style="margin:0 0 10px; font-size:16px;">Danh mục Văn bản Pháp lý Trích dẫn trong 03 Tài liệu</h2>
      <div style="display:flex; flex-direction:column; gap:8px;">
        ${(rules.legalDocuments || [])
          .map(
            (doc) => `
          <div style="display:flex; flex-wrap:wrap; align-items:flex-start; justify-content:space-between; gap:8px; padding-bottom:8px; border-bottom:1px solid var(--border);">
            <div style="flex:1; min-width:240px;">
              <span class="badge badge-neutral" style="margin-right:6px;">${esc(doc.code)}</span>
              <span style="font-size:13px; color:var(--ink-2);">${esc(doc.desc)}</span>
            </div>
            <button class="source-btn js-open-source" title="${esc(doc.source.file)}" data-file="${esc(doc.source.file)}" data-start="${doc.source.startLine}" data-end="${doc.source.endLine}">
              📄 ${esc(shortSourceLabel(doc.source.file))} · ${formatLineRange(doc.source.startLine, doc.source.endLine)}
            </button>
          </div>
        `
          )
          .join('')}
      </div>
    </div>
  `;

  container.querySelectorAll('.js-open-full-source').forEach((btn) => {
    btn.addEventListener('click', () => {
      onOpenSource({ file: btn.dataset.file, startLine: null, endLine: null });
    });
  });

  container.querySelectorAll('.js-open-source').forEach((btn) => {
    btn.addEventListener('click', () => {
      onOpenSource({
        file: btn.dataset.file,
        startLine: Number(btn.dataset.start),
        endLine: Number(btn.dataset.end)
      });
    });
  });

  container.querySelectorAll('.js-remove-pack').forEach((btn) => {
    btn.addEventListener('click', () => {
      onRemovePack(btn.dataset.packId);
    });
  });

  const fileInput = container.querySelector('#custom-pack-file-input');
  if (fileInput) {
    fileInput.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const pack = parseImportedFile(file.name, text);
        await onAddPack(pack);
        showToast(`Đã nạp thành công ${pack.items.length} mục từ ${file.name}`);
      } catch (err) {
        showToast(`Lỗi nạp file: ${err.message}`);
      } finally {
        fileInput.value = '';
      }
    });
  }

  const dlBtn = container.querySelector('#btn-download-json-template');
  if (dlBtn) {
    dlBtn.addEventListener('click', () => {
      const blob = new Blob([sampleJsonTemplate], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'mau-goi-du-lieu-bhyt.json';
      a.click();
      URL.revokeObjectURL(url);
    });
  }
}
