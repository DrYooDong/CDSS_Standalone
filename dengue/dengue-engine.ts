/**
 * CliniPortal CDSS — Dengue Fluid & Shock Calculation Engine (Bộ Y Tế 2026)
 * Chuẩn hóa 100% theo Quyết định số 3848/QĐ-BYT ngày 08/12/2026 (thay thế QĐ 2760/QĐ-BYT năm 2023)
 */

import {
  DenguePatientInput,
  DengueAgeGroup,
  WeightCalculationResult,
  FluidScheduleRow,
  VasopressorDoseInfo,
  BloodProductItem,
  NACDosingPhase,
  NACProtocolResult,
  BranchDecisionResult,
  ABCSChecklist,
  PerfusionIndexInterpretation,
  PocusIvcInterpretation,
  OutpatientOralPlan,
  SpecialPopulationDirective,
  CDSSAlertItem,
  DengueCDSSPlan,
  Gender,
  ColloidType,
  ColloidScheduleRow,
  ColloidPlanResult,
  HemodynamicProfile,
  VasopressorDecisionResult
} from '../cdss-types';

import {
  getCDCStandardWeight,
  DENGUE_FLUID_TEMPLATES,
  DENGUE_NURSING_CHECKLIST,
  DENGUE_COLLOID_METADATA,
  DENGUE_COLLOID_TEMPLATES,
  DENGUE_DE_ESCALATION_CHECKLIST,
  DENGUE_DISCONTINUATION_CHECKLIST,
  DENGUE_DISCHARGE_CRITERIA
} from './dengue-data';

/**
 * Phân tầng lứa tuổi theo Mục 5.2 QĐ 3848/QĐ-BYT (2026):
 * - Trẻ em: < 16 tuổi (nhóm < 13 tuổi áp dụng sơ đồ trẻ em PL 3, 6, 8)
 * - Trẻ thiếu niên: từ đủ 13 đến dưới 16 tuổi (13–15 tuổi: PL 4, 7)
 * - Người lớn: từ đủ 16 tuổi trở lên (PL 5, 9, 10)
 */
export function classifyAgeGroup(ageYears: number): DengueAgeGroup {
  if (ageYears >= 16) return 'adult';
  if (ageYears >= 13) return 'adolescent';
  return 'child';
}

/**
 * Diễn giải Chỉ số tưới máu ngoại biên (PI — Phụ lục 14 QĐ 3848/QĐ-BYT 2026)
 */
export function interpretPerfusionIndex(pi?: number): PerfusionIndexInterpretation | undefined {
  if (pi === undefined || pi === null || isNaN(pi) || pi < 0) return undefined;

  if (pi < 0.5) {
    return {
      value: pi,
      category: 'severe_shock',
      label: 'Sốc nặng (PI < 0,5)',
      action: 'Giảm tưới máu ngoại biên cực nặng. Khẩn trương đánh giá mạch trung tâm, xử trí theo phác đồ Sốc SXHD nặng và kiểm tra dạng sóng mạch SpO2.'
    };
  }
  if (pi < 0.7) {
    return {
      value: pi,
      category: 'shock',
      label: 'Sốc SXHD (PI < 0,7)',
      action: 'Tưới máu ngoại biên giảm mức sốc. Nếu đang ở nhóm DHCB kèm chi lạnh/hiệu áp ≤ 25 mmHg → xử trí ngay như Sốc SXHD.'
    };
  }
  if (pi <= 1.4) {
    return {
      value: pi,
      category: 'warning',
      label: 'Giảm tưới máu, cảnh báo sốc (PI ≤ 1,4)',
      action: 'Cảnh báo tiền sốc. Theo dõi sát độ ấm chi, CRT, mạch, HA và Hct mỗi 1–2 giờ; đánh giá đáp ứng bù dịch (PI tăng ≥ 10% sau test dịch/PLR).'
    };
  }
  return {
    value: pi,
    category: 'normal',
    label: 'Bình thường (PI > 1,4)',
    action: 'Tưới máu ngoại biên tốt (bình thường trẻ em 1,5–4,5%; người lớn 2–10%). Tiếp tục theo dõi định kỳ kết hợp lâm sàng.'
  };
}

/**
 * Diễn giải Siêu âm tại giường POCUS Tĩnh mạch chủ dưới (IVC — Mục 3.3.1.4 & Phụ lục 13 QĐ 3848/QĐ-BYT 2026)
 */
export function interpretPocusIvc(status: DenguePatientInput['ivcStatus'] = 'unknown'): PocusIvcInterpretation {
  switch (status) {
    case 'collapsed':
      return {
        status: 'collapsed',
        label: 'POCUS IVC: Thiếu dịch nội mạch',
        criteriaAdult: 'Đường kính IVC < 1,5 cm (IVC/ĐMC bụng < 1)',
        criteriaChild: 'Tỷ lệ IVC/ĐMC bụng < 0,8',
        collapsibility: 'Chỉ số xẹp > 50% (IVC nhỏ, xẹp gần hoàn toàn cả 2 thì hô hấp)',
        action: 'Bù dịch nhanh RL/NaCl 0,9% hoặc Cao phân tử theo phác đồ; nếu thất bại bù dịch xem xét Albumin 10%.'
      };
    case 'normal':
      return {
        status: 'normal',
        label: 'POCUS IVC: Thể tích tuần hoàn bình thường',
        criteriaAdult: 'Đường kính IVC 1,5 – 2,1 cm (IVC/ĐMC bụng 1 – 1,5)',
        criteriaChild: 'Tỷ lệ IVC/ĐMC bụng 0,8 – 1,2',
        collapsibility: 'Chỉ số xẹp 20% – 50%',
        action: 'Truyền dịch duy trì theo bậc giảm hoặc xem xét ngưng dịch nếu lâm sàng ổn định. Nếu còn nghi thiếu dịch làm PLR / Test CPT 5 ml/kg/30ph.'
      };
    case 'distended':
      return {
        status: 'distended',
        label: 'POCUS IVC: Dư dịch / Quá tải tuần hoàn',
        criteriaAdult: 'Đường kính IVC > 2,1 cm (IVC/ĐMC bụng > 1,5)',
        criteriaChild: 'Tỷ lệ IVC/ĐMC bụng > 1,2',
        collapsibility: 'Chỉ số xẹp < 20% (IVC căng phồng cả 2 thì hô hấp)',
        action: 'NGƯNG DỊCH ngay lập tức. Nếu còn sốc dùng Adrenalin/Noradrenalin; nếu phù phổi dùng Dobutamin 5–10 µg/kg/phút và Furosemid 0,5–1 mg/kg TM chậm.'
      };
    default:
      return {
        status: 'unknown',
        label: 'Chưa khảo sát POCUS IVC',
        criteriaAdult: 'Bình thường: 1,5–2,1 cm (IVC/Ao 1–1,5)',
        criteriaChild: 'Bình thường: IVC/Ao 0,8–1,2',
        collapsibility: 'Bình thường: xẹp 20%–50%',
        action: 'Khuyến cáo thực hiện siêu âm POCUS IVC, phổi (B-line), tim và dịch ổ bụng (Phụ lục 13) đặc biệt ở trẻ nhũ nhi, béo phì, người cao tuổi hoặc sốc kéo dài.'
      };
  }
}

/**
 * Tính toán Cân Nặng Hiệu Chỉnh theo Phụ lục 11 & Mục 5.4.2 QĐ 3848/QĐ-BYT (2026)
 */
export function calculateWeightAdjustment(
  ageYears: number,
  gender: Gender,
  actualWeightKg: number,
  heightCm?: number,
  isPregnant3rdTrimester?: boolean
): WeightCalculationResult {
  const isAdult = ageYears >= 16;
  const stdWeight = getCDCStandardWeight(Math.min(16, ageYears), gender);

  // 0. PHỤ NỮ MANG THAI 3 THÁNG CUỐI — Mục 5.4.2 QĐ 3848/QĐ-BYT (2026)
  if (isPregnant3rdTrimester && gender === 'female') {
    const effectiveHeight = heightCm && heightCm >= 100 ? heightCm : 155;
    const ibwRaw = 45.5 + 0.91 * (effectiveHeight - 152.4);
    const ibw = Math.round(ibwRaw * 10) / 10;
    const adjBwRaw = ibwRaw + 0.4 * (actualWeightKg - ibwRaw);
    const adjBw = Math.round(adjBwRaw * 10) / 10;
    const adjustedWeightKg = Math.max(ibw, Math.min(actualWeightKg, adjBw));
    const tableRounded = Math.round(adjustedWeightKg);

    return {
      actualWeightKg,
      standardWeightKg: ibw,
      isObese: true,
      ratioToStandard: Math.round((actualWeightKg / ibw) * 100) / 100,
      adjustedWeightKg,
      idealWeightKg: ibw,
      isAdultMethod: true,
      tableRoundedWeightKg: tableRounded,
      formulaNote: `PNCT 3 tháng cuối (Mục 5.4.2 QĐ 3848/BYT 2026): Dùng CN hiệu chỉnh từ CN thực lúc nhập viện (${actualWeightKg} kg) ➜ CN hiệu chỉnh = ${adjustedWeightKg} kg (IBW = ${ibw} kg).`,
      warningText: `Phụ nữ mang thai 3 tháng cuối: Bắt buộc dùng Cân nặng hiệu chỉnh ${adjustedWeightKg} kg (tính từ CN thực lúc nhập viện) để chống sốc, theo dõi sát tim thai và hội chẩn Sản khoa.`
    };
  }

  // 1. NGƯỜI LỚN (≥ 16 TUỔI) — Phụ lục 11 QĐ 3848/QĐ-BYT (2026)
  if (isAdult) {
    if (heightCm && heightCm >= 100) {
      const heightM = heightCm / 100;
      const bmi = Math.round((actualWeightKg / (heightM * heightM)) * 10) / 10;
      const isBmiOverweight = bmi >= 25.0;

      const ibwRaw = gender === 'male'
        ? 50.0 + 0.91 * (heightCm - 152.4)
        : 45.5 + 0.91 * (heightCm - 152.4);
      const ibw = Math.round(ibwRaw * 10) / 10;

      if (!isBmiOverweight) {
        return {
          actualWeightKg,
          standardWeightKg: ibw,
          isObese: false,
          ratioToStandard: Math.round((actualWeightKg / ibw) * 100) / 100,
          adjustedWeightKg: actualWeightKg,
          bmi,
          idealWeightKg: ibw,
          isAdultMethod: true,
          tableRoundedWeightKg: actualWeightKg,
          formulaNote: `Người lớn BMI = ${bmi} kg/m² (< 25): Sử dụng cân nặng thực tế ${actualWeightKg} kg theo Phụ lục 11 QĐ 3848/BYT (2026).`
        };
      } else {
        const adjBwRaw = ibwRaw + 0.4 * (actualWeightKg - ibwRaw);
        const adjBw = Math.round(adjBwRaw * 10) / 10;
        const tableRounded = Math.round(Math.round(adjBwRaw * 10) / 10);
        const adjustedWeightKg = Math.max(ibw, Math.min(actualWeightKg, adjBw));

        return {
          actualWeightKg,
          standardWeightKg: ibw,
          isObese: true,
          ratioToStandard: Math.round((actualWeightKg / ibw) * 100) / 100,
          adjustedWeightKg,
          bmi,
          idealWeightKg: ibw,
          isAdultMethod: true,
          tableRoundedWeightKg: tableRounded,
          formulaNote: `Người lớn BMI = ${bmi} kg/m² (≥ 25: Thừa cân/Béo phì) ➜ CN hiệu chỉnh Phụ lục 11 QĐ 3848/BYT: IBW = ${ibw} kg; CN hiệu chỉnh = ${adjustedWeightKg} kg (Bảng tra làm tròn: ${tableRounded} kg).`,
          warningText: `Người thừa cân/béo phì (BMI ${bmi} kg/m² ≥ 25): Dùng CN hiệu chỉnh ${adjustedWeightKg} kg cho dịch truyền, thuốc, chế phẩm máu và tính nước tiểu. Đánh giá lại sau giờ đầu bằng POCUS IVC hoặc CVP (Mục 5.6 & Phụ lục 11).`
        };
      }
    } else {
      return {
        actualWeightKg,
        standardWeightKg: stdWeight,
        isObese: false,
        ratioToStandard: Math.round((actualWeightKg / stdWeight) * 100) / 100,
        adjustedWeightKg: actualWeightKg,
        formulaNote: `Người lớn (≥ 16T): Chưa nhập chiều cao để tính BMI. Tạm dùng cân nặng thực ${actualWeightKg} kg (nhập chiều cao để tính CN hiệu chỉnh theo Phụ lục 11).`,
        warningText: 'Khuyến cáo nhập Chiều cao (cm) cho người lớn để xác định BMI và cân nặng hiệu chỉnh theo Phụ lục 11 QĐ 3848/BYT.',
        isAdultMethod: true,
        tableRoundedWeightKg: actualWeightKg
      };
    }
  }

  // 2. TRẺ EM (< 16 TUỔI) — Bảng CDC 2014 mức bách phân vị 50% (Phụ lục 11 QĐ 3848/QĐ-BYT 2026)
  const ratio = actualWeightKg / stdWeight;
  const isObese = ratio > 1.20;

  let adjustedWeightKg = actualWeightKg;
  let formulaNote = `Trẻ em: Cân nặng thực ${actualWeightKg} kg (${Math.round(ratio * 100)}% so với chuẩn tuổi CDC 2014: ${stdWeight} kg).`;
  let warningText: string | undefined = undefined;

  if (isObese) {
    adjustedWeightKg = stdWeight;
    formulaNote = `Trẻ thừa cân/béo phì (${Math.round(ratio * 100)}% chuẩn tuổi): Dùng Cân nặng hiệu chỉnh CDC 2014 = ${stdWeight} kg (Phụ lục 11 QĐ 3848/BYT 2026).`;
    warningText = `Trẻ thừa cân/béo phì (${actualWeightKg} kg = ${Math.round(ratio * 100)}% chuẩn CDC 2014 ${stdWeight} kg): Dùng CN hiệu chỉnh ${stdWeight} kg cho dịch truyền, thuốc, chế phẩm máu và tính nước tiểu. Đánh giá lại sau giờ đầu bằng POCUS IVC hoặc CVP (Phụ lục 11).`;
  }

  return {
    actualWeightKg,
    standardWeightKg: stdWeight,
    isObese,
    ratioToStandard: Math.round(ratio * 100) / 100,
    adjustedWeightKg,
    formulaNote,
    warningText,
    isAdultMethod: false,
    tableRoundedWeightKg: adjustedWeightKg
  };
}

/**
 * Cộng thêm số giờ vào chuỗi HH:mm
 */
function addHoursToTime(startTimeStr: string, hoursToAdd: number): string {
  const [hStr, mStr] = startTimeStr.split(':');
  let totalMinutes = (parseInt(hStr || '8', 10) * 60) + parseInt(mStr || '0', 10) + Math.round(hoursToAdd * 60);
  totalMinutes = (totalMinutes % (24 * 60) + (24 * 60)) % (24 * 60);
  const newH = Math.floor(totalMinutes / 60);
  const newM = totalMinutes % 60;
  return `${newH.toString().padStart(2, '0')}:${newM.toString().padStart(2, '0')}`;
}

/**
 * Tính nhu cầu dịch uống cơ bản (Mục 3.1.1 & 3.2.1.1) & liều Paracetamol (Mục 3.1.2) — QĐ 3848/QĐ-BYT (2026)
 */
