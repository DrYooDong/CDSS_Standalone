(function () {
"use strict";

/* --- src/core/icd-utils.js --- */
function normalizeVietnamese(str) {
  if (!str) return '';
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}
function normalizeIcd(code) {
  if (!code) return '';
  return String(code).trim().toUpperCase().replace(/\s+/g, '');
}
function isValidIcdFormat(code) {
  const norm = normalizeIcd(code);
  return /^[A-Z][0-9]{2}(\.[0-9A-Z]{1,2})?\*?$/.test(norm);
}
function stripAsterisk(code) {
  return normalizeIcd(code).replace(/\*$/, '');
}
function icdToComparableTuple(code) {
  const clean = stripAsterisk(code);
  const m = clean.match(/^([A-Z])([0-9]{2})(?:\.([0-9]+))?/);
  if (!m) return null;
  const letter = m[1].charCodeAt(0);
  const major = parseInt(m[2], 10);
  const minor = m[3] !== undefined ? parseInt(m[3].padEnd(2, '0'), 10) : null;
  return { letter, major, minor, clean };
}

function compareBaseCode(a, b) {
  if (a.letter !== b.letter) return a.letter - b.letter;
  if (a.major !== b.major) return a.major - b.major;
  return 0;
}

function compareFullCode(a, b, missingMinorValue = 0) {
  const baseDiff = compareBaseCode(a, b);
  if (baseDiff !== 0) return baseDiff;
  const aMin = a.minor === null ? missingMinorValue : a.minor;
  const bMin = b.minor === null ? missingMinorValue : b.minor;
  return aMin - bMin;
}

/**
 * Checks if an input ICD-10 code matches a rule ICD-10 code or range.
 * Returns match metadata or null if no match.
 */
function matchIcdAgainstRule(inputCode, ruleCode) {
  const inNorm = normalizeIcd(inputCode);
  const ruleNorm = normalizeIcd(ruleCode);
  if (!inNorm || !ruleNorm) return null;

  const inClean = stripAsterisk(inNorm);
  const ruleClean = stripAsterisk(ruleNorm);

  if (inClean === ruleClean) {
    return { matched: true, type: 'exact' };
  }

  // Range rule e.g. "C00-C97", "A41.0-A41.9", "K71.0-K71.9"
  if (ruleClean.includes('-')) {
    const [startRaw, endRaw] = ruleClean.split('-');
    const inT = icdToComparableTuple(inClean);
    const startT = icdToComparableTuple(startRaw);
    const endT = icdToComparableTuple(endRaw);
    if (!inT || !startT || !endT) return null;

    // If range specifies 3-char bounds (e.g. C00-C97), compare 3-char base
    if (startT.minor === null && endT.minor === null) {
      if (compareBaseCode(inT, startT) >= 0 && compareBaseCode(inT, endT) <= 0) {
        return { matched: true, type: 'in-range' };
      }
      return null;
    }

    // If range specifies 4-char bounds (e.g. A41.0-A41.9)
    // A 3-char input like "A41" covers A41.0-A41.9
    if (inT.minor === null) {
      if (compareBaseCode(inT, startT) >= 0 && compareBaseCode(inT, endT) <= 0) {
        return { matched: true, type: 'parent-of-rule' };
      }
      return null;
    }

    if (compareFullCode(inT, startT, 0) >= 0 && compareFullCode(inT, endT, 99) <= 0) {
      return { matched: true, type: 'in-range' };
    }
    return null;
  }

  // Child of rule (e.g. input "K25.9" matches rule "K25", or "B18.19" matches "B18.1")
  if (inClean.startsWith(ruleClean + '.') || (ruleClean.includes('.') && inClean.startsWith(ruleClean))) {
    return { matched: true, type: 'child-of-rule' };
  }

  // Parent of rule (e.g. input "K25" when rule is "K25.9")
  if (ruleClean.startsWith(inClean + '.')) {
    return { matched: true, type: 'parent-of-rule' };
  }

  return null;
}

/**
 * Checks whether a single ICD-10 code is forbidden as MA_BENH_CHINH
 * based strictly on 01-icd10-can-lam-sang-thuong-gap.md line 21.
 */
function checkForbiddenPrimary(code, forbiddenPatterns) {
  const norm = normalizeIcd(code);
  if (!norm) return null;

  for (const pat of forbiddenPatterns) {
    if (pat.id === 'asterisk' && norm.endsWith('*')) {
      return pat;
    }
    if (pat.range) {
      const m = matchIcdAgainstRule(norm, `${pat.range[0]}-${pat.range[1]}`);
      if (m && m.matched) return pat;
    }
  }
  return null;
}
function parseIcdInputList(rawText) {
  if (!rawText) return [];
  const tokens = String(rawText)
    .split(/[;,\s\n\r]+/)
    .map(normalizeIcd)
    .filter(Boolean);
  const seen = new Set();
  const out = [];
  for (const t of tokens) {
    if (!seen.has(t)) {
      seen.add(t);
      out.push(t);
    }
  }
  return out;
}
function formatIcdXml(codes) {
  const seen = new Set();
  const clean = [];
  for (const c of codes || []) {
    const norm = normalizeIcd(c);
    if (norm && !seen.has(norm)) {
      seen.add(norm);
      clean.push(norm);
    }
  }
  return clean.join(';');
}
function looksLikeIcdQuery(query) {
  const trimmed = String(query || '').trim().toUpperCase();
  return /^[A-Z][0-9]{1,2}(\.[0-9A-Z]{0,2})?\*?$/.test(trimmed);
}


/* --- src/core/search-engine.js --- */
function buildIcdIndex(catalog) {
  const index = new Map();

  const ensureCode = (code, label, sourceFile, line) => {
    const norm = normalizeIcd(code);
    if (!index.has(norm)) {
      index.set(norm, {
        code: norm,
        labels: new Set(),
        recommendedIn: [],
        excludedIn: [],
        sources: []
      });
    }
    const entry = index.get(norm);
    if (label) entry.labels.add(label);
    if (sourceFile) {
      const key = `${sourceFile}:${line}`;
      if (!entry.sources.some((s) => `${s.file}:${s.line}` === key)) {
        entry.sources.push({ file: sourceFile, line });
      }
    }
    return entry;
  };

  for (const item of catalog) {
    for (const icd of item.recommendedIcd || []) {
      const entry = ensureCode(icd.code, icd.label, icd.sourceFile, icd.line);
      if (!entry.recommendedIn.some((x) => x.item.id === item.id)) {
        entry.recommendedIn.push({ item, icd });
      }
    }
    for (const icd of item.excludedIcd || []) {
      const entry = ensureCode(icd.code, icd.label, icd.sourceFile, icd.line);
      if (!entry.excludedIn.some((x) => x.item.id === item.id)) {
        entry.excludedIn.push({ item, icd });
      }
    }
  }

  return Array.from(index.values())
    .map((entry) => ({
      ...entry,
      labels: Array.from(entry.labels)
    }))
    .sort((a, b) => a.code.localeCompare(b.code));
}
function searchCatalog(catalog, query, filters = {}) {
  const { kind = 'all', risk = 'all', sourceFile = 'all', category = 'all' } = filters;
  const qRaw = String(query || '').trim();
  const qNorm = normalizeVietnamese(qRaw);
  const qIcd = normalizeIcd(qRaw);
  const isIcdQ = looksLikeIcdQuery(qRaw);

  const filtered = catalog.filter((item) => {
    if (kind !== 'all' && item.kind !== kind) return false;
    if (risk === 'high' && item.riskLevel !== 'high') return false;
    if (risk === 'has-excluded' && (!item.excludedIcd || item.excludedIcd.length === 0)) return false;
    if (category !== 'all' && item.category !== category) return false;
    if (sourceFile !== 'all') {
      const hasSrc = (item.sources || []).some((s) => s.file === sourceFile);
      if (!hasSrc) return false;
    }
    return true;
  });

  if (!qNorm) {
    return filtered.map((item) => ({ item, score: 1, matchedIcd: [], matchedExcluded: [] }));
  }

  const tokens = qNorm.split(' ').filter(Boolean);
  const results = [];

  for (const item of filtered) {
    let score = 0;
    const matchedIcd = [];
    const matchedExcluded = [];

    const nameNorm = normalizeVietnamese(item.name);
    const catNorm = normalizeVietnamese(item.category);
    const aliasNorms = (item.aliases || []).map(normalizeVietnamese);
    const condNorm = normalizeVietnamese((item.conditions || []).map((c) => c.text).join(' '));
    const legalNorm = normalizeVietnamese((item.legalRefs || []).join(' '));
    const rateNorm = normalizeVietnamese(item.reimbursementRate || '');
    const routeNorm = normalizeVietnamese(item.route || '');

    // Direct ICD-10 matching
    for (const icd of item.recommendedIcd || []) {
      const m = isIcdQ ? matchIcdAgainstRule(qIcd, icd.code) : null;
      const codeNorm = normalizeVietnamese(icd.code);
      const lblNorm = normalizeVietnamese(icd.label);
      if (m && m.matched) {
        score += m.type === 'exact' ? 120 : 85;
        matchedIcd.push({ ...icd, matchType: m.type });
      } else if (codeNorm.startsWith(qNorm)) {
        score += 90;
        matchedIcd.push({ ...icd, matchType: 'prefix' });
      } else if (lblNorm.includes(qNorm)) {
        score += 45;
        matchedIcd.push({ ...icd, matchType: 'label' });
      }
    }

    for (const icd of item.excludedIcd || []) {
      const m = isIcdQ ? matchIcdAgainstRule(qIcd, icd.code) : null;
      const codeNorm = normalizeVietnamese(icd.code);
      const lblNorm = normalizeVietnamese(icd.label + ' ' + (icd.reason || ''));
      if (m && m.matched) {
        score += m.type === 'exact' ? 115 : 80;
        matchedExcluded.push({ ...icd, matchType: m.type });
      } else if (codeNorm.startsWith(qNorm)) {
        score += 85;
        matchedExcluded.push({ ...icd, matchType: 'prefix' });
      } else if (lblNorm.includes(qNorm)) {
        score += 40;
        matchedExcluded.push({ ...icd, matchType: 'label' });
      }
    }

    // Name & alias matching
    if (nameNorm === qNorm || aliasNorms.some((a) => a === qNorm)) {
      score += 150;
    } else if (nameNorm.includes(qNorm) || aliasNorms.some((a) => a.includes(qNorm))) {
      score += 100;
    }

    if (catNorm.includes(qNorm)) score += 35;
    if (condNorm.includes(qNorm)) score += 30;
    if (legalNorm.includes(qNorm)) score += 25;
    if (rateNorm.includes(qNorm) || routeNorm.includes(qNorm)) score += 25;

    // Multi-token AND match across full searchable blob
    if (score === 0 && tokens.length > 1) {
      const icdBlob = [...(item.recommendedIcd || []), ...(item.excludedIcd || [])]
        .map((x) => `${x.code} ${x.label} ${x.reason || ''}`)
        .join(' ');
      const fullBlob = normalizeVietnamese(
        `${item.name} ${(item.aliases || []).join(' ')} ${item.category} ${condNorm} ${legalNorm} ${icdBlob}`
      );
      if (tokens.every((t) => fullBlob.includes(t))) {
        score += 55;
      }
    }

    if (score > 0) {
      results.push({ item, score, matchedIcd, matchedExcluded });
    }
  }

  results.sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name, 'vi'));
  return results;
}

