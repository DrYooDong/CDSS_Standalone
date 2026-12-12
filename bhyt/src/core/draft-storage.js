const DRAFT_STORAGE_KEY = 'bhyt_checker_draft_v1';

function hasChromeLocalStorage() {
  return typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
}

export async function loadCheckerDraft() {
  try {
    if (hasChromeLocalStorage()) {
      const res = await chrome.storage.local.get([DRAFT_STORAGE_KEY]);
      return res[DRAFT_STORAGE_KEY] || null;
    }
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function saveCheckerDraft(draft) {
  try {
    const payload = {
      primaryCode: String(draft?.primaryCode || ''),
      secondaryCodes: Array.isArray(draft?.secondaryCodes) ? draft.secondaryCodes : [],
      selectedItemIds: Array.isArray(draft?.selectedItemIds) ? draft.selectedItemIds : [],
      updatedAt: new Date().toISOString()
    };
    if (hasChromeLocalStorage()) {
      await chrome.storage.local.set({ [DRAFT_STORAGE_KEY]: payload });
    } else {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
    }
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function isExtensionContext() {
  return (
    typeof chrome !== 'undefined' &&
    Boolean(chrome.runtime && chrome.runtime.id) &&
    Boolean(chrome.tabs && chrome.scripting)
  );
}

export function updateExtensionBadge({ dangerCount = 0, warningCount = 0, totalOrders = 0 }) {
  if (typeof chrome === 'undefined' || !chrome.action || !chrome.action.setBadgeText) return;
  try {
    if (dangerCount > 0) {
      chrome.action.setBadgeText({ text: String(dangerCount) }).catch(() => {});
      chrome.action.setBadgeBackgroundColor({ color: '#b91c1c' }).catch(() => {});
    } else if (warningCount > 0) {
      chrome.action.setBadgeText({ text: String(warningCount) }).catch(() => {});
      chrome.action.setBadgeBackgroundColor({ color: '#d97706' }).catch(() => {});
    } else if (totalOrders > 0) {
      chrome.action.setBadgeText({ text: 'OK' }).catch(() => {});
      chrome.action.setBadgeBackgroundColor({ color: '#047857' }).catch(() => {});
    } else {
      chrome.action.setBadgeText({ text: '' }).catch(() => {});
    }
  } catch {
    // Ignore in environments without action API
  }
}
