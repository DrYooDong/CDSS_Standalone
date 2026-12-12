import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { matchIcdAgainstRule, checkForbiddenPrimary, parseIcdInputList } from '../src/core/icd-utils.js';
import { searchCatalog, reverseLookupIcd } from '../src/core/search-engine.js';
import { runPreflightCheck } from '../src/core/checker-engine.js';
import { parseImportedFile } from '../src/core/import-manager.js';
import {
  extractIcdCodesFromText,
  matchCatalogItemsFromText,
  matchSelectedOrderText,
  parseHisPayload
} from '../src/core/his-scanner.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const cls = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/catalog-cls.json'), 'utf8'));
const drugs = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/catalog-drugs.json'), 'utf8'));
const rules = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/rules-and-legal.json'), 'utf8'));
const catalog = [...drugs, ...cls];

// 1. ICD-10 hierarchy & range matching
assert.equal(matchIcdAgainstRule('K25.9', 'K25')?.matched, true);
assert.equal(matchIcdAgainstRule('C34.1', 'C00-C97')?.matched, true);
assert.equal(matchIcdAgainstRule('A41.5', 'A41.0-A41.9')?.matched, true);
assert.equal(matchIcdAgainstRule('M17.0', 'M15-M19')?.matched, true);
assert.equal(matchIcdAgainstRule('H36.0*', 'H36.0')?.matched, true);
assert.equal(matchIcdAgainstRule('J02.9', 'M16'), null);

// 2. Forbidden MA_BENH_CHINH detection
assert.ok(checkForbiddenPrimary('H36.0*', rules.forbiddenPrimaryPatterns));
assert.ok(checkForbiddenPrimary('Y40', rules.forbiddenPrimaryPatterns));
assert.ok(checkForbiddenPrimary('B96.2', rules.forbiddenPrimaryPatterns));
assert.ok(checkForbiddenPrimary('U84', rules.forbiddenPrimaryPatterns));
assert.equal(checkForbiddenPrimary('I10', rules.forbiddenPrimaryPatterns), null);

// 3. 2-way Vietnamese accent-insensitive search
const silyRes = searchCatalog(catalog, 'silygamma');
assert.equal(silyRes[0]?.item.id, 'drug-silymarin-udca');

const pctRes = searchCatalog(catalog, 'procalcitonin');
assert.equal(pctRes[0]?.item.id, 'cls-procalcitonin');

const revM47 = reverseLookupIcd(catalog, 'M47.8');
assert.ok(revM47.excludedItems.some((e) => e.item.id === 'drug-diacerein'), 'M47.8 must flag Diacerein exclusion');

const revI50 = reverseLookupIcd(catalog, 'I50.9');
assert.ok(revI50.recommendedCls.some((c) => c.item.id === 'cls-bnp-ntprobnp'), 'I50.9 must match BNP/NT-proBNP');
assert.ok(revI50.recommendedDrugs.some((d) => d.item.id === 'drug-beta-blocker'), 'I50.9 must match Beta blocker');

// 4. Pre-flight Checker: Case 1 (I10 + M47.8 with Statin + Diacerein)
const case1 = runPreflightCheck({
  primaryCode: 'I10',
  secondaryCodes: ['M47.8'],
  selectedItemIds: ['drug-statin-fibrate', 'drug-diacerein'],
  catalog,
  rules
});
assert.equal(case1.itemResults[0].isMissingIcd, true, 'Statin should flag missing E78.x');
assert.equal(case1.itemResults[1].status, 'danger', 'Diacerein with M47.8 should be danger');
assert.ok(case1.itemResults[1].matchedExcluded.some((e) => e.rule.code === 'M47'));

// 5. Pre-flight Checker: Case 2 (PCT + CRP conflict & Meropenem)
const case2 = runPreflightCheck({
  primaryCode: 'A41.9',
  secondaryCodes: ['R57.2'],
  selectedItemIds: ['cls-procalcitonin', 'cls-crp', 'drug-restricted-antibiotics'],
  catalog,
  rules
});
assert.ok(case2.pairConflictAlerts.some((c) => c.detail.includes('Procalcitonin')), 'PCT + CRP conflict must trigger');