export function calculateOutpatientOralPlan(
  patient: DenguePatientInput,
  effectiveWeightKg: number
): OutpatientOralPlan {
  const isAdult = patient.ageYears >= 16;
  const w = effectiveWeightKg;
  let basicNeedMlDay = 2500;

  if (!isAdult) {
    if (w < 10) {
      basicNeedMlDay = Math.round(100 * w);
    } else if (w <= 20) {
      basicNeedMlDay = Math.round(1000 + 50 * (w - 10));
    } else {
      basicNeedMlDay = Math.round(1500 + 20 * (w - 20));
    }
  } else {
    basicNeedMlDay = 2500;
  }

  const warningSignOralMlDay = Math.round(basicNeedMlDay * 1.5);

  const paracetamolSingleMinMg = isAdult ? 500 : Math.round(10 * w);
  const paracetamolSingleMaxMg = isAdult ? 1000 : Math.min(1000, Math.round(15 * w));
  const paracetamolMaxDailyMg = isAdult ? 4000 : Math.min(4000, Math.round(60 * w));

  const isLiverImpaired = !!(patient.liverEnzymesAST_ALT && patient.liverEnzymesAST_ALT >= 400);

  const admissionTriggers: string[] = [];
  if (patient.ageYears <= 1) admissionTriggers.push('Trẻ sơ sinh / nhũ nhi (≤ 12 tháng)');
  if (patient.ageYears >= 60) admissionTriggers.push('Người cao tuổi (≥ 60 tuổi)');
  if (patient.isPregnant3rdTrimester) admissionTriggers.push('Phụ nữ có thai');
  if (patient.comorbidities?.diabetes) admissionTriggers.push('Bệnh nền Đái tháo đường');
  if (patient.comorbidities?.heartDisease) admissionTriggers.push('Bệnh tim mạch mạn tính');
  if (patient.comorbidities?.ckd) admissionTriggers.push('Bệnh thận mạn (CKD)');
  if (patient.comorbidities?.thalassemia) admissionTriggers.push('Bệnh thiếu máu tan máu');

  return {
    basicNeedMlDay,
    warningSignOralMlDay,
    paracetamolSingleMinMg,
    paracetamolSingleMaxMg,
    paracetamolMaxDailyMg,
    oralSummary: isAdult
      ? `Người lớn ngoại trú: tối thiểu 2.000 – 2.500 ml/24 giờ (DHCB đường uống ~1,5 × NCCB ≈ ${warningSignOralMlDay.toLocaleString('vi-VN')} ml/24h). Khuyến khích Oresol áp lực thẩm thấu thấp, nước dừa, cam, chanh; tránh đồ uống màu đỏ/nâu.`
      : `Trẻ em (${w} kg): Nhu cầu cơ bản (NCCB) = ${basicNeedMlDay.toLocaleString('vi-VN')} ml/24 giờ; DHCB đường uống (~1,5 × NCCB) ≈ ${warningSignOralMlDay.toLocaleString('vi-VN')} ml/24 giờ. Chia nhiều lần, uống Oresol áp lực thẩm thấu thấp; tránh thực phẩm màu nâu/đỏ.`,
    paracetamolNote: isLiverImpaired
      ? `CHÚ Ý: Men gan AST/ALT ${patient.liverEnzymesAST_ALT} U/L (≥ 400 U/L) → TRÁNH DÙNG Paracetamol (Mục 4.6.3); hạ sốt bằng lau mát nước ấm và nới lỏng quần áo.`
      : `Chỉ dùng Paracetamol đơn chất khi sốt ≥ 38,5°C: ${paracetamolSingleMinMg} – ${paracetamolSingleMaxMg} mg/lần mỗi 4–6 giờ (tối đa ${paracetamolMaxDailyMg} mg/24 giờ). Tuyệt đối KHÔNG dùng Aspirin, Ibuprofen, Diclofenac, NSAIDs hay Corticoid.`,
    admissionTriggers
  };
}

/**
 * Sinh hướng dẫn cá thể hóa cho Đối tượng đặc biệt & Bệnh nền (Mục 5.1 – 5.7 QĐ 3848/QĐ-BYT 2026)
 */
export function evaluateSpecialPopulations(
  patient: DenguePatientInput,
  weightResult: WeightCalculationResult
): SpecialPopulationDirective[] {
  const directives: SpecialPopulationDirective[] = [];

  if (patient.ageYears <= 1) {
    directives.push({
      id: 'sp_infant',
      title: 'Sơ sinh & Nhũ nhi (≤ 12 tháng tuổi)',
      badge: 'Mục 5.1',
      level: 'danger',
      summary: 'Nguy cơ phát hiện sốc muộn, Hct nền thấp sinh lý (30–35%), dễ dư dịch và khó đo CVP.',
      keyActions: [
        'Bắt buộc nhập viện theo dõi sát; đánh giá mạch cánh tay khi kiểm tra mạch trung tâm.',
        'Lưu ý Hct bình thường chỉ 30–35% do thiếu máu sinh lý (không đợi Hct > 40% mới nghĩ cô đặc máu).',
        'Ưu tiên siêu âm POCUS IVC thay thế đo CVP; kiểm soát chặt tốc độ dịch để phòng suy hô hấp.'
      ],
      sectionRef: 'Mục 5.1 — QĐ 3848/QĐ-BYT (2026)'
    });
  }

  if (patient.ageYears >= 60) {
    directives.push({
      id: 'sp_elderly',
      title: 'Người cao tuổi (≥ 60 tuổi)',
      badge: 'Mục 5.3',
      level: 'danger',
      summary: 'Tỷ lệ nhập viện và tử vong cao gấp 3–5 lần; triệu chứng không điển hình và nhịp tim không tăng bù trừ khi tụt HA.',
      keyActions: [
        'Chỉ định nhập viện sớm kể cả khi chưa có DHCB; hội chẩn đa chuyên khoa sớm.',
        'NGƯNG ngay toàn bộ NSAID, Aspirin, Clopidogrel khi nghi SXHD; chỉ dùng Paracetamol hạ sốt.',
        'Dễ quá tải dịch: theo dõi SpO2, ran phổi, tĩnh mạch cổ mỗi 2–4 giờ; xét nghiệm điện giải, urê, creatinin hàng ngày và chỉnh liều thuốc theo eGFR.'
      ],
      sectionRef: 'Mục 5.3 — QĐ 3848/QĐ-BYT (2026)'
    });
  }

  if (patient.isPregnant3rdTrimester && patient.gender === 'female') {
    directives.push({
      id: 'sp_pregnant',
      title: 'Phụ nữ mang thai (3 tháng cuối)',
      badge: 'Mục 5.4',
      level: 'danger',
      summary: 'Hct sinh lý thấp (28–40%); dùng CN hiệu chỉnh từ CN thực lúc nhập viện; nguy cơ xuất huyết nặng khi chuyển dạ N3–N6.',
      keyActions: [
        'Nhập BV Sản / Sản Nhi / Đa khoa và hội chẩn Sản khoa; theo dõi sát tim thai, phân biệt với hội chứng HELLP và gan thoái hóa mỡ cấp.',
        'SXHD không phải lý do chấm dứt thai kỳ; tránh khởi phát chuyển dạ/mổ lấy thai trong N3–N6 (chỉ chấm dứt bắt buộc ≤ N3 khi TC ≥ 130 G/L).',
        'Nếu chuyển dạ: truyền tiểu cầu trong vòng 6 giờ trước sinh, duy trì TC > 50 G/L (sinh thường) và > 75 G/L (mổ lấy thai); mục tiêu Hct ≥ 35% khi XH nặng.'
      ],
      sectionRef: 'Mục 5.4 — QĐ 3848/QĐ-BYT (2026)'
    });
  }

  if (patient.comorbidities?.thalassemia) {
    directives.push({
      id: 'sp_thalassemia',
      title: 'Bệnh thiếu máu tan máu (Thalassemia / G6PD)',
      badge: 'Mục 5.5',
      level: 'danger',
      summary: 'Hct nền thấp (cô đặc máu khi tăng 20% so với nền), tổn thương gan/cơ tim nhiều hơn và sốc thường nặng.',
      keyActions: [
        'Chọn dịch ban đầu là NaCl 0,9% hoặc Ringer acetat (thường có tổn thương gan kèm theo).',
        'Truyền máu sớm: duy trì Hct 25–30% (SXHD/DHCB) và truyền máu sớm khi Hct < 30% sau chống sốc.',
        'Trường hợp sốc nặng: tốc độ đầu 15–20 ml/kg/15–30 phút kèm theo dõi sát quá tải, suy hô hấp, POCUS IVC và men tim.'
      ],
      sectionRef: 'Mục 5.5 — QĐ 3848/QĐ-BYT (2026)'
    });
  }

  if (weightResult.isObese && !patient.isPregnant3rdTrimester) {
    directives.push({
      id: 'sp_obese',
      title: 'Thừa cân / Béo phì (Phụ lục 11)',
      badge: 'Mục 5.6',
      level: 'warning',
      summary: `Đang áp dụng Cân nặng hiệu chỉnh ${weightResult.adjustedWeightKg} kg (thay vì ${weightResult.actualWeightKg} kg) cho dịch truyền, thuốc, chế phẩm máu và tính nước tiểu.`,
      keyActions: [
        'Đặt sonde tiểu sớm và tính lưu lượng nước tiểu theo cân nặng hiệu chỉnh.',
        'Sử dụng POCUS đánh giá dịch ổ bụng/màng phổi, chức năng tim và biến thiên IVC ngay sau giờ đầu; cân nhắc đặt CVP.',
        'Xem xét CPT hoặc Albumin sớm nếu phải truyền điện giải tốc độ cao hoặc kém đáp ứng; hỗ trợ hô hấp sớm.'
      ],
      sectionRef: 'Mục 5.6 & Phụ lục 11 — QĐ 3848/QĐ-BYT (2026)'
    });
  }

  if (patient.comorbidities?.diabetes) {
    directives.push({
      id: 'sp_diabetes',
      title: 'Bệnh nền Đái tháo đường (ĐTĐ)',
      badge: 'Mục 5.7.1',
      level: 'warning',
      summary: 'Nguy cơ SXHD nặng tăng 2–4 lần; dễ rối loạn đường huyết nặng và nhiễm toan ceton (DKA) đồng thời.',
      keyActions: [
        'TẠM NGƯNG Metformin (nguy cơ toan lactic) và thuốc ức chế SGLT2 (nguy cơ DKA đường huyết bình thường) ngay khi nhập viện.',
        'Chuyển Insulin điều chỉnh theo đường huyết thực tế; mục tiêu ICU 140–180 mg/dL (7,8–10 mmol/L; ADA 2025), ngoài ICU 140–200 mg/dL.',
        'Bù dịch: Ưu tiên Ringer lactat hơn NaCl 0,9% (trừ khi tổn thương gan); TRÁNH Dextrose 5% trừ khi hạ đường huyết; theo dõi đường huyết mỗi 1–2h nếu DKA.'
      ],
      sectionRef: 'Mục 5.7.1 — QĐ 3848/QĐ-BYT (2026)'
    });
  }

  if (patient.comorbidities?.heartDisease) {
    directives.push({
      id: 'sp_heart',
      title: 'Bệnh tim mạch mạn tính / Suy tim',
      badge: 'Mục 5.7.2',
      level: 'danger',
      summary: 'Chẹn beta che lấp mạch nhanh bù trừ; dễ phù phổi cấp khi bù dịch và giai đoạn tái hấp thu.',
      keyActions: [
        'Bù dịch mục tiêu chặt chẽ: dùng nghiệm pháp nâng chân thụ động (PLR) hoặc test dịch ~5 ml/kg, đánh giá lại mỗi 15–30 phút dưới hướng dẫn POCUS IVC.',
        'Xem xét Dobutamin nếu sốc kèm EF giảm nặng (< 30%); tránh dùng Noradrenalin đơn thuần.',
        'Lưu ý Aspirin/Clopidogrel tăng xuất huyết; Spironolacton/ARNI gây tăng K+ nếu kèm AKI; BNP/NT-proBNP tăng nền nên khó đánh giá quá tải cấp.'
      ],
      sectionRef: 'Mục 5.7.2 — QĐ 3848/QĐ-BYT (2026)'
    });
  }

  if (patient.comorbidities?.ckd) {
    directives.push({
      id: 'sp_ckd',
      title: 'Bệnh thận mạn (CKD)',
      badge: 'Mục 5.7.3',
      level: 'danger',
      summary: 'CKD 3–5 tăng nguy cơ AKI gấp 3–5 lần; bắt buộc giới hạn tốc độ bù dịch tối đa 5–7 ml/kg/giờ.',
      keyActions: [
        'Bù dịch thận trọng: TỐI ĐA 5–7 ml/kg/giờ (giảm hơn nữa nếu CKD giai đoạn 4–5); cân bằng dịch vào-ra chính xác; mục tiêu nước tiểu 0,5–1 ml/kg/h.',
        'Chỉnh liều mọi thuốc theo eGFR; tránh thuốc độc thận (Aminoglycosid, Amphotericin B, thuốc cản quang) và tránh HES.',
        'Lọc máu cấp khi tăng K+ kháng trị, quá tải kháng lợi tiểu hoặc hội chứng urê máu nặng. BN lọc máu định kỳ: tránh Heparin khi tiểu cầu < 50 G/L.'
      ],
      sectionRef: 'Mục 5.7.3 — QĐ 3848/QĐ-BYT (2026)'
    });
  }

  return directives;
}

/**
 * Xác định loại dịch tinh thể chuẩn theo QĐ 3848/QĐ-BYT (2026)
 */
export function resolveCrystalloidFluid(patient: DenguePatientInput): {
  id: 'ringer_lactate' | 'ringer_acetate' | 'nacl_09';
  name: string;
  isContraindicatedRL: boolean;
  reason?: string;
} {
  const isLiverImpaired = !!(
    (patient.liverEnzymesAST_ALT && patient.liverEnzymesAST_ALT >= 400) ||
    patient.clinicalResponse === 'liver_failure'
  );
  const isThalassemia = !!patient.comorbidities?.thalassemia;

  if (isLiverImpaired) {
    const isNaCl = patient.preferredFluid === 'nacl_09';
    return {
      id: isNaCl ? 'nacl_09' : 'ringer_acetate',
      name: isNaCl ? 'Natri Clorid 0.9%' : 'Ringer Acetate',
      isContraindicatedRL: true,
      reason: `Tổn thương gan mức độ trung bình/nặng (AST/ALT ${patient.liverEnzymesAST_ALT || '≥ 400'} U/L): Tránh dùng Ringer Lactat và Paracetamol theo Mục 4.6.3 QĐ 3848/BYT (2026). Ưu tiên Ringer Acetate hoặc NaCl 0.9%.`
    };
  }

  if (isThalassemia && patient.preferredFluid === 'auto') {
    return {
      id: 'nacl_09',
      name: 'Natri Clorid 0.9% (hoặc Ringer Acetate)',
      isContraindicatedRL: true,
      reason: 'Người bệnh thiếu máu tan máu / Thalassemia (Mục 5.5 QĐ 3848/BYT 2026): Lựa chọn ban đầu là NaCl 0.9% hoặc Ringer Acetate do thường kèm tổn thương gan.'
    };
  }

  if (patient.preferredFluid === 'ringer_acetate') {
    return { id: 'ringer_acetate', name: 'Ringer Acetate', isContraindicatedRL: false };
  }
  if (patient.preferredFluid === 'nacl_09') {
    return { id: 'nacl_09', name: 'Natri Clorid 0.9%', isContraindicatedRL: false };
  }
  if (patient.comorbidities?.diabetes) {
    return {
      id: 'ringer_lactate',
      name: 'Ringer Lactate (Ưu tiên cho ĐTĐ)',
      isContraindicatedRL: false,
      reason: 'Mục 5.7.1 QĐ 3848/BYT (2026): Ở người bệnh Đái tháo đường, ưu tiên Ringer Lactat hơn NaCl 0.9% và tránh Dextrose 5% trừ khi hạ đường huyết.'
    };
  }
  return { id: 'ringer_lactate', name: 'Ringer Lactate', isContraindicatedRL: false };
}

/**
 * Tính toán Bảng Kế Hoạch Cọc Dịch 4 Cột (QĐ 3848/QĐ-BYT 2026)
 */
