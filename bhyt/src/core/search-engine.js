import { normalizeVietnamese, normalizeIcd, matchIcdAgainstRule, looksLikeIcdQuery } from './icd-utils.js';

export function buildIcdIndex(catalog) {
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

export function searchCatalog(catalog, query, filters = {}) {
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
export function reverseLookupIcd(catalog, rawCode) {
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
