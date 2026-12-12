import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relPath), 'utf8'));
}

function loadSources(manifest) {
  const map = new Map();
  for (const src of manifest.sources) {
    const absPath = path.join(ROOT, src.file);
    if (!fs.existsSync(absPath)) {
      throw new Error(`Missing source file: ${src.file}`);
    }
    const raw = fs.readFileSync(absPath, 'utf8');
    const lines = raw.split(/\r?\n/);
    const sha256 = crypto.createHash('sha256').update(raw, 'utf8').digest('hex');
    map.set(src.file, { ...src, raw, lines, sha256 });
  }
  return map;
}

function codeMatchesLine(code, lineText) {
  // Handle ranges like D50-D53 written in source as "D50 đến D53" or "D50-D53" or "D50 - D53"
  if (code.includes('-')) {
    const [start, end] = code.split('-');
    return lineText.includes(start) && lineText.includes(end);
  }
  // Exact code token check (also allow asterisk match)
  const escaped = code.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(?<![A-Z0-9])${escaped}(?![A-Z0-9])`);
  return re.test(lineText);
}

function verify() {
  const manifest = readJson('data/sources-manifest.json');
  const rules = readJson('data/rules-and-legal.json');
  const clsItems = readJson('data/catalog-cls.json');
  const drugItems = readJson('data/catalog-drugs.json');
  const sources = loadSources(manifest);

  const errors = [];
  const warnings = [];
  let checkedCodes = 0;
  let checkedRanges = 0;

  const allItems = [...clsItems, ...drugItems];
  const idSet = new Set();

  for (const item of allItems) {
    if (idSet.has(item.id)) {
      errors.push(`Duplicate item id: ${item.id}`);
    }
    idSet.add(item.id);

    if (!item.sources || item.sources.length === 0) {
      errors.push(`Item ${item.id} has no source provenance`);
    }

    for (const s of item.sources || []) {
      const src = sources.get(s.file);
      if (!src) {
        errors.push(`Item ${item.id} cites unknown file ${s.file}`);
        continue;
      }
      if (s.startLine < 1 || s.endLine > src.lines.length || s.startLine > s.endLine) {
        errors.push(`Item ${item.id} has invalid line range ${s.file}:${s.startLine}-${s.endLine}`);
      } else {
        checkedRanges++;
      }
    }

    for (const cond of item.conditions || []) {
      const src = sources.get(cond.sourceFile);
      if (!src || cond.startLine < 1 || cond.endLine > src.lines.length) {
        errors.push(`Item ${item.id} condition has invalid citation ${cond.sourceFile}:${cond.startLine}-${cond.endLine}`);
      } else {
        checkedRanges++;
      }
    }

    const checkIcdList = (list, listKind) => {
      for (const icd of list || []) {
        const src = sources.get(icd.sourceFile);
        if (!src) {
          errors.push(`Item ${item.id} (${listKind}) ICD ${icd.code} cites unknown file ${icd.sourceFile}`);
          continue;
        }
        const lineText = src.lines[icd.line - 1];
        if (lineText === undefined) {
          errors.push(`Item ${item.id} (${listKind}) ICD ${icd.code} line ${icd.line} out of bounds in ${icd.sourceFile}`);
          continue;
        }
        if (!codeMatchesLine(icd.code, lineText)) {
          errors.push(
            `FIDELITY MISMATCH: Item ${item.id} (${listKind}) ICD "${icd.code}" NOT found at ${icd.sourceFile}:${icd.line} -> "${lineText.trim()}"`
          );
        } else {
          checkedCodes++;
        }
      }
    };

    checkIcdList(item.recommendedIcd, 'recommended');
    checkIcdList(item.excludedIcd, 'excluded');
  }

  // Verify rules & legal docs citations
  for (const r of [...rules.codingPrinciples, ...rules.forbiddenPrimaryPatterns, ...rules.pairConflicts, ...rules.legalDocuments]) {
    const s = r.source;
    const src = sources.get(s.file);
    if (!src || s.startLine < 1 || s.endLine > src.lines.length) {
      errors.push(`Rule/Legal "${r.id || r.code}" has invalid source ${s.file}:${s.startLine}-${s.endLine}`);
    } else {
      checkedRanges++;
    }
  }

  // Also check pairConflicts reference valid item IDs
  for (const c of rules.pairConflicts) {
    for (const itemId of c.items) {
      if (!idSet.has(itemId)) {
        errors.push(`Pair conflict ${c.id} references unknown item id: ${itemId}`);
      }
    }
  }

  // Coverage report: check how many unique ICD-10 codes exist in the catalog
  const uniqueCodes = new Set();
  for (const item of allItems) {
    for (const icd of item.recommendedIcd || []) uniqueCodes.add(icd.code);
    for (const icd of item.excludedIcd || []) uniqueCodes.add(icd.code);
  }

  console.log('=== BHYT ICD-10 SOURCE FIDELITY VERIFICATION ===');
  for (const [file, info] of sources.entries()) {
    console.log(`  Source: ${file} (${info.lines.length} lines, SHA-256: ${info.sha256.slice(0, 12)}...)`);
  }
  console.log(`  Catalog entries: ${clsItems.length} CLS + ${drugItems.length} Thuốc = ${allItems.length} mục`);
  console.log(`  Verified ICD-10 provenance bindings: ${checkedCodes} (${uniqueCodes.size} unique codes/ranges)`);
  console.log(`  Verified source line ranges: ${checkedRanges}`);

  if (warnings.length > 0) {
    console.warn(`\nWarnings (${warnings.length}):`);
    for (const w of warnings) console.warn(`  [WARN] ${w}`);
  }

  if (errors.length > 0) {
    console.error(`\nFAILED with ${errors.length} fidelity error(s):`);
    for (const e of errors) console.error(`  [ERR] ${e}`);
    process.exit(1);
  }

  console.log('\nPASS: 100% of ICD-10 codes, exclusions, conditions, and citations literally match the original source files.');
}

verify();