export function calculateFluidSchedule(
  patient: DenguePatientInput,
  effectiveWeightKg: number,
  customDurations?: Record<number, number>,
  customRates?: Record<number, number>
): { rows: FluidScheduleRow[]; totalVolumeMl: number; totalDurationHours: number; fluidInfo: ReturnType<typeof resolveCrystalloidFluid> } {
  const ageGroup = classifyAgeGroup(patient.ageYears);
  const templates = DENGUE_FLUID_TEMPLATES[patient.severity][ageGroup];
  const fluidInfo = resolveCrystalloidFluid(patient);

  let currentClock = patient.startTime || '08:00';
  let carryingFluidMl = 0;
  let totalVolumeMl = 0;
  let totalDurationHours = 0;
  let currentBottleIdx = 0;
  let prevRemainingMl = 0;
  let prevBottleIdx = 0;

  const rows: FluidScheduleRow[] = [];

  templates.forEach((tpl, idx) => {
    const duration = customDurations?.[idx] !== undefined ? customDurations[idx] : tpl.defaultDurationHours;
    const rate = customRates?.[idx] !== undefined ? customRates[idx] : tpl.defaultRateMlKgH;

    const neededMl = Math.round(rate * effectiveWeightKg * duration);
    totalVolumeMl += neededMl;
    totalDurationHours += duration;

    const pumpRateMlH = Math.round(rate * effectiveWeightKg * 10) / 10;
    const vtbiMl = neededMl;
    const kvoRateMlH = pumpRateMlH > 10 ? 3 : 1;

    const isPediatric = ageGroup === 'child';
    const dropsPerMin = isPediatric
      ? Math.round(pumpRateMlH)
      : Math.round(pumpRateMlH / 3);

    const endClock = addHoursToTime(currentClock, duration);
    const timeWindow = `${currentClock} - ${endClock} (${duration}h)`;

    const existingFluidMl = carryingFluidMl;
    const deficitMl = Math.max(0, neededMl - existingFluidMl);
    const bottlesToHang = Math.ceil(deficitMl / 500);
    const addedFluidMl = bottlesToHang * 500;
    const totalAtPoleMl = existingFluidMl + addedFluidMl;

    const remainingAfterStep = Math.max(0, totalAtPoleMl - neededMl);
    carryingFluidMl = remainingAfterStep;

    const newBottles: number[] = [];
    for (let b = 1; b <= bottlesToHang; b++) {
      newBottles.push(currentBottleIdx + b);
    }
    currentBottleIdx += bottlesToHang;

    let bottlePrefix = '';
    if (prevRemainingMl > 0 && bottlesToHang > 0) {
      bottlePrefix = `Chai ${prevBottleIdx} dư: ${prevRemainingMl} mL + Chai ${newBottles.join(', ')}`;
    } else if (prevRemainingMl > 0 && bottlesToHang === 0) {
      bottlePrefix = `Chai ${prevBottleIdx} dư: ${prevRemainingMl} mL`;
    } else if (bottlesToHang > 0) {
      bottlePrefix = `Chai ${newBottles.join(', ')}`;
    } else {
      bottlePrefix = 'Duy trì đường truyền';
    }

    const isColloidStage = tpl.fluidKind === 'colloid' || tpl.stageName.includes('Cao Phân Tử') || tpl.stageName.includes('CPT');
    const stageFluidName = isColloidStage ? 'Cao Phân Tử (Ưu tiên Dextran 40 / 70 / Gelatin)' : fluidInfo.name;
    const contraNote = (!isColloidStage && fluidInfo.isContraindicatedRL) ? ' - Tránh RL' : '';
    const emrOrderText = isColloidStage
      ? `${bottlePrefix} Cao Phân Tử Dextran 40/70 (TTM) tốc độ ${pumpRateMlH} ml/h (VTBI ${neededMl} ml ~ ${rate} ml/kg/h x ${duration}h)`
      : `${bottlePrefix} ${fluidInfo.name} (TTM) tốc độ ${pumpRateMlH} ml/h (VTBI ${neededMl} ml ~ ${rate} ml/kg/h x ${duration}h${contraNote})`;

    prevRemainingMl = remainingAfterStep;
    prevBottleIdx = bottlesToHang > 0 ? currentBottleIdx : prevBottleIdx;

    rows.push({
      stepIndex: idx + 1,
      stageName: tpl.stageName,
      fluidName: stageFluidName,
      durationHours: duration,
      rateMlKgH: rate,
      pumpRateMlH,
      vtbiMl,
      kvoRateMlH,
      dropsPerMin,
      totalMl: neededMl,
      timeWindow,
      existingFluidMl,
      bottlesToHang,
      bottleType: '500ml',
      totalAtPoleMl,
      monitoringNotes: tpl.notes,
      hctCheckRequired: tpl.hctCheckRequired,
      emrOrderText
    });

    currentClock = endClock;
  });

  return { rows, totalVolumeMl, totalDurationHours, fluidInfo };
}

/**
 * Tính toán Bảng Kế Hoạch Cọc Dịch Cao Phân Tử (CPT) & Đếm Tích Lũy An Toàn (QĐ 3848/QĐ-BYT 2026)
 */
export function calculateColloidSchedule(
  patient: DenguePatientInput,
  effectiveWeightKg: number,
  selectedColloid: ColloidType = 'dextran40',
  customDurations?: Record<number, number>,
  customRates?: Record<number, number>
): ColloidPlanResult {
  const ageGroup = classifyAgeGroup(patient.ageYears);
  const isAdult = ageGroup === 'adult';
  const templates = DENGUE_COLLOID_TEMPLATES[ageGroup];
  const meta = DENGUE_COLLOID_METADATA[selectedColloid] || DENGUE_COLLOID_METADATA.dextran40;

  let currentClock = patient.startTime || '08:00';
  let carryingFluidMl = 0;
  let cumulativeColloidMl = 0;
  let currentBottleIdx = 0;
  let prevRemainingMl = 0;
  let prevBottleIdx = 0;
  const safeLimitPerKg = isAdult ? 30 : 60; // QĐ 3848: NL xem xét Albumin khi tổng CPT >= 20-30 ml/kg; TE >= 40-60 ml/kg
  const safeLimitVolumeMl = Math.round(safeLimitPerKg * effectiveWeightKg);

  const rows: ColloidScheduleRow[] = [];
  const fluidInfo = resolveCrystalloidFluid(patient);

  templates.forEach((tpl, idx) => {
    const duration = customDurations?.[idx] !== undefined ? customDurations[idx] : tpl.defaultDurationHours;
    const rate = customRates?.[idx] !== undefined ? customRates[idx] : tpl.defaultRateMlKgH;
    const stepVolumeMl = Math.round(rate * effectiveWeightKg * duration);

    if (tpl.fluidKind === 'colloid') {
      cumulativeColloidMl += stepVolumeMl;
    }

    const cumulativeColloidMlPerKg = Math.round((cumulativeColloidMl / effectiveWeightKg) * 10) / 10;
    const exceedsThreshold = cumulativeColloidMlPerKg >= safeLimitPerKg;

    const pumpRateMlH = Math.round(rate * effectiveWeightKg * 10) / 10;
    const vtbiMl = stepVolumeMl;
    const kvoRateMlH = pumpRateMlH > 10 ? 3 : 1;

    const isPediatric = ageGroup === 'child';
    const dropsPerMin = isPediatric
      ? Math.round(pumpRateMlH)
      : Math.round(pumpRateMlH / 3);

    const endClock = addHoursToTime(currentClock, duration);
    const timeWindow = `${currentClock} - ${endClock} (${duration}h)`;

    const existingFluidMl = carryingFluidMl;
    const deficitMl = Math.max(0, stepVolumeMl - existingFluidMl);
    const bottlesToHang = Math.ceil(deficitMl / 500);
    const addedFluidMl = bottlesToHang * 500;
    const totalAtPoleMl = existingFluidMl + addedFluidMl;
    const remainingAfterStep = Math.max(0, totalAtPoleMl - stepVolumeMl);
    carryingFluidMl = remainingAfterStep;

    const newBottles: number[] = [];
    for (let b = 1; b <= bottlesToHang; b++) {
      newBottles.push(currentBottleIdx + b);
    }
    currentBottleIdx += bottlesToHang;

    let bottlePrefix = '';
    if (prevRemainingMl > 0 && bottlesToHang > 0) {
      bottlePrefix = `Chai ${prevBottleIdx} dư: ${prevRemainingMl} mL + Chai ${newBottles.join(', ')}`;
    } else if (prevRemainingMl > 0 && bottlesToHang === 0) {
      bottlePrefix = `Chai ${prevBottleIdx} dư: ${prevRemainingMl} mL`;
    } else if (bottlesToHang > 0) {
      bottlePrefix = `Chai ${newBottles.join(', ')}`;
    } else {
      bottlePrefix = 'Duy trì đường truyền';
    }

    const crystalloidName = fluidInfo.isContraindicatedRL ? 'Ringer Acetate / NaCl 0.9%' : 'Ringer Lactate / NaCl 0.9%';
    const fluidLabel = tpl.fluidKind === 'colloid' ? meta.shortName : (fluidInfo.isContraindicatedRL ? 'Ringer Acetate (Điện giải)' : 'Điện giải');
    const emrOrderText = `${bottlePrefix} (TTM) tốc độ ${pumpRateMlH} ml/h (VTBI ${stepVolumeMl} ml ~ ${rate} ml/kg/h x ${duration}h - ${fluidLabel})`;

    prevRemainingMl = remainingAfterStep;
    prevBottleIdx = bottlesToHang > 0 ? currentBottleIdx : prevBottleIdx;

    rows.push({
      stepIndex: idx + 1,
      stageName: tpl.stageName,
      fluidKind: tpl.fluidKind,
      fluidName: tpl.fluidKind === 'colloid' ? meta.shortName : crystalloidName,
      durationHours: duration,
      rateMlKgH: rate,
      pumpRateMlH,
      vtbiMl,
      kvoRateMlH,
      dropsPerMin,
      stepVolumeMl,
      cumulativeColloidMl,
      cumulativeColloidMlPerKg,
      timeWindow,
      bottlesToHang,
      totalAtPoleMl,
      monitoringNotes: tpl.notes,
      hctCheckRequired: tpl.hctCheckRequired,
      exceedsThreshold,
      emrOrderText
    });

    currentClock = endClock;
  });

  const totalColloidMlPerKg = Math.round((cumulativeColloidMl / effectiveWeightKg) * 10) / 10;
  const isOverLimit = totalColloidMlPerKg >= safeLimitPerKg;
  const lowAlbumin = patient.serumAlbuminGDl !== undefined && patient.serumAlbuminGDl <= 2.5;
  const remainingSafeMl = Math.max(0, safeLimitVolumeMl - cumulativeColloidMl);

  return {
    colloidType: selectedColloid,
    colloidName: meta.name,
    rows,
    totalColloidVolumeMl: cumulativeColloidMl,
    totalColloidMlPerKg,
    safeLimitVolumeMl,
    remainingSafeMl,
    isOverLimit,
    albuminRecommended: isOverLimit || lowAlbumin,
    deEscalationCriteria: DENGUE_DE_ESCALATION_CHECKLIST
  };
}

/**
 * Đánh giá lưu đồ 3 nhánh CVP / POCUS IVC & chọn thuốc vận mạch (Phụ lục 8 & 10 — QĐ 3848/QĐ-BYT 2026)
 */