/**
 * Reverse lookup for a specific ICD-10 code (e.g. "I50.9", "K25.9", "M47"):
 * returns all matching recommended drugs/CLS and excluded/warning drugs/CLS.
 */
function reverseLookupIcd(catalog, rawCode) {
  const code = normalizeIcd(rawCode);
  if (!code) {
    return { code: '', recommendedDrugs: [], recommendedCls: [], excludedItems: [], labels: [] };
  }

  const recommendedDrugs = [];
  const recommendedCls = [];
  const excludedItems = [];
  const labelSet = new Set();

  for (const item of catalog) {
    const recMatches = [];
    for (const icd of item.recommendedIcd || []) {
      const m = matchIcdAgainstRule(code, icd.code);
      if (m && m.matched) {
        recMatches.push({ ...icd, matchType: m.type });
        if (icd.label) labelSet.add(`${icd.code}: ${icd.label}`);
      }
    }
    if (recMatches.length > 0) {
      const entry = { item, matches: recMatches };
      if (item.kind === 'thuoc') recommendedDrugs.push(entry);
      else recommendedCls.push(entry);
    }

    const exclMatches = [];
    for (const icd of item.excludedIcd || []) {
      const m = matchIcdAgainstRule(code, icd.code);
      if (m && m.matched) {
        exclMatches.push({ ...icd, matchType: m.type });
        if (icd.label) labelSet.add(`${icd.code}: ${icd.label}`);
      }
    }
    if (exclMatches.length > 0) {
      excludedItems.push({ item, matches: exclMatches });
    }
  }

  return {
    code,
    recommendedDrugs,
    recommendedCls,
    excludedItems,
    labels: Array.from(labelSet)
  };
}


