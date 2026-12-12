/**
 * Opt-in Chrome/Edge Side Panel <-> Active HIS Tab bridge.
 * Never reads pages automatically; only executes when the user explicitly clicks a button.
 */

function isRestrictedUrl(url) {
  if (!url) return false;
  return /^(chrome|edge|about|chrome-extension|moz-extension|devtools|view-source):/i.test(url);
}

function getOriginPattern(url) {
  try {
    const u = new URL(url);
    if (u.protocol === 'http:' || u.protocol === 'https:') {
      return `${u.origin}/*`;
    }
  } catch {
    // Fallback
  }
  return null;
}

async function executeWithOnDemandPermission(tab, func, args = []) {
  try {
    const res = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func,
      args
    });
    return { ok: true, result: res?.[0]?.result };
  } catch (firstErr) {
    // Request minimal host permission on user gesture if needed
    if (chrome.permissions && chrome.permissions.request) {
      const origin = getOriginPattern(tab.url);
      const origins = origin ? [origin] : ['http://*/*', 'https://*/*'];
      try {
        const granted = await chrome.permissions.request({ origins });
        if (granted) {
          const retry = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func,
            args
          });
          return { ok: true, result: retry?.[0]?.result };
        }
        return {
          ok: false,
          error: 'Bạn đã từ chối quyền đọc trang HIS. Có thể dùng chuột phải → "Quét nhanh trang HIS này" hoặc dán văn bản trực tiếp.'
        };
      } catch {
        // Fall through to friendly error
      }
    }

    const msg = firstErr?.message || '';
    if (/chrome:\/\/|edge:\/\/|cannot access|extensions gallery/i.test(msg)) {
      return {
        ok: false,
        error: 'Không thể thao tác trên trang hệ thống trình duyệt. Hãy mở tab Web HIS (http/https) rồi thử lại.'
      };
    }
    return {
      ok: false,
      error: 'Không thể kết nối tab hiện tại. Hãy thử chuột phải trên trang HIS → "Quét nhanh mã ICD-10 & Y lệnh".'
    };
  }
}

function domExtractHisSnapshot() {
  const MAX_TEXT = 60000;
  const formLines = [];
  const primaryHints = [];
  const secondaryHints = [];

  function inspectDoc(doc) {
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
      // Ignore
    }

    try {
      const frames = doc.querySelectorAll('iframe');
      for (const frame of frames) {
        try {
          if (frame.contentDocument) {
            chunks.push(inspectDoc(frame.contentDocument));
          }
        } catch {
          // Cross-origin frame
        }
      }
    } catch {
      // Ignore
    }

    return chunks.join('\n');
  }

  const bodyText = inspectDoc(document);
  const combined = [...formLines, bodyText].join('\n').slice(0, MAX_TEXT);

  return {
    pageTitle: document.title || '',
    sourceUrl: location.href || '',
    primaryHint: primaryHints[0] || '',
    secondaryHint: secondaryHints.join(';'),
    text: combined
  };
}

function domFillHisField(valueToFill) {
  function isEditableField(el) {
    if (!el || el.disabled || el.readOnly) return false;
    const tag = el.tagName ? el.tagName.toLowerCase() : '';
    if (tag === 'textarea') return true;
    if (tag === 'input') {
      const type = (el.getAttribute('type') || 'text').toLowerCase();
      return ['text', 'search', ''].includes(type);
    }
    return false;
  }

  function findTargetInDoc(doc) {
    if (!doc) return null;
    if (isEditableField(doc.activeElement)) {
      return doc.activeElement;
    }

    // Check inside active iframe if focused
    if (doc.activeElement && doc.activeElement.tagName && doc.activeElement.tagName.toLowerCase() === 'iframe') {
      try {
        const inner = findTargetInDoc(doc.activeElement.contentDocument);
        if (inner) return inner;
      } catch {
        // Cross-origin
      }
    }

    // Fallback: locate standard Vietnamese HIS MA_BENH_KT field by attributes
    const candidates = doc.querySelectorAll('input, textarea');
    for (const el of candidates) {
      if (!isEditableField(el)) continue;
      const meta = `${el.id || ''} ${el.name || ''} ${el.getAttribute('placeholder') || ''} ${el.getAttribute('aria-label') || ''}`.toLowerCase();
      if (/ma_benh_kt|benh[\s_-]*kem|benh[\s_-]*phu|icd[\s_-]*kt|icd[\s_-]*phu/.test(meta)) {
        return el;
      }
    }

    // Also inspect same-origin iframes
    const frames = doc.querySelectorAll('iframe');
    for (const frame of frames) {
      try {
        if (frame.contentDocument) {
          const found = findTargetInDoc(frame.contentDocument);
          if (found) return found;
        }
      } catch {
        // Cross-origin
      }
    }

    return null;
  }

  const target = findTargetInDoc(document);
  if (!target) {
    return { filled: false };
  }

  try {
    const win = target.ownerDocument.defaultView || window;
    const proto =
      target.tagName.toLowerCase() === 'textarea'
        ? win.HTMLTextAreaElement.prototype
        : win.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
    if (setter) setter.call(target, valueToFill);
    else target.value = valueToFill;

    target.dispatchEvent(new Event('input', { bubbles: true }));
    target.dispatchEvent(new Event('change', { bubbles: true }));
    target.focus();

    const prevOutline = target.style.outline;
    target.style.outline = '2px solid #0f766e';
    setTimeout(() => {
      target.style.outline = prevOutline;
    }, 1400);

    const label = target.getAttribute('placeholder') || target.name || target.id || 'ô nhập HIS';
    return { filled: true, targetLabel: label };
  } catch {
    return { filled: false };
  }
}

export async function scanActiveHisTab() {
  if (typeof chrome === 'undefined' || !chrome.tabs || !chrome.scripting) {
    return { ok: false, error: 'Tính năng Quét trang HIS chỉ khả dụng trên Chrome/Edge Extension.' };
  }

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) {
    return { ok: false, error: 'Không tìm thấy tab trình duyệt đang mở.' };
  }
  if (isRestrictedUrl(tab.url)) {
    return { ok: false, error: 'Không thể quét trang hệ thống trình duyệt. Hãy mở tab Web HIS rồi thử lại.' };
  }

  const res = await executeWithOnDemandPermission(tab, domExtractHisSnapshot);
  if (!res.ok) return res;
  if (!res.result) {
    return { ok: false, error: 'Trang hiện tại không trả về dữ liệu đọc được.' };
  }
  return { ok: true, snapshot: res.result };
}

export async function pushXmlToActiveHisTab(xmlString) {
  if (typeof chrome === 'undefined' || !chrome.tabs || !chrome.scripting) {
    return { ok: false, filled: false };
  }

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id || isRestrictedUrl(tab.url)) {
    return { ok: false, filled: false };
  }

  const res = await executeWithOnDemandPermission(tab, domFillHisField, [xmlString]);
  if (!res.ok) return { ok: false, filled: false, error: res.error };
  return {
    ok: true,
    filled: Boolean(res.result?.filled),
    targetLabel: res.result?.targetLabel || ''
  };
}