export function evaluateVasopressorAlgorithm(
  profile: HemodynamicProfile,
  effectiveWeightKg: number,
  ageYears: number
): VasopressorDecisionResult {
  const isAdult = ageYears >= 16;
  const fluidTestMl = Math.round(5 * effectiveWeightKg);
  const tier = profile.cvpTier || (profile.cvpLevel === 'high' ? 'high' : 'mid');

  // NHÁNH 1: CVP < 10 cmH2O hoặc POCUS thiếu dịch (IVC nhỏ, xẹp > 50%)
  if (tier === 'low') {
    const cptMaxRate = isAdult ? 15 : 20;
    const albText = isAdult
      ? `Albumin 10–20% liều 1 g/kg (${Math.round(effectiveWeightKg)} g) truyền TM 4–6 giờ`
      : `Albumin 10% (5–20 ml/kg/h; KHÔNG phối hợp cùng CPT)`;
    return {
      primaryDrug: 'Bù dịch nội mạch (CPT hoặc Albumin — Chưa dùng vận mạch đơn thuần)',
      primaryDose: isAdult ? 'CPT 10–15 ml/kg/h hoặc Albumin 10–20% (1 g/kg)' : 'CPT 10–20 ml/kg/h hoặc Albumin 10%',
      primaryPumpRateMlH: `${Math.round(10 * effectiveWeightKg)} – ${Math.round(cptMaxRate * effectiveWeightKg)} ml/giờ`,
      secondaryDrug: albText,
      fluidAction: `Tiếp tục bù CPT 10–${cptMaxRate} ml/kg/h HOẶC chuyển ${albText} nếu Albumin ≤ 2,5 g/dL, ARDS hoặc tổng CPT đã cao (${isAdult ? '≥ 20–30' : '≥ 40–60'} ml/kg).`,
      clinicalRationale: 'CVP < 10 cmH2O hoặc siêu âm POCUS IVC nhỏ và xẹp > 50% cả 2 thì hô hấp cho thấy thiếu hụt thể tích tuần hoàn thực sự. Cần phục hồi tiền tải trước bằng CPT hoặc Albumin (Phụ lục 8 & 10 QĐ 3848/BYT 2026).',
      fluidTestMl,
      monitoringDirectives: [
        'Không phối hợp Albumin 10% cùng lúc với dung dịch Cao phân tử (Mục 3.4.1.3).',
        'Đánh giá lại lâm sàng, CRT/PI, Hct và Albumin máu mỗi 4–6 giờ.',
        'Đảm bảo đã xử trí đầy đủ gói ABCD (toan máu, xuất huyết, hạ Ca++, hạ đường huyết, hạ Na+).'
      ]
    };
  }

  // NHÁNH 2: CVP 10 - 15 cmH2O hoặc POCUS nghi thiếu dịch, không quá tải → PLR / Test CPT 5 ml/kg/30ph
  if (tier === 'mid') {
    return {
      primaryDrug: 'Làm Nghiệm pháp PLR hoặc Test CPT 5 ml/kg/30 phút',
      primaryDose: `Test CPT ${fluidTestMl} ml trong 30 phút (hoặc nâng chân thụ động PLR)`,
      primaryPumpRateMlH: `${Math.round(10 * effectiveWeightKg)} ml/giờ trong 30 phút`,
      secondaryDrug: isAdult ? 'Nếu đáp ứng: CPT 10–15 ml/kg/h hoặc Albumin 10–20%' : 'Nếu đáp ứng: tiếp tục bù dịch theo phác đồ',
      fluidAction: `Thực hiện PLR hoặc bơm Test CPT ${fluidTestMl} ml (5 ml/kg) trong 30 phút. Đánh giá đáp ứng bù dịch: Cung lượng tim hoặc Chỉ số tưới máu ngoại biên PI TĂNG ≥ 10%.`,
      clinicalRationale: 'CVP 10–15 cmH2O nằm vùng ranh giới. Theo QĐ 3848/QĐ-BYT (2026), cần đánh giá đáp ứng bù dịch động (PLR, Test CPT 5 ml/kg/30ph, PPV, SVV, VTI hoặc PI tăng ≥ 10%) trước khi nạp thêm dịch hay chuyển vận mạch.',
      fluidTestMl,
      monitoringDirectives: [
        'Đáp ứng (+): Lâm sàng cải thiện, siêu âm cung lượng tim tăng ≥ 10% HOẶC chỉ số PI tăng ≥ 10% → Tiếp tục bù dịch.',
        'Không đáp ứng / xuất hiện quá tải → Ngưng bù dịch, chuyển sang nhánh CVP > 15 cmH2O (Vận mạch / Dobutamin).',
        'Theo dõi liên tục SpO2, ran đáy phổi và POCUS phổi (tìm B-line mới xuất hiện).'
      ]
    };
  }

  // NHÁNH 3: CVP > 15 cmH2O hoặc POCUS dư dịch (IVC căng phồng, xẹp < 20%)
  // Case 3A: Phù phổi / Quá tải dịch
  if (profile.isOverloaded) {
    return {
      primaryDrug: 'Dobutamin (Tăng co bóp cơ tim)',
      primaryDose: '5 – 10 µg/kg/phút',
      primaryPumpRateMlH: '5 – 10 ml/giờ trên bơm tiêm điện 50ml',
      secondaryDrug: `Furosemid 0,5 – 1 mg/kg TM chậm (${Math.round(0.5 * effectiveWeightKg)} – ${Math.round(effectiveWeightKg)} mg)`,
      fluidAction: 'NGƯNG DỊCH TRUYỀN TĨNH MẠCH NGAY LẬP TỨC. Nằm đầu cao, thở NCPAP / thở máy.',
      clinicalRationale: 'CVP > 15 cmH2O hoặc POCUS IVC căng phồng (< 20% xẹp) kèm dấu hiệu quá tải / phù phổi cấp (Phụ lục 8 & 10 QĐ 3848/BYT 2026). Ngưng dịch ngay, dùng Dobutamin 5–10 µg/kg/phút và lợi tiểu khi huyết áp cho phép.',
      fluidTestMl: 0,
      monitoringDirectives: [
        'Ngưng dịch truyền hoàn toàn; nằm đầu cao 30–45°, khởi động NCPAP 4–6 cmH2O (tăng tới 8–10 cmH2O).',
        'Nếu thất bại NCPAP + đặt NKQ: ưu tiên an thần bằng Ketamin tĩnh mạch (tránh Midazolam/Diazepam/Morphin).',
        'Đo áp lực bàng quang nếu bụng căng chướng (> 27 cmH2O thất bại NCPAP → xem xét chọc dẫn lưu màng bụng).'
      ]
    };
  }

  // Case 3B: Sốc có giảm kháng lực mạch máu (Sốc ấm / HA tâm trương tụt)
  if (profile.vascularTone === 'low_warm_shock') {
    const noraMaxDose = isAdult ? '2,0' : '1,0';
    const noraMaxMlH = isAdult ? 20 : 10;
    return {
      primaryDrug: 'Noradrenalin',
      primaryDose: `0,05 – ${noraMaxDose} µg/kg/phút`,
      primaryPumpRateMlH: `0,5 – ${noraMaxMlH} ml/giờ trên bơm tiêm điện 50ml`,
      secondaryDrug: profile.cardiacContractility === 'reduced' ? 'Dobutamin 5 – 10 µg/kg/phút (5–10 ml/giờ)' : undefined,
      rescueDrug: 'Adrenalin 0,05 – 1 µg/kg/phút (0,5 – 10 ml/giờ)',
      fluidAction: 'Ngưng nạp dịch nhanh khi CVP > 15 cmH2O / IVC căng phồng; đánh giá lại huyết động và cung lượng tim.',
      clinicalRationale: 'CVP > 15 cmH2O kèm sốc giảm kháng lực mạch máu hệ thống (Phụ lục 8 & 10 QĐ 3848/BYT 2026). Noradrenalin là vận mạch co mạch ưu tiên để nâng MAP (người lớn tới 2 µg/kg/phút, trẻ em tới 1 µg/kg/phút).',
      fluidTestMl: 0,
      monitoringDirectives: [
        'Truyền qua tĩnh mạch lớn hoặc catheter tĩnh mạch trung tâm (đặt qua TM nền khuỷu tay dưới siêu âm).',
        'Chỉnh liều mỗi 5–10 phút theo HAĐMXL, độ ấm chi, PI và nước tiểu.',
        'Nếu EF giảm nặng (< 30%) ở bệnh nhân tim mạch: phối hợp Dobutamin, tránh Noradrenalin đơn thuần (Mục 5.7.2).'
      ]
    };
  }

  // Case 3C: Sốc giảm co bóp cơ tim / Viêm cơ tim / Sốc lạnh CVP > 15
  if (profile.cardiacContractility === 'reduced') {
    return {
      primaryDrug: 'Adrenalin (hoặc phối hợp Dobutamin)',
      primaryDose: 'Adrenalin 0,05 – 1 µg/kg/phút',
      primaryPumpRateMlH: '0,5 – 10 ml/giờ trên bơm tiêm điện 50ml',
      secondaryDrug: 'Dobutamin 5 – 10 µg/kg/phút',
      secondaryDose: '5 – 10 µg/kg/phút (nếu EF giảm / phù phổi)',
      secondaryPumpRateMlH: '5 – 10 ml/giờ',
      rescueDrug: 'Milrinon / Hội chẩn ECMO nếu viêm cơ tim kháng trị (Mục 4.5)',
      fluidAction: 'NGƯNG bolus dịch nhanh khi CVP > 15 cmH2O / IVC căng phồng.',
      clinicalRationale: 'Sốc kèm giảm co bóp cơ tim / viêm cơ tim Dengue với tiền tải đầy (Mục 3.4 & 4.5 QĐ 3848/BYT 2026). Adrenalin (0,05–1 µg/kg/phút) và/hoặc Dobutamin (5–10 µg/kg/phút) giúp phục hồi cung lượng tim và huyết áp.',
      fluidTestMl: 0,
      monitoringDirectives: [
        'Siêu âm tim POCUS đánh giá sức co bóp thất trái/phải và tràn dịch màng tim.',
        'Theo dõi ECG liên tục, men tim (Troponin I, CK-MB, NT-proBNP), Lactat máu mỗi 2–4 giờ.',
        'Xử trí đồng thời gói ABCD và xem xét hỗ trợ hô hấp sớm (đặt NKQ ưu tiên Ketamin).'
      ]
    };
  }

  // Case 3D: Mặc định CVP > 15 cmH2O & còn sốc (Phụ lục 8 & 10 QĐ 3848/BYT 2026)
  return {
    primaryDrug: isAdult ? 'Noradrenalin hoặc Adrenalin' : 'Adrenalin hoặc Noradrenalin',
    primaryDose: isAdult ? 'Noradrenalin 0,05–2 µg/kg/phút hoặc Adrenalin 0,05–1 µg/kg/phút' : 'Adrenalin 0,05–1 µg/kg/phút hoặc Noradrenalin 0,05–1 µg/kg/phút',
    primaryPumpRateMlH: isAdult ? '0,5 – 20 ml/giờ (Nora) hoặc 0,5 – 10 ml/giờ (Adre)' : '0,5 – 10 ml/giờ trên bơm tiêm điện 50ml',
    secondaryDrug: 'Dobutamin 5 – 10 µg/kg/phút (nếu có dấu hiệu quá tải/phù phổi hoặc giảm co bóp)',
    fluidAction: 'NGƯNG dịch truyền (CVP > 15 cmH2O / POCUS IVC dư dịch). Khởi động vận mạch ngay, hội chẩn chuyên gia và tìm nguyên nhân sốc khác.',
    clinicalRationale: 'Chuẩn Phụ lục 8 & 10 QĐ 3848/QĐ-BYT (2026): Khi CVP > 15 cmH2O hoặc POCUS dư dịch mà vẫn còn sốc, ngưng nạp thêm dịch và dùng ngay Adrenalin (0,05–1 µg/kg/phút) hoặc Noradrenalin (TE 0,05–1; NL 0,05–2 µg/kg/phút).',
    fluidTestMl: 0,
    monitoringDirectives: [
      'Hội chẩn chuyên gia, xử trí gói ABCD, đo cung lượng tim và tầm soát nguyên nhân sốc khác (viêm cơ tim, sốc nhiễm khuẩn, xuất huyết ẩn).',
      'Theo dõi HAĐMXL, ScvO2 (≥ 70%), Lactat máu và nước tiểu mỗi giờ.'
    ]
  };
}

/**
 * Quy đổi liều sang tốc độ bơm tiêm điện 50ml (ml/giờ)
 */
export function calculatePumpRateFromDose(drugName: string, doseMcgKgMin: number): number {
  const drug = drugName.toLowerCase();
  if (drug.includes('noradrenalin') || drug.includes('adrenalin')) {
    return Math.round((doseMcgKgMin / 0.1) * 10) / 10;
  }
  return Math.round(doseMcgKgMin * 10) / 10;
}

/**
 * Quy đổi ngược từ tốc độ bơm tiêm điện 50ml (ml/giờ) sang liều (µg/kg/phút)
 */
export function calculateDoseFromPumpRate(drugName: string, rateMlH: number): number {
  const drug = drugName.toLowerCase();
  if (drug.includes('noradrenalin') || drug.includes('adrenalin')) {
    return Math.round(rateMlH * 0.1 * 100) / 100;
  }
  return Math.round(rateMlH * 10) / 10;
}

/**
 * Tính liều Vận Mạch Bơm Tiêm Điện 50ml theo QĐ 3848/QĐ-BYT (2026)
 */
export function calculateVasopressorDoses(effectiveWeightKg: number, ageYears: number = 16): {
  dopamin: VasopressorDoseInfo;
  noradrenalin: VasopressorDoseInfo;
  dobutamin: VasopressorDoseInfo;
  adrenalin: VasopressorDoseInfo;
} {
  const isAdult = ageYears >= 16;

  // 1. Adrenalin: 0.3 * CN (mg) pha đủ 50ml -> 1 ml/h = 0.1 µg/kg/phút
  const adrenalinTotalMg = Math.round(0.3 * effectiveWeightKg * 100) / 100;
  const adrenalin: VasopressorDoseInfo = {
    drugName: 'Adrenalin',
    patientWeightKg: effectiveWeightKg,
    calculationFormula: 'Tổng liều Adrenalin (mg) = 0,3 × Cân nặng (kg) pha đủ 50ml G5%',
    totalMg: adrenalinTotalMg,
    diluentSolution: 'Glucose 5% vừa đủ 50ml',
    syringeVolumeMl: 50,
    infusionEquivalent: 'Tốc độ 1 ml/giờ = Liều 0,1 µg/kg/phút',
    standardDoseRange: '0,05 – 1,0 µg/kg/phút (QĐ 3848/BYT 2026)',
    recommendedPumpRateMlH: '0,5 – 10 ml/giờ trên bơm tiêm điện 50ml',
    clinicalIndications: 'Thuốc vận mạch ưu tiên hàng đầu trong QĐ 3848/BYT 2026 khi CVP > 15 cmH2O hoặc POCUS dư dịch mà vẫn còn sốc (đặc biệt ở trẻ em hoặc kèm giảm co bóp cơ tim).',
    precautions: 'Theo dõi ECG liên tục, đường huyết và Lactat máu (Adrenalin có thể làm tăng nhẹ Lactat và đường huyết).'
  };

  // 2. Noradrenalin: 0.3 * CN (mg) pha đủ 50ml -> 1 ml/h = 0.1 µg/kg/phút
  const noradrenalinTotalMg = Math.round(0.3 * effectiveWeightKg * 100) / 100;
  const noradrenalin: VasopressorDoseInfo = {
    drugName: 'Noradrenalin',
    patientWeightKg: effectiveWeightKg,
    calculationFormula: 'Tổng liều Noradrenalin (mg) = 0,3 × Cân nặng (kg) pha đủ 50ml G5%',
    totalMg: noradrenalinTotalMg,
    diluentSolution: 'Glucose 5% vừa đủ 50ml',
    syringeVolumeMl: 50,
    infusionEquivalent: 'Tốc độ 1 ml/giờ = Liều 0,1 µg/kg/phút',
    standardDoseRange: isAdult ? '0,05 – 2,0 µg/kg/phút (Người lớn — QĐ 3848/2026)' : '0,05 – 1,0 µg/kg/phút (Trẻ em — QĐ 3848/2026)',
    recommendedPumpRateMlH: isAdult ? '0,5 – 20 ml/giờ trên bơm tiêm điện 50ml' : '0,5 – 10 ml/giờ trên bơm tiêm điện 50ml',
    clinicalIndications: 'Thuốc co mạch ưu tiên theo QĐ 3848/BYT 2026 khi sốc kèm giảm kháng lực mạch máu hệ thống (CVP > 15 cmH2O / POCUS dư dịch).',
    precautions: 'Truyền qua tĩnh mạch lớn hoặc catheter tĩnh mạch trung tâm (tránh thoát mạch gây hoại tử). Tránh dùng đơn thuần khi suy tim EF < 30%.'
  };

  // 3. Dobutamin: 3 * CN (mg) pha đủ 50ml -> 1 ml/h = 1 µg/kg/phút
  const dobutaminTotalMg = Math.round(3 * effectiveWeightKg * 10) / 10;
  const dobutamin: VasopressorDoseInfo = {
    drugName: 'Dobutamin',
    patientWeightKg: effectiveWeightKg,
    calculationFormula: 'Tổng liều Dobutamin (mg) = 3 × Cân nặng (kg) pha đủ 50ml G5%',
    totalMg: dobutaminTotalMg,
    diluentSolution: 'Glucose 5% hoặc NaCl 0,9%',
    syringeVolumeMl: 50,
    infusionEquivalent: 'Tốc độ 1 ml/giờ = Liều 1 µg/kg/phút',
    standardDoseRange: '5 – 10 µg/kg/phút (QĐ 3848/BYT 2026)',
    recommendedPumpRateMlH: '5 – 10 ml/giờ trên bơm tiêm điện 50ml',
    clinicalIndications: 'Chỉ định hàng đầu khi quá tải dịch, phù phổi cấp (kèm ngưng dịch), viêm cơ tim hoặc suy tim giảm EF (< 30%) với CVP > 15 cmH2O.',
    precautions: 'Có thể gây giãn mạch hạ HA nếu thiếu dịch nội mạch. Luôn đánh giá POCUS IVC / CVP trước và trong khi truyền.'
  };

  // 4. Dopamin: 3 * CN (mg) pha đủ 50ml -> 1 ml/h = 1 µg/kg/phút (Legacy / Tham khảo bổ sung)
  const dopaminTotalMg = Math.round(3 * effectiveWeightKg * 10) / 10;
  const dopamin: VasopressorDoseInfo = {
    drugName: 'Dopamin (Tham khảo / Phác đồ bổ sung)',
    patientWeightKg: effectiveWeightKg,
    calculationFormula: 'Tổng liều Dopamin (mg) = 3 × Cân nặng (kg) pha đủ 50ml G5%',
    totalMg: dopaminTotalMg,
    diluentSolution: 'Glucose 5% hoặc NaCl 0,9%',
    syringeVolumeMl: 50,
    infusionEquivalent: 'Tốc độ 1 ml/giờ = Liều 1 µg/kg/phút',
    standardDoseRange: '5 – 10 µg/kg/phút',
    recommendedPumpRateMlH: '5 – 10 ml/giờ trên bơm tiêm điện 50ml',
    clinicalIndications: 'Lưu ý QĐ 3848/QĐ-BYT (2026): Phác đồ sốc nặng mới ưu tiên Adrenalin / Noradrenalin (khi sốc) và Dobutamin (khi phù phổi/quá tải) thay cho Dopamin.',
    precautions: 'Không pha chung với dung dịch kiềm (Natri Bicarbonat). Dễ gây nhịp nhanh xoang và loạn nhịp.'
  };

  return { dopamin, noradrenalin, dobutamin, adrenalin };
}

/**
 * Tính toán chế phẩm máu & thuốc cầm máu (Mục 4.1.3 & Phụ lục 12 — QĐ 3848/QĐ-BYT 2026)
 */