/* --- src/core/checker-engine.js --- */

/**
 * Runs a full BHYT pre-flight compliance audit on:
 * - primaryCode (MA_BENH_CHINH)
 * - secondaryCodesRaw (MA_BENH_KT string or array)
 * - selectedItemIds (list of Drug/CLS item IDs)
 */
function runPreflightCheck({ primaryCode, secondaryCodes, selectedItemIds, catalog, rules }) {
  const primary = normalizeIcd(primaryCode);
  const secondaryList = Array.isArray(secondaryCodes)
    ? secondaryCodes.map(normalizeIcd).filter(Boolean)
    : parseIcdInputList(secondaryCodes);

  const uniqueSecondary = [];
  const secSeen = new Set();
  for (const c of secondaryList) {
    if (!secSeen.has(c)) {
      secSeen.add(c);
      uniqueSecondary.push(c);
    }
  }

  const allCodes = [];
  if (primary) allCodes.push({ code: primary, slot: 'MA_BENH_CHINH' });
  for (const c of uniqueSecondary) {
    if (c !== primary) allCodes.push({ code: c, slot: 'MA_BENH_KT' });
  }

  const globalIssues = [];
  const itemById = new Map(catalog.map((i) => [i.id, i]));
  const selectedItems = (selectedItemIds || []).map((id) => itemById.get(id)).filter(Boolean);

  // 1. Validate primary ICD-10
  if (selectedItems.length > 0 && !primary) {
    globalIssues.push({
      severity: 'warning',
      title: 'Chưa nhập Mã bệnh chính (MA_BENH_CHINH)',
      detail: 'Cơ sở y tế bắt buộc ghi duy nhất 01 mã bệnh chính phản ánh bệnh lý đòi hỏi nhiều nguồn lực nhất trong đợt KCB.',
      source: { file: '01-icd10-can-lam-sang-thuong-gap.md', startLine: 21, endLine: 21 }
    });
  }

  if (primary) {
    if (!isValidIcdFormat(primary)) {
      globalIssues.push({
        severity: 'danger',
        title: `Định dạng mã bệnh chính "${primary}" chưa chuẩn ICD-10`,
        detail: 'Mã ICD-10 hợp lệ có dạng 1 chữ cái + 2 chữ số, kèm phần thập phân nếu có (VD: I10, E11.9, K25.9).',
        source: { file: '01-icd10-can-lam-sang-thuong-gap.md', startLine: 104, endLine: 104 }
      });
    } else {
      const forbidden = checkForbiddenPrimary(primary, rules.forbiddenPrimaryPatterns || []);
      if (forbidden) {
        globalIssues.push({
          severity: 'danger',
          title: `Mã "${primary}" KHÔNG được phép làm Mã bệnh chính (MA_BENH_CHINH)`,
          detail: `${forbidden.label}: ${forbidden.description} Hãy chuyển "${primary}" sang Mã bệnh kèm theo (MA_BENH_KT).`,
          source: forbidden.source
        });
      }
    }
  }

  // 2. Validate secondary ICD-10 count & formatting
  const maxSec = rules.maxSecondaryCodes || 12;
  if (uniqueSecondary.length > maxSec) {
    globalIssues.push({
      severity: 'danger',
      title: `Vượt quá giới hạn tối đa ${maxSec} mã bệnh kèm theo (${uniqueSecondary.length}/${maxSec})`,
      detail: 'Hệ thống dữ liệu BHYT chỉ cho phép ghi tối đa 12 mã bệnh kèm theo (MA_BENH_KT), phân cách bằng dấu chấm phẩy (;).',
      source: { file: '01-icd10-can-lam-sang-thuong-gap.md', startLine: 22, endLine: 22 }
    });
  }

  if (primary && uniqueSecondary.includes(primary)) {
    globalIssues.push({
      severity: 'warning',
      title: `Mã "${primary}" bị trùng lặp giữa Bệnh chính và Bệnh kèm theo`,
      detail: 'Nên loại bỏ mã trùng khỏi chuỗi MA_BENH_KT để tránh dư thừa và tiết kiệm giới hạn 12 mã.',
      source: { file: '01-icd10-can-lam-sang-thuong-gap.md', startLine: 21, endLine: 22 }
    });
  }

  const invalidSec = uniqueSecondary.filter((c) => !isValidIcdFormat(c));
  if (invalidSec.length > 0) {
    globalIssues.push({
      severity: 'danger',
      title: `Mã bệnh kèm theo sai định dạng ICD-10: ${invalidSec.join(', ')}`,
      detail: 'Kiểm tra lại định dạng chuẩn ICD-10 (VD: E78.5, K29.5, B18.1).',
      source: { file: '01-icd10-can-lam-sang-thuong-gap.md', startLine: 104, endLine: 104 }
    });
  }

  // 3. Pair conflicts across selected orders
  const selectedIdSet = new Set(selectedItems.map((i) => i.id));
  const pairConflictAlerts = [];
  for (const conflict of rules.pairConflicts || []) {
    if (conflict.items.every((id) => selectedIdSet.has(id))) {
      pairConflictAlerts.push({
        severity: conflict.severity || 'danger',
        title: 'Xung đột chỉ định đồng thời',
        detail: conflict.message,
        items: conflict.items.map((id) => itemById.get(id)?.name || id),
        source: conflict.source
      });
    }
  }

  // Clinical safety pair: NSAIDs + K29 without PPI (03-icd10-cls-nang-cao-va-thuoc-dac-thu.md L109)
  if (selectedIdSet.has('drug-nsaids') && !selectedIdSet.has('drug-ppi')) {
    const hasK29 = allCodes.some((c) => {
      const m = matchIcdAgainstRule(c.code, 'K29');
      return m && m.matched;
    });
    if (hasK29) {
      pairConflictAlerts.push({
        severity: 'warning',
        title: 'NSAIDs trên nền Viêm dạ dày (K29) chưa kèm PPI',
        detail: 'Tài liệu 03 (Mục 3.2) lưu ý thận trọng / cân nhắc kê kèm PPI bảo vệ niêm mạc dạ dày khi bệnh nhân có mã K29.',
        items: ['NSAIDs (Celecoxib / Meloxicam / Diclofenac)'],
        source: { file: '03-icd10-cls-nang-cao-va-thuoc-dac-thu.md', startLine: 109, endLine: 109 }
      });
    }
  }

  // 4. Per-item evaluation
  const itemResults = selectedItems.map((item) => {
    const matchedRecommended = [];
    const matchedExcluded = [];
    const notes = [];

    for (const codeEntry of allCodes) {
      for (const rec of item.recommendedIcd || []) {
        const m = matchIcdAgainstRule(codeEntry.code, rec.code);
        if (m && m.matched) {
          matchedRecommended.push({
            inputCode: codeEntry.code,
            slot: codeEntry.slot,
            rule: rec,
            matchType: m.type
          });
        }
      }
      for (const excl of item.excludedIcd || []) {
        const m = matchIcdAgainstRule(codeEntry.code, excl.code);
        if (m && m.matched) {
          matchedExcluded.push({
            inputCode: codeEntry.code,
            slot: codeEntry.slot,
            rule: excl,
            matchType: m.type
          });
        }
      }
    }

    // Check 3-char specificity hint if input is 3-char parent of a 4-char recommended code
    const parentOnlyMatches = matchedRecommended.filter((m) => m.matchType === 'parent-of-rule');
    const exactOrChildMatches = matchedRecommended.filter((m) => m.matchType !== 'parent-of-rule');
    if (parentOnlyMatches.length > 0 && exactOrChildMatches.length === 0) {
      const sampleSpecific = parentOnlyMatches.slice(0, 3).map((m) => m.rule.code).join(', ');
      notes.push({
        severity: 'warning',
        text: `Đang ghi mã 3 ký tự (${parentOnlyMatches[0].inputCode}). Theo TT 06/2026/TT-BYT nên chi tiết hóa lên 4–5 ký tự khi xác định được (VD: ${sampleSpecific}).`,
        source: { file: '01-icd10-can-lam-sang-thuong-gap.md', startLine: 104, endLine: 104 }
      });
    }

    // Special composite checks strictly anchored to source reports
    if (item.id === 'drug-liraglutide' && matchedRecommended.length > 0) {
      const hasE11 = allCodes.some((c) => matchIcdAgainstRule(c.code, 'E11')?.matched);
      const hasCvOrHtn = allCodes.some(
        (c) =>
          matchIcdAgainstRule(c.code, 'I25')?.matched ||
          matchIcdAgainstRule(c.code, 'I50')?.matched ||
          matchIcdAgainstRule(c.code, 'I10')?.matched
      );
      if (!hasE11 || !hasCvOrHtn) {
        notes.push({
          severity: 'danger',
          text: 'Liraglutide yêu cầu bệnh nhân ĐTĐ týp 2 (E11) ĐỒNG THỜI có bệnh tim mạch (I25, I50) hoặc tăng huyết áp (I10) và đủ 3 tiêu chuẩn lâm sàng (TL 02 · Mục 5.1).',
          source: { file: '02-icd10-thuoc-nguy-co-xuat-toan-bhyt.md', startLine: 130, endLine: 133 }
        });
      }
    }

    if (item.id === 'drug-glutathion' && matchedRecommended.length > 0) {
      const hasCancer = allCodes.some((c) => matchIcdAgainstRule(c.code, 'C00-C97')?.matched);
      const hasTherapy = allCodes.some(
        (c) => matchIcdAgainstRule(c.code, 'Z51.0')?.matched || matchIcdAgainstRule(c.code, 'Z51.1')?.matched
      );
      if (!hasCancer || !hasTherapy) {
        notes.push({
          severity: 'warning',
          text: 'Glutathion (tiêm) cần kết hợp mã U ác tính (C00-C97) cùng mã liệu pháp xạ trị/hóa chất (Z51.0 hoặc Z51.1).',
          source: { file: '02-icd10-thuoc-nguy-co-xuat-toan-bhyt.md', startLine: 194, endLine: 194 }
        });
      }
    }

    const hasDangerExclusion = matchedExcluded.some((e) => (e.rule.severity || 'danger') === 'danger');
    const hasWarningExclusion = matchedExcluded.some((e) => e.rule.severity === 'warning');
    const hasRecPool = (item.recommendedIcd || []).length > 0;
    const isMissingIcd = hasRecPool && matchedRecommended.length === 0;
    const hasDangerNote = notes.some((n) => n.severity === 'danger');

    let status = 'pass';
    if (hasDangerExclusion || isMissingIcd || hasDangerNote) {
      status = 'danger';
    } else if (hasWarningExclusion || notes.length > 0 || (item.checklist && item.checklist.length > 0) || !hasRecPool) {
      status = 'warning';
    }

    // Suggest quick-add ICD codes when missing or incomplete
    const suggestedAddCodes = isMissingIcd
      ? (item.recommendedIcd || []).filter((r) => !r.code.includes('-')).slice(0, 6)
      : [];

    return {
      item,
      status,
      isMissingIcd,
      matchedRecommended,
      matchedExcluded,
      notes,
      suggestedAddCodes
    };
  });

  const dangerCount =
    globalIssues.filter((g) => g.severity === 'danger').length +
    pairConflictAlerts.filter((p) => p.severity === 'danger').length +
    itemResults.filter((r) => r.status === 'danger').length;

  const warningCount =
    globalIssues.filter((g) => g.severity === 'warning').length +
    pairConflictAlerts.filter((p) => p.severity === 'warning').length +
    itemResults.filter((r) => r.status === 'warning').length;

  const passCount = itemResults.filter((r) => r.status === 'pass').length;

  const cleanSecondaryForXml = uniqueSecondary.filter((c) => c !== primary);

  return {
    primary,
    secondary: cleanSecondaryForXml,
    xmlSecondaryString: formatIcdXml(cleanSecondaryForXml),
    globalIssues,
    pairConflictAlerts,
    itemResults,
    summary: {
      totalOrders: selectedItems.length,
      dangerCount,
      warningCount,
      passCount,
      secondaryCount: cleanSecondaryForXml.length,
      maxSecondary: maxSec
    }
  };
}


