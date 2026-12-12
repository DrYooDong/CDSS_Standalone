import { esc, copyToClipboard, formatLineRange, showToast, shortSourceLabel } from './dom-utils.js';
import { runPreflightCheck } from '../core/checker-engine.js';
import { searchCatalog } from '../core/search-engine.js';
import { normalizeIcd, parseIcdInputList, checkForbiddenPrimary } from '../core/icd-utils.js';
import { extractIcdCodesFromText, matchSelectedOrderText, parseHisPayload } from '../core/his-scanner.js';
import { isExtensionContext } from '../core/draft-storage.js';
import { scanActiveHisTab, pushXmlToActiveHisTab } from './extension-bridge.js';

const CLINICAL_PRESETS = [
  {
    id: 'preset-htn-risk',
    label: 'Ca mẫu 1: THA kê Statin + Diacerein lỗi',
    primary: 'I10',
    secondary: ['M47.8'],
    items: ['drug-statin-fibrate', 'drug-diacerein']
  },
  {
    id: 'preset-sepsis-conflict',
    label: 'Ca mẫu 2: Nhiễm khuẩn nặng (PCT + CRP + Meropenem)',
    primary: 'A41.9',
    secondary: ['R57.2'],
    items: ['cls-procalcitonin', 'cls-crp', 'drug-restricted-antibiotics']
  },
  {
    id: 'preset-dm-liver',
    label: 'Ca mẫu 3: ĐTĐ typ 2 + Xơ gan (Silygamma + Albumin + HbA1c)',
    primary: 'E11.9',
    secondary: ['K74.6', 'E78.5'],
    items: ['drug-silymarin-udca', 'drug-albumin', 'cls-hba1c']
  }
];

