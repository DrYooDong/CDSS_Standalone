export function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const SHORT_FILE_LABELS = {
  '01-icd10-can-lam-sang-thuong-gap.md': 'TL 01 · CLS Thường gặp',
  '02-icd10-thuoc-nguy-co-xuat-toan-bhyt.md': 'TL 02 · Thuốc Nguy cơ cao',
  '03-icd10-cls-nang-cao-va-thuoc-dac-thu.md': 'TL 03 · CLS Nâng cao & Thuốc Đặc thù'
};

export function shortSourceLabel(fileName) {
  return SHORT_FILE_LABELS[fileName] || fileName;
}

let toastTimer = null;
export function showToast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add('hidden');
  }, 2400);
}

export async function copyToClipboard(text, successMsg = 'Đã sao chép vào bộ nhớ tạm') {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast(successMsg);
  } catch {
    showToast('Không thể sao chép tự động — vui lòng bôi đen và Ctrl+C');
  }
}

export function formatLineRange(startLine, endLine) {
  if (!startLine) return '';
  if (!endLine || startLine === endLine) return `Dòng ${startLine}`;
  return `Dòng ${startLine}–${endLine}`;
}