export function calculateBloodProducts(
  patient: DenguePatientInput,
  effectiveWeightKg: number
): BloodProductItem[] {
  const isAdult = patient.ageYears >= 16;
  const hclMinMl = Math.round(5 * effectiveWeightKg);
  const hclMaxMl = Math.round(10 * effectiveWeightKg);
  const wbMinMl = Math.round(10 * effectiveWeightKg);
  const wbMaxMl = Math.round(20 * effectiveWeightKg);
  const ffpMinMl = Math.round(10 * effectiveWeightKg);
  const ffpMaxMl = Math.round(20 * effectiveWeightKg);
  const cryoBags = Math.max(1, Math.ceil(effectiveWeightKg / 6));
  const pltPacks = Math.max(1, Math.ceil(effectiveWeightKg / 5));

  const items: BloodProductItem[] = [
    {
      id: 'hcl',
      productName: 'Khối Hồng Cầu Lắng (HCL — Ưu tiên)',
      indication: 'Hct ≤ 35% kèm sốc thất bại/đáp ứng kém với bù dịch ≥ 40 ml/kg; HOẶC Hct giảm nhanh > 20%; HOẶC Hct ≤ 40% kèm đang xuất huyết ồ ạt (Cập nhật 2026).',
      doseFormula: isAdult ? '5 – 10 ml/kg (Người lớn: 250 – 500 ml) trong 1–2 giờ' : '5 – 10 ml/kg truyền trong 1–2 giờ',
      calculatedDose: isAdult
        ? `250 – 500 ml (theo CN: ${hclMinMl} – ${hclMaxMl} ml)`
        : `${hclMinMl} – ${hclMaxMl} ml trong 1–2 giờ`,
      thresholdMet: !!(patient.currentHctPercent && patient.currentHctPercent <= 35) || !!patient.massiveBleeding || !!(patient.massiveBleeding && patient.currentHctPercent && patient.currentHctPercent <= 40),
      targetClinical: 'Cải thiện huyết động, nâng Hct ổn định (PNCT ≥ 35%; Thalassemia duy trì 25–30%).',
      precautions: 'Song song truyền điện giải / CPT 10 ml/kg/h trong lúc chờ máu. Xác định nhóm máu và định chéo tại giường.'
    },
    {
      id: 'whole_blood',
      productName: 'Máu Toàn Phần Mới (< 7 ngày)',
      indication: 'Dùng khi mất máu ồ ạt hoặc không có sẵn khối hồng cầu lắng.',
      doseFormula: isAdult ? '10 – 20 ml/kg (Người lớn: 500 – 1000 ml) trong 1–2 giờ' : '10 – 20 ml/kg trong 1–2 giờ',
      calculatedDose: isAdult ? `500 – 1.000 ml (theo CN: ${wbMinMl} – ${wbMaxMl} ml)` : `${wbMinMl} – ${wbMaxMl} ml`,
      thresholdMet: !!patient.massiveBleeding,
      targetClinical: 'Bù đồng thời hồng cầu và thể tích tuần hoàn.',
      precautions: 'Ưu tiên Hồng cầu lắng hơn Máu toàn phần để giảm nguy cơ quá tải tuần hoàn.'
    },
    {
      id: 'ffp',
      productName: 'Huyết Tương Tươi Đông Lạnh (FFP)',
      indication: 'Rối loạn đông máu nặng (PT > 2 lần bình thường hoặc INR > 1,5) kèm ≥ 1 tiêu chuẩn: Đang xuất huyết nặng | Chỉ định chọc màng phổi/màng bụng | Truyền máu ≥ 1/2 thể tích máu.',
      doseFormula: isAdult ? '10 – 20 ml/kg/2–4h (Người lớn: 300 – 500 ml TTM 2–4 giờ)' : '10 – 20 ml/kg TTM trong 2–4 giờ',
      calculatedDose: isAdult ? `300 – 500 ml TTM 2–4h (theo CN: ${ffpMinMl} – ${ffpMaxMl} ml)` : `${ffpMinMl} – ${ffpMaxMl} ml TTM 2–4 giờ`,
      thresholdMet: !!(patient.inrValue && patient.inrValue > 1.5),
      targetClinical: 'Điều chỉnh rối loạn đông máu nặng trước nội soi cầm máu / thủ thuật.',
      precautions: 'Truyền ngay sau rã đông; theo dõi dấu hiệu quá tải thể tích.'
    },
    {
      id: 'cryo',
      productName: 'Kết Tủa Lạnh (Cryoprecipitate)',
      indication: 'Đang xuất huyết nặng kèm Fibrinogen máu < 1,0 g/L.',
      doseFormula: isAdult ? 'Người lớn: 5 – 10 túi TTM 2–4 giờ (1 túi chứa 150 mg Fibrinogen)' : '1 túi / 6 kg (1 túi chứa 150 mg Fibrinogen)',
      calculatedDose: isAdult ? `5 – 10 túi TTM 2–4 giờ (theo CN: ${cryoBags} túi)` : `${cryoBags} túi kết tủa lạnh`,
      thresholdMet: !!(patient.fibrinogenGL && patient.fibrinogenGL < 1.0),
      targetClinical: 'Nâng Fibrinogen máu ≥ 1,0 g/L.',
      precautions: 'Truyền nhanh bằng bộ dây truyền máu mới.'
    },
    {
      id: 'platelets',
      productName: 'Khối Tiểu Cầu (Gạn Tách / Pool Lọc Bạch Cầu)',
      indication: 'TC < 50 G/L kèm đang xuất huyết nặng hoặc chọc màng phổi/bụng; HOẶC TC < 5 G/L (xem xét theo ca: trước phẫu thuật, thủ thuật xâm lấn, đang dùng chống đông).',
      doseFormula: isAdult
        ? '1 đơn vị gạn tách 250–300 ml (≥ 3,0×10¹¹) hoặc 1 đơn vị pool lọc BC 250 ml (có thể dùng pool 150 ml ≥ 1,4×10¹¹)'
        : '1 đơn vị điều chế từ 250 ml MTP (≥ 0,35×10¹¹)/5 kg (không vượt quá liều người lớn; ưu tiên pool 40/80/120 ml)',
      calculatedDose: isAdult
        ? '1 đơn vị KTC gạn tách 250–300 ml hoặc 1 đv pool lọc BC 250 ml'
        : `${pltPacks} đv từ 250 ml MTP (không vượt liều người lớn)`,
      thresholdMet: !!(patient.plateletsCount && (patient.plateletsCount < 5000 || (patient.massiveBleeding && patient.plateletsCount < 50000))),
      targetClinical: 'Mục tiêu là KIỂM SOÁT CHẢY MÁU (đánh giá sau 1h và/hoặc 24h, tính CCI), không nhằm đưa TC về bình thường.',
      precautions: 'Truyền ngay khi nhận chế phẩm qua bộ dây truyền máu mới, KHÔNG làm ấm; truyền trong 30–60 phút (không quá 4 giờ/đơn vị).'
    },
    {
      id: 'ppi_omeprazole',
      productName: 'Thuốc Ức Chế Bơm Proton (Omeprazol / Pantoprazol / Esomeprazol)',
      indication: 'Xuất huyết tiêu hóa trên nặng hoặc nghi ngờ viêm loét dạ dày – tá tràng (Mục 4.1.3 & Phụ lục 12).',
      doseFormula: isAdult ? 'Omeprazol 40 mg × 2 lần/ngày TTM (hoặc Pantoprazol, Esomeprazol)' : 'Omeprazol 1 mg/kg × 2 lần/ngày TTM',
      calculatedDose: isAdult ? '40 mg × 2 lần/ngày truyền tĩnh mạch' : `${Math.round(effectiveWeightKg)} mg × 2 lần/ngày truyền tĩnh mạch`,
      thresholdMet: !!patient.massiveBleeding,
      targetClinical: 'Ổn định cục máu đông niêm mạc dạ dày – tá tràng.',
      precautions: 'Ngưng ăn uống đường miệng; tránh đặt ống thông dạ dày (nếu XHTH ồ ạt chỉ đặt qua đường MIỆNG). Hội chẩn nội soi cầm máu → thất bại xem xét DSA nút mạch hoặc phẫu thuật.'
    },
    {
      id: 'vitamin_k1',
      productName: 'Vitamin K1 (Phytomenadione) — Cập Nhật Liều Tối Đa 2026',
      indication: 'Xuất huyết nặng có rối loạn đông máu hoặc tổn thương gan nặng / suy gan cấp (Mục 4.1.3 & 4.6.3).',
      doseFormula: '1 mg/kg/ngày tiêm TM chậm (TỐI ĐA 10 mg/ngày; Người lớn 10 mg/ngày) × 3 ngày',
      calculatedDose: isAdult ? '10 mg/ngày tiêm TM chậm × 3 ngày' : `${Math.min(10, Math.round(effectiveWeightKg))} mg/ngày tiêm TM chậm × 3 ngày`,
      thresholdMet: !!(patient.liverEnzymesAST_ALT && patient.liverEnzymesAST_ALT >= 400) || !!(patient.inrValue && patient.inrValue > 1.5),
      targetClinical: 'Phục hồi tổng hợp các yếu tố đông máu phụ thuộc Vitamin K tại gan.',
      precautions: 'Tiêm tĩnh mạch chậm; tuyệt đối không tiêm bắp. (QĐ 3848/2026 giới hạn tối đa 10 mg/ngày).'
    }
  ];

  return items;
}

/**
 * Tính liều bù Albumin theo Mục 3.4.1.3 (Trẻ em) & Mục 3.4.2 (Người lớn) — QĐ 3848/QĐ-BYT (2026)
 */
export function calculateAlbuminDose(
  effectiveWeightKg: number,
  currentAlbuminGDl: number = 2.0,
  targetAlbuminGDl: number = 3.5,
  ageYears: number = 10
): {
  albuminGrams: number;
  vials20Percent50ml: number;
  preparation5Percent: string;
  preparation10Percent: string;
  infusionRateMlH: string;
  indicationNotes: string;
} {
  const isAdult = ageYears >= 16;
  const diff = Math.max(0, targetAlbuminGDl - currentAlbuminGDl);

  // Trẻ em: [Albumin đích - hiện tại] x (0.8 x CN); Người lớn: 1 g/kg trong 4-6h
  const childGrams = diff > 0 ? Math.round(diff * 0.8 * effectiveWeightKg * 10) / 10 : 0;
  const adultGrams = Math.round(1 * effectiveWeightKg * 10) / 10;
  const albuminGrams = isAdult ? adultGrams : childGrams;
  const vials20Percent50ml = albuminGrams > 0 ? Math.max(1, Math.ceil(albuminGrams / 10)) : 0;

  const minRateMlH = Math.round(5 * effectiveWeightKg);
  const maxRateMlH = Math.round(20 * effectiveWeightKg);

  return {
    albuminGrams,
    vials20Percent50ml,
    preparation5Percent: `Pha Albumin 5%: 1 lọ Albumin 20% 50ml + 150ml NaCl 0,9% = 200ml (Cần ${vials20Percent50ml} lọ 20% 50ml)`,
    preparation10Percent: `Pha Albumin 10% (chuẩn TE QĐ 3848): 1 lọ Albumin 20% 50ml + 50ml NaCl 0,9% = 100ml (Cần ${vials20Percent50ml} lọ 20% 50ml)`,
    infusionRateMlH: isAdult
      ? `Người lớn: Truyền ${adultGrams} g (1 g/kg) Albumin 10–20% tĩnh mạch trong 4 – 6 giờ`
      : `Trẻ em: ${minRateMlH} – ${maxRateMlH} ml/giờ (5 – 20 ml/kg/h tùy huyết động; KHÔNG phối hợp cùng CPT)`,
    indicationNotes: isAdult
      ? 'Mục 3.4.2 QĐ 3848/BYT (2026): Xem xét Albumin 10–20% (1 g/kg trong 4–6h) khi Albumin máu ≤ 2,5 g/dL kèm suy gan nặng/suy thận/ARDS HOẶC tổng CPT ≥ 20–30 ml/kg mà huyết động chưa ổn định. Albumin 20% chỉ dùng khi đang sốc nặng và theo dõi sát quá tải.'
      : 'Mục 3.4.1.3 QĐ 3848/BYT (2026): Chỉ định Albumin 10% khi Albumin < 2,5 g/dL, ARDS, hoặc tổng CPT ≥ 40–60 ml/kg còn sốc. LƯU Ý BẮT BUỘC: Dùng Albumin 10% KHÔNG phối hợp cùng CPT; kiểm tra lại Albumin máu sau 4–6 giờ.'
  };
}

/**
 * Tính phác đồ N-Acetylcysteine (NAC) theo Bảng 3 Mốc Cân Nặng (Mục 4.6.3 — QĐ 3848/QĐ-BYT 2026)
 */
export function calculateNACProtocol(
  patient: DenguePatientInput,
  effectiveWeightKg: number
): NACProtocolResult {
  const astAlt = patient.liverEnzymesAST_ALT || 0;
  const isSevere = astAlt >= 1000;
  const isModerate = astAlt >= 400 && astAlt < 1000;

  const p1Mg = Math.round(150 * effectiveWeightKg);
  const p2Mg = Math.round(50 * effectiveWeightKg);
  const p3Mg = Math.round(100 * effectiveWeightKg);
  const p4DailyMg = Math.round(100 * effectiveWeightKg);

  let weightTierLabel = '';
  let vol1 = 200;
  let vol2 = 500;
  let vol3 = 1000;

  if (effectiveWeightKg <= 20) {
    weightTierLabel = 'Nhóm cân nặng 5 – 20 kg (Pha theo ml/kg)';
    vol1 = Math.round(3 * effectiveWeightKg);
    vol2 = Math.round(7 * effectiveWeightKg);
    vol3 = Math.round(14 * effectiveWeightKg);
  } else if (effectiveWeightKg <= 40) {
    weightTierLabel = 'Nhóm cân nặng 21 – 40 kg (100 / 250 / 500 ml)';
    vol1 = 100;
    vol2 = 250;
    vol3 = 500;
  } else {
    weightTierLabel = 'Nhóm cân nặng ≥ 41 kg (200 / 500 / 1000 ml)';
    vol1 = 200;
    vol2 = 500;
    vol3 = 1000;
  }

  const diluentChoice = 'Nước cất, NaCl 0,45% hoặc Dextrose 5%';

  const phases: NACDosingPhase[] = [
    {
      phase: 1,
      phaseName: 'Liều bắt đầu (Trong 1 giờ)',
      doseMgKg: 150,
      infusionTimeHours: 1,
      diluent: `${vol1} ml (${diluentChoice})`,
      totalMg: p1Mg,
      pumpRateMlH: `${vol1} ml/giờ trong 1 giờ`
    },
    {
      phase: 2,
      phaseName: 'Liều thứ hai (Trong 4 giờ)',
      doseMgKg: 50,
      infusionTimeHours: 4,
      diluent: `${vol2} ml (${diluentChoice})`,
      totalMg: p2Mg,
      pumpRateMlH: `${Math.round((vol2 / 4) * 10) / 10} ml/giờ trong 4 giờ`
    },
    {
      phase: 3,
      phaseName: 'Liều thứ ba (Trong 16 giờ)',
      doseMgKg: 100,
      infusionTimeHours: 16,
      diluent: `${vol3} ml (${diluentChoice})`,
      totalMg: p3Mg,
      pumpRateMlH: `${Math.round((vol3 / 16) * 10) / 10} ml/giờ trong 16 giờ`
    },
    {
      phase: 4,
      phaseName: 'Duy trì tiếp theo (48 – 72 giờ)',
      doseMgKg: 100, // 100 mg/kg/ngày theo Mục 4.6.3 QĐ 3848
      infusionTimeHours: 48,
      diluent: 'Truyền tĩnh mạch liên tục (100 mg/kg/ngày)',
      totalMg: p4DailyMg,
      pumpRateMlH: `${p4DailyMg} mg/ngày (~${Math.round((p4DailyMg / 24) * 10) / 10} mg/giờ) trong 48–72 giờ`
    }
  ];

  return {
    indicated: isSevere || isModerate,
    severityLevel: isSevere ? 'acute_liver_failure' : isModerate ? 'severe_hepatitis' : 'normal',
    astAltVal: astAlt,
    weightTierLabel,
    summary: isSevere
      ? `AST/ALT ${astAlt} U/L: Tổn thương gan nặng / Suy gan cấp (Mục 4.6.3 QĐ 3848/2026). TRÁNH Ringer Lactat & Paracetamol; dùng NaCl 0,9% hoặc Ringer acetat; cân nhắc NAC tĩnh mạch (${weightTierLabel}).`
      : isModerate
      ? `AST/ALT ${astAlt} U/L: Tổn thương gan mức trung bình (400 – <1000 U/L). Nhập viện, TRÁNH Ringer Lactat & Paracetamol; ưu tiên NaCl 0,9% hoặc Ringer acetat.`
      : `Men gan trong giới hạn theo dõi (${weightTierLabel} nếu cần NAC).`,
    phases,
    precautions: [
      'Dung môi pha loãng NAC chuẩn QĐ 3848/2026: Nước cất, NaCl 0,45% hoặc Dextrose 5% (không dùng NaCl 0,9% để pha bảng 3 mức).',
      'Khi suy gan cấp không do ngộ độc paracetamol có thể dùng liều 100 mg/kg/ngày TTM trực tiếp.',
      'Phối hợp Vitamin K1 tối đa 10 mg/ngày × 3 ngày, Lactulose + Rifaximin nếu có bệnh não gan; theo dõi NH3, Lactat, đường huyết, đông máu mỗi 4–6 giờ.',
      'Xem xét CVVHDF khi suy đa cơ quan / thất bại nội khoa; Thay huyết tương thể tích cao nếu thất bại CVVHDF hoặc diễn tiến nhanh.'
    ]
  };
}

/**
 * Tính toán Gói Điều Trị ABCD Phân Tầng Trẻ Em (Mục 4.4.1) & Người Lớn (Mục 4.4.2) — QĐ 3848/QĐ-BYT (2026)
 */