export function createCheckerView({
  container,
  getCatalog,
  getRules,
  initialDraft = null,
  onOpenSource,
  onBadgeChange,
  onDraftChange,
  onAuditChange
}) {
  const state = {
    primaryCode: normalizeIcd(initialDraft?.primaryCode || ''),
    secondaryCodes: Array.isArray(initialDraft?.secondaryCodes)
      ? initialDraft.secondaryCodes.map(normalizeIcd).filter(Boolean)
      : [],
    secondaryInputDraft: '',
    orderSearch: '',
    selectedItemIds: Array.isArray(initialDraft?.selectedItemIds) ? [...initialDraft.selectedItemIds] : [],
    showPasteBox: false,
    pasteDraft: '',
    isScanningHis: false,
    pendingScan: null // { sourceLabel, suggestedPrimary, suggestedSecondary, matchedItems }
  };

  const inExtension = isExtensionContext();

  function persistDraft() {
    if (onDraftChange) {
      onDraftChange({
        primaryCode: state.primaryCode,
        secondaryCodes: [...state.secondaryCodes],
        selectedItemIds: [...state.selectedItemIds]
      });
    }
  }

  function syncBadge() {
    if (onBadgeChange) onBadgeChange(state.selectedItemIds.length);
  }

  function getSelectedItemIds() {
    return [...state.selectedItemIds];
  }

  function toggleItem(itemId) {
    const idx = state.selectedItemIds.indexOf(itemId);
    if (idx >= 0) {
      state.selectedItemIds.splice(idx, 1);
      showToast('Đã bỏ khỏi danh sách Tiền kiểm');
    } else {
      state.selectedItemIds.push(itemId);
      showToast('Đã thêm vào danh sách Tiền kiểm BHYT');
    }
    syncBadge();
    persistDraft();
  }

  function addSecondaryCode(rawCode) {
    const codes = parseIcdInputList(rawCode);
    let addedAny = false;
    for (const c of codes) {
      if (c && !state.secondaryCodes.includes(c)) {
        state.secondaryCodes.push(c);
        addedAny = true;
      }
    }
    if (addedAny) persistDraft();
    return addedAny;
  }

  function removeSecondaryCode(code) {
    state.secondaryCodes = state.secondaryCodes.filter((c) => c !== code);
    persistDraft();
  }

  function ingestIcdSelection(rawText) {
    const extracted = extractIcdCodesFromText(rawText);
    const fallback = extracted.length > 0 ? extracted : parseIcdInputList(rawText);
    if (fallback.length === 0) {
      return { total: 0, addedPrimary: '', addedSecondary: [] };
    }

    const rules = getRules();
    let addedPrimary = '';
    const addedSecondary = [];

    for (const code of fallback) {
      if (!state.primaryCode && !checkForbiddenPrimary(code, rules?.forbiddenPrimaryPatterns || [])) {
        state.primaryCode = code;
        addedPrimary = code;
      } else if (code !== state.primaryCode && !state.secondaryCodes.includes(code)) {
        state.secondaryCodes.push(code);
        addedSecondary.push(code);
      }
    }

    persistDraft();
    render();
    return {
      total: (addedPrimary ? 1 : 0) + addedSecondary.length,
      addedPrimary,
      addedSecondary
    };
  }

  function ingestOrderSelection(rawText) {
    const catalog = getCatalog();
    const matches = matchSelectedOrderText(rawText, catalog);
    const newlyAdded = [];
    for (const m of matches) {
      if (!state.selectedItemIds.includes(m.item.id)) {
        state.selectedItemIds.push(m.item.id);
        newlyAdded.push(m.item);
      }
    }
    if (newlyAdded.length > 0) {
      syncBadge();
      persistDraft();
    }
    render();
    return { matches, newlyAdded };
  }

  function receiveHisSnapshot(snapshot, sourceLabelOverride = '') {
    const catalog = getCatalog();
    const rules = getRules();
    const parsed = parseHisPayload(snapshot || {}, catalog, rules);
    const totalFound = parsed.allCodes.length + parsed.matchedItems.length;

    if (totalFound === 0) {
      state.pendingScan = null;
      render();
      showToast('Không tìm thấy mã ICD-10 hoặc Thuốc/CLS nào trong dữ liệu quét.');
      return parsed;
    }

    state.pendingScan = {
      sourceLabel: sourceLabelOverride || parsed.pageTitle || 'Trang Web HIS',
      suggestedPrimary: parsed.suggestedPrimary,
      suggestedSecondary: parsed.suggestedSecondary,
      matchedItems: parsed.matchedItems
    };
    state.showPasteBox = false;
    render();
    showToast(`Phát hiện ${parsed.allCodes.length} mã ICD-10 và ${parsed.matchedItems.length} Thuốc/CLS — bấm Áp dụng để tiền kiểm`);
    return parsed;
  }

  async function triggerExtensionScan() {
    if (!inExtension) {
      state.showPasteBox = true;
      render();
      return;
    }
    state.isScanningHis = true;
    render();
    const res = await scanActiveHisTab();
    state.isScanningHis = false;
    if (!res.ok) {
      render();
      showToast(res.error || 'Không thể quét trang hiện tại.');
      return;
    }
    receiveHisSnapshot(res.snapshot);
  }

  function applyPendingScan(mode = 'replace') {
    const scan = state.pendingScan;
    if (!scan) return;

    if (mode === 'replace') {
      state.primaryCode = scan.suggestedPrimary || '';
      state.secondaryCodes = [...(scan.suggestedSecondary || [])];
      state.selectedItemIds = (scan.matchedItems || []).map((m) => m.item.id);
    } else {
      if (!state.primaryCode && scan.suggestedPrimary) {
        state.primaryCode = scan.suggestedPrimary;
      } else if (scan.suggestedPrimary && scan.suggestedPrimary !== state.primaryCode && !state.secondaryCodes.includes(scan.suggestedPrimary)) {
        state.secondaryCodes.push(scan.suggestedPrimary);
      }
      for (const c of scan.suggestedSecondary || []) {
        if (c !== state.primaryCode && !state.secondaryCodes.includes(c)) {
          state.secondaryCodes.push(c);
        }
      }
      for (const m of scan.matchedItems || []) {
        if (!state.selectedItemIds.includes(m.item.id)) {
          state.selectedItemIds.push(m.item.id);
        }
      }
    }

    state.pendingScan = null;
    syncBadge();
    persistDraft();
    render();
    showToast(mode === 'replace' ? 'Đã nạp dữ liệu quét HIS vào Tiền kiểm' : 'Đã gộp thêm dữ liệu quét HIS');
  }

  function renderPendingScanCard() {
    const scan = state.pendingScan;
    if (!scan) return '';
    return `
      <div class="his-scan-preview">
        <div class="his-scan-preview-head">
          <div>
            <div class="his-scan-eyebrow">⚡ KẾT QUẢ QUÉT NHANH TỪ HIS</div>
            <div class="his-scan-title">${esc(scan.sourceLabel)}</div>
          </div>
          <button id="btn-dismiss-scan" class="icon-btn compact" title="Đóng kết quả quét">✕</button>
        </div>

        <div class="his-scan-section">
          <span class="his-scan-label">Mã ICD-10 phát hiện:</span>
          ${
            scan.suggestedPrimary || scan.suggestedSecondary.length > 0
              ? `
            <div class="his-scan-chips">
              ${scan.suggestedPrimary ? `<span class="icd-mini" style="background:var(--primary-soft); color:var(--primary); border-color:var(--primary-border);">Chính: ${esc(scan.suggestedPrimary)}</span>` : ''}
              ${scan.suggestedSecondary.map((c) => `<span class="icd-mini">${esc(c)}</span>`).join('')}
            </div>
          `
              : '<span style="font-size:12px; color:var(--ink-3);">Chưa phát hiện mã ICD-10</span>'
          }
        </div>

        <div class="his-scan-section">
          <span class="his-scan-label">Thuốc / CLS phát hiện (${scan.matchedItems.length}):</span>
          ${
            scan.matchedItems.length > 0
              ? `
            <div class="his-scan-chips">
              ${scan.matchedItems
                .map(
                  (m) => `
                <span class="badge ${m.item.kind === 'thuoc' ? 'badge-thuoc' : 'badge-cls'}" title="Khớp từ khóa: ${esc(m.matchedTerm)}">
                  ${esc(m.item.name.split('(')[0].trim())} <em style="opacity:0.8; font-style:normal;">(${esc(m.matchedTerm)})</em>
                </span>
              `
                )
                .join('')}
            </div>
          `
              : '<span style="font-size:12px; color:var(--ink-3);">Chưa phát hiện Thuốc/CLS trong danh mục</span>'
          }
        </div>

        <div class="his-scan-actions">
          <button id="btn-apply-scan-replace" class="btn btn-primary btn-sm">✓ Nạp vào Tiền kiểm</button>
          <button id="btn-apply-scan-merge" class="btn btn-soft btn-sm">+ Gộp thêm vào ca hiện tại</button>
        </div>
      </div>
    `;
  }

  function render() {
    const catalog = getCatalog();
    const rules = getRules();
    const itemMap = new Map(catalog.map((i) => [i.id, i]));

    const audit = runPreflightCheck({
      primaryCode: state.primaryCode,
      secondaryCodes: state.secondaryCodes,
      selectedItemIds: state.selectedItemIds,
      catalog,
      rules
    });

    if (onAuditChange) {
      onAuditChange(audit.summary);
    }

    const pickerMatches = searchCatalog(catalog, state.orderSearch, { kind: 'all' }).slice(0, 12);

    const activeEl = document.activeElement;
    const focusedId = activeEl ? activeEl.id : null;
    const selStart = activeEl && typeof activeEl.selectionStart === 'number' ? activeEl.selectionStart : null;

    container.innerHTML = `
      <div class="checker-grid">
        <!-- LEFT: INPUT FORM -->
        <div class="card checker-panel">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
            <h2 style="margin:0; font-size:15.5px;">1. Nhập Mã Bệnh & Y lệnh Dự kiến</h2>
            <button id="checker-reset-btn" class="btn btn-sm">Làm mới</button>
          </div>

          <!-- HIS BRIDGE BAR -->
          <div class="his-bridge-bar">
            <div class="his-bridge-actions">
              ${
                inExtension
                  ? `<button id="btn-scan-active-his" class="btn btn-primary btn-sm" ${state.isScanningHis ? 'disabled' : ''}>
                      ${state.isScanningHis ? '⏳ Đang quét HIS...' : '⚡ Quét trang HIS đang mở'}
                    </button>`
                  : ''
              }
              <button id="btn-toggle-paste-his" class="btn btn-soft btn-sm">
                ${state.showPasteBox ? '✕ Ẩn khung dán' : '📋 Dán nhanh văn bản HIS'}
              </button>
            </div>
            <div class="his-bridge-hint">
              ${
                inExtension
                  ? 'Chỉ đọc trang khi bạn bấm Quét (100% cục bộ) · Phím tắt: <kbd>Alt+Shift+B</kbd>'
                  : 'Dán chẩn đoán & danh sách thuốc/CLS từ HIS để tự động bóc tách mã ICD-10 và y lệnh'
              }
            </div>
          </div>

          ${
            state.showPasteBox
              ? `
            <div class="his-paste-box">
              <textarea
                id="his-paste-textarea"
                class="input-textarea"
                rows="4"
                placeholder="Dán đoạn bệnh án, chẩn đoán hoặc đơn thuốc từ HIS (VD: Mã bệnh chính: I10. Kèm theo: M47.8. Chỉ định: Atorvastatin 20mg, Diacerein 50mg, Procalcitonin...)"
              >${esc(state.pasteDraft)}</textarea>
              <div style="display:flex; justify-content:flex-end; gap:6px; margin-top:6px;">
                <button id="btn-parse-paste-his" class="btn btn-primary btn-sm">⚡ Phân tích & Bóc tách</button>
              </div>
            </div>
          `
              : ''
          }

          ${renderPendingScanCard()}

          <div class="quick-examples" style="margin-top:0; margin-bottom:12px;">
            <span>Thử nhanh:</span>
            ${CLINICAL_PRESETS.map(
              (p) => `<button class="example-pill js-load-preset" data-preset="${esc(p.id)}">${esc(p.label)}</button>`
            ).join('')}
          </div>

          <div class="field-group">
            <label class="field-label" for="checker-primary-input">
              <span>Mã bệnh chính (MA_BENH_CHINH)</span>
              <span class="field-hint">Duy nhất 01 mã</span>
            </label>
            <input
              id="checker-primary-input"
              type="text"
              class="input-text"
              style="font-family:var(--font-mono); font-weight:700; text-transform:uppercase;"
              value="${esc(state.primaryCode)}"
              placeholder="VD: I10, E11.9, A41.9, K74.6..."
            />
          </div>

          <div class="field-group">
            <label class="field-label" for="checker-secondary-input">
              <span>Mã bệnh kèm theo (MA_BENH_KT)</span>
              <span class="field-hint" style="${audit.summary.secondaryCount > audit.summary.maxSecondary ? 'color:var(--red); font-weight:700;' : ''}">
                ${audit.summary.secondaryCount}/${audit.summary.maxSecondary} mã tối đa
              </span>
            </label>
            <div style="display:flex; gap:6px;">
              <input
                id="checker-secondary-input"
                type="text"
                class="input-text"
                style="font-family:var(--font-mono); text-transform:uppercase;"
                value="${esc(state.secondaryInputDraft)}"
                placeholder="Nhập 1 mã hoặc chuỗi: E78.5;K29.5;B18.1 rồi nhấn Enter"
              />
              <button id="checker-add-sec-btn" class="btn btn-primary btn-sm">Thêm</button>
            </div>

            ${
              state.secondaryCodes.length > 0
                ? `
              <div class="icd-tag-list">
                ${state.secondaryCodes
                  .map(
                    (c) => `
                  <span class="icd-tag">
                    ${esc(c)}
                    <button class="js-remove-sec" data-code="${esc(c)}" title="Xóa mã ${esc(c)}">✕</button>
                  </span>
                `
                  )
                  .join('')}
              </div>
              <div class="xml-box">
                <code>MA_BENH_KT: ${esc(audit.xmlSecondaryString)}</code>
                <div style="display:flex; gap:5px; flex-wrap:wrap;">
                  ${
                    inExtension
                      ? `<button class="btn btn-sm js-push-xml-his" style="background:var(--primary); color:#fff; border-color:var(--primary);" title="Điền trực tiếp chuỗi MA_BENH_KT vào ô nhập đang chọn trên trang Web HIS">↳ Điền vào HIS</button>`
                      : ''
                  }
                  <button class="btn btn-sm js-copy-xml" style="background:#1e293b; color:#fff; border-color:#334155;">📋 Copy XML</button>
                </div>
              </div>
            `
                : '<div style="font-size:12px; color:var(--ink-3); margin-top:5px;">Chưa có mã bệnh kèm theo. Bạn có thể dán trực tiếp chuỗi phân cách bằng dấu <code>;</code> từ HIS.</div>'
            }
          </div>

          <hr style="border:none; border-top:1px solid var(--border); margin:14px 0;" />

          <div class="field-group" style="margin-bottom:0;">
            <label class="field-label" for="checker-order-search">
              <span>Chọn Thuốc & DVKT CLS dự kiến chỉ định</span>
              <span class="field-hint">Đã chọn: ${state.selectedItemIds.length}</span>
            </label>
            <input
              id="checker-order-search"
              type="search"
              class="input-text compact"
              value="${esc(state.orderSearch)}"
              placeholder="Tìm tên thuốc / DVKT CLS để thêm vào đơn kiểm tra..."
            />

            <div class="order-picker-results">
              ${pickerMatches
                .map(({ item }) => {
                  const chosen = state.selectedItemIds.includes(item.id);
                  return `
                  <div class="order-picker-row">
                    <div style="min-width:0; flex:1;">
                      <span class="badge ${item.kind === 'thuoc' ? 'badge-thuoc' : 'badge-cls'}" style="font-size:10px; padding:1px 6px; margin-right:4px;">
                        ${item.kind === 'thuoc' ? 'Thuốc' : 'CLS'}
                      </span>
                      <span>${esc(item.name)}</span>
                    </div>
                    <button class="btn btn-sm ${chosen ? 'btn-soft' : ''}" data-toggle-order="${esc(item.id)}">
                      ${chosen ? '✓ Đã chọn' : '+ Chọn'}
                    </button>
                  </div>
                `;
                })
                .join('')}
            </div>

            ${
              state.selectedItemIds.length > 0
                ? `
              <div class="selected-orders-list">
                ${state.selectedItemIds
                  .map((id) => {
                    const it = itemMap.get(id);
                    if (!it) return '';
                    return `
                    <div class="selected-order-pill">
                      <span style="min-width:0; overflow:hidden; text-overflow:ellipsis;">
                        <span class="badge ${it.kind === 'thuoc' ? 'badge-thuoc' : 'badge-cls'}" style="font-size:10px; padding:1px 6px; margin-right:5px;">
                          ${it.kind === 'thuoc' ? 'Thuốc' : 'CLS'}
                        </span>
                        ${esc(it.name)}
                      </span>
                      <button class="btn btn-danger-soft btn-sm" data-toggle-order="${esc(id)}" title="Bỏ y lệnh này">✕</button>
                    </div>
                  `;
                  })
                  .join('')}
              </div>
            `
                : ''
            }
          </div>
        </div>

        <!-- RIGHT: AUDIT REPORT -->
        <div class="card checker-panel">
          <h2 style="margin:0 0 12px; font-size:15.5px;">2. Kết quả Tiền kiểm Tuân thủ BHYT</h2>

          <div class="summary-strip">
            <div class="stat-tile danger">
              <div class="stat-num">${audit.summary.dangerCount}</div>
              <div class="stat-lbl">Nguy cơ xuất toán / Lỗi</div>
            </div>
            <div class="stat-tile warning">
              <div class="stat-num">${audit.summary.warningCount}</div>
              <div class="stat-lbl">Cần rà soát điều kiện</div>
            </div>
            <div class="stat-tile pass">
              <div class="stat-num">${audit.summary.passCount}</div>
              <div class="stat-lbl">Đạt mã ICD-10</div>
            </div>
          </div>

          ${audit.globalIssues
            .map(
              (issue) => `
            <div class="alert-card ${issue.severity}">
              <div class="alert-title">
                <span>${issue.severity === 'danger' ? '⛔' : '⚠'} ${esc(issue.title)}</span>
                ${
                  issue.source
                    ? `<button class="source-btn js-open-source" title="${esc(issue.source.file)}" data-file="${esc(issue.source.file)}" data-start="${issue.source.startLine}" data-end="${issue.source.endLine}">📄 ${esc(shortSourceLabel(issue.source.file))} · D.${issue.source.startLine}</button>`
                    : ''
                }
              </div>
              <div style="font-size:12.5px; color:var(--ink-2);">${esc(issue.detail)}</div>
            </div>
          `
            )
            .join('')}

          ${audit.pairConflictAlerts
            .map(
              (conf) => `
            <div class="alert-card ${conf.severity}">
              <div class="alert-title">
                <span>⛔ ${esc(conf.title)}</span>
                <button class="source-btn js-open-source" title="${esc(conf.source.file)}" data-file="${esc(conf.source.file)}" data-start="${conf.source.startLine}" data-end="${conf.source.endLine}">
                  📄 ${esc(shortSourceLabel(conf.source.file))} · ${formatLineRange(conf.source.startLine, conf.source.endLine)}
                </button>
              </div>
              <div style="font-size:12.5px; color:var(--ink-2);">${esc(conf.detail)}</div>
            </div>
          `
            )
            .join('')}

          ${
            audit.itemResults.length === 0
              ? `
            <div class="empty-state">
              <strong>Chưa chọn Thuốc hoặc DVKT CLS nào để tiền kiểm</strong>
              Hãy nhập Mã bệnh chính / kèm theo và chọn Thuốc hoặc CLS ở cột bên trái${inExtension ? ' (hoặc bấm <em>"⚡ Quét trang HIS đang mở"</em>)' : ' (hoặc bấm <em>"+ Đưa vào Tiền kiểm"</em> từ màn hình Tra cứu)'}.
            </div>
          `
              : audit.itemResults
                  .map((res) => {
                    const { item, status, isMissingIcd, matchedRecommended, matchedExcluded, notes, suggestedAddCodes } = res;
                    const statusBadge =
                      status === 'danger'
                        ? '<span class="badge badge-high">Nguy cơ xuất toán</span>'
                        : status === 'warning'
                          ? '<span class="badge badge-warn">Đạt mã · Cần kiểm tra điều kiện</span>'
                          : '<span class="badge badge-pass">✓ Hợp lệ mã ICD-10</span>';

                    return `
                  <div class="alert-card ${status}">
                    <div class="alert-title">
                      <div style="display:flex; flex-wrap:wrap; align-items:center; gap:6px;">
                        <span class="badge ${item.kind === 'thuoc' ? 'badge-thuoc' : 'badge-cls'}">${item.kind === 'thuoc' ? 'Thuốc' : 'CLS'}</span>
                        <span>${esc(item.name)}</span>
                      </div>
                      ${statusBadge}
                    </div>

                    ${
                      matchedExcluded.length > 0
                        ? matchedExcluded
                            .map(
                              (ex) => `
                          <div style="font-size:12.5px; color:${ex.rule.severity === 'warning' ? 'var(--amber)' : 'var(--red)'}; margin-top:6px;">
                            <strong>${ex.rule.severity === 'warning' ? '⚠ Cảnh báo' : '⛔ Dính mã loại trừ'} (${esc(ex.inputCode)} ↔ ${esc(ex.rule.code)}):</strong>
                            ${esc(ex.rule.reason || ex.rule.label)}
                            <button class="source-btn js-open-source" title="${esc(ex.rule.sourceFile)}" style="margin-left:5px;" data-file="${esc(ex.rule.sourceFile)}" data-start="${ex.rule.line}" data-end="${ex.rule.line}">
                              ${esc(shortSourceLabel(ex.rule.sourceFile))} · D.${ex.rule.line}
                            </button>
                          </div>
                        `
                            )
                            .join('')
                        : ''
                    }

                    ${
                      isMissingIcd
                        ? `
                      <div style="font-size:12.5px; color:var(--red); margin-top:6px;">
                        <strong>Thiếu mã ICD-10 bảo vệ chỉ định:</strong> Hiện chưa có mã bệnh nào khớp với quy định của mục này.
                        ${
                          suggestedAddCodes.length > 0
                            ? `
                          <div class="quick-add-row">
                            <span style="font-size:11.5px; color:var(--ink-2); align-self:center;">Bổ sung nhanh vào MA_BENH_KT:</span>
                            ${suggestedAddCodes
                              .map(
                                (s) =>
                                  `<button class="quick-add-btn js-quick-add-icd" data-code="${esc(s.code)}" title="${esc(s.label)}">+ ${esc(s.code)}</button>`
                              )
                              .join('')}
                          </div>
                        `
                            : ''
                        }
                      </div>
                    `
                        : matchedRecommended.length > 0
                          ? `
                      <div style="font-size:12.5px; color:var(--green); margin-top:6px;">
                        <strong>Mã bảo vệ đang có:</strong>
                        ${matchedRecommended
                          .map((m) => `<span class="icd-mini">${esc(m.inputCode)} (${esc(m.slot)})</span>`)
                          .join(' ')}
                      </div>
                    `
                          : ''
                    }

                    ${notes
                      .map(
                        (n) => `
                      <div style="font-size:12.5px; color:${n.severity === 'danger' ? 'var(--red)' : 'var(--amber)'}; margin-top:6px;">
                        <strong>${n.severity === 'danger' ? '⛔' : '⚠'}</strong> ${esc(n.text)}
                        ${
                          n.source
                            ? `<button class="source-btn js-open-source" title="${esc(n.source.file)}" style="margin-left:4px;" data-file="${esc(n.source.file)}" data-start="${n.source.startLine}" data-end="${n.source.endLine}">${esc(shortSourceLabel(n.source.file))} · D.${n.source.startLine}</button>`
                            : ''
                        }
                      </div>
                    `
                      )
                      .join('')}

                    ${
                      item.checklist && item.checklist.length > 0
                        ? `
                      <div style="margin-top:8px; padding-top:7px; border-top:1px dashed rgba(15,23,42,0.12);">
                        <div style="font-size:11.5px; font-weight:700; color:var(--ink-2); margin-bottom:4px;">Checklist bắt buộc trước khi ký:</div>
                        ${item.checklist
                          .map((ck) => `<div style="font-size:12.2px; color:var(--ink-2);">☑ ${esc(ck.text)}</div>`)
                          .join('')}
                      </div>
                    `
                        : ''
                    }

                    <div class="provenance-row" style="margin-top:8px;">
                      ${(item.sources || [])
                        .map(
                          (s) => `
                        <button class="source-btn js-open-source" title="${esc(s.file)}" data-file="${esc(s.file)}" data-start="${s.startLine}" data-end="${s.endLine}">
                          📄 ${esc(shortSourceLabel(s.file))} · ${formatLineRange(s.startLine, s.endLine)}
                        </button>
                      `
                        )
                        .join('')}
                    </div>
                  </div>
                `;
                  })
                  .join('')
          }
        </div>
      </div>
    `;

    // Restore focus cleanly
    if (focusedId) {
      const target = container.querySelector(`#${focusedId}`);
      if (target) {
        target.focus();
        if (selStart !== null && typeof target.setSelectionRange === 'function') {
          target.setSelectionRange(selStart, selStart);
        }
      }
    }

    // Bind events
    container.querySelector('#btn-scan-active-his')?.addEventListener('click', () => {
      triggerExtensionScan();
    });

    container.querySelector('#btn-toggle-paste-his')?.addEventListener('click', () => {
      state.showPasteBox = !state.showPasteBox;
      render();
      if (state.showPasteBox) {
        container.querySelector('#his-paste-textarea')?.focus();
      }
    });

    const pasteTa = container.querySelector('#his-paste-textarea');
    pasteTa?.addEventListener('input', (e) => {
      state.pasteDraft = e.target.value;
    });

    container.querySelector('#btn-parse-paste-his')?.addEventListener('click', () => {
      if (!state.pasteDraft.trim()) {
        showToast('Vui lòng dán nội dung chẩn đoán hoặc y lệnh từ HIS trước.');
        return;
      }
      receiveHisSnapshot({ text: state.pasteDraft }, 'Văn bản dán từ HIS');
    });

    container.querySelector('#btn-dismiss-scan')?.addEventListener('click', () => {
      state.pendingScan = null;
      render();
    });

    container.querySelector('#btn-apply-scan-replace')?.addEventListener('click', () => {
      applyPendingScan('replace');
    });

    container.querySelector('#btn-apply-scan-merge')?.addEventListener('click', () => {
      applyPendingScan('merge');
    });

    const primaryInput = container.querySelector('#checker-primary-input');
    primaryInput?.addEventListener('input', (e) => {
      state.primaryCode = normalizeIcd(e.target.value);
      persistDraft();
      render();
    });

    const secInput = container.querySelector('#checker-secondary-input');
    secInput?.addEventListener('input', (e) => {
      state.secondaryInputDraft = e.target.value;
    });
    secInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (state.secondaryInputDraft.trim()) {
          addSecondaryCode(state.secondaryInputDraft);
          state.secondaryInputDraft = '';
          render();
        }
      }
    });

    container.querySelector('#checker-add-sec-btn')?.addEventListener('click', () => {
      if (state.secondaryInputDraft.trim()) {
        addSecondaryCode(state.secondaryInputDraft);
        state.secondaryInputDraft = '';
        render();
      }
    });

    container.querySelectorAll('.js-remove-sec').forEach((btn) => {
      btn.addEventListener('click', () => {
        removeSecondaryCode(btn.dataset.code);
        render();
      });
    });

    container.querySelector('.js-copy-xml')?.addEventListener('click', () => {
      copyToClipboard(audit.xmlSecondaryString, `Đã sao chép MA_BENH_KT: ${audit.xmlSecondaryString}`);
    });

    container.querySelector('.js-push-xml-his')?.addEventListener('click', async () => {
      const res = await pushXmlToActiveHisTab(audit.xmlSecondaryString);
      if (res.ok && res.filled) {
        showToast(`Đã điền MA_BENH_KT vào "${res.targetLabel}" trên HIS`);
      } else {
        await copyToClipboard(
          audit.xmlSecondaryString,
          `Không tìm thấy ô nhập đang mở trên HIS — đã sao chép: ${audit.xmlSecondaryString}`
        );
      }
    });

    container.querySelector('#checker-order-search')?.addEventListener('input', (e) => {
      state.orderSearch = e.target.value;
      render();
    });

    container.querySelectorAll('[data-toggle-order]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleItem(btn.dataset.toggleOrder);
        render();
      });
    });

    container.querySelectorAll('.js-quick-add-icd').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.dataset.code;
        addSecondaryCode(code);
        showToast(`Đã bổ sung ${code} vào MA_BENH_KT`);
        render();
      });
    });

    container.querySelectorAll('.js-load-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = CLINICAL_PRESETS.find((p) => p.id === btn.dataset.preset);
        if (!preset) return;
        state.primaryCode = preset.primary;
        state.secondaryCodes = [...preset.secondary];
        state.selectedItemIds = [...preset.items];
        state.pendingScan = null;
        syncBadge();
        persistDraft();
        render();
        showToast(`Đã nạp: ${preset.label}`);
      });
    });

    container.querySelector('#checker-reset-btn')?.addEventListener('click', () => {
      state.primaryCode = '';
      state.secondaryCodes = [];
      state.secondaryInputDraft = '';
      state.selectedItemIds = [];
      state.pendingScan = null;
      state.pasteDraft = '';
      syncBadge();
      persistDraft();
      render();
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
  }

  // Sync initial badge if draft already has selected items
  syncBadge();

  return {
    render,
    getSelectedItemIds,
    toggleItem,
    addSecondaryCode,
    ingestIcdSelection,
    ingestOrderSelection,
    receiveHisSnapshot,
    triggerExtensionScan
  };
}