/* --- src/core/import-manager.js --- */
const STORAGE_KEY = 'bhyt_icd10_custom_packs_v1';

function hasChromeStorage() {
  return typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
}
async function loadCustomPacks() {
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
async function saveCustomPacks(packs) {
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
function parseImportedFile(fileName, contentText) {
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


/* --- src/core/draft-storage.js --- */
const DRAFT_STORAGE_KEY = 'bhyt_checker_draft_v1';

function hasChromeLocalStorage() {
  return typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
}
async function loadCheckerDraft() {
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
async function saveCheckerDraft(draft) {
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
function isExtensionContext() {
  return (
    typeof chrome !== 'undefined' &&
    Boolean(chrome.runtime && chrome.runtime.id) &&
    Boolean(chrome.tabs && chrome.scripting)
  );
}
function updateExtensionBadge({ dangerCount = 0, warningCount = 0, totalOrders = 0 }) {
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


/* --- src/core/his-scanner.js --- */


// Very short or ambiguous tokens that should NOT trigger auto-matches when scanning a whole HIS webpage.
const FULL_PAGE_SKIP_ALIASES = new Set([
  'na',
  'k',
  'cl',
  'vs',
  'pt',
  'tq',
  'xq',
  'dic',
  'svr',
  'ams',
  'hlh',
  'gut',
  'gout',
  'dcp'
]);

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Extracts valid ICD-10 codes from free-form HIS / EMR text while avoiding
 * ISO timestamps (e.g. 2026-12-12T17:12), URLs, and partial alphanumeric IDs.
 */
function extractIcdCodesFromText(rawText) {
  if (!rawText) return [];
  // Strip URLs and ISO date-times first so "2026-12-12T17:12" doesn't yield "T17"
  const sanitized = String(rawText)
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/\b\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?Z?\b/g, ' ')
    .replace(/\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b/g, ' ');

  const regex = /(?:^|[^A-Za-z0-9_/-])([A-Z][0-9]{2}(?:\.[0-9A-Z]{1,2})?\*?)(?=$|[^A-Za-z0-9_/-])/g;
  const seen = new Set();
  const codes = [];
  let m;
  while ((m = regex.exec(sanitized)) !== null) {
    const candidate = normalizeIcd(m[1]);
    // Ignore codes like V00 or non-standard trailing single letter unless valid ICD
    if (!candidate || !isValidIcdFormat(candidate)) continue;
    // Skip common Vietnamese administrative/room/date-like codes if clearly followed by digits (already excluded by lookahead)
    if (!seen.has(candidate)) {
      seen.add(candidate);
      codes.push(candidate);
    }
  }
  return codes;
}

/**
 * Extracts explicit Primary (MA_BENH_CHINH) and Secondary (MA_BENH_KT) hints
 * if standard Vietnamese HIS labels appear in the scanned text.
 */
function extractLabeledIcdHints(rawText) {
  const text = String(rawText || '');
  let primaryHint = '';
  let secondaryHints = [];

  const primaryLabelRe =
    /(?:m[aã]\s*b[eệ]nh\s*ch[ií]nh|ma_benh_chinh|ch[aẩ]n\s*[đd]o[aá]n\s*ch[ií]nh|b[eệ]nh\s*ch[ií]nh)\s*[:=\-–]?\s*([^\n\r]{1,120})/i;
  const pMatch = text.match(primaryLabelRe);
  if (pMatch) {
    const found = extractIcdCodesFromText(pMatch[1]);
    if (found.length > 0) primaryHint = found[0];
  }

  const secondaryLabelRe =
    /(?:m[aã]\s*b[eệ]nh\s*k[eè]m\s*theo|ma_benh_kt|b[eệ]nh\s*k[eè]m\s*theo|b[eệ]nh\s*ph[uụ])\s*[:=\-–]?\s*([^\n\r]{1,260})/i;
  const sMatch = text.match(secondaryLabelRe);
  if (sMatch) {
    secondaryHints = extractIcdCodesFromText(sMatch[1]);
  }

  return { primaryHint, secondaryHints };
}

/**
 * Matches Drugs & CLS catalog entries mentioned in free-form HIS text or order list.
 * Uses strict boundary matching to minimize false positives on full web pages.
 */
function matchCatalogItemsFromText(rawText, catalog) {
  if (!rawText || !Array.isArray(catalog)) return [];
  const original = String(rawText);
  const normText = ` ${normalizeVietnamese(original)} `;
  const matches = [];

  for (const item of catalog) {
    const candidateTerms = [];
    // Collect aliases first (usually the cleanest drug/CLS keywords)
    for (const alias of item.aliases || []) {
      if (alias && alias.trim().length >= 2) {
        candidateTerms.push({ raw: alias.trim(), norm: normalizeVietnamese(alias) });
      }
    }
    // Also consider the main item name before parentheses if concise
    const baseName = String(item.name || '')
      .replace(/\([^)]*\)/g, ' ')
      .split('/')[0]
      .trim();
    if (baseName.length >= 5) {
      candidateTerms.push({ raw: baseName, norm: normalizeVietnamese(baseName) });
    }

    // Prefer longer, more specific terms first
    candidateTerms.sort((a, b) => b.norm.length - a.norm.length);

    let matchedTerm = null;
    for (const term of candidateTerms) {
      if (!term.norm) continue;
      if (FULL_PAGE_SKIP_ALIASES.has(term.norm)) continue;

      if (term.norm.length <= 3) {
        // Short medical acronyms (CRP, PCT, MRI, ECG, PPI, KCl, A1c, Ure...):
        // require exact-case or uppercase word boundaries in original text
        const exactCaseRe = new RegExp(`(?:^|[^A-Za-z0-9])${escapeRegex(term.raw)}(?=$|[^A-Za-z0-9])`);
        const upperRe = new RegExp(`(?:^|[^A-Za-z0-9])${escapeRegex(term.raw.toUpperCase())}(?=$|[^A-Za-z0-9])`);
        if (exactCaseRe.test(original) || (term.raw.length === 3 && upperRe.test(original))) {
          matchedTerm = term.raw;
          break;
        }
      } else {
        // Longer terms (4+ chars): accent-insensitive word-boundary match
        const normRe = new RegExp(`(?:^|[^a-z0-9])${escapeRegex(term.norm)}(?=$|[^a-z0-9])`);
        if (normRe.test(normText)) {
          matchedTerm = term.raw;
          break;
        }
      }
    }

    if (matchedTerm) {
      matches.push({ item, matchedTerm });
    }
  }

  return matches;
}

/**
 * Matches a short user-highlighted selection on HIS to one or more catalog items.
 * Falls back to searchCatalog() when the doctor highlights a single drug/CLS name.
 */
function matchSelectedOrderText(selectionText, catalog) {
  const trimmed = String(selectionText || '').trim();
  if (!trimmed) return [];

  // First try structured multi-item scan (handles multi-line order selections)
  const scanned = matchCatalogItemsFromText(trimmed, catalog);
  if (scanned.length > 0) {
    return scanned;
  }

  // Fallback for single-item short alias / partial name (e.g. "xq", "ctm", "silygamma 150mg")
  const searchHits = searchCatalog(catalog, trimmed, { kind: 'all' });
  if (searchHits.length > 0 && searchHits[0].score >= 80) {
    return [{ item: searchHits[0].item, matchedTerm: trimmed }];
  }

  // Try splitting by newline / semicolon / comma if user selected a short list
  const chunks = trimmed
    .split(/[\n\r;]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2);
  if (chunks.length > 1) {
    const seenIds = new Set();
    const out = [];
    for (const chunk of chunks) {
      const hit = searchCatalog(catalog, chunk, { kind: 'all' })[0];
      if (hit && hit.score >= 85 && !seenIds.has(hit.item.id)) {
        seenIds.add(hit.item.id);
        out.push({ item: hit.item, matchedTerm: chunk });
      }
    }
    return out;
  }

  return [];
}

/**
 * Full HIS scan parser: takes raw text (from active HIS tab or clipboard paste),
 * optional field hints, catalog, and BHYT rules; returns a clean structured draft proposal.
 */
function parseHisPayload({ text = '', primaryHint = '', secondaryHint = '', sourceUrl = '', pageTitle = '' }, catalog, rules) {
  const labeled = extractLabeledIcdHints(text);
  const explicitPrimary = normalizeIcd(primaryHint || labeled.primaryHint);
  const explicitSecondary = [
    ...extractIcdCodesFromText(secondaryHint),
    ...labeled.secondaryHints
  ];
  const allFoundCodes = extractIcdCodesFromText(text);

  const orderedCodes = [];
  const seen = new Set();
  for (const c of [explicitPrimary, ...explicitSecondary, ...allFoundCodes]) {
    if (c && !seen.has(c)) {
      seen.add(c);
      orderedCodes.push(c);
    }
  }

  const forbiddenPatterns = rules?.forbiddenPrimaryPatterns || [];
  let suggestedPrimary = '';
  if (explicitPrimary) {
    suggestedPrimary = explicitPrimary;
  } else {
    // Pick the first valid non-forbidden code as MA_BENH_CHINH
    suggestedPrimary = orderedCodes.find((c) => !checkForbiddenPrimary(c, forbiddenPatterns)) || orderedCodes[0] || '';
  }

  const suggestedSecondary = orderedCodes.filter((c) => c !== suggestedPrimary);
  const matchedItems = matchCatalogItemsFromText(text, catalog);

  return {
    sourceUrl,
    pageTitle,
    scannedAt: new Date().toISOString(),
    suggestedPrimary,
    suggestedSecondary,
    allCodes: orderedCodes,
    matchedItems
  };
}


/* --- src/ui/dom-utils.js --- */
function esc(str) {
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
function shortSourceLabel(fileName) {
  return SHORT_FILE_LABELS[fileName] || fileName;
}

let toastTimer = null;
function showToast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add('hidden');
  }, 2400);
}
async function copyToClipboard(text, successMsg = 'Đã sao chép vào bộ nhớ tạm') {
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
function formatLineRange(startLine, endLine) {
  if (!startLine) return '';
  if (!endLine || startLine === endLine) return `Dòng ${startLine}`;
  return `Dòng ${startLine}–${endLine}`;
}


/* --- src/ui/extension-bridge.js --- */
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
async function scanActiveHisTab() {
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
async function pushXmlToActiveHisTab(xmlString) {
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


/* --- src/ui/source-drawer.js --- */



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
function createSourceDrawer({ getSourcesMap }) {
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
function renderSourcesTab({ container, baseSources, customPacks, rules, onOpenSource, onAddPack, onRemovePack }) {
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


/* --- src/ui/lookup-view.js --- */
function createLookupView({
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


/* --- src/ui/checker-view.js --- */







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
function createCheckerView({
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


/* --- src/ui/app.js --- */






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


})();
