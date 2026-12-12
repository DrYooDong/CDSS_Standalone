import { createLookupView } from './lookup-view.js';
import { createCheckerView } from './checker-view.js';
import { createSourceDrawer, renderSourcesTab } from './source-drawer.js';
import { loadCustomPacks, saveCustomPacks } from '../core/import-manager.js';
import {
  loadCheckerDraft,
  saveCheckerDraft,
  isExtensionContext,
  updateExtensionBadge
} from '../core/draft-storage.js';
import { showToast } from './dom-utils.js';

async function bootstrap() {
  const bundle = window.__BHYT_BUNDLE__;
  if (!bundle) {
    document.getElementById('app').innerHTML =
      '<div class="empty-state"><strong>Không tải được kho dữ liệu BHYT gốc</strong>Vui lòng chạy lệnh build trước khi mở ứng dụng.</div>';
    return;
  }

  let customPacks = await loadCustomPacks();
  const initialDraft = await loadCheckerDraft();
  const inExtension = isExtensionContext();
  let activeTab = 'lookup';

  if (inExtension) {
    document.body.classList.add('is-extension');
  }

  function getCatalog() {
    const customItems = customPacks.flatMap((p) => p.items || []);
    return [...bundle.catalog, ...customItems];
  }

  function getSourcesList() {
    return [...bundle.sources, ...customPacks.map((p) => p.sourceDoc)];
  }

  function getSourcesMap() {
    return new Map(getSourcesList().map((doc) => [doc.file, doc]));
  }

  function updateHeaderStats() {
    const cat = getCatalog();
    const thuocCount = cat.filter((i) => i.kind === 'thuoc').length;
    const clsCount = cat.filter((i) => i.kind === 'cls').length;
    const srcCount = getSourcesList().length;
    const el = document.getElementById('brand-stats');
    if (el) {
      el.textContent = inExtension
        ? `${thuocCount} Thuốc · ${clsCount} CLS · Side Panel Offline (Alt+B)`
        : `${thuocCount} Thuốc · ${clsCount} CLS · ${srcCount} Tài liệu gốc · 100% Offline`;
    }
  }

  const drawer = createSourceDrawer({ getSourcesMap });

  const checkerTabBadge = document.getElementById('checker-tab-badge');
  const checkerView = createCheckerView({
    container: document.getElementById('tab-checker'),
    getCatalog,
    getRules: () => bundle.rules,
    initialDraft,
    onOpenSource: (loc) => drawer.open(loc),
    onBadgeChange: (count) => {
      if (!checkerTabBadge) return;
      checkerTabBadge.textContent = String(count);
      checkerTabBadge.classList.toggle('hidden', count === 0);
    },
    onDraftChange: (draft) => {
      saveCheckerDraft(draft);
    },
    onAuditChange: (summary) => {
      if (inExtension) updateExtensionBadge(summary);
    }
  });

  const lookupView = createLookupView({
    container: document.getElementById('tab-lookup'),
    getCatalog,
    getSourcesList,
    getSelectedCheckerIds: () => checkerView.getSelectedItemIds(),
    onToggleCheckerItem: (id) => {
      checkerView.toggleItem(id);
      if (activeTab === 'checker') checkerView.render();
    },
    onAddIcdToChecker: (code) => {
      const added = checkerView.addSecondaryCode(code);
      if (activeTab === 'checker') checkerView.render();
      return added;
    },
    onOpenSource: (loc) => drawer.open(loc)
  });

  function renderSources() {
    renderSourcesTab({
      container: document.getElementById('tab-sources'),
      baseSources: bundle.sources,
      customPacks,
      rules: bundle.rules,
      onOpenSource: (loc) => drawer.open(loc),
      onAddPack: async (pack) => {
        customPacks = [...customPacks, pack];
        await saveCustomPacks(customPacks);
        refreshAll();
      },
      onRemovePack: async (packId) => {
        customPacks = customPacks.filter((p) => p.id !== packId);
        await saveCustomPacks(customPacks);
        showToast('Đã xóa gói tài liệu bổ sung');
        refreshAll();
      }
    });
  }

  function refreshAll() {
    updateHeaderStats();
    lookupView.render();
    checkerView.render();
    renderSources();
  }

  function switchTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      const isAct = btn.dataset.tab === tabName;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === `tab-${tabName}`);
    });
    if (tabName === 'lookup') lookupView.render();
    if (tabName === 'checker') checkerView.render();
    if (tabName === 'sources') renderSources();
  }

  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Extension quick-scan button in topbar (accessible from any tab)
  if (inExtension) {
    const topbar = document.querySelector('.topbar');
    const brand = topbar?.querySelector('.brand');
    if (brand) {
      const quickScanBtn = document.createElement('button');
      quickScanBtn.type = 'button';
      quickScanBtn.id = 'topbar-quick-scan-his';
      quickScanBtn.className = 'btn btn-soft btn-sm topbar-scan-btn';
      quickScanBtn.title = 'Quét nhanh mã ICD-10 & Thuốc/CLS trên tab Web HIS đang mở (Alt+Shift+B)';
      quickScanBtn.textContent = '⚡ Quét HIS';
      quickScanBtn.addEventListener('click', () => {
        switchTab('checker');
        checkerView.triggerExtensionScan();
      });
      brand.insertAdjacentElement('afterend', quickScanBtn);
    }
  }

  function handleExtensionAction(payload) {
    if (!payload || !payload.kind) return;

    if (payload.kind === 'lookup' && payload.text) {
      switchTab('lookup');
      lookupView.setSearchQuery(payload.text);
      showToast(`Tra cứu từ HIS: "${payload.text}"`);
      return;
    }

    if (payload.kind === 'add-icd' && payload.text) {
      switchTab('checker');
      const res = checkerView.ingestIcdSelection(payload.text);
      if (res.total > 0) {
        const parts = [];
        if (res.addedPrimary) parts.push(`Chính: ${res.addedPrimary}`);
        if (res.addedSecondary.length > 0) parts.push(`Kèm theo: ${res.addedSecondary.join('; ')}`);
        showToast(`Đã đưa vào Tiền kiểm (${parts.join(' · ')})`);
      } else {
        showToast(`Không tìm thấy mã ICD-10 mới trong "${payload.text}"`);
      }
      return;
    }

    if (payload.kind === 'add-order' && payload.text) {
      const res = checkerView.ingestOrderSelection(payload.text);
      if (res.matches.length > 0) {
        switchTab('checker');
        if (res.newlyAdded.length > 0) {
          showToast(`Đã thêm ${res.newlyAdded.length} y lệnh vào Tiền kiểm`);
        } else {
          showToast(`Y lệnh "${res.matches[0].item.name}" đã có trong danh sách Tiền kiểm`);
        }
      } else {
        switchTab('lookup');
        lookupView.setSearchQuery(payload.text, 'items');
        showToast(`Không khớp tự động "${payload.text}" — mở Tra cứu để chọn thủ công`);
      }
      return;
    }

    if (payload.kind === 'his-scan-result' && payload.snapshot) {
      switchTab('checker');
      checkerView.receiveHisSnapshot(payload.snapshot);
      return;
    }

    if (payload.kind === 'scan-error') {
      showToast(payload.error || 'Không thể quét trang hiện tại.');
    }
  }

  // Global keyboard shortcut: "/" focuses search input
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
      e.preventDefault();
      e.stopPropagation();
      if (activeTab !== 'lookup') switchTab('lookup');
      document.getElementById('lookup-search-input')?.focus();
    }
  });

  // Initial render
  refreshAll();

  // Deep-link support from CDSS Hub & Ctrl+K Command Palette (?item=, ?q=, ?mode=, ?tab=)
  try {
    const params = new URLSearchParams(window.location.search);
    const paramTab = params.get('tab');
    const paramItem = params.get('item');
    const paramQuery = params.get('q');
    const paramMode = params.get('mode');

    if (paramTab && ['lookup', 'checker', 'sources'].includes(paramTab)) {
      switchTab(paramTab);
    }
    if (paramItem) {
      switchTab('lookup');
      lookupView.selectItem(paramItem, paramQuery || '');
    } else if (paramQuery) {
      switchTab('lookup');
      lookupView.setSearchQuery(paramQuery, paramMode === 'icd' || paramMode === 'items' ? paramMode : null);
    }
  } catch {
    // Ignore malformed URL query parameters
  }

  // Extension integration: handle multi-action context menu & keyboard shortcut messages
  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener((msg) => {
      if (msg && msg.type === 'BHYT_EXT_ACTION' && msg.payload) {
        handleExtensionAction(msg.payload);
      } else if (msg && msg.type === 'BHYT_LOOKUP_SELECTION' && msg.text) {
        handleExtensionAction({ kind: 'lookup', text: msg.text });
      }
    });
  }

  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    try {
      const stored = await chrome.storage.local.get(['bhyt_pending_action', 'bhyt_pending_query']);
      if (stored.bhyt_pending_action) {
        const payload = stored.bhyt_pending_action;
        await chrome.storage.local.remove(['bhyt_pending_action']);
        handleExtensionAction(payload);
      } else if (stored.bhyt_pending_query) {
        const q = stored.bhyt_pending_query;
        await chrome.storage.local.remove(['bhyt_pending_query']);
        handleExtensionAction({ kind: 'lookup', text: q });
      }
    } catch {
      // Ignore storage access errors in non-extension environments
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
