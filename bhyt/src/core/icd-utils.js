export function normalizeVietnamese(str) {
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

export function normalizeIcd(code) {
  if (!code) return '';
  return String(code).trim().toUpperCase().replace(/\s+/g, '');
}

export function isValidIcdFormat(code) {
  const norm = normalizeIcd(code);
  return /^[A-Z][0-9]{2}(\.[0-9A-Z]{1,2})?\*?$/.test(norm);
}

export function stripAsterisk(code) {
  return normalizeIcd(code).replace(/\*$/, '');
}

export function icdToComparableTuple(code) {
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
export function matchIcdAgainstRule(inputCode, ruleCode) {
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
export function checkForbiddenPrimary(code, forbiddenPatterns) {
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

export function parseIcdInputList(rawText) {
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

export function formatIcdXml(codes) {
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

export function looksLikeIcdQuery(query) {
  const trimmed = String(query || '').trim().toUpperCase();
  return /^[A-Z][0-9]{1,2}(\.[0-9A-Z]{0,2})?\*?$/.test(trimmed);
}
