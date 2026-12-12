const STORAGE_KEY = 'bhyt_icd10_custom_packs_v1';

function hasChromeStorage() {
  return typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
}

export async function loadCustomPacks() {
  try {
    if (hasChromeStorage()) {
      const res = await chrome.storage.local.get([STORAGE_KEY]);
      return Array.isArray(res[STORAGE_KEY]) ? res[STORAGE_KEY] : [];
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveCustomPacks(packs) {
  if (hasChromeStorage()) {
    await chrome.storage.local.set({ [STORAGE_KEY]: packs });
  } else {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(packs));
  }
}

/**
 * Parses either:
 * 1) Structured JSON pack { packName, sourceFile, rawText, items: [...] } or array of items
 * 2) Markdown (.md) file with tab-separated or pipe-separated tables containing ICD-10 codes
 */
export function parseImportedFile(fileName, contentText) {
  const trimmed = String(contentText || '').trim();
  if (!trimmed) {
    throw new Error('File trống, không có dữ liệu để nạp.');
  }

  if (fileName.toLowerCase().endsWith('.json')) {
    const parsed = JSON.parse(trimmed);
    const items = Array.isArray(parsed) ? parsed : parsed.items;
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error('File JSON phải chứa mảng danh mục "items" hợp lệ.');
    }
    const packId = `custom-${Date.now()}`;
    const sourceFile = (!Array.isArray(parsed) && parsed.sourceFile) || fileName;
    const normalizedItems = items.map((it, idx) => ({
      id: it.id || `${packId}-item-${idx}`,
      kind: it.kind === 'cls' ? 'cls' : 'thuoc',
      category: it.category || 'Tài liệu bổ sung cục bộ',
      name: it.name || `Mục bổ sung #${idx + 1}`,
      aliases: Array.isArray(it.aliases) ? it.aliases : [],
      route: it.route || '',
      reimbursementRate: it.reimbursementRate || '',
      riskLevel: it.riskLevel || 'medium',
      recommendedIcd: Array.isArray(it.recommendedIcd) ? it.recommendedIcd : [],
      excludedIcd: Array.isArray(it.excludedIcd) ? it.excludedIcd : [],
      conditions: Array.isArray(it.conditions) ? it.conditions : [],
      checklist: Array.isArray(it.checklist) ? it.checklist : [],
      legalRefs: Array.isArray(it.legalRefs) ? it.legalRefs : ['Tài liệu bổ sung cục bộ'],
      sources:
        Array.isArray(it.sources) && it.sources.length > 0
          ? it.sources
          : [{ file: sourceFile, section: 'Dữ liệu nạp cục bộ', startLine: 1, endLine: 1 }],
      isCustom: true,
      packId
    }));

    return {
      id: packId,
      name: (!Array.isArray(parsed) && parsed.packName) || fileName,
      importedAt: new Date().toISOString(),
      sourceDoc: {
        id: packId,
        file: sourceFile,
        shortLabel: `Bổ sung: ${fileName}`,
        title: (!Array.isArray(parsed) && parsed.title) || `Tài liệu bổ sung: ${fileName}`,
        scope: `Nạp cục bộ từ ${fileName} (${normalizedItems.length} mục)`,
        lines: ((!Array.isArray(parsed) && parsed.rawText) || trimmed).split(/\r?\n/),
        isCustom: true
      },
      items: normalizedItems
    };
  }

  // Markdown parser: extracts tab-separated or pipe-separated rows containing ICD-10 codes
  const lines = trimmed.split(/\r?\n/);
  const packId = `custom-${Date.now()}`;
  const items = [];
  const icdRegex = /\b([A-Z][0-9]{2}(?:\.[0-9]{1,2})?\*?(?:\s*-\s*[A-Z][0-9]{2}(?:\.[0-9]{1,2})?)?)\b/g;

  let currentSection = 'Tài liệu bổ sung';
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNo = i + 1;
    if (/^(#+\s+|\d+\.\s+)/.test(line.trim()) && !line.includes('\t')) {
      currentSection = line.trim().replace(/^#+\s*/, '');
      continue;
    }

    const cols = line.includes('\t')
      ? line.split('\t').map((c) => c.trim())
      : line.trim().startsWith('|') && line.trim().endsWith('|')
        ? line.trim().slice(1, -1).split('|').map((c) => c.trim())
        : null;

    if (!cols || cols.length < 2) continue;
    if (cols.every((c) => /^[-:]+$/.test(c))) continue;
    if (/^(tên dịch vụ|nhóm thuốc|mã icd|hoạt chất)/i.test(cols[0])) continue;

    const name = cols[0];
    if (!name || name.length < 2) continue;

    const restText = cols.slice(1).join(' | ');
    const foundCodes = [];
    const seen = new Set();
    let match;
    while ((match = icdRegex.exec(restText)) !== null) {
      const code = match[1].replace(/\s+/g, '');
      if (!seen.has(code)) {
        seen.add(code);
        foundCodes.push({
          code,
          label: `Trích từ ${fileName} dòng ${lineNo}`,
          role: 'general',
          sourceFile: fileName,
          line: lineNo
        });
      }
    }

    if (foundCodes.length === 0) continue;

    const isCls = /xét nghiệm|định lượng|chụp|siêu âm|nội soi|đo |pcr|ct|mri|pet|cls|cận lâm sàng/i.test(
      `${currentSection} ${name}`
    );

    items.push({
      id: `${packId}-row-${lineNo}`,
      kind: isCls ? 'cls' : 'thuoc',
      category: currentSection,
      name,
      aliases: [],
      route: '',
      reimbursementRate: '',
      riskLevel: 'medium',
      recommendedIcd: foundCodes,
      excludedIcd: [],
      conditions: [{ text: cols[cols.length - 1] || restText, sourceFile: fileName, startLine: lineNo, endLine: lineNo }],
      checklist: [],
      legalRefs: [`Nạp từ ${fileName}`],
      sources: [{ file: fileName, section: currentSection, startLine: lineNo, endLine: lineNo }],
      isCustom: true,
      packId
    });
  }

  if (items.length === 0) {
    throw new Error(
      'Không tìm thấy dòng bảng dữ liệu có mã ICD-10 hợp lệ trong file Markdown. Hãy dùng định dạng bảng Tab hoặc Markdown (| Cột 1 | Cột 2 |) hoặc nạp file JSON chuẩn.'
    );
  }

  return {
    id: packId,
    name: fileName,
    importedAt: new Date().toISOString(),
    sourceDoc: {
      id: packId,
      file: fileName,
      shortLabel: `Bổ sung: ${fileName}`,
      title: `Tài liệu bổ sung cục bộ: ${fileName}`,
      scope: `Trích xuất tự động ${items.length} mục từ bảng dữ liệu trong ${fileName}`,
      lines,
      isCustom: true
    },
    items
  };
}
