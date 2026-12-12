import { normalizeVietnamese, normalizeIcd, isValidIcdFormat, checkForbiddenPrimary } from './icd-utils.js';
import { searchCatalog } from './search-engine.js';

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
export function extractIcdCodesFromText(rawText) {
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
export function extractLabeledIcdHints(rawText) {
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
export function matchCatalogItemsFromText(rawText, catalog) {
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
export function matchSelectedOrderText(selectionText, catalog) {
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
export function parseHisPayload({ text = '', primaryHint = '', secondaryHint = '', sourceUrl = '', pageTitle = '' }, catalog, rules) {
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
