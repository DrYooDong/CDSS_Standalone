const MENU_ROOT = 'bhyt-root';
const MENU_LOOKUP = 'bhyt-lookup-selection';
const MENU_ADD_ICD = 'bhyt-add-icd-checker';
const MENU_ADD_ORDER = 'bhyt-add-order-checker';
const MENU_SCAN_PAGE = 'bhyt-scan-his-page';

const PENDING_ACTION_KEY = 'bhyt_pending_action';

/**
 * Self-contained DOM extractor executed inside the active HIS tab ONLY when
 * the user explicitly triggers a scan (opt-in, 100% local, zero network calls).
 */
function extractHisPageSnapshot() {
  const MAX_TEXT = 60000;
  const formLines = [];
  const primaryHints = [];
  const secondaryHints = [];

  function inspectDocument(doc) {
    if (!doc) return '';
    const chunks = [];

    try {
      const fields = doc.querySelectorAll('input, textarea, select');
      for (const el of fields) {
        const tag = el.tagName.toLowerCase();
        const type = (el.getAttribute('type') || 'text').toLowerCase();
        if (tag === 'input' && ['hidden', 'password', 'file', 'submit', 'button', 'checkbox', 'radio'].includes(type)) {
          continue;
        }
        let val = '';
        if (tag === 'select') {
          const opt = el.options && el.options[el.selectedIndex];
          val = opt ? opt.textContent || opt.value || '' : '';
        } else {
          val = el.value || '';
        }
        val = String(val).trim();
        if (!val) continue;

        let label = el.getAttribute('aria-label') || el.getAttribute('placeholder') || el.name || el.id || '';
        if (!label && el.id) {
          const lbl = doc.querySelector(`label[for="${CSS.escape(el.id)}"]`);
          if (lbl) label = lbl.textContent || '';
        }
        label = String(label).replace(/\s+/g, ' ').trim();
        const lowLabel = label.toLowerCase();

        if (/ma_benh_chinh|benh[\s_-]*chinh|icd[\s_-]*chinh/.test(lowLabel)) {
          primaryHints.push(val);
        } else if (/ma_benh_kt|benh[\s_-]*kem|benh[\s_-]*phu|icd[\s_-]*phu|icd[\s_-]*kt/.test(lowLabel)) {
          secondaryHints.push(val);
        }

        formLines.push(label ? `${label}: ${val}` : val);
      }

      if (doc.body && doc.body.innerText) {
        chunks.push(doc.body.innerText);
      }
    } catch {
      // Ignore DOM access issues
    }

    // Also inspect same-origin iframes (common in hospital Web HIS portals)
    try {
      const frames = doc.querySelectorAll('iframe');
      for (const frame of frames) {
        try {
          if (frame.contentDocument) {
            chunks.push(inspectDocument(frame.contentDocument));
          }
        } catch {
          // Cross-origin iframe — skip safely
        }
      }
    } catch {
      // Ignore
    }

    return chunks.join('\n');
  }

  const bodyText = inspectDocument(document);
  const combined = [...formLines, bodyText].join('\n').slice(0, MAX_TEXT);

  return {
    pageTitle: document.title || '',
    sourceUrl: location.href || '',
    primaryHint: primaryHints[0] || '',
    secondaryHint: secondaryHints.join(';'),
    text: combined
  };
}

function setupContextMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ROOT,
      title: 'ICD-10 & Tiền kiểm BHYT',
      contexts: ['selection']
    });

    chrome.contextMenus.create({
      id: MENU_LOOKUP,
      parentId: MENU_ROOT,
      title: 'Tra cứu 2 chiều: "%s"',
      contexts: ['selection']
    });

    chrome.contextMenus.create({
      id: MENU_ADD_ICD,
      parentId: MENU_ROOT,
      title: 'Đưa mã ICD-10 vào Tiền kiểm: "%s"',
      contexts: ['selection']
    });

    chrome.contextMenus.create({
      id: MENU_ADD_ORDER,
      parentId: MENU_ROOT,
      title: 'Thêm Thuốc / CLS vào Tiền kiểm: "%s"',
      contexts: ['selection']
    });

    chrome.contextMenus.create({
      id: MENU_SCAN_PAGE,
      title: 'Quét nhanh mã ICD-10 & Y lệnh trên trang HIS này',
      contexts: ['page', 'frame', 'editable']
    });
  });
}

async function openPanelAndDispatch(tab, actionPayload) {
  await chrome.storage.local.set({ [PENDING_ACTION_KEY]: actionPayload });

  if (tab && tab.windowId && chrome.sidePanel && chrome.sidePanel.open) {
    try {
      await chrome.sidePanel.open({ windowId: tab.windowId });
    } catch {
      // Panel may already be open
    }
  }

  chrome.runtime.sendMessage({ type: 'BHYT_EXT_ACTION', payload: actionPayload }).catch(() => {
    // Side panel will consume PENDING_ACTION_KEY on load
  });
}

async function runActiveTabScanAndDispatch(tab) {
  if (!tab || !tab.id) return;
  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: extractHisPageSnapshot
    });
    const snapshot = results?.[0]?.result;
    if (!snapshot) {
      await openPanelAndDispatch(tab, {
        kind: 'scan-error',
        error: 'Không đọc được nội dung từ trang hiện tại.'
      });
      return;
    }
    await openPanelAndDispatch(tab, {
      kind: 'his-scan-result',
      snapshot
    });
  } catch (err) {
    await openPanelAndDispatch(tab, {
      kind: 'scan-error',
      error:
        err?.message && /chrome:\/\/|edge:\/\/|extensions/i.test(err.message)
          ? 'Không thể quét trang hệ thống trình duyệt. Hãy chuyển sang tab Web HIS rồi thử lại.'
          : 'Không thể quét trang hiện tại. Hãy đảm bảo đang đứng trên trang Web HIS (http/https).'
    });
  }
}

chrome.runtime.onInstalled.addListener(() => {
  if (chrome.sidePanel && chrome.sidePanel.setPanelBehavior) {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
  }
  setupContextMenus();
});

chrome.runtime.onStartup?.addListener(() => {
  if (chrome.sidePanel && chrome.sidePanel.setPanelBehavior) {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
  }
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === MENU_SCAN_PAGE) {
    await runActiveTabScanAndDispatch(tab);
    return;
  }

  const text = String(info.selectionText || '').trim();
  if (!text) return;

  if (info.menuItemId === MENU_LOOKUP) {
    await openPanelAndDispatch(tab, { kind: 'lookup', text });
  } else if (info.menuItemId === MENU_ADD_ICD) {
    await openPanelAndDispatch(tab, { kind: 'add-icd', text });
  } else if (info.menuItemId === MENU_ADD_ORDER) {
    await openPanelAndDispatch(tab, { kind: 'add-order', text });
  }
});

chrome.commands?.onCommand?.addListener(async (command) => {
  if (command === 'scan-active-his') {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab) {
      await runActiveTabScanAndDispatch(tab);
    }
  }
});
