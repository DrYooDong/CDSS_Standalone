import {
  normalizeIcd,
  isValidIcdFormat,
  matchIcdAgainstRule,
  checkForbiddenPrimary,
  parseIcdInputList,
  formatIcdXml
} from './icd-utils.js';

/**
 * Runs a full BHYT pre-flight compliance audit on:
 * - primaryCode (MA_BENH_CHINH)
 * - secondaryCodesRaw (MA_BENH_KT string or array)
 * - selectedItemIds (list of Drug/CLS item IDs)
 */
export function runPreflightCheck({ primaryCode, secondaryCodes, selectedItemIds, catalog, rules }) {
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
