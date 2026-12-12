import { esc, copyToClipboard, formatLineRange, showToast, shortSourceLabel } from './dom-utils.js';
import { searchCatalog, reverseLookupIcd, buildIcdIndex } from '../core/search-engine.js';
import { formatIcdXml, looksLikeIcdQuery } from '../core/icd-utils.js';

export function createLookupView({
  container,
  getCatalog,
  getSourcesList,
  getSelectedCheckerIds,
  onToggleCheckerItem,
  onAddIcdToChecker,
  onOpenSource
}) {
  const state = {
    mode: 'items', // 'items' | 'icd'
    query: '',
    kind: 'all', // 'all' | 'thuoc' | 'cls'
    risk: 'all', // 'all' | 'high' | 'has-excluded'
    sourceFile: 'all',
    selectedItemId: null,
    reverseIcdCode: ''
  };

  function selectItem(itemId, optionalQuery = '') {
    state.mode = 'items';
    state.kind = 'all';
    state.risk = 'all';
    state.sourceFile = 'all';
    state.query = String(optionalQuery || '').trim();
    state.selectedItemId = itemId || null;
    render();
    requestAnimationFrame(() => {
      const card = container.querySelector(`.item-card[data-id="${CSS.escape(String(itemId || ''))}"]`);
      if (card) card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  }

  function setSearchQuery(q, preferredMode = null) {
    state.query = String(q || '').trim();
    if (preferredMode) {
      state.mode = preferredMode;
      if (preferredMode === 'icd') state.reverseIcdCode = state.query.toUpperCase();
    } else if (looksLikeIcdQuery(state.query)) {
      state.mode = 'icd';
      state.reverseIcdCode = state.query.toUpperCase();
    } else {
      state.mode = 'items';
    }
    render();
  }

  function renderItemDetail(item) {
    if (!item) {
      return `
        <div class="card detail-pane">
          <div class="empty-state">
            <strong>Chọn một mục bên trái để xem chi tiết</strong>
            Hiển thị đầy đủ mã ICD-10 khuyến cáo, mã loại trừ, điều kiện BHYT và trích dẫn nguyên văn từ tài liệu gốc.
          </div>
        </div>
      `;
    }

    const checkerIds = getSelectedCheckerIds();
    const inChecker = checkerIds.includes(item.id);
    const kindBadge =
      item.kind === 'thuoc'
        ? '<span class="badge badge-thuoc">Thuốc</span>'
        : '<span class="badge badge-cls">Cận lâm sàng</span>';
    const riskBadge =
      item.riskLevel === 'high' ? '<span class="badge badge-high">Nguy cơ xuất toán cao</span>' : '';
    const customBadge = item.isCustom ? '<span class="badge badge-warn">Bổ sung cục bộ</span>' : '';

    const recCodesXml = formatIcdXml((item.recommendedIcd || []).filter((r) => !r.code.includes('-')).map((r) => r.code));

    return `
      <div class="card detail-pane">
        <div class="detail-header">
          <div style="flex:1; min-width:220px;">
            <div style="display:flex; flex-wrap:wrap; gap:5px; align-items:center;">
              ${kindBadge}
              ${riskBadge}
              ${customBadge}
              <span class="badge badge-neutral">${esc(item.category)}</span>
            </div>
            <h2 class="detail-title">${esc(item.name)}</h2>
            ${
              item.aliases && item.aliases.length > 0
                ? `<div style="font-size:12px; color:var(--ink-3);">Tên gọi / từ khóa: ${esc(item.aliases.join(', '))}</div>`
                : ''
            }
            <div class="detail-meta-row">
              ${item.route ? `<span class="badge badge-neutral">Đường dùng: ${esc(item.route)}</span>` : ''}
              ${item.reimbursementRate ? `<span class="badge badge-warn">BHYT: ${esc(item.reimbursementRate)}</span>` : ''}
              ${(item.legalRefs || []).map((ref) => `<span class="badge badge-neutral">${esc(ref)}</span>`).join('')}
            </div>
          </div>

          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            <button class="btn ${inChecker ? 'btn-soft' : 'btn-primary'} btn-sm js-toggle-checker" data-id="${esc(item.id)}">
              ${inChecker ? '✓ Đang trong Tiền kiểm' : '+ Đưa vào Tiền kiểm'}
            </button>
          </div>
        </div>

        ${
          item.excludedIcd && item.excludedIcd.length > 0
            ? `
          <div class="detail-section">
            <div class="detail-section-title" style="color:var(--red);">
              <span>⚠ Mã ICD-10 Loại trừ / Nguy cơ xuất toán (${item.excludedIcd.length})</span>
            </div>
            <div class="icd-grid">
              ${item.excludedIcd
                .map(
                  (icd) => `
                <div class="icd-row ${icd.severity === 'warning' ? 'warning' : 'excluded'}">
                  <button class="icd-code-btn js-jump-icd" data-code="${esc(icd.code)}" title="Tra ngược mã ${esc(icd.code)}">
                    ${esc(icd.code)}
                  </button>
                  <div class="icd-desc">
                    <div><strong>${esc(icd.label)}</strong></div>
                    ${icd.reason ? `<div class="icd-subreason">${esc(icd.reason)}</div>` : ''}
                  </div>
                  <div class="icd-actions">
                    <button class="source-btn js-open-source" data-file="${esc(icd.sourceFile)}" data-start="${icd.line}" data-end="${icd.line}" title="Xem đúng dòng tài liệu gốc">
                      D.${icd.line}
                    </button>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        `
            : ''
        }

        <div class="detail-section">
          <div class="detail-section-title" style="color:var(--green);">
            <span>✓ Mã ICD-10 Khuyên dùng / Bảo vệ chỉ định (${(item.recommendedIcd || []).length})</span>
            ${
              recCodesXml
                ? `<button class="btn btn-sm js-copy-text" data-copy="${esc(recCodesXml)}" title="Sao chép danh sách mã cách nhau bởi dấu ;">📋 Copy chuỗi mã</button>`
                : ''
            }
          </div>
          ${
            item.recommendedIcd && item.recommendedIcd.length > 0
              ? `
            <div class="icd-grid">
              ${item.recommendedIcd
                .map(
                  (icd) => `
                <div class="icd-row">
                  <button class="icd-code-btn js-jump-icd" data-code="${esc(icd.code)}" title="Bấm để tra ngược mã ${esc(icd.code)}">
                    ${esc(icd.code)}
                  </button>
                  <div class="icd-desc">
                    ${esc(icd.label)}
                    ${
                      icd.role === 'secondary'
                        ? '<span class="badge badge-neutral" style="margin-left:5px; font-size:10.5px;">Mã kèm theo</span>'
                        : ''
                    }
                  </div>
                  <div class="icd-actions">
                    ${
                      !icd.code.includes('-')
                        ? `<button class="btn btn-sm js-add-icd-checker" data-code="${esc(icd.code)}" title="Thêm ${esc(icd.code)} vào MA_BENH_KT của Tiền kiểm">+ KT</button>`
                        : ''
                    }
                    <button class="btn btn-sm js-copy-text" data-copy="${esc(icd.code)}" title="Sao chép mã ${esc(icd.code)}">Copy</button>
                    <button class="source-btn js-open-source" data-file="${esc(icd.sourceFile)}" data-start="${icd.line}" data-end="${icd.line}" title="Xem nguyên văn tại ${esc(icd.sourceFile)} dòng ${icd.line}">
                      D.${icd.line}
                    </button>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>
          `
              : `<div style="font-size:13px; color:var(--ink-3); font-style:italic;">Tài liệu gốc quy định theo tình trạng lâm sàng cụ thể bên dưới (không liệt kê bảng mã ICD-10 riêng).</div>`
          }
        </div>

        <div class="detail-section">
          <div class="detail-section-title">Điều kiện Thanh toán & Ghi chú Chuyên môn (Trích tài liệu gốc)</div>
          ${(item.conditions || [])
            .map(
              (c) => `
            <div class="condition-box">
              <div>${esc(c.text)}</div>
              <div style="margin-top:6px;">
                <button class="source-btn js-open-source" title="${esc(c.sourceFile)}" data-file="${esc(c.sourceFile)}" data-start="${c.startLine}" data-end="${c.endLine}">
                  📄 Đối chiếu nguồn: ${esc(shortSourceLabel(c.sourceFile))} · ${formatLineRange(c.startLine, c.endLine)}
                </button>
              </div>
            </div>
          `
            )
            .join('')}
        </div>

        ${
          item.checklist && item.checklist.length > 0
            ? `
          <div class="detail-section">
            <div class="detail-section-title" style="color:var(--amber);">Checklist Rà soát Trước khi Ký Y lệnh</div>
            <div class="checklist-box">
              ${item.checklist.map((ck) => `<div class="checklist-item"><span>☑</span><span>${esc(ck.text)}</span></div>`).join('')}
            </div>
          </div>
        `
            : ''
        }

        <div class="detail-section" style="margin-bottom:0;">
          <div class="detail-section-title">Nguồn Tài liệu Gốc Đã Đối chiếu</div>
          <div class="provenance-row">
            ${(item.sources || [])
              .map(
                (s) => `
              <button class="source-btn js-open-source" title="${esc(s.file)}" data-file="${esc(s.file)}" data-start="${s.startLine}" data-end="${s.endLine}">
                📄 ${esc(shortSourceLabel(s.file))} · ${esc(s.section)} (${formatLineRange(s.startLine, s.endLine)})
              </button>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  function renderReverseMode(catalog) {
    const icdIndex = buildIcdIndex(catalog);
    const activeCode = (state.reverseIcdCode || state.query || '').trim().toUpperCase();

    if (!activeCode) {
      const popularCodes = ['I10', 'I50', 'I63', 'E11', 'E78.5', 'K25', 'K29', 'K74.6', 'B18.1', 'M17', 'M47', 'J45', 'R57.2', 'C34'];
      return `
        <div class="card" style="padding:18px;">
          <div style="font-weight:700; font-size:15px; margin-bottom:6px;">Tra ngược từ Mã ICD-10 → Thuốc & Cận lâm sàng</div>
          <div style="font-size:13px; color:var(--ink-2); margin-bottom:12px;">
            Nhập bất kỳ mã ICD-10 nào ở ô tìm kiếm phía trên (VD: <code>I50.9</code>, <code>K74.6</code>, <code>M47</code>, <code>J02</code>) để xem ngay tất cả Thuốc & CLS phù hợp cũng như các Thuốc có nguy cơ bị BHYT xuất toán.
          </div>
          <div style="font-size:12px; font-weight:700; color:var(--ink-3); margin-bottom:8px;">MÃ ICD-10 THƯỜNG TRA CỨU (${icdIndex.length} mã trong kho):</div>
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            ${popularCodes
              .map(
                (c) => `<button class="icd-code-btn js-jump-icd" data-code="${c}" style="padding:5px 10px;">${c}</button>`
              )
              .join('')}
          </div>
        </div>
      `;
    }

    const rev = reverseLookupIcd(catalog, activeCode);
    const totalMatches = rev.recommendedDrugs.length + rev.recommendedCls.length + rev.excludedItems.length;

    return `
      <div class="card reverse-banner">
        <div>
          <div style="font-size:11.5px; font-weight:700; color:var(--ink-3);">KẾT QUẢ TRA NGƯỢC THEO MÃ ICD-10</div>
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-top:2px;">
            <span class="reverse-code-big">${esc(rev.code)}</span>
            <span class="badge badge-thuoc">${rev.recommendedDrugs.length} Thuốc phù hợp</span>
            <span class="badge badge-cls">${rev.recommendedCls.length} CLS phù hợp</span>
            ${
              rev.excludedItems.length > 0
                ? `<span class="badge badge-high">⚠ ${rev.excludedItems.length} Cảnh báo loại trừ / xuất toán</span>`
                : ''
            }
          </div>
          ${
            rev.labels.length > 0
              ? `<div style="font-size:12.5px; color:var(--ink-2); margin-top:4px;">${esc(rev.labels.slice(0, 3).join(' · '))}</div>`
              : ''
          }
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button class="btn btn-soft btn-sm js-add-icd-checker" data-code="${esc(rev.code)}">+ Thêm ${esc(rev.code)} vào Tiền kiểm</button>
          <button class="btn btn-sm js-copy-text" data-copy="${esc(rev.code)}">📋 Copy mã</button>
        </div>
      </div>

      ${
        totalMatches === 0
          ? `<div class="card empty-state"><strong>Không tìm thấy quy định khớp với mã "${esc(rev.code)}" trong 03 tài liệu gốc</strong>Thử nhập mã cha 3 ký tự (VD: I50, K25, M17) hoặc chuyển sang chế độ tra cứu Thuốc / CLS.</div>`
          : `
        <div class="reverse-columns">
          ${
            rev.excludedItems.length > 0
              ? `
            <div class="card reverse-col-card" style="border-color:var(--red-border);">
              <h3 class="reverse-col-title" style="color:var(--red);">
                <span>⚠ Cảnh báo Loại trừ / Xuất toán</span>
                <span>${rev.excludedItems.length}</span>
              </h3>
              ${rev.excludedItems
                .map(({ item, matches }) => {
                  const isWarn = matches.every((m) => m.severity === 'warning');
                  return `
                  <div class="reverse-item ${isWarn ? 'warning' : 'danger'}">
                    <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:6px;">
                      <strong style="font-size:13px;">${esc(item.name)}</strong>
                      <button class="btn btn-sm js-open-item-detail" data-id="${esc(item.id)}">Chi tiết</button>
                    </div>
                    ${matches
                      .map(
                        (m) => `
                      <div style="font-size:12px; margin-top:4px; color:${isWarn ? 'var(--amber)' : 'var(--red)'};">
                        <strong>${esc(m.code)}</strong>: ${esc(m.reason || m.label)}
                        <button class="source-btn js-open-source" title="${esc(m.sourceFile)}" style="margin-left:4px; padding:1px 6px;" data-file="${esc(m.sourceFile)}" data-start="${m.line}" data-end="${m.line}">
                          ${esc(shortSourceLabel(m.sourceFile))} · D.${m.line}
                        </button>
                      </div>
                    `
                      )
                      .join('')}
                  </div>
                `;
                })
                .join('')}
            </div>
          `
              : ''
          }

          <div class="card reverse-col-card">
            <h3 class="reverse-col-title" style="color:var(--primary);">
              <span>💊 Thuốc phù hợp với ${esc(rev.code)}</span>
              <span>${rev.recommendedDrugs.length}</span>
            </h3>
            ${
              rev.recommendedDrugs.length === 0
                ? '<div class="empty-state" style="padding:18px;">Không có thuốc đặc thù nào quy định mã này trong 03 báo cáo.</div>'
                : rev.recommendedDrugs
                    .map(
                      ({ item, matches }) => `
                  <div class="reverse-item">
                    <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:6px;">
                      <strong style="font-size:13px;">${esc(item.name)}</strong>
                      <button class="btn btn-sm js-open-item-detail" data-id="${esc(item.id)}">Chi tiết</button>
                    </div>
                    <div style="font-size:12px; color:var(--ink-2); margin-top:4px;">
                      ${matches.map((m) => `<span class="icd-mini">${esc(m.code)}</span> ${esc(m.label)}`).join(' · ')}
                    </div>
                    ${item.reimbursementRate ? `<div style="margin-top:5px;"><span class="badge badge-warn">${esc(item.reimbursementRate)}</span></div>` : ''}
                  </div>
                `
                    )
                    .join('')
            }
          </div>

          <div class="card reverse-col-card">
            <h3 class="reverse-col-title" style="color:var(--blue);">
              <span>🔬 Cận lâm sàng phù hợp với ${esc(rev.code)}</span>
              <span>${rev.recommendedCls.length}</span>
            </h3>
            ${
              rev.recommendedCls.length === 0
                ? '<div class="empty-state" style="padding:18px;">Không có DVKT CLS nào quy định mã này trong 03 báo cáo.</div>'
                : rev.recommendedCls
                    .map(
                      ({ item, matches }) => `
                  <div class="reverse-item">
                    <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:6px;">
                      <strong style="font-size:13px;">${esc(item.name)}</strong>
                      <button class="btn btn-sm js-open-item-detail" data-id="${esc(item.id)}">Chi tiết</button>
                    </div>
                    <div style="font-size:12px; color:var(--ink-2); margin-top:4px;">
                      ${matches.map((m) => `<span class="icd-mini">${esc(m.code)}</span> ${esc(m.label)}`).join(' · ')}
                    </div>
                  </div>
                `
                    )
                    .join('')
            }
          </div>
        </div>
      `
      }
    `;
  }

  function render() {
    const catalog = getCatalog();
    const sourcesList = getSourcesList();
    const totalThuoc = catalog.filter((i) => i.kind === 'thuoc').length;
    const totalCls = catalog.filter((i) => i.kind === 'cls').length;

    const results = searchCatalog(catalog, state.query, {
      kind: state.kind,
      risk: state.risk,
      sourceFile: state.sourceFile
    });

    if (state.mode === 'items') {
      const stillExists = results.some((r) => r.item.id === state.selectedItemId);
      if (!stillExists) {
        state.selectedItemId = results[0]?.item.id || null;
      }
    }

    const selectedItem = catalog.find((i) => i.id === state.selectedItemId) || null;
    const activeEl = document.activeElement;
    const wasSearchFocused = activeEl && activeEl.id === 'lookup-search-input';
    const selStart = wasSearchFocused ? activeEl.selectionStart : null;

    container.innerHTML = `
      <div class="card search-panel">
        <div class="mode-switch">
          <div class="segmented" role="group" aria-label="Chế độ tra cứu">
            <button class="segmented-btn ${state.mode === 'items' ? 'active' : ''}" data-mode="items">
              Thuốc & CLS → Mã ICD-10
            </button>
            <button class="segmented-btn ${state.mode === 'icd' ? 'active' : ''}" data-mode="icd">
              Mã ICD-10 → Thuốc & CLS
            </button>
          </div>
          <div style="font-size:12px; color:var(--ink-3);">
            Nhấn <kbd style="padding:1px 5px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface-alt);">/</kbd> để tìm nhanh
          </div>
        </div>

        <div class="search-box-wrap">
          <span class="search-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2">
              <circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>
            </svg>
          </span>
          <input
            id="lookup-search-input"
            type="text"
            class="input-text search-input-lg"
            value="${esc(state.mode === 'icd' ? state.reverseIcdCode : state.query)}"
            placeholder="${
              state.mode === 'icd'
                ? 'Nhập mã ICD-10 để tra ngược (VD: I50.9, K74.6, M47, J02, E11)...'
                : 'Tìm không dấu tên thuốc, biệt dược, DVKT CLS hoặc mã ICD-10 (VD: silygamma, pct, diacerein, m17, 50%)...'
            }"
          />
          ${
            (state.mode === 'icd' ? state.reverseIcdCode : state.query)
              ? '<button id="lookup-clear-btn" class="search-clear" title="Xóa">✕</button>'
              : ''
          }
        </div>

        ${
          state.mode === 'items'
            ? `
          <div class="filter-row">
            <button class="chip ${state.kind === 'all' ? 'active' : ''}" data-kind="all">Tất cả (${catalog.length})</button>
            <button class="chip ${state.kind === 'thuoc' ? 'active' : ''}" data-kind="thuoc">Thuốc (${totalThuoc})</button>
            <button class="chip ${state.kind === 'cls' ? 'active' : ''}" data-kind="cls">Cận lâm sàng (${totalCls})</button>
            <button class="chip ${state.risk === 'high' ? 'active' : ''}" data-risk="high">Nguy cơ xuất toán cao</button>
            <button class="chip ${state.risk === 'has-excluded' ? 'active' : ''}" data-risk="has-excluded">Có mã loại trừ</button>
            <select id="lookup-source-filter" class="input-select compact filter-select-inline" aria-label="Lọc theo tài liệu gốc">
              <option value="all" ${state.sourceFile === 'all' ? 'selected' : ''}>Tất cả tài liệu nguồn</option>
              ${sourcesList
                .map(
                  (s) =>
                    `<option value="${esc(s.file)}" ${state.sourceFile === s.file ? 'selected' : ''}>${esc(s.shortLabel || s.file)}</option>`
                )
                .join('')}
            </select>
          </div>
          <div class="quick-examples">
            <span>Gợi ý nhanh:</span>
            <button class="example-pill js-quick-q" data-q="Procalcitonin">Procalcitonin</button>
            <button class="example-pill js-quick-q" data-q="Silygamma">Silygamma</button>
            <button class="example-pill js-quick-q" data-q="Diacerein">Diacerein</button>
            <button class="example-pill js-quick-q" data-q="PPI">Nhóm PPI</button>
            <button class="example-pill js-quick-q" data-q="Kháng sinh dấu *">Kháng sinh dấu *</button>
            <button class="example-pill js-quick-q" data-q="HbA1c">HbA1c</button>
            <button class="example-pill js-quick-q" data-q="Albumin">Albumin</button>
          </div>
        `
            : ''
        }
      </div>

      ${
        state.mode === 'icd'
          ? renderReverseMode(catalog)
          : `
        <div class="lookup-grid">
          <div>
            <div class="result-count-bar">
              <span>Hiển thị <strong>${results.length}</strong> / ${catalog.length} mục chuẩn hóa</span>
              ${
                state.query && looksLikeIcdQuery(state.query)
                  ? `<button class="btn btn-soft btn-sm js-jump-icd" data-code="${esc(state.query.toUpperCase())}">Tra ngược mã ${esc(state.query.toUpperCase())} →</button>`
                  : ''
              }
            </div>
            <div class="result-list">
              ${
                results.length === 0
                  ? `<div class="card empty-state"><strong>Không tìm thấy kết quả phù hợp</strong>Thử tìm không dấu (VD: "suy tim", "bo gan", "ppi", "k25") hoặc xóa bộ lọc.</div>`
                  : results
                      .map(({ item }) => {
                        const isSel = item.id === state.selectedItemId;
                        const recPreview = (item.recommendedIcd || []).slice(0, 4);
                        const exclPreview = (item.excludedIcd || []).slice(0, 2);
                        return `
                        <button class="result-card ${isSel ? 'selected' : ''}" data-item-id="${esc(item.id)}">
                          <div class="result-card-top">
                            <span class="badge ${item.kind === 'thuoc' ? 'badge-thuoc' : 'badge-cls'}">${item.kind === 'thuoc' ? 'Thuốc' : 'CLS'}</span>
                            ${item.riskLevel === 'high' ? '<span class="badge badge-high">Nguy cơ cao</span>' : ''}
                            ${item.reimbursementRate && /\d+%/.test(item.reimbursementRate) ? `<span class="badge badge-warn">${esc(item.reimbursementRate.match(/\d+%/)?.[0] || '')}</span>` : ''}
                          </div>
                          <div class="result-card-title">${esc(item.name)}</div>
                          <div class="result-card-cat">${esc(item.category)} · ${esc((item.sources || []).map((s) => shortSourceLabel(s.file)).filter((v, idx, arr) => arr.indexOf(v) === idx).join(' / '))}</div>
                          <div class="icd-preview-row">
                            ${recPreview.map((r) => `<span class="icd-mini">${esc(r.code)}</span>`).join('')}
                            ${(item.recommendedIcd || []).length > 4 ? `<span class="icd-mini">+${item.recommendedIcd.length - 4}</span>` : ''}
                            ${exclPreview.map((e) => `<span class="icd-mini excl">✕ ${esc(e.code)}</span>`).join('')}
                          </div>
                        </button>
                      `;
                      })
                      .join('')
              }
            </div>
          </div>

          <div id="lookup-detail-slot">
            ${renderItemDetail(selectedItem)}
          </div>
        </div>
      `
      }
    `;

    // Bind events
    const searchInput = container.querySelector('#lookup-search-input');
    if (searchInput) {
      if (wasSearchFocused) {
        searchInput.focus();
        if (selStart !== null) {
          searchInput.setSelectionRange(selStart, selStart);
        }
      }
      searchInput.addEventListener('input', (e) => {
        if (state.mode === 'icd') {
          state.reverseIcdCode = e.target.value.toUpperCase();
        } else {
          state.query = e.target.value;
        }
        render();
      });
    }

    const clearBtn = container.querySelector('#lookup-clear-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (state.mode === 'icd') state.reverseIcdCode = '';
        else state.query = '';
        render();
        container.querySelector('#lookup-search-input')?.focus();
      });
    }

    container.querySelectorAll('.segmented-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.mode;
        if (nextMode === 'icd' && state.mode === 'items' && looksLikeIcdQuery(state.query)) {
          state.reverseIcdCode = state.query.toUpperCase();
        }
        state.mode = nextMode;
        render();
      });
    });

    container.querySelectorAll('.chip[data-kind]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.kind = btn.dataset.kind;
        render();
      });
    });

    container.querySelectorAll('.chip[data-risk]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.risk;
        state.risk = state.risk === val ? 'all' : val;
        render();
      });
    });

    const srcFilter = container.querySelector('#lookup-source-filter');
    if (srcFilter) {
      srcFilter.addEventListener('change', () => {
        state.sourceFile = srcFilter.value;
        render();
      });
    }

    container.querySelectorAll('.js-quick-q').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mode = 'items';
        state.query = btn.dataset.q;
        render();
      });
    });

    container.querySelectorAll('.result-card[data-item-id]').forEach((card) => {
      card.addEventListener('click', () => {
        state.selectedItemId = card.dataset.itemId;
        render();
        if (window.innerWidth <= 880) {
          container.querySelector('#lookup-detail-slot')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    container.querySelectorAll('.js-open-item-detail').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mode = 'items';
        state.query = '';
        state.kind = 'all';
        state.risk = 'all';
        state.sourceFile = 'all';
        state.selectedItemId = btn.dataset.id;
        render();
      });
    });

    container.querySelectorAll('.js-jump-icd').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mode = 'icd';
        state.reverseIcdCode = btn.dataset.code;
        render();
      });
    });

    container.querySelectorAll('.js-copy-text').forEach((btn) => {
      btn.addEventListener('click', () => {
        copyToClipboard(btn.dataset.copy, `Đã sao chép: ${btn.dataset.copy}`);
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

    container.querySelectorAll('.js-toggle-checker').forEach((btn) => {
      btn.addEventListener('click', () => {
        onToggleCheckerItem(btn.dataset.id);
        render();
      });
    });

    container.querySelectorAll('.js-add-icd-checker').forEach((btn) => {
      btn.addEventListener('click', () => {
        const added = onAddIcdToChecker(btn.dataset.code);
        showToast(added ? `Đã thêm ${btn.dataset.code} vào MA_BENH_KT (Tiền kiểm)` : `Mã ${btn.dataset.code} đã có trong Tiền kiểm`);
      });
    });
  }

  return { render, setSearchQuery, selectItem };
}