export function calculateABCSChecklist(
  patient: DenguePatientInput,
  effectiveWeightKg: number
): ABCSChecklist {
  const isAdult = patient.ageYears >= 16;
  const hclDose = isAdult
    ? `250 – 500 ml (theo CN: ${Math.round(5 * effectiveWeightKg)} – ${Math.round(10 * effectiveWeightKg)} ml)`
    : `${Math.round(5 * effectiveWeightKg)} – ${Math.round(10 * effectiveWeightKg)} ml`;

  if (isAdult) {
    // Mục 4.4.2 — Ở người lớn (Cập nhật mới BICAR-ICU & ADA 2025 trong QĐ 3848/BYT 2026)
    return {
      protocolLabel: 'Phác đồ ABCD Người Lớn (≥ 16T — Mục 4.4.2 QĐ 3848/BYT 2026)',
      acidosis: {
        title: 'A — Toan Chuyển Hóa Nặng (BICAR-ICU)',
        criteria: 'pH < 7,2 và HCO3⁻ < 10 mmol/L kèm Tổn thương thận cấp (AKI)',
        action: 'Natri Bicarbonat 4,2% liều 125 – 250 ml (62,5 – 125 mmol) truyền TM trong 30 phút. Kiểm tra lại khí máu sau truyền, mục tiêu pH ≥ 7,3; tổng liều KHÔNG quá 1.000 ml (500 mmol)/24 giờ. Đồng thời đảm bảo thông khí và điều trị sốc.'
      },
      bleeding: {
        title: 'B — Xuất Huyết Nặng & Ẩn (Phụ lục 12)',
        criteria: 'Hct ≤ 35% hoặc giảm > 20% kèm sốc, HOẶC Hct ≤ 40% đang xuất huyết ồ ạt',
        action: `Truyền Hồng cầu lắng ${hclDose} trong 1–2 giờ song song điện giải/CPT. FFP 300–500 ml nếu PT > 2 lần hoặc INR > 1,5; Kết tủa lạnh 5–10 túi nếu Fibrinogen < 1 g/L; Vitamin K1 10 mg/ngày × 3 ngày; Omeprazol 40 mg × 2 lần/ngày TTM.`
      },
      calcium: {
        title: 'C — Hạ Calci Máu (Người Lớn)',
        criteria: 'Calci ion hóa < 1,0 mmol/L hoặc có triệu chứng hạ calci',
        action: 'Calci Clorid 10% liều 10 – 20 ml (1 – 2 g) pha loãng trong Glucose 5% hoặc NaCl 0,9% 10–20 ml, tiêm TM chậm trên 10 phút, theo dõi thoát mạch (có thể thay bằng Calci Gluconat 10% 20 – 30 ml).'
      },
      sugar: {
        title: 'D — Hạ Đường Huyết (ADA 2025)',
        criteria: 'Đường huyết < 70 mg/dL (< 3,9 mmol/L)',
        action: 'Truyền nhanh Glucose 10% hoặc 30% liều 15 – 25 g glucose, kiểm tra lại đường huyết sau 15 phút, sau đó truyền duy trì glucose; mục tiêu đường huyết 140 – 180 mg/dL (7,8 – 10 mmol/L).'
      },
      hyponatremia: {
        title: 'Na⁺ — Hạ Natri Máu Nặng (Mục 4.4.2)',
        criteria: 'Natri máu < 125 mmol/L kèm rối loạn tri giác',
        action: 'NaCl 3% TTM tốc độ tăng Natri máu 1 – 2 mmol/L/giờ trong 1–2 giờ đầu hoặc tới khi cải thiện triệu chứng thần kinh. KHÔNG tăng quá 10 – 12 mmol/L/24 giờ (≤ 8 mmol/L/24h nếu nguy cơ cao hủy myelin do thẩm thấu).'
      }
    };
  }

  // Mục 4.4.1 — Ở trẻ em (< 16T — QĐ 3848/BYT 2026)
  const bicarbMl = Math.round(2 * effectiveWeightKg);
  const calciumMin = Math.min(5, Math.max(0.5, Math.round(0.1 * effectiveWeightKg * 10) / 10));
  const calciumMax = Math.min(5, Math.max(1, Math.round(0.2 * effectiveWeightKg * 10) / 10));
  const dexMin = Math.round(1 * effectiveWeightKg);
  const dexMax = Math.round(2 * effectiveWeightKg);
  const nacl3Ml = Math.round(4 * effectiveWeightKg);

  return {
    protocolLabel: 'Phác đồ ABCD Trẻ Em (< 16T — Mục 4.4.1 QĐ 3848/BYT 2026)',
    acidosis: {
      title: 'A — Toan Chuyển Hóa (Trẻ Em)',
      criteria: 'pH < 7,35 và/hoặc HCO3⁻ < 17 mmol/L',
      action: `Natri Bicarbonat 4,2% liều 2 ml/kg (${bicarbMl} ml) tiêm tĩnh mạch chậm. Không truyền chung đường dây với Calci hay thuốc vận mạch.`
    },
    bleeding: {
      title: 'B — Xuất Huyết Nặng & Ẩn (Phụ lục 12)',
      criteria: 'Hct ≤ 35% hoặc giảm > 20% kèm sốc, HOẶC Hct ≤ 40% đang xuất huyết ồ ạt',
      action: `Truyền Hồng cầu lắng 5 – 10 ml/kg (${hclDose}) trong 1–2 giờ song song CPT 10 ml/kg/h. FFP 10–20 ml/kg nếu PT > 2 lần hoặc INR > 1,5; Vitamin K1 ${Math.min(10, Math.round(effectiveWeightKg))} mg/ngày (tối đa 10 mg) × 3 ngày; Omeprazol ${Math.round(effectiveWeightKg)} mg × 2 lần/ngày TTM.`
    },
    calcium: {
      title: 'C — Hạ Calci Máu (Trẻ Em)',
      criteria: 'Calci ion hóa < 1,0 mmol/L',
      action: `Calci Clorid 10% liều 0,1 – 0,2 ml/kg (tối đa 2 – 5 ml/liều): Lấy ${calciumMin} – ${calciumMax} ml pha loãng trong 10 – 20 ml Dextrose 5%, tiêm TM chậm 5 – 10 phút trên monitor.`
    },
    sugar: {
      title: 'D — Hạ Đường Huyết (Trẻ Em)',
      criteria: 'Đường huyết < 40 mg/dL (< 2,2 mmol/L)',
      action: patient.ageYears < 1
        ? `Trẻ < 1 tuổi: Dextrose 10% liều 2 ml/kg (${dexMax} ml) tiêm tĩnh mạch chậm.`
        : `Dextrose 30% liều 1 – 2 ml/kg (${dexMin} – ${dexMax} ml) tiêm tĩnh mạch chậm, kiểm tra lại đường huyết và duy trì.`
    },
    hyponatremia: {
      title: 'Na⁺ — Hạ Natri Máu Nặng (Mục 4.4.1)',
      criteria: 'Natri máu < 125 mmol/L kèm rối loạn tri giác',
      action: `Natri Clorid 3% liều 4 ml/kg (${nacl3Ml} ml) truyền tĩnh mạch trong 30 phút, lặp lại khi cần và theo dõi điện giải đồ.`
    }
  };
}

/**
 * Phân tích và quyết định nhánh xử trí lâm sàng theo QĐ 3848/QĐ-BYT (2026)
 */
export function calculateBranchDecision(
  patient: DenguePatientInput,
  effectiveWeightKg: number
): BranchDecisionResult {
  const isAdult = patient.ageYears >= 16;
  const currentHct = patient.currentHctPercent;
  const baselineHct = patient.baselineHctPercent || (isAdult ? (patient.gender === 'male' ? 43 : 38) : 38);
  const response = patient.clinicalResponse || 'good';
  const lowPI = patient.perfusionIndex !== undefined && patient.perfusionIndex < 0.7;
  const highCRT = patient.crtSeconds !== undefined && patient.crtSeconds >= 3;
  const narrowPP25 = patient.pulsePressureMmHg !== undefined && patient.pulsePressureMmHg <= 25;

  // 1. Nhánh Xuất Huyết Mất Máu Cấp (Phụ lục 12)
  const isBleedingSuspicion =
    patient.massiveBleeding ||
    (currentHct !== undefined && (currentHct <= 35 || (baselineHct - currentHct) / baselineHct > 0.2));

  if (isBleedingSuspicion && (patient.severity === 'shock' || patient.severity === 'severe_shock' || response === 'refractory' || response === 'worsened')) {
    return {
      branchType: 'blood',
      title: 'NHÁNH XỬ TRÍ XUẤT HUYẾT NẶNG & MẤT MÁU CẤP (Phụ Lục 12 — QĐ 3848/2026)',
      recommendedFluid: 'Hồng Cầu Lắng 5–10 ml/kg (ưu tiên) + Song song điện giải / CPT 10 ml/kg/h',
      rateMlKgH: 10,
      durationHours: 2,
      reasoning: `Người bệnh sốc không cải thiện kèm Hct thấp (${currentHct ?? '< 35'}%) hoặc xuất huyết ồ ạt. Cần ngưng ăn uống, lập 2 đường truyền, truyền HCL khẩn và hội chẩn nội soi cầm máu (DSA/phẫu thuật nếu thất bại).`,
      warnings: [
        'Tránh đặt ống thông dạ dày (nếu XHTH ồ ạt chỉ đặt qua đường MIỆNG).',
        'Omeprazol TTM (TE 1 mg/kg × 2/ngày; NL 40 mg × 2/ngày) + Vitamin K1 tối đa 10 mg/ngày × 3 ngày.',
        'Điều chỉnh rối loạn đông máu (FFP khi PT > 2 lần / INR > 1,5; Kết tủa lạnh khi Fibrinogen < 1 g/L).'
      ]
    };
  }

  // 2. Nhánh SXHD Có DHCB + chi lạnh/CRT ≥ 3s/PI < 0.7 + hiệu áp ≤ 25 mmHg -> XỬ TRÍ NHƯ SỐC (Mục 3.2.1.4)
  if (patient.severity === 'warning_signs' && (narrowPP25 || (lowPI && highCRT))) {
    return {
      branchType: 'cpt',
      title: 'CẢNH BÁO TIỀN SỐC / NÂNG BẬC XỬ TRÍ NHƯ SỐC SXHD (Mục 3.2.1.4 — QĐ 3848/2026)',
      recommendedFluid: isAdult
        ? 'Chống sốc theo Phụ lục 9 với liều đầu CPT 10–15 ml/kg/h x 1 giờ'
        : 'Đánh giá ngay Sốc SXHD: RL/NaCl 0,9% 10–20 ml/kg/h (xem Phụ lục 3 & 6)',
      rateMlKgH: isAdult ? 15 : 20,
      durationHours: 1,
      reasoning: `Theo Mục 3.2.1.4 QĐ 3848/BYT (2026): SXHD cảnh báo kèm giảm tưới máu (PI ${patient.perfusionIndex ?? '< 0,7'} / CRT ${patient.crtSeconds ?? '≥ 3'}s) và/hoặc hiệu áp ≤ 25 mmHg (${patient.pulsePressureMmHg ?? '≤ 25'} mmHg) phải điều trị ngay như Sốc SXHD!`,
      warnings: [
        'Chuyển ngay phân độ trên CDSS sang "Sốc SXHD" để tính chính xác bảng cọc dịch chống sốc.',
        'Theo dõi DHST, CRT/PI mỗi 15–30 phút và Hct mỗi 1 giờ.'
      ]
    };
  }

  // 3. Nhánh DHCB diễn tiến xấu vào sốc (Phụ lục 3, 4, 5)
  if (patient.severity === 'warning_signs' && (response === 'refractory' || response === 'worsened')) {
    if (isAdult) {
      return {
        branchType: 'cpt',
        title: 'NGƯỜI LỚN DHCB VÀO SỐC: LIỀU ĐẦU LÀ CAO PHÂN TỬ 10–15 ML/KG/H (Phụ Lục 5 & 9)',
        recommendedFluid: 'Cao Phân Tử (ưu tiên Dextran 40/70 hoặc Gelatin): 10 – 15 ml/kg/h × 1 giờ',
        rateMlKgH: 15,
        durationHours: 1,
        reasoning: 'Mục 3.2.2.2 & Phụ lục 5 (QĐ 3848/BYT 2026): Người lớn DHCB đang truyền dịch mà xuất hiện sốc (chi lạnh, CRT > 3s hoặc PI < 0,7, mạch nhanh nhẹ, HA kẹt/tụt, Hct tăng) → chống sốc theo Phụ lục 9 với liều đầu là CPT 10–15 ml/kg/h.',
        warnings: [
          'Điều trị đồng thời gói ABCD (toan máu, xuất huyết, hạ Ca++, hạ đường huyết).',
          'Đo lại Hct và đánh giá lâm sàng/PI sau 1 giờ.'
        ]
      };
    } else {
      const hasSevereLiver = !!(patient.liverEnzymesAST_ALT && patient.liverEnzymesAST_ALT >= 1000);
      return {
        branchType: 'cpt',
        title: 'TRẺ EM / THIẾU NIÊN DHCB VÀO SỐC & HCT TĂNG (Phụ Lục 3 & 4)',
        recommendedFluid: hasSevereLiver
          ? 'Tổng dịch ≤ 60 ml/kg: Điện giải 10–20 ml/kg/h | Tổng dịch > 60 ml/kg + Tổn thương gan nặng: ALBUMIN 10% (10–20 ml/kg/h × 1h)'
          : 'Tổng dịch ≤ 60 ml/kg: Điện giải 10–20 ml/kg/h × 1h | Tổng dịch > 60 ml/kg: CPT 10–20 ml/kg/h × 1h',
        rateMlKgH: 15,
        durationHours: 1,
        reasoning: 'Mục 3.2.1.4 & Phụ lục 3–4 (QĐ 3848/BYT 2026): Nếu sốc + Hct tăng khi đang truyền DHCB: Tổng dịch ≤ 60 ml/kg → tăng điện giải 10–20 ml/kg/h × 1h; Tổng dịch > 60 ml/kg → dùng Albumin 10% nếu có tổn thương gan nặng, hoặc CPT 10–20 ml/kg/h × 1h nếu không tổn thương gan nặng.',
        warnings: [
          'Xử trí đồng thời gói ABCD và chuyển sang lưu đồ Sốc SXHD (Phụ lục 6 / 7).',
          'Theo dõi DHST, CRT/PI mỗi 15–30 phút.'
        ]
      };
    }
  }

  // 4. Nhánh Thất thoát huyết tương nặng → CPT (Phụ lục 6, 7, 9)
  const isHctHigh = currentHct !== undefined && currentHct >= 40;
  if ((isHctHigh || response === 'refractory') && patient.severity !== 'warning_signs') {
    const cptRate = isAdult ? 15 : 20;
    return {
      branchType: 'cpt',
      title: 'NHÁNH CAO PHÂN TỬ NẤC THANG (CPT ESCALATION — Phụ Lục 6, 7, 9)',
      recommendedFluid: isAdult
        ? 'Cao Phân Tử (ưu tiên Dextran 40/70 hoặc Gelatin): 10 – 15 ml/kg/h × 1 giờ'
        : 'Cao Phân Tử (ưu tiên Dextran 40/70 hoặc Gelatin): 10 – 20 ml/kg/h × 1 giờ',
      rateMlKgH: cptRate,
      durationHours: 1,
      reasoning: `Không cải thiện lâm sàng với Hct còn cao (${currentHct ?? '≥ 40'}%). Chuyển Cao phân tử để kéo dịch vào lòng mạch. Theo WHO (2025) & QĐ 3848/BYT: ưu tiên Dextran hoặc Gelatin, hạn chế HES.`,
      warnings: [
        'Đo lại Hct tại giường và PI/CRT sau 1 giờ truyền CPT.',
        'Nếu tổng dịch đã bù ≥ 40–60 ml/kg còn sốc → kích hoạt Sốc thất bại bù dịch (POCUS IVC / CVP / Albumin / Vận mạch).'
      ]
    };
  }

  // 5. Nhánh Sốc thất bại bù dịch (Phụ lục 8 & 10)
  if (response === 'refractory' || response === 'worsened' || patient.ivcStatus === 'distended') {
    return {
      branchType: 'refractory_shock',
      title: 'LƯU ĐỒ SỐC THẤT BẠI BÙ DỊCH (Phụ Lục 8 & 10 — QĐ 3848/2026)',
      recommendedFluid: 'Hội chẩn + Gói ABCD + Đo CVP / POCUS IVC + PLR/Test CPT 5 ml/kg/30ph + Albumin/Vận mạch',
      rateMlKgH: 5,
      durationHours: 0.5,
      reasoning: `Sốc kéo dài hoặc không đáp ứng bù dịch. Sử dụng phân nhánh 3 mức CVP/POCUS (< 10: bù CPT/Albumin; 10–15: PLR/Test CPT xem PI tăng ≥ 10%; > 15: Adrenalin/Noradrenalin hoặc Dobutamin nếu phù phổi).`,
      warnings: [
        'Hội chẩn khoa / bệnh viện / tuyến trên và cân nhắc đặt NKQ thở máy (ưu tiên Ketamin).',
        'Kiểm tra đầy đủ gói ABCD theo tuổi (Mục 4.4.1 / 4.4.2).'
      ]
    };
  }

  // Mặc định: Phác đồ chuẩn 2026
  const fluidInfo = resolveCrystalloidFluid(patient);
  return {
    branchType: 'standard',
    title: 'PHÁC ĐỒ BÙ DỊCH CHUẨN THEO QĐ 3848/QĐ-BYT (08/12/2026)',
    recommendedFluid: fluidInfo.isContraindicatedRL
      ? `${fluidInfo.name} (Tránh Ringer Lactat)`
      : `${fluidInfo.name} hoặc NaCl 0.9%`,
    rateMlKgH: patient.severity === 'warning_signs' ? 6 : (isAdult ? 15 : 20),
    durationHours: patient.severity === 'warning_signs' ? 2 : 1,
    reasoning: fluidInfo.reason || `Bù dịch tinh thể giảm bậc theo đúng sơ đồ ${patient.severity === 'warning_signs' ? (isAdult ? 'Phụ lục 5' : 'Phụ lục 3–4') : (isAdult ? 'Phụ lục 9–10' : 'Phụ lục 6–8')} QĐ 3848/QĐ-BYT (2026), kết hợp theo dõi độ ấm chi, CRT/PI, Hct và nước tiểu.`,
    warnings: [
      'Đo lại Hct, độ ấm chi, CRT/PI và sinh hiệu trước mỗi lần đổi tốc độ dịch.',
      'Duy trì nước tiểu ≥ 0,5 – 1 ml/kg/giờ (tính theo CN hiệu chỉnh nếu thừa cân/béo phì).'
    ]
  };
}