// 6. Pre-flight Checker: Forbidden primary + >12 secondary codes
const case3 = runPreflightCheck({
  primaryCode: 'Y40',
  secondaryCodes: parseIcdInputList('I10;E11.9;E78.5;K25.9;K29.5;B18.1;K74.6;I50.9;J45;M17;N18.5;D50.9;R50'),
  selectedItemIds: ['drug-ppi'],
  catalog,
  rules
});
assert.ok(case3.globalIssues.some((g) => g.title.includes('KHÔNG được phép làm Mã bệnh chính')));
assert.ok(case3.globalIssues.some((g) => g.title.includes('Vượt quá giới hạn tối đa 12')));

// 7. Pre-flight Checker: Liraglutide composite check & NSAIDs + K29 without PPI
const case4 = runPreflightCheck({
  primaryCode: 'E11.9',
  secondaryCodes: ['K29.5'],
  selectedItemIds: ['drug-liraglutide', 'drug-nsaids'],
  catalog,
  rules
});
assert.equal(case4.itemResults[0].status, 'danger', 'Liraglutide without I25/I50/I10 should be danger');
assert.ok(case4.pairConflictAlerts.some((p) => p.title.includes('NSAIDs')));

// 8. Custom Markdown pack importer
const mdSample = `## Thuốc nội viện\nThuốc test A\tI10; E11.9\tĐiều kiện test nội viện\n`;
const imported = parseImportedFile('noi-vien.md', mdSample);
assert.equal(imported.items.length, 1);
assert.equal(imported.items[0].recommendedIcd.length, 2);

// 9. HIS Scanner: ICD extraction skips ISO timestamps & URLs, keeps valid codes
const messyHisText = `
  Ngày khám: 2026-12-12T17:12:00Z | URL: https://his.bv.vn/case/A12/view
  Mã bệnh chính: I10 - Tăng huyết áp vô căn
  Mã bệnh kèm theo: M47.8; E78.5; H36.0*
  Đơn thuốc: Atorvastatin 20mg, Diacerein 50mg, Procalcitonin, CRP
  Ghi chú: bệnh nhân vs bác sĩ khám bình thường, không cần pt hay xq.
`;
const extractedCodes = extractIcdCodesFromText(messyHisText);
assert.deepEqual(extractedCodes, ['I10', 'M47.8', 'E78.5', 'H36.0*']);

const parsedHis = parseHisPayload({ text: messyHisText, pageTitle: 'HIS Khám ngoại trú' }, catalog, rules);
assert.equal(parsedHis.suggestedPrimary, 'I10');
assert.deepEqual(parsedHis.suggestedSecondary, ['M47.8', 'E78.5', 'H36.0*']);
const matchedIds = parsedHis.matchedItems.map((m) => m.item.id);
assert.ok(matchedIds.includes('drug-statin-fibrate'), 'Should match Atorvastatin');
assert.ok(matchedIds.includes('drug-diacerein'), 'Should match Diacerein');
assert.ok(matchedIds.includes('cls-procalcitonin'), 'Should match Procalcitonin');
assert.ok(matchedIds.includes('cls-crp'), 'Should match CRP');
assert.ok(!matchedIds.includes('cls-esr'), 'Must NOT false-positive on lowercase "vs"');
assert.ok(!matchedIds.includes('cls-pt-aptt'), 'Must NOT false-positive on lowercase "pt"');
assert.ok(!matchedIds.includes('cls-xray'), 'Must NOT false-positive on lowercase "xq"');

// 10. HIS Scanner: Forbidden primary skipped when no explicit label
const forbiddenFirst = parseHisPayload({ text: 'Y40; B96.2; A41.9; Meropenem 1g' }, catalog, rules);
assert.equal(forbiddenFirst.suggestedPrimary, 'A41.9', 'Should pick A41.9 over forbidden Y40/B96.2');
assert.ok(forbiddenFirst.suggestedSecondary.includes('Y40'));
assert.ok(forbiddenFirst.matchedItems.some((m) => m.item.id === 'drug-restricted-antibiotics'));

// 11. Highlighted selection order matcher
const selOrder = matchSelectedOrderText('Silygamma 150mg', catalog);
assert.equal(selOrder[0]?.item.id, 'drug-silymarin-udca');

// 12. Extension Manifest V3 validation
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/extension/manifest.json'), 'utf8'));
assert.equal(manifest.manifest_version, 3);
assert.ok(manifest.permissions.includes('sidePanel'));
assert.ok(manifest.permissions.includes('contextMenus'));
assert.ok(manifest.permissions.includes('scripting'));
assert.ok(manifest.commands && manifest.commands._execute_action && manifest.commands['scan-active-his']);

console.log('PASS: All 12 core ICD-10, 2-way search, pre-flight checker, HIS scanner, and MV3 extension test suites passed!');