/**
 * Tổng hợp toàn bộ Kế Hoạch Điều Trị CDSS SXHD Dengue Toàn Diện (QĐ 3848/QĐ-BYT ngày 08/12/2026)
 */
export function generateDengueCDSSPlan(
  patient: DenguePatientInput,
  customDurations?: Record<number, number>,
  customRates?: Record<number, number>
): DengueCDSSPlan {
  const ageGroup = classifyAgeGroup(patient.ageYears);
  const weightResult = calculateWeightAdjustment(
    patient.ageYears,
    patient.gender,
    patient.actualWeightKg,
    patient.heightCm,
    patient.isPregnant3rdTrimester
  );
  const effectiveWeight = weightResult.adjustedWeightKg;

  const { rows, totalVolumeMl, totalDurationHours, fluidInfo } = calculateFluidSchedule(
    patient,
    effectiveWeight,
    customDurations,
    customRates
  );

  const colloidPlan = calculateColloidSchedule(patient, effectiveWeight, 'dextran40', customDurations, customRates);
  const piInterpretation = interpretPerfusionIndex(patient.perfusionIndex);
  const pocusInterpretation = interpretPocusIvc(patient.ivcStatus);
  const outpatientOralPlan = calculateOutpatientOralPlan(patient, effectiveWeight);
  const specialPopulationDirectives = evaluateSpecialPopulations(patient, weightResult);

  // Ánh xạ CVP / POCUS vào cấu hình huyết động mặc định
  let defaultCvpTier: 'low' | 'mid' | 'high' = 'mid';
  if (patient.ivcStatus === 'collapsed' || (patient.cvpValue !== undefined && patient.cvpValue < 10)) {
    defaultCvpTier = 'low';
  } else if (patient.ivcStatus === 'distended' || (patient.cvpValue !== undefined && patient.cvpValue > 15)) {
    defaultCvpTier = 'high';
  }

  const defaultHemodynamic: HemodynamicProfile = {
    cvpLevel: defaultCvpTier === 'high' ? 'high' : 'low_normal',
    cvpTier: defaultCvpTier,
    cardiacContractility: 'normal',
    vascularTone: 'normal',
    isOverloaded: patient.ivcStatus === 'distended'
  };
  const vasopressorDecision = evaluateVasopressorAlgorithm(defaultHemodynamic, effectiveWeight, patient.ageYears);

  const { dopamin, noradrenalin, dobutamin, adrenalin } = calculateVasopressorDoses(effectiveWeight, patient.ageYears);
  const bloodProducts = calculateBloodProducts(patient, effectiveWeight);
  const nacProtocol = calculateNACProtocol(patient, effectiveWeight);
  const abcsChecklist = calculateABCSChecklist(patient, effectiveWeight);
  const branchDecision = calculateBranchDecision(patient, effectiveWeight);

  // Sinh danh sách Cảnh Báo An Toàn Lâm Sàng (QĐ 3848/QĐ-BYT 2026)
  const alerts: CDSSAlertItem[] = [];

  if (patient.severity === 'severe_shock') {
    alerts.push({
      id: 'alert_severe_shock_cpr',
      level: 'danger',
      title: 'SỐC SXHD NẶNG — KIỂM TRA NGAY MẠCH TRUNG TÂM TRƯỚC BÙ DỊCH (Mục 3.4)',
      message: 'Đánh giá ngay đường thở, nhịp thở và mạch trung tâm (cảnh/bẹn; cánh tay ở nhũ nhi). Nếu KHÔNG có mạch trung tâm → tiến hành Hồi sinh tim phổi (CPR) ngay! Nếu còn mạch: bơm TM nhanh 15–20 ml/kg trong 15 phút.',
      ruleCode: 'SEVERE_SHOCK_CPR_CHECK_2026'
    });
  } else if (patient.severity === 'shock') {
    alerts.push({
      id: 'alert_shock',
      level: 'warning',
      title: 'SỐC SXHD — THEO DÕI DHST, CRT/PI MỖI 15–30 PHÚT & HCT SAU 1 GIỜ',
      message: `Tải nhanh ${ageGroup === 'adult' ? '15' : '20'} ml/kg/h trong giờ đầu (trẻ em tụt HA nặng: 20 ml/kg/30 phút). Đánh giá lại lâm sàng, PI/CRT và Hct tại giường ngay sau 1 giờ.`,
      ruleCode: 'SHOCK_RESUS_1H'
    });
  }

  // Cảnh báo nâng bậc DHCB -> Sốc khi hiệu áp <= 25 mmHg hoặc PI < 0.7 (Mục 3.2.1.4)
  if (patient.severity === 'warning_signs' && (
    (patient.pulsePressureMmHg !== undefined && patient.pulsePressureMmHg <= 25) ||
    (patient.perfusionIndex !== undefined && patient.perfusionIndex < 0.7)
  )) {
    alerts.push({
      id: 'alert_dhcb_escalate_shock',
      level: 'danger',
      title: 'DHCB KÈM GIẢM TƯỚI MÁU (PI < 0,7) HOẶC HIỆU ÁP ≤ 25 mmHg — XỬ TRÍ NHƯ SỐC SXHD',
      message: 'Theo Mục 3.2.1.4 QĐ 3848/BYT (2026): SXHD cảnh báo có chi lạnh, CRT ≥ 3s hoặc PI < 0,7, lừ đừ/vật vã, HA còn bình thường nhưng hiệu áp ≤ 25 mmHg phải xử trí ngay theo phác đồ Sốc SXHD.',
      ruleCode: 'DHCB_PP25_ESCALATION_2026'
    });
  }

  if (piInterpretation && (piInterpretation.category === 'shock' || piInterpretation.category === 'severe_shock')) {
    alerts.push({
      id: 'alert_pi_critical',
      level: 'danger',
      title: `CHỈ SỐ TƯỚI MÁU NGOẠI BIÊN PI = ${piInterpretation.value}% — ${piInterpretation.label.toUpperCase()}`,
      message: `${piInterpretation.action} (Phụ lục 14 QĐ 3848/BYT 2026).`,
      ruleCode: 'PI_LOW_2026'
    });
  }

  if (patient.ivcStatus === 'distended') {
    alerts.push({
      id: 'alert_pocus_overload',
      level: 'danger',
      title: 'SIÊU ÂM POCUS IVC CĂNG PHỒNG (XẸP < 20%) — CẢNH BÁO DƯ DỊCH / QUÁ TẢI',
      message: 'Mục 3.3.1.4 & Phụ lục 13 QĐ 3848/BYT (2026): IVC giãn to căng phồng cả 2 thì hô hấp. NGƯNG DỊCH ngay, xem xét Dobutamin 5–10 µg/kg/phút (nếu phù phổi) hoặc Adrenalin/Noradrenalin (nếu còn sốc).',
      ruleCode: 'POCUS_IVC_DISTENDED_2026'
    });
  }

  if (weightResult.isObese) {
    alerts.push({
      id: 'alert_obese',
      level: 'danger',
      title: patient.isPregnant3rdTrimester
        ? 'PHỤ NỮ MANG THAI 3 THÁNG CUỐI — DÙNG CÂN NẶNG HIỆU CHỈNH'
        : (patient.ageYears >= 16 ? 'NGƯỜI LỚN THỪA CÂN / BÉO PHÌ (BMI ≥ 25) — PHỤ LỤC 11' : 'TRẺ EM THỪA CÂN / BÉO PHÌ — CÂN NẶNG HIỆU CHỈNH CDC 2014'),
      message: weightResult.warningText || `Áp dụng Cân nặng hiệu chỉnh ${effectiveWeight} kg để phòng quá tải dịch và đánh giá lại bằng POCUS IVC / CVP sau giờ đầu.`,
      ruleCode: 'OBESE_ADJUSTED_WEIGHT_PL11'
    });
  }

  if (patient.comorbidities?.ckd) {
    alerts.push({
      id: 'alert_ckd_cap',
      level: 'danger',
      title: 'BỆNH THẬN MẠN (CKD): GIỚI HẠN TỐC ĐỘ BÙ DỊCH TỐI ĐA 5 – 7 ML/KG/GIỜ (Mục 5.7.3)',
      message: 'Người bệnh CKD có nguy cơ AKI tăng 3–5 lần và rất dễ phù phổi cấp. Bù dịch tối đa 5–7 ml/kg/giờ (giảm hơn nếu CKD 4–5), tránh HES và thuốc độc thận, chỉnh liều mọi thuốc theo eGFR.',
      ruleCode: 'CKD_FLUID_CAP_2026'
    });
  }

  if (patient.comorbidities?.diabetes) {
    alerts.push({
      id: 'alert_diabetes_meds',
      level: 'warning',
      title: 'ĐÁI THÁO ĐƯỜNG: NGƯNG METFORMIN & SGLT2i NGAY KHI NHẬP VIỆN (Mục 5.7.1)',
      message: 'Tạm ngưng Metformin (toan lactic) và SGLT2i (DKA đường huyết bình thường). Chuyển Insulin đích ICU 140–180 mg/dL (ADA 2025), ngoài ICU 140–200 mg/dL; ưu tiên Ringer lactat, tránh Dextrose 5% trừ khi hạ đường huyết.',
      ruleCode: 'DIABETES_MANAGEMENT_2026'
    });
  }

  if (patient.comorbidities?.heartDisease) {
    alerts.push({
      id: 'alert_heart_disease',
      level: 'danger',
      title: 'BỆNH TIM MẠCH MẠN: DÙNG PLR / TEST DỊCH 5 ML/KG + POCUS IVC (Mục 5.7.2)',
      message: 'Chẹn beta làm che lấp mạch nhanh bù trừ; dễ phù phổi cấp khi bù dịch và khi tái hấp thu. Dùng Dobutamin nếu EF < 30%, tránh Noradrenalin đơn thuần.',
      ruleCode: 'HEART_DISEASE_2026'
    });
  }

  if (patient.comorbidities?.thalassemia) {
    alerts.push({
      id: 'alert_thalassemia',
      level: 'warning',
      title: 'THIẾU MÁU TAN MÁU / THALASSEMIA: TRUYỀN MÁU SỚM DUY TRÌ HCT 25–30% (Mục 5.5)',
      message: 'Hct nền thấp; chọn NaCl 0,9% hoặc Ringer acetat; truyền máu sớm khi Hct < 30% sau bù dịch chống sốc và theo dõi sát men tim, chức năng gan.',
      ruleCode: 'THALASSEMIA_2026'
    });
  }

  if (patient.ageYears >= 60) {
    alerts.push({
      id: 'alert_elderly',
      level: 'warning',
      title: 'NGƯỜI CAO TUỔI (≥ 60 TUỔI): TỬ VONG CAO 3–5×, NGƯNG ASPIRIN/NSAID/CLOPIDOGREL (Mục 5.3)',
      message: 'Triệu chứng thường không điển hình, nhịp tim không tăng bù trừ khi tụt HA. Theo dõi phù phổi mỗi 2–4 giờ và chỉnh liều thuốc theo eGFR.',
      ruleCode: 'ELDERLY_2026'
    });
  }

  if (patient.serumAlbuminGDl !== undefined && patient.serumAlbuminGDl <= 2.5) {
    alerts.push({
      id: 'alert_low_albumin',
      level: 'danger',
      title: `ALBUMIN MÁU THẤP (${patient.serumAlbuminGDl} g/dL ≤ 2,5 g/dL) — CÂN NHẮC BÙ ALBUMIN`,
      message: ageGroup === 'adult'
        ? 'Người lớn có Albumin ≤ 2,5 g/dL: xem xét Albumin 10–20% liều 1 g/kg trong 4–6h khi sốc nặng, suy gan/thận, ARDS hoặc tổng CPT ≥ 20–30 ml/kg.'
        : 'Trẻ em có Albumin < 2,5 g/dL: chỉ định truyền Albumin 10% (5–20 ml/kg/h; KHÔNG phối hợp cùng CPT) nếu sốc kéo dài/ARDS.',
      ruleCode: 'LOW_ALBUMIN_2026'
    });
  }

  if (colloidPlan.isOverLimit) {
    alerts.push({
      id: 'alert_colloid_limit',
      level: 'danger',
      title: `CẢNH BÁO TỔNG LIỀU CAO PHÂN TỬ ĐẠT ${colloidPlan.totalColloidMlPerKg} ML/KG`,
      message: `Tổng lượng CPT dự kiến vượt ngưỡng ${ageGroup === 'adult' ? '30' : '60'} ml/kg. WHO (2025) & QĐ 3848 cảnh báo nguy cơ AKI và RLĐM; cân nhắc đo CVP/POCUS và chuyển Albumin (không phối hợp Albumin 10% cùng CPT).`,
      ruleCode: 'COLLOID_SAFETY_LIMIT'
    });
  }

  if (branchDecision.branchType === 'blood') {
    alerts.push({
      id: 'alert_bleeding',
      level: 'danger',
      title: 'BÁO ĐỘNG ĐỎ: XUẤT HUYẾT NẶNG / MẤT MÁU CẤP (Phụ lục 12)',
      message: 'Hct giảm thấp/nhanh hoặc đang xuất huyết ồ ạt kèm sốc. Khẩn trương truyền Hồng cầu lắng 5–10 ml/kg song song CPT 10 ml/kg/h và hội chẩn nội soi cầm máu.',
      ruleCode: 'OCCULT_BLEEDING_ALERT'
    });
  } else if (branchDecision.branchType === 'cpt') {
    alerts.push({
      id: 'alert_cpt_escalation',
      level: 'danger',
      title: 'BÁO ĐỘNG: CẦN NÂNG BẬC CAO PHÂN TỬ / XỬ TRÍ SỐC',
      message: branchDecision.recommendedFluid,
      ruleCode: 'CPT_ESCALATION_ALERT'
    });
  }

  if (patient.liverEnzymesAST_ALT && patient.liverEnzymesAST_ALT >= 400 && patient.liverEnzymesAST_ALT < 1000) {
    alerts.push({
      id: 'alert_liver_moderate',
      level: 'warning',
      title: 'TỔN THƯƠNG GAN TRUNG BÌNH (AST/ALT 400 – <1000 U/L): TRÁNH RINGER LACTAT & PARACETAMOL',
      message: `Men gan ${patient.liverEnzymesAST_ALT} U/L (Mục 4.6.3 QĐ 3848/2026). Chuyển sang NaCl 0,9% hoặc Ringer acetat; tránh thuốc độc gan; nếu cần CPT xem xét Albumin 5–10%.`,
      ruleCode: 'LIVER_INJURY_MODERATE'
    });
  }

  if (nacProtocol.indicated && nacProtocol.severityLevel === 'acute_liver_failure') {
    alerts.push({
      id: 'alert_liver_failure',
      level: 'danger',
      title: 'TỔN THƯƠNG GAN NẶNG / SUY GAN CẤP (AST/ALT ≥ 1000 U/L) — PHÁC ĐỒ NAC 3 BẬC',
      message: `Mục 4.6.3 QĐ 3848/2026: TRÁNH Ringer Lactat & Paracetamol; ưu tiên Ringer acetat / NaCl 0,9%, Albumin 5–10%, Vitamin K1 (max 10 mg/ngày) và cân nhắc truyền tĩnh mạch NAC (${nacProtocol.weightTierLabel}).`,
      ruleCode: 'ACUTE_LIVER_FAILURE_ALERT'
    });
  }

  // Cảnh báo thời gian truyền dịch theo QĐ 3848/QĐ-BYT (2026): thường không quá 24 – 48 giờ
  if (totalDurationHours > 48) {
    alerts.push({
      id: 'alert_prolonged_fluid_48h',
      level: 'danger',
      title: 'TỔNG THỜI GIAN TRUYỀN DỊCH VƯỢT QUÁ 48 GIỜ (NGUY CƠ QUÁ TẢI CẤP)',
      message: 'Theo QĐ 3848/BYT (2026): Thời gian truyền dịch thông thường không quá 24 – 48 giờ (và không cần bù dịch sau hết sốc 24 giờ). Rà soát ngay POCUS IVC, ran phổi và tiêu chuẩn ngưng dịch.',
      ruleCode: 'FLUID_OVERLOAD_RISK_48H'
    });
  } else if (totalDurationHours > 24 && patient.severity !== 'severe_shock') {
    alerts.push({
      id: 'alert_monitor_fluid_24h',
      level: 'info',
      title: 'THỜI GIAN TRUYỀN DỊCH > 24 GIỜ — RÀ SOÁT TIÊU CHUẨN NGƯNG DỊCH',
      message: 'QĐ 3848/BYT (2026): Thường xem xét ngưng dịch sau 24 – 48 giờ (đặc biệt sau hết sốc 24 giờ khi chi ấm, CRT < 2s, PI bình thường, Hct ổn định và tiểu ≥ 0,5 ml/kg/h).',
      ruleCode: 'FLUID_MONITOR_24H'
    });
  }

  if (patient.dayOfIllness && patient.dayOfIllness >= 6) {
    alerts.push({
      id: 'alert_reabsorption_phase',
      level: 'warning',
      title: `NGÀY THỨ ${patient.dayOfIllness} CỦA BỆNH — GIAI ĐOẠN HỒI PHỤC & TÁI HẤP THU DỊCH`,
      message: 'Dịch từ khoang kẽ đang tái hấp thu mạnh về lòng mạch (Hct giảm pha loãng sinh lý). Giảm/ngưng truyền dịch kịp thời khi huyết động ổn định để ngăn phù phổi cấp; cân nhắc Furosemid liều thấp 0,5 mg/kg vào N7 nếu quá tải không sốc.',
      ruleCode: 'REABSORPTION_PHASE_DAY6_7'
    });
  }

  // Tạo nội dung Export cho Bệnh Án (SOAP Plan — QĐ 3848/QĐ-BYT 2026)
  const dateStr = new Date().toLocaleDateString('vi-VN');
  const timeNowStr = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const severityLabel = patient.severity === 'warning_signs'
    ? 'SXHD có Dấu hiệu cảnh báo'
    : patient.severity === 'shock'
    ? 'Sốc SXHD'
    : 'Sốc SXHD nặng';

  const soapLines = [
    `--- KẾ HOẠCH ĐIỀU TRỊ SXHD DENGUE (QĐ 3848/QĐ-BYT ngày 08/12/2026) [${dateStr} ${timeNowStr}] ---`,
    `Bệnh nhân: ${patient.ageYears} tuổi | Giới: ${patient.gender === 'male' ? 'Nam' : 'Nữ'}${patient.dayOfIllness ? ` | Ngày bệnh: N${patient.dayOfIllness}` : ''} | Phân độ: ${severityLabel}`,
    `Cân nặng thực: ${patient.actualWeightKg} kg | Chuẩn/IBW: ${weightResult.standardWeightKg} kg | Cân nặng tính dịch: ${effectiveWeight} kg${weightResult.isObese ? ' (ĐÃ HIỆU CHỈNH — Phụ lục 11)' : ''}`,
    ...(patient.currentHctPercent !== undefined || piInterpretation || patient.ivcStatus !== 'unknown'
      ? [`Thông số theo dõi: ${[
          patient.currentHctPercent !== undefined ? `Hct ${patient.currentHctPercent}%` : '',
          piInterpretation ? `PI ${piInterpretation.value}% (${piInterpretation.label})` : '',
          patient.crtSeconds !== undefined ? `CRT ${patient.crtSeconds}s` : '',
          patient.pulsePressureMmHg !== undefined ? `Hiệu áp ${patient.pulsePressureMmHg} mmHg` : '',
          patient.ivcStatus && patient.ivcStatus !== 'unknown' ? pocusInterpretation.label : ''
        ].filter(Boolean).join(' | ')}`]
      : []),
    ...(specialPopulationDirectives.length > 0
      ? [`Đối tượng đặc biệt / Bệnh nền: ${specialPopulationDirectives.map(d => `${d.title} (${d.badge})`).join('; ')}`]
      : []),
    `\n1. NHÁNH XỬ TRÍ LÂM SÀNG: ${branchDecision.title}`,
    `  • Hướng xử trí: ${branchDecision.recommendedFluid}`,
    `  • Lý luận: ${branchDecision.reasoning}`,
    `\n2. BẢNG CỌC DỊCH ĐIỀU TRỊ (${fluidInfo.name} — Tổng ${totalVolumeMl} ml / ${totalDurationHours}h):`,
    ...rows.map(r => `  • Cữ ${r.stepIndex}: ${r.timeWindow} | Máy: ${r.pumpRateMlH} ml/h (VTBI ${r.totalMl} ml, KVO ${r.kvoRateMlH} ml/h) | ${r.rateMlKgH} ml/kg/h (${r.dropsPerMin} giọt/ph) | Treo thêm ${r.bottlesToHang} chai 500ml`),
    `\n3. PHÁC ĐỒ CAO PHÂN TỬ (CPT — WHO 2025: ưu tiên Dextran/Gelatin, hạn chế HES):`,
    `  • Loại dịch: ${colloidPlan.colloidName} | Ngưỡng cân nhắc Albumin: ${colloidPlan.safeLimitVolumeMl} ml`,
    ...colloidPlan.rows.map(r => `    - Cữ ${r.stepIndex} (${r.fluidName}): ${r.timeWindow} | ${r.pumpRateMlH} ml/h (${r.rateMlKgH} ml/kg/h) | VTBI ${r.stepVolumeMl} ml | Tích lũy CPT: ${r.cumulativeColloidMlPerKg} ml/kg`),
    `\n4. HỒI SỨC HUYẾT ĐỘNG 3 NHÁNH CVP/POCUS & BƠM TIÊM ĐIỆN 50ML (Phụ lục 8 & 10):`,
    `  • CVP < 10 / POCUS thiếu dịch: CPT hoặc Albumin (TE: Albumin 10% không phối hợp CPT; NL: Albumin 10–20% 1 g/kg trong 4–6h).`,
    `  • CVP 10–15: PLR hoặc Test CPT 5 ml/kg/30ph (${vasopressorDecision.fluidTestMl} ml) — đáp ứng nếu CO hoặc PI tăng ≥ 10%.`,
    `  • CVP > 15 / POCUS dư dịch: Sốc → Adrenalin (pha ${adrenalin.totalMg} mg/50ml, 0,05–1 µg/kg/ph) hoặc Noradrenalin (pha ${noradrenalin.totalMg} mg/50ml, ${ageGroup === 'adult' ? '0,05–2' : '0,05–1'} µg/kg/ph); Phù phổi → Ngưng dịch + Dobutamin (pha ${dobutamin.totalMg} mg/50ml, 5–10 µg/kg/ph).`,
    `\n5. GÓI ABCD (${abcsChecklist.protocolLabel}) & CHẾ PHẨM MÁU (Phụ lục 12):`,
    `  • A (Toan máu): ${abcsChecklist.acidosis.action}`,
    `  • B (Xuất huyết): ${abcsChecklist.bleeding.action}`,
    `  • C (Calci): ${abcsChecklist.calcium.action}`,
    `  • D (Đường huyết): ${abcsChecklist.sugar.action}`,
    ...(abcsChecklist.hyponatremia ? [`  • Na+ (Hạ Natri nặng): ${abcsChecklist.hyponatremia.action}`] : []),
    ...(nacProtocol.indicated ? [`  • Suy gan cấp / NAC (${nacProtocol.weightTierLabel}): 150 mg/kg (1h) → 50 mg/kg (4h) → 100 mg/kg (16h) → duy trì 100 mg/kg/ngày (48–72h). Tránh RL & Paracetamol.`] : []),
    `\n6. TIÊU CHUẨN NGƯNG DỊCH (Mục 3.4.1.4) & XUẤT VIỆN (Mục 3.5):`,
    ...DENGUE_DISCONTINUATION_CHECKLIST.map(c => `  • ${c}`),
    `  • Xuất viện đủ 6 tiêu chí: ${DENGUE_DISCHARGE_CRITERIA.join(' | ')}`
  ];

  // Tạo Mẫu Giấy Tóm Tắt Điều Trị SXHD Kèm Giấy Chuyển Tuyến (Phụ lục 15 — QĐ 3848/QĐ-BYT 2026)
  const firstStep = rows[0];
  const referralLines = [
    `================================================================`,
    `GIẤY TÓM TẮT ĐIỀU TRỊ SỐT XUẤT HUYẾT DENGUE KÈM GIẤY CHUYỂN TUYẾN`,
    `(Phụ lục 15 — Ban hành kèm theo QĐ 3848/QĐ-BYT ngày 08/12/2026)`,
    `================================================================`,
    `Ngày giờ tóm tắt : ${timeNowStr}, ${dateStr}`,
    `Họ tên người bệnh: ..............................................`,
    `Tuổi / Giới      : ${patient.ageYears} tuổi / ${patient.gender === 'male' ? 'Nam' : 'Nữ'} | Ngày bệnh: ${patient.dayOfIllness ? `Ngày ${patient.dayOfIllness}` : '-'}`,
    `Cân nặng thực    : ${patient.actualWeightKg} kg | Chiều cao: ${patient.heightCm ? `${patient.heightCm} cm` : '-'} | CN tính dịch: ${effectiveWeight} kg${weightResult.isObese ? ' (Hiệu chỉnh PL 11)' : ''}`,
    `Chẩn đoán phân độ: ${severityLabel}`,
    `----------------------------------------------------------------`,
    `[I. LÂM SÀNG TẠI THỜI ĐIỂM CHUYỂN]`,
    `  - Độ ấm chi, CRT / PI : ${[
      patient.crtSeconds !== undefined ? `CRT ${patient.crtSeconds} giây` : 'CRT: -',
      piInterpretation ? `PI ${piInterpretation.value}% (${piInterpretation.label})` : 'PI: -'
    ].join(' | ')}`,
    `  - Mạch (l/ph)         : ...... l/ph   | HA (mmHg): ...... / ......${patient.pulsePressureMmHg !== undefined ? ` (Hiệu áp ${patient.pulsePressureMmHg} mmHg)` : ''}`,
    `  - Nhịp thở (l/ph)     : ...... l/ph   | SpO2 (%): ...... %`,
    `  - Nước tiểu (ml)      : ...... ml/h`,
    `  - CVP / Siêu âm POCUS : ${patient.cvpValue !== undefined ? `CVP ${patient.cvpValue} cmH2O` : 'CVP: -'} | ${pocusInterpretation.label}`,
    `----------------------------------------------------------------`,
    `[II. XÉT NGHIỆM]`,
    `  - Hct (%)             : ${patient.currentHctPercent !== undefined ? `${patient.currentHctPercent}%` : '-'} (Nền: ${patient.baselineHctPercent ?? '-'}%)`,
    `  - Lactat (mmol/L)     : -`,
    `  - Khác                : ${[
      patient.plateletsCount !== undefined ? `Tiểu cầu ${patient.plateletsCount.toLocaleString('vi-VN')}/mm³` : '',
      patient.liverEnzymesAST_ALT !== undefined ? `AST/ALT ${patient.liverEnzymesAST_ALT} U/L` : '',
      patient.inrValue !== undefined ? `INR ${patient.inrValue}` : '',
      patient.fibrinogenGL !== undefined ? `Fibrinogen ${patient.fibrinogenGL} g/L` : '',
      patient.serumAlbuminGDl !== undefined ? `Albumin ${patient.serumAlbuminGDl} g/dL` : ''
    ].filter(Boolean).join(' | ') || '-'}`,
    `----------------------------------------------------------------`,
    `[III. XỬ TRÍ ĐÃ & ĐANG THỰC HIỆN]`,
    `  - Hỗ trợ hô hấp       : Thở oxy gọng mũi 2–6 L/phút (hoặc NCPAP / NKQ nếu suy hô hấp)`,
    `  - Dịch truyền         : ${fluidInfo.name} — Cữ hiện tại: ${firstStep ? `${firstStep.rateMlKgH} ml/kg/h (${firstStep.pumpRateMlH} ml/h, VTBI ${firstStep.totalMl} ml)` : '-'} | Tổng kế hoạch: ${totalVolumeMl} ml/${totalDurationHours}h`,
    `  - Máu / Chế phẩm máu  : ${patient.massiveBleeding ? `Chỉ định HCL ${Math.round(5 * effectiveWeight)}–${Math.round(10 * effectiveWeight)} ml` : '-'}`,
    `  - Khác (Vận mạch/Thuốc): ${specialPopulationDirectives.length > 0 ? specialPopulationDirectives.map(d => d.title).join(', ') : '-'}`,
    `----------------------------------------------------------------`,
    `LƯU Ý AN TOÀN CHUYỂN VIỆN (PHỤ LỤC 15 QĐ 3848/BYT):`,
    `  • Hạn chế chuyển tuyến khi người bệnh đã vào sốc nặng; tăng cường hội chẩn tuyến trên.`,
    `  • Trước khi chuyển bắt buộc ổn định huyết động, duy trì đường truyền tĩnh mạch chắc chắn, chuẩn bị đủ phương tiện cấp cứu cơ bản và tiếp tục cấp cứu trên đường vận chuyển.`
  ];

  return {
    patient,
    ageGroup,
    weightResult,
    fluidRows: rows,
    totalVolumeMl,
    totalDurationHours,
    fluidInfo,
    colloidPlan,
    vasopressorDopamin: dopamin,
    vasopressorNoradrenalin: noradrenalin,
    vasopressorDobutamin: dobutamin,
    vasopressorAdrenalin: adrenalin,
    vasopressorDecision,
    bloodProducts,
    nacProtocol,
    branchDecision,
    abcsChecklist,
    piInterpretation,
    pocusInterpretation,
    outpatientOralPlan,
    specialPopulationDirectives,
    alerts,
    nursingInstructions: DENGUE_NURSING_CHECKLIST,
    discontinuationChecklist: DENGUE_DISCONTINUATION_CHECKLIST,
    soapExportText: soapLines.join('\n'),
    referralSummaryText: referralLines.join('\n'),
    createdAt: new Date().toISOString()
  };
}
