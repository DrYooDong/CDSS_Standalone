/**
 * CliniPortal CDSS — Dengue UI Workstation & Interactive Controller v4.0
 * Path: dengue/dengue-ui.ts
 * Standard: Clinical Precision, Ultra-Responsive (Desktop / Tablet / Mobile), Icon-First, Zero-Pill Discipline
 * Comprehensive Management Suite conforming 100% to BYT QĐ 3848/QĐ-BYT (08/12/2026)
 */

import {
  DenguePatientInput,
  DengueCDSSPlan,
  Gender,
  DengueSeverity,
  ColloidType,
  HemodynamicProfile,
  DengueComorbidities
} from '../cdss-types';

import {
  generateDengueCDSSPlan,
  calculateAlbuminDose,
  calculateColloidSchedule,
  evaluateVasopressorAlgorithm,
  calculatePumpRateFromDose,
  calculateDoseFromPumpRate
} from './dengue-engine';

import {
  DENGUE_FLUID_TEMPLATES,
  DENGUE_REFRACTORY_SCENARIOS,
  CDC_STANDARD_WEIGHT,
  ADULT_SHOCK_HEIGHTS,
  ADULT_SHOCK_WEIGHTS,
  getAdultShockCell,
  DENGUE_COLLOID_METADATA,
  DENGUE_DE_ESCALATION_CHECKLIST,
  DENGUE_DISCONTINUATION_CHECKLIST,
  DENGUE_RETURN_WARNING_SIGNS,
  DENGUE_ADMISSION_CRITERIA,
  DENGUE_DISCHARGE_CRITERIA,
  DENGUE_PI_REFERENCE,
  DENGUE_POCUS_IVC_TABLE,
  DENGUE_SPECIAL_POPULATIONS_REF
} from './dengue-data';

export type WorkspaceMode =
  | 'stage_triage'
  | 'stage_fluids'
  | 'stage_icu'
  | 'stage_monitoring';

export type FluidSubMode = 'crystalloid' | 'colloid';
export type IcuSubTab = 'hemodynamics' | 'bleeding' | 'metabolic_liver' | 'resp_organs';
export type MonitoringSubTab = 'flowsheet' | 'nursing' | 'referral';

export interface BedsideTimelineEntry {
  id: string;
  time: string;
  limbCrtPi: string;
  pulse: string;
  bp: string;
  respRate: string;
  urineMl: string;
  spo2: string;
  cvpOrPocus: string;
  hct: number | null;
  lactate: string;
  respSupport: string;
  fluidOrder: string;
  bloodOrder: string;
  note: string;
}

const TIMELINE_STORAGE_KEY = 'cdss_dengue_bedside_timeline_v1';

interface ClinicalSampleCase {
  id: string;
  category: 'protocol' | 'refractory' | 'special';
  icon: string;
  label: string;
  tag: string;
  isDanger?: boolean;
  input: {
    ageYears: number;
    gender: Gender;
    actualWeightKg: number;
    heightCm?: number;
    dayOfIllness?: number;
    isPregnant3rdTrimester?: boolean;
    severity: DengueSeverity;
    clinicalResponse?: string;
    currentHctPercent?: number;
    baselineHctPercent?: number;
    massiveBleeding?: boolean;
    liverEnzymesAST_ALT?: number;
    plateletsCount?: number;
    cvpValue?: number;
    perfusionIndex?: number;
    crtSeconds?: number;
    pulsePressureMmHg?: number;
    ivcStatus?: 'unknown' | 'collapsed' | 'normal' | 'distended';
    serumAlbuminGDl?: number;
    comorbidities?: DengueComorbidities;
    preferredFluid?: 'auto' | 'ringer_lactate' | 'ringer_acetate' | 'nacl_09';
  };
  clinicalHighlight: string;
}

const CLINICAL_SAMPLE_CASES: ClinicalSampleCase[] = [
  // =========================================================================
  // NHÓM 1: PHÁC ĐỒ CHUẨN THEO PHÂN ĐỘ & NHÓM TUỔI (MỤC 3.2 – 3.4 · PL 3–10)
  // =========================================================================
  {
    id: 'pl3-child-dhcb',
    category: 'protocol',
    icon: 'fa-solid fa-child',
    label: 'PL 3 · Trẻ em DHCB (8T · 26kg)',
    tag: 'Mục 3.2.1 · PL 3',
    input: {
      ageYears: 8,
      gender: 'male',
      actualWeightKg: 26,
      dayOfIllness: 4,
      severity: 'warning_signs',
      clinicalResponse: 'good',
      currentHctPercent: 42,
      baselineHctPercent: 36,
      perfusionIndex: 1.8,
      crtSeconds: 2,
      ivcStatus: 'normal'
    },
    clinicalHighlight: 'Phụ lục 3 (Trẻ em < 13T DHCB): Truyền RL/RA/NaCl 0,9% nấc 6–7 (1–3h) → 5 (2–4h) → 3 (2–4h) → 1,5 ml/kg/h; theo dõi Hct, nước tiểu mỗi 4–6h.'
  },
  {
    id: 'pl3-child-early-shock',
    category: 'protocol',
    icon: 'fa-solid fa-heart-circle-exclamation',
    label: 'Mục 3.2.1 · Trẻ DHCB tiền sốc (Hiệu áp 25 · PI 0,6)',
    tag: 'Mới 2026 · PL 3',
    isDanger: true,
    input: {
      ageYears: 6,
      gender: 'female',
      actualWeightKg: 20,
      dayOfIllness: 4,
      severity: 'warning_signs',
      clinicalResponse: 'good',
      currentHctPercent: 44,
      baselineHctPercent: 36,
      perfusionIndex: 0.6,
      crtSeconds: 3.5,
      pulsePressureMmHg: 25,
      ivcStatus: 'collapsed'
    },
    clinicalHighlight: 'Quy tắc mới QĐ 3848 (Mục 3.2.1): DHCB kèm chi lạnh, CRT ≥ 3s hoặc PI < 0,7 và hiệu áp ≤ 25 mmHg phải xử trí NGAY như Sốc SXHD.'
  },
  {
    id: 'pl4-teen-dhcb',
    category: 'protocol',
    icon: 'fa-solid fa-user',
    label: 'PL 4 · Thiếu niên 13–15T DHCB (14T · 48kg)',
    tag: 'Mục 5.2.1 · PL 4',
    input: {
      ageYears: 14,
      gender: 'male',
      actualWeightKg: 48,
      heightCm: 162,
      dayOfIllness: 4,
      severity: 'warning_signs',
      clinicalResponse: 'good',
      currentHctPercent: 45,
      baselineHctPercent: 39,
      perfusionIndex: 1.6,
      crtSeconds: 2,
      ivcStatus: 'normal'
    },
    clinicalHighlight: 'Phụ lục 4 (Thiếu niên 13–15T DHCB): Bắt đầu 6–7 (1–3h) → 5 (2–4h) → 3 (2–4h) → 1,5 ml/kg/h (4–12h); theo dõi Hct mỗi 1–2h giai đoạn đầu.'
  },
  {
    id: 'pl5-adult-dhcb',
    category: 'protocol',
    icon: 'fa-solid fa-user-check',
    label: 'PL 5 · Người lớn ≥ 16T DHCB (28T · 58kg)',
    tag: 'Mục 3.2.2 · PL 5',
    input: {
      ageYears: 28,
      gender: 'male',
      actualWeightKg: 58,
      heightCm: 168,
      dayOfIllness: 4,
      severity: 'warning_signs',
      clinicalResponse: 'good',
      currentHctPercent: 48,
      baselineHctPercent: 43,
      perfusionIndex: 1.7,
      crtSeconds: 2,
      ivcStatus: 'normal'
    },
    clinicalHighlight: 'Phụ lục 5 (Người lớn DHCB): Truyền RL/RA/NaCl 0,9% 6 ml/kg/h (1–2h) → 3 ml/kg/h (2–4h) → 1,5 ml/kg/h (6–18h); ngưng dịch sau 24–48h.'
  },
  {
    id: 'pl6-child-shock',
    category: 'protocol',
    icon: 'fa-solid fa-bolt-lightning',
    label: 'PL 6 · Sốc SXHD Trẻ em (8T · 26kg)',
    tag: 'Mục 3.3.1 · PL 6',
    isDanger: true,
    input: {
      ageYears: 8,
      gender: 'male',
      actualWeightKg: 26,
      dayOfIllness: 5,
      severity: 'shock',
      clinicalResponse: 'good',
      currentHctPercent: 46,
      baselineHctPercent: 36,
      perfusionIndex: 0.65,
      crtSeconds: 3.5,
      pulsePressureMmHg: 20,
      ivcStatus: 'collapsed'
    },
    clinicalHighlight: 'Phụ lục 6 (Sốc SXHD trẻ em): Giờ đầu RL/NaCl 0,9% 20 ml/kg/h (hoặc 20 ml/kg/30p nếu tụt HA nặng) → cải thiện giảm 10 → 7 → 5 → 3 → 1,5 ml/kg/h.'
  },
  {
    id: 'pl7-teen-shock',
    category: 'protocol',
    icon: 'fa-solid fa-person-running',
    label: 'PL 7 · Sốc SXHD Thiếu niên (14T · 50kg)',
    tag: 'Mục 5.2.2 · PL 7',
    isDanger: true,
    input: {
      ageYears: 14,
      gender: 'male',
      actualWeightKg: 50,
      heightCm: 163,
      dayOfIllness: 5,
      severity: 'shock',
      clinicalResponse: 'good',
      currentHctPercent: 47,
      baselineHctPercent: 39,
      perfusionIndex: 0.6,
      crtSeconds: 3.5,
      pulsePressureMmHg: 20,
      ivcStatus: 'collapsed'
    },
    clinicalHighlight: 'Phụ lục 7 (Sốc thiếu niên 13–15T): Giờ đầu 20 ml/kg/h, sau đó giảm tốc như trẻ em nhưng thời gian duy trì mỗi bậc GIẢM 1/2 để tránh quá tải.'
  },
  {
    id: 'pl8-child-severe-shock',
    category: 'protocol',
    icon: 'fa-solid fa-kit-medical',
    label: 'PL 8 · Sốc nặng Trẻ em M=0 HA=0 (6T · 20kg)',
    tag: 'Mục 3.4.1 · PL 8',
    isDanger: true,
    input: {
      ageYears: 6,
      gender: 'female',
      actualWeightKg: 20,
      dayOfIllness: 5,
      severity: 'severe_shock',
      clinicalResponse: 'good',
      currentHctPercent: 48,
      baselineHctPercent: 36,
      perfusionIndex: 0.35,
      crtSeconds: 4.5,
      pulsePressureMmHg: 10,
      ivcStatus: 'collapsed'
    },
    clinicalHighlight: 'Phụ lục 8 (Sốc nặng trẻ em): Đánh giá mạch trung tâm (CPR nếu mất) → Bơm trực tiếp RL/NaCl 0,9% 20 ml/kg trong 15 phút, đánh giá lại ngay sau bolus.'
  },
  {
    id: 'pl9-adult-shock',
    category: 'protocol',
    icon: 'fa-solid fa-heart-pulse',
    label: 'PL 9 · Sốc SXHD Người lớn (32T · 62kg)',
    tag: 'Mục 3.3.2 · PL 9',
    isDanger: true,
    input: {
      ageYears: 32,
      gender: 'male',
      actualWeightKg: 62,
      heightCm: 170,
      dayOfIllness: 5,
      severity: 'shock',
      clinicalResponse: 'good',
      currentHctPercent: 51,
      baselineHctPercent: 43,
      perfusionIndex: 0.65,
      crtSeconds: 3.5,
      pulsePressureMmHg: 20,
      ivcStatus: 'collapsed'
    },
    clinicalHighlight: 'Phụ lục 9 (Sốc SXHD người lớn): Giờ đầu RL/NaCl 0,9% 15 ml/kg/h → cải thiện giảm 10 (2h) → 6 (2h) → 3 (5–7h) → 1,5 ml/kg/h (12h), ngưng sau 24h.'
  },
  {
    id: 'pl10-adult-severe-shock',
    category: 'protocol',
    icon: 'fa-solid fa-bolt',
    label: 'PL 10 · Sốc nặng Người lớn M=0 HA=0 (35T · 62kg)',
    tag: 'Mục 3.4.2 · PL 10',
    isDanger: true,
    input: {
      ageYears: 35,
      gender: 'female',
      actualWeightKg: 62,
      heightCm: 155,
      dayOfIllness: 5,
      severity: 'severe_shock',
      clinicalResponse: 'good',
      currentHctPercent: 49,
      baselineHctPercent: 38,
      perfusionIndex: 0.35,
      crtSeconds: 4.5,
      pulsePressureMmHg: 10,
      ivcStatus: 'collapsed'
    },
    clinicalHighlight: 'Phụ lục 10 (Sốc nặng người lớn): Kiểm tra mạch trung tâm → Bolus RL/NaCl 0,9% 15 ml/kg trong 15 phút (CN hiệu chỉnh 54 kg); chưa ổn chuyển CPT 15 ml/kg/h.'
  },

  // =========================================================================
  // NHÓM 2: SỐC TRƠ & BIẾN CHỨNG NẶNG (MỤC 3.3–3.4, MỤC 4 · PL 12)
  // =========================================================================
  {
    id: 'child-refractory-cpt',
    category: 'refractory',
    icon: 'fa-solid fa-arrow-trend-up',
    label: 'Mục 3.3 · Trơ tinh thể Hct ≥ 40% → Chuyển CPT (7T)',
    tag: 'WHO 2025 · PL 6',
    isDanger: true,
    input: {
      ageYears: 7,
      gender: 'male',
      actualWeightKg: 23,
      dayOfIllness: 5,
      severity: 'shock',
      clinicalResponse: 'refractory_hct_high',
      currentHctPercent: 48,
      baselineHctPercent: 37,
      perfusionIndex: 0.55,
      crtSeconds: 4,
      ivcStatus: 'collapsed'
    },
    clinicalHighlight: 'Sốc trơ tinh thể, Hct ≥ 40%: Chuyển CPT 10–20 ml/kg/h (WHO 2025 ưu tiên Dextran 40/70 hoặc Gelatin, hạn chế HES), sau đó giảm nấc 10 → 7 → 5 ml/kg/h.'
  },
  {
    id: 'adult-bleeding',
    category: 'refractory',
    icon: 'fa-solid fa-droplet',
    label: 'PL 12 · Xuất huyết tiêu hóa nặng / Hct tụt 26% (32T)',
    tag: 'Mục 4.1 · PL 12',
    isDanger: true,
    input: {
      ageYears: 32,
      gender: 'male',
      actualWeightKg: 58,
      heightCm: 170,
      dayOfIllness: 5,
      severity: 'shock',
      clinicalResponse: 'refractory_bleeding',
      currentHctPercent: 26,
      baselineHctPercent: 43,
      plateletsCount: 22000,
      massiveBleeding: true,
      perfusionIndex: 0.6,
      crtSeconds: 3.5,
      ivcStatus: 'collapsed'
    },
    clinicalHighlight: 'Xuất huyết tiêu hóa nặng / Hct ≤ 35% hoặc giảm > 20% (Mục 4.1 & PL 12): Truyền HCL 5–10 ml/kg + FFP/KT lạnh/TC nếu chỉ định + PPI TTM + Vit K1 10 mg/ngày.'
  },
  {
    id: 'refractory-cvp',
    category: 'refractory',
    icon: 'fa-solid fa-gauge-high',
    label: 'PL 10 · Sốc thất bại bù dịch · CVP 17 & Vận mạch (26T)',
    tag: 'Mục 3.4 · CVP > 15',
    isDanger: true,
    input: {
      ageYears: 26,
      gender: 'female',
      actualWeightKg: 48,
      heightCm: 158,
      dayOfIllness: 5,
      severity: 'severe_shock',
      clinicalResponse: 'refractory_shock_cvp',
      currentHctPercent: 39,
      baselineHctPercent: 38,
      cvpValue: 17,
      serumAlbuminGDl: 2.3,
      perfusionIndex: 0.45,
      crtSeconds: 4,
      ivcStatus: 'distended'
    },
    clinicalHighlight: 'Sốc thất bại bù dịch (≥ 40–60 ml/kg) + CVP > 15 cmH₂O / IVC căng: Ngưng nạp dịch nhanh, dùng Adrenalin / Noradrenalin / Dobutamin, xử trí gói ABCD.'
  },
  {
    id: 'reabsorption-overload',
    category: 'refractory',
    icon: 'fa-solid fa-lungs',
    label: 'Mục 4.3 · Dư dịch, Quá tải tuần hoàn Ngày 6 (22T)',
    tag: 'Mục 4.2–4.3 · N6',
    isDanger: true,
    input: {
      ageYears: 22,
      gender: 'male',
      actualWeightKg: 60,
      heightCm: 168,
      dayOfIllness: 6,
      severity: 'warning_signs',
      clinicalResponse: 'fluid_overload',
      currentHctPercent: 37,
      baselineHctPercent: 42,
      cvpValue: 16,
      perfusionIndex: 2.8,
      crtSeconds: 1.5,
      ivcStatus: 'distended'
    },
    clinicalHighlight: 'Dư dịch / Quá tải giai đoạn tái hấp thu N6–7 (Mục 4.3): Giảm hoặc ngưng truyền dịch, nằm đầu cao thở NCPAP, cân nhắc Dobutamin & Furosemid 0,5–1 mg/kg.'
  },
  {
    id: 'acute-liver',
    category: 'refractory',
    icon: 'fa-solid fa-triangle-exclamation',
    label: 'Mục 4.6 · Tổn thương gan nặng / Suy gan cấp AST 1650',
    tag: 'Mục 4.6 · NAC 3 mốc',
    isDanger: true,
    input: {
      ageYears: 42,
      gender: 'male',
      actualWeightKg: 64,
      heightCm: 170,
      dayOfIllness: 5,
      severity: 'warning_signs',
      clinicalResponse: 'liver_failure',
      liverEnzymesAST_ALT: 1650,
      currentHctPercent: 40,
      baselineHctPercent: 42,
      serumAlbuminGDl: 2.4,
      preferredFluid: 'ringer_acetate'
    },
    clinicalHighlight: 'Suy gan cấp AST/ALT ≥ 1000 U/L (Mục 4.6): Tránh RL & Paracetamol; dùng Ringer Acetat / NaCl 0,9%, Albumin khi cần và truyền NAC phác đồ 3 mốc (≥ 41 kg).'
  },

  // =========================================================================
  // NHÓM 3: ĐỐI TƯỢNG ĐẶC BIỆT & BỆNH NỀN (MỤC 5.1 – 5.7 · PL 11)
  // =========================================================================
  {
    id: 'infant-under-1y',
    category: 'special',
    icon: 'fa-solid fa-baby',
    label: 'Mục 5.1 · Trẻ nhũ nhi ≤ 12 tháng (8 tháng · 8,5kg)',
    tag: 'Mục 5.1 · Hct nền thấp',
    input: {
      ageYears: 0.7,
      gender: 'male',
      actualWeightKg: 8.5,
      dayOfIllness: 4,
      severity: 'warning_signs',
      clinicalResponse: 'good',
      currentHctPercent: 39,
      baselineHctPercent: 32,
      perfusionIndex: 1.3,
      crtSeconds: 2.5,
      ivcStatus: 'normal'
    },
    clinicalHighlight: 'Sơ sinh, nhũ nhi ≤ 12 tháng (Mục 5.1): Hct bình thường sinh lý thấp (30–35%), dễ dư dịch và khó đo CVP → ưu tiên siêu âm POCUS IVC thay CVP.'
  },
  {
    id: 'pregnant-3rd-trimester',
    category: 'special',
    icon: 'fa-solid fa-person-breastfeeding',
    label: 'Mục 5.4 · Phụ nữ mang thai 3 tháng cuối (28T · 58kg)',
    tag: 'Mục 5.4.2 · PNCT',
    input: {
      ageYears: 28,
      gender: 'female',
      actualWeightKg: 58,
      heightCm: 158,
      dayOfIllness: 4,
      isPregnant3rdTrimester: true,
      severity: 'shock',
      clinicalResponse: 'good',
      currentHctPercent: 41,
      baselineHctPercent: 33,
      perfusionIndex: 1.1,
      crtSeconds: 2.5,
      ivcStatus: 'collapsed'
    },
    clinicalHighlight: 'PNCT 3 tháng cuối (Mục 5.4.2): Chống sốc bằng CN hiệu chỉnh (từ CN lúc nhập viện), Hct tăng khi > 38–40%, duy trì TC > 50 G/L (sinh thường) / > 75 G/L (mổ).'
  },
  {
    id: 'thalassemia-special',
    category: 'special',
    icon: 'fa-solid fa-vial-circle-check',
    label: 'Mục 5.5 · Thiếu máu tan máu / Thalassemia (14T · 46kg)',
    tag: 'Mục 5.5 · Hct < 30%',
    input: {
      ageYears: 14,
      gender: 'male',
      actualWeightKg: 46,
      heightCm: 160,
      dayOfIllness: 4,
      severity: 'shock',
      clinicalResponse: 'good',
      currentHctPercent: 33,
      baselineHctPercent: 26,
      perfusionIndex: 0.8,
      crtSeconds: 3,
      ivcStatus: 'collapsed',
      comorbidities: { thalassemia: true },
      preferredFluid: 'ringer_acetate'
    },
    clinicalHighlight: 'Thiếu máu tan máu (Mục 5.5): Hct nền thấp (tăng ≥ 20% = cô đặc máu), dùng NaCl 0,9% hoặc Ringer Acetat, truyền máu sớm khi Hct < 30% sau bù dịch chống sốc.'
  },
  {
    id: 'child-obese-pl11',
    category: 'special',
    icon: 'fa-solid fa-weight-scale',
    label: 'Mục 5.6 · Trẻ thừa cân, béo phì (8T · 38kg → 26kg)',
    tag: 'PL 11 · CDC 2014',
    input: {
      ageYears: 8,
      gender: 'male',
      actualWeightKg: 38,
      dayOfIllness: 4,
      severity: 'warning_signs',
      clinicalResponse: 'good',
      currentHctPercent: 43,
      baselineHctPercent: 36,
      perfusionIndex: 1.6,
      crtSeconds: 2,
      ivcStatus: 'normal'
    },
    clinicalHighlight: 'Trẻ béo phì (Mục 5.6 & PL 11): Áp dụng Cân nặng hiệu chỉnh CDC 2014 (26 kg) cho dịch, thuốc và nước tiểu; đánh giá lại sau giờ đầu bằng POCUS IVC / CVP.'
  },
  {
    id: 'adult-obese-pl11',
    category: 'special',
    icon: 'fa-solid fa-weight-scale',
    label: 'Mục 5.6 · Người lớn béo phì sốc (BMI 27,5 · 75→67kg)',
    tag: 'PL 11 · BMI ≥ 25',
    input: {
      ageYears: 35,
      gender: 'male',
      actualWeightKg: 75,
      heightCm: 165,
      dayOfIllness: 5,
      severity: 'shock',
      clinicalResponse: 'good',
      currentHctPercent: 48,
      baselineHctPercent: 40,
      perfusionIndex: 0.65,
      crtSeconds: 3.5,
      ivcStatus: 'collapsed'
    },
    clinicalHighlight: 'Người lớn béo phì BMI ≥ 25 (Mục 5.6 & PL 11): Bắt buộc dùng CN hiệu chỉnh = IBW + 0,4 × (CN thực − IBW) = 67 kg; đặt thông tiểu sớm và đánh giá POCUS IVC.'
  },
  {
    id: 'elderly-dm-ckd',
    category: 'special',
    icon: 'fa-solid fa-person-cane',
    label: 'Mục 5.3 & 5.7 · Cao tuổi + ĐTĐ + Thận mạn CKD (68T)',
    tag: 'Mục 5.3, 5.7.1, 5.7.3',
    input: {
      ageYears: 68,
      gender: 'male',
      actualWeightKg: 62,
      heightCm: 166,
      dayOfIllness: 4,
      severity: 'warning_signs',
      clinicalResponse: 'good',
      currentHctPercent: 45,
      baselineHctPercent: 38,
      perfusionIndex: 1.3,
      crtSeconds: 2.5,
      ivcStatus: 'normal',
      comorbidities: { diabetes: true, ckd: true }
    },
    clinicalHighlight: 'Cao tuổi + ĐTĐ + CKD (Mục 5.3 & 5.7): Ngưng Metformin, SGLT2i, NSAID/Aspirin; bù dịch thận trọng tối đa 5–7 ml/kg/h, ưu tiên RL, đích đường huyết 140–180 mg/dL.'
  },
  {
    id: 'chronic-heart-disease',
    category: 'special',
    icon: 'fa-solid fa-heart-crack',
    label: 'Mục 5.7.2 · Bệnh tim mạch mạn / Suy tim EF thấp (62T)',
    tag: 'Mục 5.7.2 · POCUS',
    input: {
      ageYears: 62,
      gender: 'male',
      actualWeightKg: 64,
      heightCm: 166,
      dayOfIllness: 5,
      severity: 'shock',
      clinicalResponse: 'good',
      currentHctPercent: 46,
      baselineHctPercent: 41,
      perfusionIndex: 0.75,
      crtSeconds: 3,
      ivcStatus: 'normal',
      comorbidities: { heartDisease: true }
    },
    clinicalHighlight: 'Tim mạch mạn / Suy tim (Mục 5.7.2): Chẹn beta che lấp mạch nhanh bù trừ; làm nghiệm pháp PLR hoặc bolus 5 ml/kg dưới POCUS IVC, xét Dobutamin nếu EF < 30%.'
  }
];

export class DengueCDSSController {
  private container: HTMLElement;
  private currentPlan: DengueCDSSPlan | null = null;
  private customDurations: Record<number, number> = {};
  private customRates: Record<number, number> = {};
  private activeCaseId: string = 'pl3-child-dhcb';
  private activeWorkspaceMode: WorkspaceMode = 'stage_fluids';
  private activeFluidSubMode: FluidSubMode = 'crystalloid';
  private activeIcuSubTab: IcuSubTab = 'hemodynamics';
  private activeMonitoringSubTab: MonitoringSubTab = 'flowsheet';
  private alertsExpanded: boolean = false;
  private accordionState: Record<'perfusion' | 'labs' | 'special', boolean> = {
    perfusion: false,
    labs: false,
    special: false
  };
  private timelineEntries: BedsideTimelineEntry[] = [];
  private includeVasopressorInPrint: boolean = false;
  private printProtocolType: 'crystalloid' | 'colloid' | 'referral' = 'crystalloid';
  private printFluidChoice: string = 'auto';
  private selectedColloidType: ColloidType = 'dextran40';
  private currentHemodynamic: HemodynamicProfile = {
    cvpLevel: 'low_normal',
    cvpTier: 'mid',
    cardiacContractility: 'normal',
    vascularTone: 'normal',
    isOverloaded: false
  };
  private interactiveDrugName: string = 'Adrenalin';
  private interactiveDose: number = 0.1;
  private interactivePumpRate: number = 1;
  private deEscalationChecked: Record<number, boolean> = {};
  private dischargeChecked: Record<number, boolean> = {};
  private showFluidCompareTable: boolean = false;

  constructor(containerId: string) {
    const el = document.getElementById(containerId);
    if (!el) {
      throw new Error(`Container #${containerId} not found`);
    }
    this.container = el;
    this.timelineEntries = this.loadTimelineFromStorage();
    this.init();
  }

  private loadTimelineFromStorage(): BedsideTimelineEntry[] {
    try {
      const raw = localStorage.getItem(TIMELINE_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private saveTimelineToStorage(): void {
    try {
      localStorage.setItem(TIMELINE_STORAGE_KEY, JSON.stringify(this.timelineEntries));
    } catch {
      // Ignore storage quota errors in restricted iframe environments
    }
  }

  private init(): void {
    this.renderInitialLayout();
    this.attachEventListeners();
    this.recalculate();
  }

  private renderInitialLayout(): void {
    const now = new Date();
    const curTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    this.container.innerHTML = `
      <!-- DEDICATED MEDICAL PRINT SHEET -->
      <div id="cdss-print-sheet" class="cdss-print-sheet"></div>

      <div class="dengue-cdss-app">
        <!-- COMPACT SINGLE-ROW CLINICAL TOOLBAR -->
        <header class="cdss-top-bar">
          <div class="cdss-bar-branding">
            <div class="cdss-icon-badge" aria-hidden="true">
              <i class="fa-solid fa-droplet"></i>
            </div>
            <div class="cdss-brand-titles">
              <h1 class="cdss-brand-title">CDSS Sốt Xuất Huyết Dengue</h1>
              <div class="cdss-brand-subtitle">
                <span>QĐ 3848/QĐ-BYT (08/12/2026)</span>
                <span aria-hidden="true">·</span>
                <span>17 Phụ lục</span>
                <span aria-hidden="true">·</span>
                <span>POCUS · PI · WHO 2025</span>
              </div>
            </div>
          </div>

          <div class="cdss-toolbar-actions">
            <button id="btn-copy-soap" class="cdss-action-btn cdss-action-btn--primary" title="Sao chép Kế hoạch SOAP chuẩn QĐ 3848 vào Bệnh án" aria-label="Sao chép SOAP">
              <i class="fa-solid fa-notes-medical" aria-hidden="true"></i>
              <span class="cdss-action-btn-text">Sao chép SOAP</span>
            </button>
            <button id="btn-print" class="cdss-action-btn" title="In phiếu y lệnh cọc dịch hoặc giấy chuyển tuyến chuẩn A4" aria-label="In A4">
              <i class="fa-solid fa-print" aria-hidden="true"></i>
              <span class="cdss-action-btn-text">In A4</span>
            </button>

            <!-- Compact Overflow Menu for Secondary Actions -->
            <div class="cdss-more-menu-wrap" id="cdss-more-menu-wrap">
              <button type="button" id="btn-more-actions" class="cdss-action-btn" aria-haspopup="true" aria-expanded="false" title="Thêm thao tác xuất dữ liệu và tùy chọn in">
                <i class="fa-solid fa-ellipsis" aria-hidden="true"></i>
                <span class="cdss-action-btn-text">Khác</span>
              </button>
              <div class="cdss-more-dropdown" id="cdss-more-dropdown" role="menu">
                <button type="button" id="btn-copy-referral" class="cdss-more-item" role="menuitem">
                  <i class="fa-solid fa-ambulance" aria-hidden="true"></i>
                  <span>Sao chép Chuyển tuyến (PL 15)</span>
                </button>
                <button type="button" id="btn-copy-handover" class="cdss-more-item" role="menuitem">
                  <i class="fa-solid fa-clipboard-check" aria-hidden="true"></i>
                  <span>Sao chép Bàn giao cọc dịch</span>
                </button>
                <button type="button" id="btn-reset-durations" class="cdss-more-item" role="menuitem">
                  <i class="fa-solid fa-clock-rotate-left" aria-hidden="true"></i>
                  <span>Khôi phục giờ &amp; tốc độ chuẩn</span>
                </button>
                <div class="cdss-more-divider"></div>
                <label class="cdss-more-checkbox" title="Tùy chọn in kèm phác đồ thuốc vận mạch bơm tiêm điện 50ml">
                  <input type="checkbox" id="chk-include-vaso" />
                  <span>In kèm phác đồ Vận mạch 50ml</span>
                </label>
              </div>
            </div>
          </div>
        </header>

        <!-- MAIN 2-COLUMN CLINICAL WORKSTATION -->
        <div class="cdss-main-grid">
          <!-- LEFT COLUMN: 2-TIER PROGRESSIVE PATIENT INTAKE SIDEBAR -->
          <aside class="cdss-left-col" id="cdss-left-col-host">
            <div class="cdss-card cdss-sidebar-card" id="cdss-sidebar-card">
              <!-- COMPACT PRESET CASE STRIP (1 ROW) -->
              <div class="cdss-sidebar-preset-strip">
                <div class="cdss-sidebar-preset-row">
                  <div class="cdss-preset-select-wrapper">
                    <i class="fa-solid fa-hospital-user cdss-select-prefix-icon" aria-hidden="true"></i>
                    <select id="cdss-preset-select" class="cdss-preset-select" aria-label="Tra cứu nhanh ca mẫu theo phác đồ QĐ 3848/QĐ-BYT">
                      <optgroup label="1. Phác đồ chuẩn theo Phụ lục (PL 3 – PL 10)">
                        ${CLINICAL_SAMPLE_CASES.filter(c => c.category === 'protocol').map(c => `
                          <option value="${c.id}" ${c.id === this.activeCaseId ? 'selected' : ''}>
                            ${c.label}
                          </option>
                        `).join('')}
                      </optgroup>
                      <optgroup label="2. Sốc trơ &amp; Biến chứng nặng (Mục 4 · PL 12)">
                        ${CLINICAL_SAMPLE_CASES.filter(c => c.category === 'refractory').map(c => `
                          <option value="${c.id}" ${c.id === this.activeCaseId ? 'selected' : ''}>
                            ${c.label}
                          </option>
                        `).join('')}
                      </optgroup>
                      <optgroup label="3. Đối tượng đặc biệt &amp; Bệnh nền (Mục 5 · PL 11)">
                        ${CLINICAL_SAMPLE_CASES.filter(c => c.category === 'special').map(c => `
                          <option value="${c.id}" ${c.id === this.activeCaseId ? 'selected' : ''}>
                            ${c.label}
                          </option>
                        `).join('')}
                      </optgroup>
                    </select>
                    <i class="fa-solid fa-chevron-down cdss-select-chevron" aria-hidden="true"></i>
                  </div>
                  <button type="button" id="btn-open-cases-modal" class="cdss-icon-square-btn" title="Mở danh mục 21 ca tra cứu nhanh QĐ 3848/QĐ-BYT" aria-label="Mở danh mục ca mẫu QĐ 3848">
                    <i class="fa-solid fa-table-cells-large" aria-hidden="true"></i>
                  </button>
                </div>
                <div class="cdss-preset-caption" id="cdss-preset-caption">
                  <span id="cdss-highlight-text">${CLINICAL_SAMPLE_CASES[0].clinicalHighlight}</span>
                </div>
              </div>

              <!-- TẦNG 1: THÔNG SỐ CỐT LÕI (LUÔN HIỂN THỊ) -->
              <div class="cdss-station-section">
                <div class="cdss-station-title">
                  <span>Tầng 1 · Thông số cốt lõi</span>
                  <span class="cdss-station-meta">Bắt buộc</span>
                </div>

                <form id="dengue-input-form" class="cdss-form-stack">
                  <div class="cdss-form-row">
                    <div class="cdss-form-group">
                      <label class="cdss-form-label" for="input-age">Tuổi</label>
                      <div class="cdss-input-group">
                        <input type="number" id="input-age" min="0.1" max="110" value="8" step="0.5" required class="cdss-input" />
                        <span class="cdss-input-suffix">tuổi</span>
                      </div>
                    </div>

                    <div class="cdss-form-group">
                      <label class="cdss-form-label">Giới tính</label>
                      <div class="cdss-segmented" id="gender-segmented">
                        <button type="button" class="cdss-segmented-btn active" data-gender="male">
                          <i class="fa-solid fa-mars" aria-hidden="true"></i> Nam
                        </button>
                        <button type="button" class="cdss-segmented-btn" data-gender="female">
                          <i class="fa-solid fa-venus" aria-hidden="true"></i> Nữ
                        </button>
                      </div>
                      <input type="hidden" id="input-gender" value="male" />
                    </div>
                  </div>

                  <div class="cdss-form-row">
                    <div class="cdss-form-group">
                      <label class="cdss-form-label" for="input-weight">Cân nặng thực</label>
                      <div class="cdss-input-group">
                        <input type="number" id="input-weight" min="2" max="180" value="26" step="0.5" required class="cdss-input" />
                        <span class="cdss-input-suffix">kg</span>
                      </div>
                    </div>

                    <div class="cdss-form-group">
                      <label class="cdss-form-label" for="input-height">
                        <span>Chiều cao</span>
                        <span class="cdss-label-hint">≥ 16T</span>
                      </label>
                      <div class="cdss-input-group">
                        <input type="number" id="input-height" min="45" max="220" placeholder="165" step="1" class="cdss-input" />
                        <span class="cdss-input-suffix">cm</span>
                      </div>
                    </div>
                  </div>

                  <div class="cdss-form-group">
                    <label class="cdss-form-label" for="input-severity">Phân độ lâm sàng</label>
                    <select id="input-severity" class="cdss-select">
                      <option value="warning_signs" selected>1. SXHD có Dấu hiệu cảnh báo (DHCB)</option>
                      <option value="shock">2. Sốc SXHD (Còn bù · Hiệu áp ≤ 20 mmHg)</option>
                      <option value="severe_shock">3. Sốc SXHD Nặng (Mạch 0, HA 0 / Hiệu áp ≤ 10)</option>
                    </select>
                  </div>

                  <div class="cdss-form-group">
                    <label class="cdss-form-label" for="input-response">Diễn tiến &amp; Đáp ứng</label>
                    <select id="input-response" class="cdss-select cdss-select--emphasis">
                      <option value="good">1. Đáp ứng tốt — Bù dịch nấc thang chuẩn</option>
                      <option value="refractory_hct_high">2. Không cải thiện + Hct ≥ 40% (Chuyển CPT)</option>
                      <option value="refractory_bleeding">3. Không cải thiện + Hct tụt / Xuất huyết (PL 12)</option>
                      <option value="refractory_shock_cvp">4. Sốc thất bại bù dịch (CVP/POCUS &amp; Vận mạch)</option>
                      <option value="fluid_overload">5. Dư dịch / Quá tải tuần hoàn / Phù phổi</option>
                      <option value="liver_failure">6. Tổn thương gan nặng / Suy gan cấp (NAC)</option>
                    </select>
                  </div>

                  <div class="cdss-form-row">
                    <div class="cdss-form-group">
                      <label class="cdss-form-label" for="input-day-of-illness">Ngày bệnh</label>
                      <div class="cdss-input-group">
                        <input type="number" id="input-day-of-illness" min="1" max="14" value="4" step="1" class="cdss-input" />
                        <span class="cdss-input-suffix">ngày</span>
                      </div>
                    </div>

                    <div class="cdss-form-group">
                      <label class="cdss-form-label" for="input-starttime">Giờ bắt đầu</label>
                      <input type="time" id="input-starttime" value="${curTime}" class="cdss-input" />
                    </div>
                  </div>
                </form>

                <!-- COMPACT WEIGHT RESULT STRIP (PL 11) -->
                <div id="weight-analysis-box" class="cdss-weight-compact-host"></div>
              </div>

              <!-- TẦNG 2: CHỈ SỐ NÂNG CAO TẠI GIƯỜNG (THU GỌN BẰNG 3 ACCORDION) -->
              <div class="cdss-tier2-wrap">
                <div class="cdss-tier2-heading">
                  <span>Tầng 2 · Chỉ số nâng cao tại giường</span>
                  <button type="button" id="btn-toggle-all-tier2" class="cdss-text-btn">Mở tất cả</button>
                </div>

                <!-- Accordion 1: Tưới máu & Huyết động -->
                <div class="cdss-acc-item" data-acc="perfusion">
                  <button type="button" class="cdss-acc-trigger" data-acc-toggle="perfusion" aria-expanded="false">
                    <div class="cdss-acc-left">
                      <i class="fa-solid fa-heart-pulse" aria-hidden="true"></i>
                      <span>Tưới máu &amp; POCUS / CVP</span>
                    </div>
                    <div class="cdss-acc-right">
                      <span class="cdss-acc-summary" id="acc-summary-perfusion">PI 1.8% · CRT 2s</span>
                      <i class="fa-solid fa-chevron-down cdss-acc-chevron" aria-hidden="true"></i>
                    </div>
                  </button>
                  <div class="cdss-acc-body" id="acc-body-perfusion">
                    <div class="cdss-form-stack">
                      <div class="cdss-form-row">
                        <div class="cdss-form-group">
                          <label class="cdss-form-label" for="input-pi">Chỉ số PI (PL 14)</label>
                          <div class="cdss-input-group">
                            <input type="number" id="input-pi" min="0.1" max="20" step="0.1" value="1.8" placeholder="1.8" class="cdss-input" />
                            <span class="cdss-input-suffix">%</span>
                          </div>
                        </div>
                        <div class="cdss-form-group">
                          <label class="cdss-form-label" for="input-crt">CRT mao mạch</label>
                          <div class="cdss-input-group">
                            <input type="number" id="input-crt" min="0.5" max="10" step="0.5" value="2" placeholder="≤ 2" class="cdss-input" />
                            <span class="cdss-input-suffix">giây</span>
                          </div>
                        </div>
                      </div>

                      <div class="cdss-form-row">
                        <div class="cdss-form-group">
                          <label class="cdss-form-label" for="input-pulse-pressure">Hiệu áp</label>
                          <div class="cdss-input-group">
                            <input type="number" id="input-pulse-pressure" min="5" max="90" step="5" placeholder="> 25" class="cdss-input" />
                            <span class="cdss-input-suffix">mmHg</span>
                          </div>
                        </div>
                        <div class="cdss-form-group">
                          <label class="cdss-form-label" for="input-cvp">CVP (TM nền)</label>
                          <div class="cdss-input-group">
                            <input type="number" id="input-cvp" min="0" max="30" placeholder="—" step="1" class="cdss-input" />
                            <span class="cdss-input-suffix">cmH₂O</span>
                          </div>
                        </div>
                      </div>

                      <div class="cdss-form-group">
                        <label class="cdss-form-label" for="input-ivc-status">Siêu âm POCUS IVC (PL 13)</label>
                        <select id="input-ivc-status" class="cdss-select">
                          <option value="unknown">Chưa thực hiện</option>
                          <option value="collapsed">Thiếu dịch (IVC xẹp &gt; 50%)</option>
                          <option value="normal" selected>Bình thường (xẹp 20–50%)</option>
                          <option value="distended">Dư dịch / Quá tải (IVC căng &lt; 20%)</option>
                        </select>
                      </div>

                      <div id="bedside-perfusion-strip"></div>
                    </div>
                  </div>
                </div>

                <!-- Accordion 2: Cận lâm sàng, Dịch khởi đầu & Xuất huyết -->
                <div class="cdss-acc-item" data-acc="labs">
                  <button type="button" class="cdss-acc-trigger" data-acc-toggle="labs" aria-expanded="false">
                    <div class="cdss-acc-left">
                      <i class="fa-solid fa-vials" aria-hidden="true"></i>
                      <span>Hct, Xét nghiệm &amp; Xuất huyết</span>
                    </div>
                    <div class="cdss-acc-right">
                      <span class="cdss-acc-summary" id="acc-summary-labs">Hct 42/36%</span>
                      <i class="fa-solid fa-chevron-down cdss-acc-chevron" aria-hidden="true"></i>
                    </div>
                  </button>
                  <div class="cdss-acc-body" id="acc-body-labs">
                    <div class="cdss-form-stack">
                      <div class="cdss-form-row">
                        <div class="cdss-form-group">
                          <label class="cdss-form-label" for="input-current-hct">Hct hiện tại</label>
                          <div class="cdss-input-group">
                            <input type="number" id="input-current-hct" min="15" max="65" value="42" step="0.5" class="cdss-input" />
                            <span class="cdss-input-suffix">%</span>
                          </div>
                        </div>
                        <div class="cdss-form-group">
                          <label class="cdss-form-label" for="input-baseline-hct">Hct nền</label>
                          <div class="cdss-input-group">
                            <input type="number" id="input-baseline-hct" min="15" max="55" value="36" step="0.5" class="cdss-input" />
                            <span class="cdss-input-suffix">%</span>
                          </div>
                        </div>
                      </div>

                      <div class="cdss-form-row">
                        <div class="cdss-form-group">
                          <label class="cdss-form-label" for="input-ast-alt">AST / ALT</label>
                          <div class="cdss-input-group">
                            <input type="number" id="input-ast-alt" min="10" max="15000" placeholder="U/L" step="10" class="cdss-input" />
                            <span class="cdss-input-suffix">U/L</span>
                          </div>
                        </div>
                        <div class="cdss-form-group">
                          <label class="cdss-form-label" for="input-platelets">Tiểu cầu</label>
                          <div class="cdss-input-group">
                            <input type="number" id="input-platelets" min="1000" max="500000" placeholder="/mm³" step="1000" class="cdss-input" />
                            <span class="cdss-input-suffix">/mm³</span>
                          </div>
                        </div>
                      </div>

                      <div class="cdss-form-row">
                        <div class="cdss-form-group">
                          <label class="cdss-form-label" for="input-albumin">Albumin máu</label>
                          <div class="cdss-input-group">
                            <input type="number" id="input-albumin" min="1.0" max="5.5" step="0.1" placeholder="g/dL" class="cdss-input" />
                            <span class="cdss-input-suffix">g/dL</span>
                          </div>
                        </div>
                        <div class="cdss-form-group">
                          <label class="cdss-form-label" for="input-preferred-fluid">Dịch tinh thể</label>
                          <select id="input-preferred-fluid" class="cdss-select">
                            <option value="auto">Tự động (QĐ 3848)</option>
                            <option value="ringer_lactate">Ringer Lactat</option>
                            <option value="ringer_acetate">Ringer Acetat</option>
                            <option value="nacl_09">NaCl 0,9%</option>
                          </select>
                        </div>
                      </div>

                      <label class="cdss-danger-check">
                        <input type="checkbox" id="input-bleeding" />
                        <span>Đang có Xuất huyết nặng / Xuất huyết tiêu hóa ẩn (PL 12)</span>
                      </label>
                    </div>
                  </div>
                </div>

                <!-- Accordion 3: Đối tượng đặc biệt & Bệnh nền (Mục 5) -->
                <div class="cdss-acc-item" data-acc="special">
                  <button type="button" class="cdss-acc-trigger" data-acc-toggle="special" aria-expanded="false">
                    <div class="cdss-acc-left">
                      <i class="fa-solid fa-user-shield" aria-hidden="true"></i>
                      <span>Đối tượng đặc biệt &amp; Bệnh nền</span>
                    </div>
                    <div class="cdss-acc-right">
                      <span class="cdss-acc-summary" id="acc-summary-special">Không</span>
                      <i class="fa-solid fa-chevron-down cdss-acc-chevron" aria-hidden="true"></i>
                    </div>
                  </button>
                  <div class="cdss-acc-body" id="acc-body-special">
                    <div class="cdss-comorb-grid">
                      <label class="cdss-comorb-check">
                        <input type="checkbox" id="input-pregnant-3rd" />
                        <span>PNCT 3 tháng cuối</span>
                      </label>
                      <label class="cdss-comorb-check">
                        <input type="checkbox" id="input-comorb-diabetes" />
                        <span>Đái tháo đường</span>
                      </label>
                      <label class="cdss-comorb-check">
                        <input type="checkbox" id="input-comorb-heart" />
                        <span>Tim mạch mạn</span>
                      </label>
                      <label class="cdss-comorb-check">
                        <input type="checkbox" id="input-comorb-ckd" />
                        <span>Bệnh thận mạn (CKD)</span>
                      </label>
                      <label class="cdss-comorb-check cdss-comorb-check--wide">
                        <input type="checkbox" id="input-comorb-thalassemia" />
                        <span>Thiếu máu tan máu (Thalassemia / G6PD)</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          <!-- RIGHT COLUMN: STICKY SUMMARY BAR + 4 CLINICAL STAGES -->
          <main class="cdss-right-col">
            <!-- STICKY 1-ROW QUICK CLINICAL SUMMARY BAR -->
            <section id="cdss-sticky-summary" class="cdss-sticky-summary" aria-label="Tóm tắt thông số lâm sàng chính"></section>

            <!-- COLLAPSIBLE ALERTS, DIRECTIVE & SPECIAL POPULATIONS DRAWER -->
            <div id="cdss-alerts-drawer" class="cdss-alerts-drawer">
              <div id="cdss-alerts-wrap" class="cdss-alerts-container"></div>
              <div id="cdss-directive-wrap"></div>
              <div id="cdss-special-pop-wrap"></div>
            </div>

            <!-- 4-STAGE CLINICAL WORKFLOW NAVIGATION -->
            <nav class="cdss-stage-nav-wrap" aria-label="Quy trình lâm sàng 4 giai đoạn">
              <div class="cdss-stage-tabs" id="cdss-mode-tabs">
                <button type="button" class="cdss-stage-btn" data-mode="stage_triage">
                  <span class="cdss-stage-num">01</span>
                  <span class="cdss-stage-label">Đánh giá &amp; Ngoại trú</span>
                </button>
                <button type="button" class="cdss-stage-btn active" data-mode="stage_fluids" id="btn-mode-fluids">
                  <span class="cdss-stage-num">02</span>
                  <span class="cdss-stage-label">Truyền dịch Hồi sức</span>
                  <span id="colloid-alert-dot" class="cdss-stage-dot" style="display:none;" title="Cảnh báo Cao phân tử">!</span>
                </button>
                <button type="button" class="cdss-stage-btn" data-mode="stage_icu" id="btn-mode-icu">
                  <span class="cdss-stage-num">03</span>
                  <span class="cdss-stage-label">Sốc trơ, Vận mạch &amp; ICU</span>
                  <span id="refractory-alert-dot" class="cdss-stage-dot" style="display:none;" title="Đang ở nhánh Sốc trơ / Biến chứng">!</span>
                </button>
                <button type="button" class="cdss-stage-btn" data-mode="stage_monitoring" id="btn-mode-monitoring">
                  <span class="cdss-stage-num">04</span>
                  <span class="cdss-stage-label">Diễn tiến, Điều dưỡng &amp; PL 15</span>
                  <span id="timeline-count-badge" class="cdss-stage-count" style="display:none;">0</span>
                </button>
              </div>
            </nav>

            <!-- ACTIVE STAGE WORKSPACE CONTENT -->
            <div id="cdss-workspace-content"></div>
          </main>
        </div>

        <!-- STICKY MOBILE BOTTOM BAR -->
        <div class="cdss-mobile-sticky-bar">
          <div class="cdss-mobile-bar-inner">
            <div class="cdss-mbar-summary">
              <div class="cdss-mbar-main">
                <span id="mbar-weight">26 kg</span>
                <span class="cdss-mbar-sep" aria-hidden="true">·</span>
                <span id="mbar-severity-badge">DHCB</span>
              </div>
              <div class="cdss-mbar-sub" id="mbar-volume-sub">Tổng: 2.340 ml / 24h</div>
            </div>
            <div class="cdss-mbar-actions">
              <button type="button" id="btn-open-drawer" class="cdss-action-btn cdss-action-btn--primary" title="Chỉnh thông số ca bệnh" aria-label="Nhập thông số">
                <i class="fa-solid fa-sliders" aria-hidden="true"></i>
                <span>Thông số</span>
              </button>
              <button type="button" id="btn-mbar-soap" class="cdss-action-btn cdss-action-btn--icon-only" title="Sao chép SOAP" aria-label="Sao chép SOAP">
                <i class="fa-solid fa-notes-medical" aria-hidden="true"></i>
              </button>
            </div>
          </div>
        </div>

        <!-- MOBILE DRAWER OVERLAY & PANEL -->
        <div class="cdss-drawer-overlay" id="cdss-drawer-overlay"></div>
        <div class="cdss-mobile-drawer" id="cdss-mobile-drawer">
          <div class="cdss-drawer-handle"></div>
          <div class="cdss-drawer-header">
            <h3 class="cdss-drawer-title">
              <i class="fa-solid fa-sliders" aria-hidden="true"></i> Thông Số Người Bệnh
            </h3>
            <button type="button" class="cdss-action-btn cdss-action-btn--icon-only" id="btn-close-drawer" aria-label="Đóng">
              <i class="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
          </div>
          <div id="drawer-form-container"></div>
        </div>

        <!-- TOAST NOTIFICATION -->
        <div id="cdss-toast" class="cdss-toast" role="status" aria-live="polite">
          <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
          <span id="cdss-toast-text">Thông báo</span>
        </div>
      </div>
    `;
  }

  private setAccordionOpen(key: 'perfusion' | 'labs' | 'special', open: boolean): void {
    this.accordionState[key] = open;
    const item = document.querySelector(`.cdss-acc-item[data-acc="${key}"]`);
    const trigger = document.querySelector(`[data-acc-toggle="${key}"]`);
    if (item) item.classList.toggle('is-open', open);
    if (trigger) trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    this.syncToggleAllTier2Label();
  }

  private syncToggleAllTier2Label(): void {
    const btn = document.getElementById('btn-toggle-all-tier2');
    if (!btn) return;
    const allOpen = this.accordionState.perfusion && this.accordionState.labs && this.accordionState.special;
    btn.textContent = allOpen ? 'Thu gọn hết' : 'Mở tất cả';
  }

  private routeForClinicalResponse(response: string): void {
    if (response === 'good') {
      this.activeWorkspaceMode = 'stage_fluids';
      this.activeFluidSubMode = 'crystalloid';
      return;
    }
    if (response === 'refractory_hct_high') {
      this.activeWorkspaceMode = 'stage_fluids';
      this.activeFluidSubMode = 'colloid';
      return;
    }
    this.activeWorkspaceMode = 'stage_icu';
    if (response === 'refractory_shock_cvp') {
      this.activeIcuSubTab = 'hemodynamics';
    } else if (response === 'refractory_bleeding') {
      this.activeIcuSubTab = 'bleeding';
    } else if (response === 'liver_failure') {
      this.activeIcuSubTab = 'metabolic_liver';
    } else if (response === 'fluid_overload') {
      this.activeIcuSubTab = 'resp_organs';
    }
  }

  private attachEventListeners(): void {
    const form = document.getElementById('dengue-input-form');
    if (form) {
      form.addEventListener('input', (e) => {
        const target = e.target as HTMLElement | null;
        if (target?.id === 'input-response') return;
        this.clearActivePreset();
        this.recalculate();
      });
      form.addEventListener('change', (e) => {
        const target = e.target as HTMLElement | null;
        if (target?.id === 'input-response') return;
        this.clearActivePreset();
        this.recalculate();
      });
    }

    // Response and auto-routing to appropriate stage
    const responseSelect = document.getElementById('input-response');
    if (responseSelect) {
      responseSelect.addEventListener('change', () => {
        this.clearActivePreset();
        const val = (responseSelect as HTMLSelectElement).value;
        this.routeForClinicalResponse(val);
        const chkVaso = document.getElementById('chk-include-vaso') as HTMLInputElement | null;
        if (val === 'refractory_shock_cvp') {
          this.includeVasopressorInPrint = true;
          if (chkVaso) chkVaso.checked = true;
        } else {
          this.includeVasopressorInPrint = false;
          if (chkVaso) chkVaso.checked = false;
        }
        this.recalculate();
      });
    }

    // Tier 2 Accordion toggles
    const accTriggers = document.querySelectorAll('[data-acc-toggle]');
    accTriggers.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const key = (e.currentTarget as HTMLElement).getAttribute('data-acc-toggle') as 'perfusion' | 'labs' | 'special' | null;
        if (key) {
          this.setAccordionOpen(key, !this.accordionState[key]);
        }
      });
    });

    const btnToggleAllTier2 = document.getElementById('btn-toggle-all-tier2');
    if (btnToggleAllTier2) {
      btnToggleAllTier2.addEventListener('click', () => {
        const allOpen = this.accordionState.perfusion && this.accordionState.labs && this.accordionState.special;
        this.setAccordionOpen('perfusion', !allOpen);
        this.setAccordionOpen('labs', !allOpen);
        this.setAccordionOpen('special', !allOpen);
      });
    }

    const syncHemodynamicFromBedside = () => {
      const cvpVal = parseFloat((document.getElementById('input-cvp') as HTMLInputElement)?.value);
      const ivcVal = (document.getElementById('input-ivc-status') as HTMLSelectElement)?.value || 'unknown';
      if ((!isNaN(cvpVal) && cvpVal > 15) || ivcVal === 'distended') {
        this.currentHemodynamic.cvpTier = 'high';
        this.currentHemodynamic.cvpLevel = 'high';
      } else if ((!isNaN(cvpVal) && cvpVal < 10) || ivcVal === 'collapsed') {
        this.currentHemodynamic.cvpTier = 'low';
        this.currentHemodynamic.cvpLevel = 'low_normal';
      } else if (!isNaN(cvpVal) && cvpVal >= 10 && cvpVal <= 15) {
        this.currentHemodynamic.cvpTier = 'mid';
        this.currentHemodynamic.cvpLevel = 'low_normal';
      }
    };

    const labInputs = [
      'input-preferred-fluid',
      'input-current-hct',
      'input-baseline-hct',
      'input-cvp',
      'input-ast-alt',
      'input-platelets',
      'input-bleeding',
      'input-pi',
      'input-crt',
      'input-pulse-pressure',
      'input-ivc-status',
      'input-albumin',
      'input-pregnant-3rd',
      'input-comorb-diabetes',
      'input-comorb-heart',
      'input-comorb-ckd',
      'input-comorb-thalassemia'
    ];
    labInputs.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', () => {
          this.clearActivePreset();
          if (id === 'input-cvp' || id === 'input-ivc-status') syncHemodynamicFromBedside();
          this.recalculate();
        });
        el.addEventListener('change', () => {
          this.clearActivePreset();
          if (id === 'input-cvp' || id === 'input-ivc-status') syncHemodynamicFromBedside();
          this.recalculate();
        });
      }
    });

    // Gender Segmented Buttons
    const genderBtns = document.querySelectorAll('#gender-segmented .cdss-segmented-btn');
    genderBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const target = e.currentTarget as HTMLElement;
        const gender = target.getAttribute('data-gender') as Gender;
        genderBtns.forEach(b => b.classList.remove('active'));
        target.classList.add('active');
        const inputGender = document.getElementById('input-gender') as HTMLInputElement | null;
        if (inputGender) inputGender.value = gender;
        this.clearActivePreset();
        this.recalculate();
      });
    });

    // Clinical Sample Cases Dropdown & Modal Trigger
    const presetSelect = document.getElementById('cdss-preset-select') as HTMLSelectElement | null;
    if (presetSelect) {
      presetSelect.addEventListener('change', (e) => {
        const val = (e.target as HTMLSelectElement).value;
        if (val) this.applySampleCase(val);
      });
    }

    const btnOpenCasesModal = document.getElementById('btn-open-cases-modal');
    if (btnOpenCasesModal) {
      btnOpenCasesModal.addEventListener('click', () => this.openPresetCasesModal());
    }

    // 4-Stage Navigation Switcher
    const stageBtns = document.querySelectorAll('.cdss-stage-btn');
    stageBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const target = e.currentTarget as HTMLElement;
        const mode = target.getAttribute('data-mode') as WorkspaceMode;
        if (mode) {
          this.activeWorkspaceMode = mode;
          if (this.currentPlan) this.updateWorkspaceModeSwitcher(this.currentPlan);
          this.renderWorkspaceContent();
        }
      });
    });

    // Overflow More Menu
    const moreWrap = document.getElementById('cdss-more-menu-wrap');
    const btnMore = document.getElementById('btn-more-actions');
    if (btnMore && moreWrap) {
      btnMore.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = moreWrap.classList.toggle('is-open');
        btnMore.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
      document.addEventListener('click', (e) => {
        if (!moreWrap.contains(e.target as Node)) {
          moreWrap.classList.remove('is-open');
          btnMore.setAttribute('aria-expanded', 'false');
        }
      });
    }

    // Reset Durations
    const btnReset1 = document.getElementById('btn-reset-durations');
    if (btnReset1) {
      btnReset1.addEventListener('click', () => {
        this.customDurations = {};
        this.customRates = {};
        moreWrap?.classList.remove('is-open');
        this.recalculate();
        this.showToast('Đã khôi phục thời lượng và tốc độ chuẩn theo QĐ 3848/QĐ-BYT (2026)!');
      });
    }

    // Copy SOAP
    const btnSoap = document.getElementById('btn-copy-soap');
    const btnMbarSoap = document.getElementById('btn-mbar-soap');
    if (btnSoap) btnSoap.addEventListener('click', () => this.copySoapPlan());
    if (btnMbarSoap) btnMbarSoap.addEventListener('click', () => this.copySoapPlan());

    // Copy Referral Summary (Phụ lục 15)
    const btnReferral = document.getElementById('btn-copy-referral');
    if (btnReferral) {
      btnReferral.addEventListener('click', () => {
        moreWrap?.classList.remove('is-open');
        this.copyReferralSummary();
      });
    }

    // Copy Handover
    const btnHandover = document.getElementById('btn-copy-handover');
    if (btnHandover) {
      btnHandover.addEventListener('click', () => {
        moreWrap?.classList.remove('is-open');
        this.copyHandoverReport();
      });
    }

    // Print & Vasopressor toggle
    const chkVaso = document.getElementById('chk-include-vaso') as HTMLInputElement | null;
    if (chkVaso) {
      chkVaso.addEventListener('change', () => {
        this.includeVasopressorInPrint = chkVaso.checked;
        if (this.currentPlan) this.renderPrintSheet(this.currentPlan);
      });
    }

    const btnPrint = document.getElementById('btn-print');
    if (btnPrint) btnPrint.addEventListener('click', () => this.openPrintModal());

    // Mobile Drawer — reparents the live sidebar card cleanly
    const btnOpenDrawer = document.getElementById('btn-open-drawer');
    const btnCloseDrawer = document.getElementById('btn-close-drawer');
    const drawerOverlay = document.getElementById('cdss-drawer-overlay');
    const drawer = document.getElementById('cdss-mobile-drawer');
    const drawerHost = document.getElementById('drawer-form-container');
    const leftHost = document.getElementById('cdss-left-col-host');
    const sidebarCard = document.getElementById('cdss-sidebar-card');

    const openDrawer = () => {
      if (drawer && drawerOverlay && drawerHost && sidebarCard) {
        drawerHost.appendChild(sidebarCard);
        drawer.classList.add('active');
        drawerOverlay.classList.add('active');
      }
    };
    const closeDrawer = () => {
      if (drawer && drawerOverlay && leftHost && sidebarCard) {
        drawer.classList.remove('active');
        drawerOverlay.classList.remove('active');
        leftHost.appendChild(sidebarCard);
      }
    };

    if (btnOpenDrawer) btnOpenDrawer.addEventListener('click', openDrawer);
    if (btnCloseDrawer) btnCloseDrawer.addEventListener('click', closeDrawer);
    if (drawerOverlay) drawerOverlay.addEventListener('click', closeDrawer);
  }

  public openPresetCasesModal(): void {
    let modal = document.getElementById('cdss-cases-modal-overlay');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'cdss-cases-modal-overlay';
      modal.className = 'cdss-weight-modal-overlay';
      document.body.appendChild(modal);
    }

    const protocolCases = CLINICAL_SAMPLE_CASES.filter(c => c.category === 'protocol');
    const refractoryCases = CLINICAL_SAMPLE_CASES.filter(c => c.category === 'refractory');
    const specialCases = CLINICAL_SAMPLE_CASES.filter(c => c.category === 'special');

    modal.innerHTML = `
      <div class="cdss-weight-modal-dialog" style="max-width:900px;">
        <div class="cdss-weight-modal-header">
          <div>
            <h3 style="margin:0; font-size:1rem; font-weight:800; color:var(--cdss-text);">
              Danh Mục Tra Cứu Nhanh Ca Lâm Sàng — QĐ 3848/QĐ-BYT (08/12/2026)
            </h3>
            <div style="font-size:0.76rem; color:var(--cdss-text-muted); margin-top:2px;">
              Phân nhóm chuẩn theo từng Phụ lục (PL 3–12) và Mục lâm sàng (Mục 3, 4, 5) để mở phác đồ tương ứng chỉ với 1 chạm.
            </div>
          </div>
          <button type="button" class="cdss-action-btn cdss-action-btn--icon-only" id="btn-close-cases-modal" aria-label="Đóng">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div class="cdss-weight-modal-body" style="padding:1rem; max-height:76vh; overflow-y:auto;">
          <div class="cdss-cases-modal-section">
            <div class="cdss-cases-modal-heading">1. Phác đồ chuẩn theo Phân độ &amp; Nhóm tuổi (Phụ lục 3 – 10)</div>
            <div class="cdss-cases-modal-grid">
              ${protocolCases.map(c => `
                <button type="button" class="cdss-case-card ${c.id === this.activeCaseId ? 'active' : ''} ${c.isDanger ? 'is-danger' : ''}" data-modal-case="${c.id}">
                  <div class="cdss-case-card-head">
                    <strong>${c.label}</strong>
                    <span class="cdss-case-card-tag">${c.tag}</span>
                  </div>
                  <div class="cdss-case-card-desc">${c.clinicalHighlight}</div>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="cdss-cases-modal-section" style="margin-top:1rem;">
            <div class="cdss-cases-modal-heading is-danger">2. Sốc trơ &amp; Biến chứng nặng (Mục 4 · Phụ lục 12)</div>
            <div class="cdss-cases-modal-grid">
              ${refractoryCases.map(c => `
                <button type="button" class="cdss-case-card is-danger ${c.id === this.activeCaseId ? 'active' : ''}" data-modal-case="${c.id}">
                  <div class="cdss-case-card-head">
                    <strong>${c.label}</strong>
                    <span class="cdss-case-card-tag">${c.tag}</span>
                  </div>
                  <div class="cdss-case-card-desc">${c.clinicalHighlight}</div>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="cdss-cases-modal-section" style="margin-top:1rem;">
            <div class="cdss-cases-modal-heading">3. Đối tượng đặc biệt &amp; Bệnh nền (Mục 5.1 – 5.7 · Phụ lục 11)</div>
            <div class="cdss-cases-modal-grid">
              ${specialCases.map(c => `
                <button type="button" class="cdss-case-card ${c.id === this.activeCaseId ? 'active' : ''}" data-modal-case="${c.id}">
                  <div class="cdss-case-card-head">
                    <strong>${c.label}</strong>
                    <span class="cdss-case-card-tag">${c.tag}</span>
                  </div>
                  <div class="cdss-case-card-desc">${c.clinicalHighlight}</div>
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    modal.classList.add('active');

    const close = () => modal?.classList.remove('active');
    modal.querySelector('#btn-close-cases-modal')?.addEventListener('click', close);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });
    modal.querySelectorAll('[data-modal-case]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = (e.currentTarget as HTMLElement).getAttribute('data-modal-case');
        if (id) {
          this.applySampleCase(id);
          close();
        }
      });
    });
  }

  private clearActivePreset(): void {
    this.activeCaseId = '';
    const caption = document.getElementById('cdss-preset-caption');
    if (caption) caption.style.display = 'none';
  }

  public applySampleCase(caseId: string): void {
    const sample = CLINICAL_SAMPLE_CASES.find(c => c.id === caseId);
    if (!sample) return;

    this.activeCaseId = caseId;
    this.customDurations = {};
    this.customRates = {};

    // Update Form Inputs
    this.setInputValue('input-age', sample.input.ageYears.toString());
    this.setInputValue('input-weight', sample.input.actualWeightKg.toString());
    this.setInputValue('input-height', sample.input.heightCm !== undefined ? sample.input.heightCm.toString() : '');
    this.setInputValue('input-severity', sample.input.severity);
    this.setGender(sample.input.gender);

    this.setInputValue('input-response', sample.input.clinicalResponse || 'good');
    this.setInputValue('input-current-hct', sample.input.currentHctPercent !== undefined ? sample.input.currentHctPercent.toString() : '');
    this.setInputValue('input-baseline-hct', sample.input.baselineHctPercent !== undefined ? sample.input.baselineHctPercent.toString() : '');
    this.setInputValue('input-ast-alt', sample.input.liverEnzymesAST_ALT !== undefined ? sample.input.liverEnzymesAST_ALT.toString() : '');
    this.setInputValue('input-platelets', sample.input.plateletsCount !== undefined ? sample.input.plateletsCount.toString() : '');
    this.setInputValue('input-cvp', sample.input.cvpValue !== undefined ? sample.input.cvpValue.toString() : '');
    this.setInputValue('input-preferred-fluid', sample.input.preferredFluid || 'auto');
    this.setInputValue('input-day-of-illness', sample.input.dayOfIllness !== undefined ? sample.input.dayOfIllness.toString() : '4');

    // Bedside perfusion, POCUS IVC, Albumin & Comorbidities
    this.setInputValue('input-pi', sample.input.perfusionIndex !== undefined ? sample.input.perfusionIndex.toString() : '');
    this.setInputValue('input-crt', sample.input.crtSeconds !== undefined ? sample.input.crtSeconds.toString() : '');
    this.setInputValue('input-pulse-pressure', sample.input.pulsePressureMmHg !== undefined ? sample.input.pulsePressureMmHg.toString() : '');
    this.setInputValue('input-albumin', sample.input.serumAlbuminGDl !== undefined ? sample.input.serumAlbuminGDl.toString() : '');
    this.setInputValue('input-ivc-status', sample.input.ivcStatus || 'unknown');

    const setChecked = (id: string, val: boolean) => {
      const el = document.getElementById(id) as HTMLInputElement | null;
      if (el) el.checked = val;
    };
    setChecked('input-bleeding', !!sample.input.massiveBleeding);
    setChecked('input-pregnant-3rd', !!sample.input.isPregnant3rdTrimester);
    setChecked('input-comorb-diabetes', !!sample.input.comorbidities?.diabetes);
    setChecked('input-comorb-heart', !!sample.input.comorbidities?.heartDisease);
    setChecked('input-comorb-ckd', !!sample.input.comorbidities?.ckd);
    setChecked('input-comorb-thalassemia', !!sample.input.comorbidities?.thalassemia);

    // Sync CVP / POCUS tier for Vasopressor flowchart
    const cvp = sample.input.cvpValue;
    const ivc = sample.input.ivcStatus;
    if ((cvp !== undefined && cvp > 15) || ivc === 'distended') {
      this.currentHemodynamic.cvpTier = 'high';
      this.currentHemodynamic.cvpLevel = 'high';
    } else if ((cvp !== undefined && cvp < 10) || ivc === 'collapsed') {
      this.currentHemodynamic.cvpTier = 'low';
      this.currentHemodynamic.cvpLevel = 'low_normal';
    } else {
      this.currentHemodynamic.cvpTier = 'mid';
      this.currentHemodynamic.cvpLevel = 'low_normal';
    }

    // Route to exact stage & sub-view according to clinical scenario
    const resp = sample.input.clinicalResponse || 'good';
    this.routeForClinicalResponse(resp);

    // Sync print vasopressor toggle
    const chkVaso = document.getElementById('chk-include-vaso') as HTMLInputElement | null;
    if (resp === 'refractory_shock_cvp') {
      this.includeVasopressorInPrint = true;
      if (chkVaso) chkVaso.checked = true;
    } else {
      this.includeVasopressorInPrint = false;
      if (chkVaso) chkVaso.checked = false;
    }

    // Update Dropdown Selector & 1-line highlight caption
    const presetSelect = document.getElementById('cdss-preset-select') as HTMLSelectElement | null;
    if (presetSelect && presetSelect.value !== caseId) {
      presetSelect.value = caseId;
    }

    const caption = document.getElementById('cdss-preset-caption');
    if (caption) caption.style.display = 'block';
    const hlText = document.getElementById('cdss-highlight-text');
    if (hlText) hlText.textContent = sample.clinicalHighlight;

    this.recalculate();
    this.showToast(`Đã áp dụng ca lâm sàng: ${sample.label}`);
  }

  private setInputValue(id: string, val: string): void {
    const el = document.getElementById(id) as HTMLInputElement | HTMLSelectElement | null;
    if (el) el.value = val;
  }

  private setGender(val: Gender): void {
    const hidden = document.getElementById('input-gender') as HTMLInputElement | null;
    if (hidden) hidden.value = val;

    const btns = document.querySelectorAll('#gender-segmented .cdss-segmented-btn');
    btns.forEach(btn => {
      if (btn.getAttribute('data-gender') === val) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  private getFormData(): DenguePatientInput {
    const parseOptNum = (id: string): number | undefined => {
      const raw = (document.getElementById(id) as HTMLInputElement | null)?.value;
      if (raw === undefined || raw === null || raw.trim() === '') return undefined;
      const n = parseFloat(raw);
      return isNaN(n) ? undefined : n;
    };

    const age = parseOptNum('input-age') ?? 8;
    const gender = ((document.getElementById('input-gender') as HTMLInputElement)?.value as Gender) || 'male';
    const weight = parseOptNum('input-weight') ?? 30;
    const height = parseOptNum('input-height');
    const severity = ((document.getElementById('input-severity') as HTMLSelectElement)?.value as DengueSeverity) || 'warning_signs';
    const startTime = (document.getElementById('input-starttime') as HTMLInputElement)?.value || '08:00';
    const response = ((document.getElementById('input-response') as HTMLSelectElement)?.value) || 'good';
    const preferredFluid = ((document.getElementById('input-preferred-fluid') as HTMLSelectElement)?.value as any) || 'auto';
    const currentHct = parseOptNum('input-current-hct');
    const baselineHct = parseOptNum('input-baseline-hct');
    const cvpValue = parseOptNum('input-cvp');
    const massiveBleeding = (document.getElementById('input-bleeding') as HTMLInputElement)?.checked || false;
    const liverEnzymesAST_ALT = parseOptNum('input-ast-alt');
    const plateletsCount = parseOptNum('input-platelets');
    const dayOfIllness = parseOptNum('input-day-of-illness');
    const isPregnant3rdTrimester = (document.getElementById('input-pregnant-3rd') as HTMLInputElement)?.checked || false;

    const perfusionIndex = parseOptNum('input-pi');
    const crtSeconds = parseOptNum('input-crt');
    const pulsePressureMmHg = parseOptNum('input-pulse-pressure');
    const serumAlbuminGDl = parseOptNum('input-albumin');
    const ivcStatus = (((document.getElementById('input-ivc-status') as HTMLSelectElement)?.value) || 'unknown') as DenguePatientInput['ivcStatus'];

    const comorbidities = {
      diabetes: (document.getElementById('input-comorb-diabetes') as HTMLInputElement)?.checked || false,
      heartDisease: (document.getElementById('input-comorb-heart') as HTMLInputElement)?.checked || false,
      ckd: (document.getElementById('input-comorb-ckd') as HTMLInputElement)?.checked || false,
      thalassemia: (document.getElementById('input-comorb-thalassemia') as HTMLInputElement)?.checked || false
    };

    return {
      ageYears: age,
      gender,
      actualWeightKg: weight,
      heightCm: height,
      dayOfIllness,
      isPregnant3rdTrimester,
      severity,
      startTime,
      clinicalResponse: response,
      preferredFluid,
      currentHctPercent: currentHct,
      baselineHctPercent: baselineHct,
      cvpValue,
      massiveBleeding,
      liverEnzymesAST_ALT,
      plateletsCount,
      perfusionIndex,
      crtSeconds,
      pulsePressureMmHg,
      serumAlbuminGDl,
      ivcStatus,
      comorbidities
    };
  }

  public recalculate(): void {
    const input = this.getFormData();
    this.currentPlan = generateDengueCDSSPlan(input, this.customDurations, this.customRates);
    this.renderPlan(this.currentPlan);
  }

  public setFluidPreference(fluid: 'auto' | 'ringer_lactate' | 'ringer_acetate' | 'nacl_09'): void {
    const input = this.getFormData();
    const isLiverImpaired = !!(
      (input.liverEnzymesAST_ALT && input.liverEnzymesAST_ALT >= 400) ||
      input.clinicalResponse === 'liver_failure' ||
      input.comorbidities?.thalassemia
    );

    if (fluid === 'ringer_lactate' && isLiverImpaired) {
      this.showToast('Cảnh báo QĐ 3848: Tổn thương gan (AST/ALT ≥ 400 U/L) hoặc Thalassemia — Tránh Ringer Lactat! Đã tự động giữ Ringer Acetat.');
      fluid = 'ringer_acetate';
    }

    this.printFluidChoice = fluid;
    const sidebarSelect = document.getElementById('input-preferred-fluid') as HTMLSelectElement | null;
    if (sidebarSelect) {
      sidebarSelect.value = fluid;
    }
    this.clearActivePreset();
    this.recalculate();
    const fluidNameMap: Record<string, string> = {
      auto: 'Tự động (QĐ 3848 & Men Gan)',
      ringer_lactate: 'Ringer Lactat',
      ringer_acetate: 'Ringer Acetat',
      nacl_09: 'Natri Clorid 0,9%'
    };
    this.showToast(`Đã chọn dịch truyền: ${fluidNameMap[fluid] || fluid}`);
  }

  private renderPlan(plan: DengueCDSSPlan): void {
    this.renderWeightAnalysis(plan);
    this.renderBedsidePerfusionStrip(plan);
    this.updateTier2AccordionSummaries(plan);
    this.renderStickySummaryBar(plan);
    this.renderAlerts(plan);
    this.renderSpecialPopulationsBanner(plan);
    this.renderDirective(plan);
    this.syncAlertsDrawerVisibility();
    this.updateWorkspaceModeSwitcher(plan);
    this.renderWorkspaceContent();
    this.updateMobileStickyBar(plan);
    this.renderPrintSheet(plan);
  }

  private updateTier2AccordionSummaries(plan: DengueCDSSPlan): void {
    const p = plan.patient;

    // 1. Perfusion & POCUS summary
    const elPerf = document.getElementById('acc-summary-perfusion');
    if (elPerf) {
      const parts: string[] = [];
      let isAlert = false;
      if (p.perfusionIndex !== undefined) {
        parts.push(`PI ${p.perfusionIndex}%`);
        if (p.perfusionIndex <= 1.4) isAlert = true;
      }
      if (p.crtSeconds !== undefined) {
        parts.push(`CRT ${p.crtSeconds}s`);
        if (p.crtSeconds >= 3) isAlert = true;
      }
      if (p.pulsePressureMmHg !== undefined && p.pulsePressureMmHg <= 25) {
        parts.push(`HA kẹt ${p.pulsePressureMmHg}`);
        isAlert = true;
      }
      if (plan.pocusInterpretation.status !== 'unknown') {
        const ivcShort = plan.pocusInterpretation.status === 'collapsed'
          ? 'IVC xẹp'
          : plan.pocusInterpretation.status === 'distended'
            ? 'IVC căng'
            : 'IVC chuẩn';
        parts.push(ivcShort);
        if (plan.pocusInterpretation.status !== 'normal') isAlert = true;
      }
      if (p.cvpValue !== undefined) {
        parts.push(`CVP ${p.cvpValue}`);
        if (p.cvpValue > 15 || p.cvpValue < 5) isAlert = true;
      }
      elPerf.textContent = parts.length > 0 ? parts.slice(0, 2).join(' · ') : 'Chưa nhập';
      elPerf.classList.toggle('is-alert', isAlert);
    }

    // 2. Labs & Bleeding summary
    const elLabs = document.getElementById('acc-summary-labs');
    if (elLabs) {
      const parts: string[] = [];
      let isAlert = false;
      if (p.currentHctPercent !== undefined) {
        parts.push(`Hct ${p.currentHctPercent}%`);
        if (p.currentHctPercent >= 40 || p.currentHctPercent <= 35) isAlert = true;
      }
      if (p.liverEnzymesAST_ALT !== undefined && p.liverEnzymesAST_ALT >= 400) {
        parts.push(`Gan ${p.liverEnzymesAST_ALT}`);
        isAlert = true;
      }
      if (p.massiveBleeding) {
        parts.push('XH nặng');
        isAlert = true;
      }
      if (p.serumAlbuminGDl !== undefined && p.serumAlbuminGDl <= 2.5) {
        parts.push(`Alb ${p.serumAlbuminGDl}`);
        isAlert = true;
      }
      elLabs.textContent = parts.length > 0 ? parts.slice(0, 2).join(' · ') : 'Mặc định';
      elLabs.classList.toggle('is-alert', isAlert);
    }

    // 3. Special Populations & Comorbidities summary
    const elSpec = document.getElementById('acc-summary-special');
    if (elSpec) {
      const flags: string[] = [];
      if (p.isPregnant3rdTrimester) flags.push('Thai 3T cuối');
      if (p.comorbidities?.diabetes) flags.push('ĐTĐ');
      if (p.comorbidities?.heartDisease) flags.push('Tim mạch');
      if (p.comorbidities?.ckd) flags.push('CKD');
      if (p.comorbidities?.thalassemia) flags.push('Tan máu');
      if (p.ageYears <= 1) flags.push('Nhũ nhi');
      else if (p.ageYears >= 60) flags.push('Cao tuổi');

      elSpec.textContent = flags.length === 0 ? 'Không' : flags.length <= 2 ? flags.join(', ') : `${flags.length} yếu tố`;
      elSpec.classList.toggle('is-warn', flags.length > 0);
    }
  }

  private renderStickySummaryBar(plan: DengueCDSSPlan): void {
    const bar = document.getElementById('cdss-sticky-summary');
    if (!bar) return;

    const { patient, weightResult, branchDecision, fluidRows } = plan;
    const isDanger = branchDecision.branchType === 'blood' || branchDecision.branchType === 'refractory_shock' || patient.severity === 'severe_shock';
    const isWarn = !isDanger && (branchDecision.branchType === 'cpt' || patient.severity === 'shock' || plan.alerts.some(a => a.level === 'danger' || a.level === 'warning'));

    const sevLabel = patient.severity === 'warning_signs'
      ? 'DHCB'
      : patient.severity === 'shock'
        ? 'Sốc SXHD'
        : 'Sốc nặng';

    const perfParts: string[] = [];
    if (patient.perfusionIndex !== undefined) perfParts.push(`PI ${patient.perfusionIndex}%`);
    if (patient.crtSeconds !== undefined) perfParts.push(`CRT ${patient.crtSeconds}s`);
    if (plan.pocusInterpretation.status !== 'unknown') {
      perfParts.push(plan.pocusInterpretation.status === 'collapsed' ? 'IVC xẹp' : plan.pocusInterpretation.status === 'distended' ? 'IVC căng' : 'IVC ổn');
    }
    const perfText = perfParts.length > 0 ? perfParts.join(' · ') : 'Chưa nhập PI/IVC';

    const firstRow = fluidRows[0];
    const orderPrimary = branchDecision.branchType === 'standard' && firstRow
      ? `${plan.fluidInfo?.name || 'RL/NaCl 0,9%'} ${firstRow.rateMlKgH} ml/kg/h · ${firstRow.pumpRateMlH} ml/h`
      : branchDecision.recommendedFluid;

    const hctCur = patient.currentHctPercent;
    const hctBase = patient.baselineHctPercent;
    let hctDeltaText = 'Chưa nhập';
    let hctTone = '';
    if (hctCur !== undefined) {
      if (hctBase && hctBase > 0) {
        const pctChange = Math.round(((hctCur - hctBase) / hctBase) * 100);
        const sign = pctChange > 0 ? '+' : '';
        hctDeltaText = `${hctCur}% (${sign}${pctChange}%)`;
        if (pctChange <= -20 || hctCur <= 35) hctTone = 'is-danger';
        else if (pctChange >= 20 || hctCur >= 40) hctTone = 'is-warn';
      } else {
        hctDeltaText = `${hctCur}%`;
        if (hctCur <= 35) hctTone = 'is-danger';
        else if (hctCur >= 40) hctTone = 'is-warn';
      }
    }

    const dangerCount = plan.alerts.filter(a => a.level === 'danger').length;
    const totalAlerts = plan.alerts.length + (plan.specialPopulationDirectives?.length || 0);
    const alertBtnTone = dangerCount > 0 ? 'is-danger' : totalAlerts > 0 ? 'is-warn' : 'is-ok';

    bar.className = `cdss-sticky-summary ${isDanger ? 'is-danger' : isWarn ? 'is-warn' : ''}`;
    bar.innerHTML = `
      <div class="cdss-summary-cells">
        <div class="cdss-summary-cell">
          <div class="cdss-summary-k">Cân tính dịch (PL 11)</div>
          <div class="cdss-summary-v">
            <span class="cdss-mono-val">${weightResult.adjustedWeightKg} kg</span>
            ${weightResult.isObese ? `<span class="cdss-summary-sub is-warn">Thực ${weightResult.actualWeightKg} kg</span>` : `<span class="cdss-summary-sub">${patient.ageYears}T · ${patient.gender === 'male' ? 'Nam' : 'Nữ'} · N${patient.dayOfIllness || 4}</span>`}
          </div>
        </div>

        <div class="cdss-summary-cell">
          <div class="cdss-summary-k">Phân độ &amp; Tưới máu</div>
          <div class="cdss-summary-v">
            <span class="cdss-status-text ${isDanger ? 'is-danger' : isWarn ? 'is-warn' : 'is-ok'}">${sevLabel}</span>
            <span class="cdss-summary-sub">${perfText}</span>
          </div>
        </div>

        <div class="cdss-summary-cell cdss-summary-cell--order">
          <div class="cdss-summary-k">Y lệnh ưu tiên (${plan.totalDurationHours}h · ${plan.totalVolumeMl.toLocaleString('vi-VN')} ml)</div>
          <div class="cdss-summary-v cdss-summary-order-text" title="${orderPrimary}">${orderPrimary}</div>
        </div>

        <div class="cdss-summary-cell cdss-summary-cell--actions">
          <div class="cdss-summary-k">Hct &amp; An toàn</div>
          <div class="cdss-summary-v cdss-summary-hct-row">
            <span class="cdss-mono-val ${hctTone}">${hctDeltaText}</span>
            <button type="button" id="btn-toggle-alerts-drawer" class="cdss-alerts-toggle-btn ${alertBtnTone}" aria-expanded="${this.alertsExpanded ? 'true' : 'false'}">
              <i class="fa-solid ${dangerCount > 0 ? 'fa-triangle-exclamation' : totalAlerts > 0 ? 'fa-circle-exclamation' : 'fa-circle-check'}" aria-hidden="true"></i>
              <span>${totalAlerts > 0 ? `${totalAlerts} lưu ý` : 'Chi tiết'}</span>
              <i class="fa-solid fa-chevron-${this.alertsExpanded ? 'up' : 'down'}" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </div>
    `;

    const toggleBtn = bar.querySelector('#btn-toggle-alerts-drawer');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        this.alertsExpanded = !this.alertsExpanded;
        this.syncAlertsDrawerVisibility();
        this.renderStickySummaryBar(plan);
      });
    }
  }

  private syncAlertsDrawerVisibility(): void {
    const drawer = document.getElementById('cdss-alerts-drawer');
    if (drawer) {
      drawer.classList.toggle('is-open', this.alertsExpanded);
    }
  }

  private renderBedsidePerfusionStrip(plan: DengueCDSSPlan): void {
    const strip = document.getElementById('bedside-perfusion-strip');
    if (!strip) return;

    const pi = plan.piInterpretation;
    const pocus = plan.pocusInterpretation;
    const hasPi = !!pi;
    const hasPocus = pocus.status !== 'unknown';

    if (!hasPi && !hasPocus) {
      strip.innerHTML = '';
      return;
    }

    const piTone = pi?.category === 'severe_shock' || pi?.category === 'shock'
      ? 'danger'
      : pi?.category === 'warning'
        ? 'warning'
        : 'normal';

    const pocusTone = pocus.status === 'distended'
      ? 'danger'
      : pocus.status === 'collapsed'
        ? 'warning'
        : 'normal';

    strip.innerHTML = `
      <div class="cdss-perfusion-strip">
        ${hasPi && pi ? `
          <div class="cdss-perfusion-pill cdss-perfusion-pill--${piTone}">
            <div class="cdss-perfusion-pill-head">
              <strong>PI ${pi.value}% — ${pi.label}</strong>
              <span>PL 14</span>
            </div>
            <div class="cdss-perfusion-pill-desc">${pi.action}</div>
          </div>
        ` : ''}
        ${hasPocus ? `
          <div class="cdss-perfusion-pill cdss-perfusion-pill--${pocusTone}">
            <div class="cdss-perfusion-pill-head">
              <strong>POCUS IVC: ${pocus.label}</strong>
              <span>PL 13</span>
            </div>
            <div class="cdss-perfusion-pill-desc">${pocus.action}</div>
          </div>
        ` : ''}
      </div>
    `;
  }

  private renderSpecialPopulationsBanner(plan: DengueCDSSPlan): void {
    const wrap = document.getElementById('cdss-special-pop-wrap');
    if (!wrap) return;

    const list = plan.specialPopulationDirectives || [];
    if (list.length === 0) {
      wrap.innerHTML = '';
      return;
    }

    wrap.innerHTML = `
      <div class="cdss-special-pop-banner">
        <div class="cdss-special-pop-banner-head">
          <span><i class="fa-solid fa-user-shield text-primary"></i> Cá thể hóa Đối tượng đặc biệt &amp; Bệnh nền (Mục 5.1 – 5.7)</span>
          <button type="button" class="cdss-link-btn" id="btn-jump-special-tab">Mở Giai đoạn 1 <i class="fa-solid fa-arrow-right"></i></button>
        </div>
        <div class="cdss-special-pop-grid">
          ${list.map(d => `
            <div class="cdss-special-pop-card cdss-special-pop-card--${d.level}">
              <div class="cdss-special-pop-card-head">
                <strong>${d.title}</strong>
                <span class="cdss-special-pop-badge">${d.badge}</span>
              </div>
              <div class="cdss-special-pop-summary">${d.summary}</div>
              <ul class="cdss-special-pop-list">
                ${d.keyActions.map(a => `<li>${a}</li>`).join('')}
              </ul>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    const jumpBtn = document.getElementById('btn-jump-special-tab');
    if (jumpBtn) {
      jumpBtn.addEventListener('click', () => {
        this.activeWorkspaceMode = 'stage_triage';
        this.updateWorkspaceModeSwitcher(plan);
        this.renderWorkspaceContent();
      });
    }
  }

  private activeModalTab: 'male_table' | 'female_table' | 'cdc_table' | 'formula_guide' = 'male_table';

  private renderWeightAnalysis(plan: DengueCDSSPlan): void {
    const box = document.getElementById('weight-analysis-box');
    if (!box) return;

    const { weightResult, patient } = plan;
    const isAdult = patient.ageYears >= 16;
    const isObese = weightResult.isObese;
    const hasHeight = !!(patient.heightCm && patient.heightCm >= 100);

    let statusLabel = 'Thể trạng chuẩn';
    let statusTone = 'normal';
    if (isAdult) {
      if (patient.isPregnant3rdTrimester) {
        statusLabel = 'PNCT 3T cuối · Mục 5.4.2';
        statusTone = 'warning';
      } else if (!hasHeight) {
        statusLabel = 'Nhập chiều cao tính BMI';
        statusTone = 'warning';
      } else if (isObese) {
        statusLabel = `BMI ${weightResult.bmi} · Hiệu chỉnh`;
        statusTone = 'danger';
      } else {
        statusLabel = `BMI ${weightResult.bmi} · Chuẩn`;
      }
    } else {
      const ratioPct = Math.round((weightResult.ratioToStandard || (weightResult.actualWeightKg / weightResult.standardWeightKg)) * 100);
      if (isObese) {
        statusLabel = `${ratioPct}% CDC · Hiệu chỉnh`;
        statusTone = 'danger';
      } else {
        statusLabel = `${ratioPct}% CDC 2014`;
      }
    }

    const refMetricLabel = isAdult ? 'IBW' : 'CDC 50%';
    const refMetricVal = isAdult
      ? (weightResult.idealWeightKg ? `${weightResult.idealWeightKg} kg` : '—')
      : `${weightResult.standardWeightKg} kg`;

    box.innerHTML = `
      <div class="cdss-weight-strip">
        <div class="cdss-weight-strip-top">
          <div class="cdss-weight-strip-main">
            <span class="cdss-weight-strip-label">CN tính dịch</span>
            <strong class="cdss-weight-strip-val">${weightResult.adjustedWeightKg} kg</strong>
            <span class="cdss-weight-strip-meta">Thực ${weightResult.actualWeightKg} kg · ${refMetricLabel} ${refMetricVal}</span>
          </div>
          <span class="cdss-weight-tone cdss-weight-tone--${statusTone}">${statusLabel}</span>
        </div>
        <div class="cdss-weight-strip-bottom">
          <span class="cdss-weight-note">${weightResult.formulaNote}</span>
          <button type="button" id="btn-open-weight-modal" class="cdss-text-btn" title="Tra cứu bảng cân nặng hiệu chỉnh Phụ lục 11">
            Bảng PL 11
          </button>
        </div>
      </div>
    `;

    const btnModal = document.getElementById('btn-open-weight-modal');
    if (btnModal) {
      btnModal.onclick = () => this.openWeightLookupModal();
    }
  }

  public openWeightLookupModal(): void {
    let modal = document.getElementById('cdss-weight-modal-overlay');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'cdss-weight-modal-overlay';
      modal.className = 'cdss-weight-modal-overlay';
      document.body.appendChild(modal);
    }

    // Tự động chọn tab phù hợp với bệnh nhân hiện tại
    if (this.currentPlan) {
      if (this.currentPlan.patient.ageYears < 16) {
        this.activeModalTab = 'cdc_table';
      } else {
        this.activeModalTab = this.currentPlan.patient.gender === 'female' ? 'female_table' : 'male_table';
      }
    }

    this.renderWeightLookupModalContent();
    modal.classList.add('active');
  }

  public closeWeightLookupModal(): void {
    const modal = document.getElementById('cdss-weight-modal-overlay');
    if (modal) {
      modal.classList.remove('active');
    }
  }

  private renderWeightLookupModalContent(): void {
    const modal = document.getElementById('cdss-weight-modal-overlay');
    if (!modal) return;

    modal.innerHTML = `
      <div class="cdss-weight-modal-dialog" onclick="event.stopPropagation()">
        <!-- Header -->
        <div class="cdss-weight-modal-header">
          <div>
            <h3 class="cdss-weight-modal-title">
              <i class="fa-solid fa-table-cells text-primary"></i>
              <span>Tra Cứu Bảng Cân Nặng Chống Sốc SXHD &amp; CDC 2014</span>
            </h3>
            <div style="font-size:0.75rem; color:var(--cdss-text-muted); margin-top:2px;">
              Phụ lục 11 — Hướng dẫn chẩn đoán, điều trị SXHD (Ban hành kèm Quyết định số 3848/QĐ-BYT ngày 08/12/2026)
            </div>
          </div>
          <button type="button" class="cdss-weight-modal-close" id="btn-close-weight-modal" title="Đóng">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <!-- Tabs -->
        <div class="cdss-weight-modal-tabs">
          <button type="button" class="cdss-weight-modal-tab-btn ${this.activeModalTab === 'male_table' ? 'active' : ''}" data-tab="male_table">
            <i class="fa-solid fa-mars"></i> <span>1. Bảng Chống Sốc SXH - NAM</span>
          </button>
          <button type="button" class="cdss-weight-modal-tab-btn ${this.activeModalTab === 'female_table' ? 'active' : ''}" data-tab="female_table">
            <i class="fa-solid fa-venus"></i> <span>2. Bảng Chống Sốc SXH - NỮ</span>
          </button>
          <button type="button" class="cdss-weight-modal-tab-btn ${this.activeModalTab === 'cdc_table' ? 'active' : ''}" data-tab="cdc_table">
            <i class="fa-solid fa-child"></i> <span>3. Bảng CDC 2014 (Trẻ Em)</span>
          </button>
          <button type="button" class="cdss-weight-modal-tab-btn ${this.activeModalTab === 'formula_guide' ? 'active' : ''}" data-tab="formula_guide">
            <i class="fa-solid fa-square-root-variable"></i> <span>4. Công Thức &amp; Nguyên Tắc Phụ Lục 11</span>
          </button>
        </div>

        <!-- Body Content -->
        <div class="cdss-weight-modal-body">
          ${this.getWeightModalTabHtml()}
        </div>
      </div>
    `;

    // Bind close events
    modal.onclick = (e) => {
      if (e.target === modal) this.closeWeightLookupModal();
    };
    const btnClose = document.getElementById('btn-close-weight-modal');
    if (btnClose) btnClose.onclick = () => this.closeWeightLookupModal();

    // Bind tab clicks
    const tabBtns = modal.querySelectorAll('.cdss-weight-modal-tab-btn');
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab') as any;
        if (tab) {
          this.activeModalTab = tab;
          this.renderWeightLookupModalContent();
        }
      });
    });

    // Bind cell clicks to apply height and weight to form
    const cells = modal.querySelectorAll('.cdss-matrix-cell[data-h][data-w]');
    cells.forEach(c => {
      c.addEventListener('click', () => {
        const h = c.getAttribute('data-h');
        const w = c.getAttribute('data-w');
        const eff = c.getAttribute('data-eff');
        if (h && w) {
          this.setInputValue('input-height', h);
          this.setInputValue('input-weight', w);
          this.recalculate();
          this.showToast(`Đã áp dụng: Chiều cao ${h} cm, Cân nặng thực ${w} kg → Cân chống sốc: ${eff} kg`);
          this.closeWeightLookupModal();
        }
      });
    });

    // Bind CDC row click
    const cdcRows = modal.querySelectorAll('.cdss-cdc-row[data-age][data-weight]');
    cdcRows.forEach(r => {
      r.addEventListener('click', () => {
        const age = r.getAttribute('data-age');
        const weight = r.getAttribute('data-weight');
        if (age && weight) {
          this.setInputValue('input-age', age);
          this.setInputValue('input-weight', weight);
          this.recalculate();
          this.showToast(`Đã áp dụng trẻ ${age} tuổi → Cân nặng CDC 2014: ${weight} kg`);
          this.closeWeightLookupModal();
        }
      });
    });
  }

  private getWeightModalTabHtml(): string {
    switch (this.activeModalTab) {
      case 'male_table':
        return this.renderMatrixTableHtml('male');
      case 'female_table':
        return this.renderMatrixTableHtml('female');
      case 'cdc_table':
        return this.renderCDCTableHtml();
      case 'formula_guide':
        return this.renderFormulaGuideHtml();
      default:
        return '';
    }
  }

  private renderMatrixTableHtml(gender: Gender): string {
    const isMale = gender === 'male';
    const patient = this.currentPlan?.patient;
    const curHeight = patient?.heightCm ? Math.round(patient.heightCm) : undefined;
    const curWeight = patient?.actualWeightKg ? Math.round(patient.actualWeightKg) : undefined;
    const curGender = patient?.gender;

    let matchedH: number | undefined = undefined;
    let matchedW: number | undefined = undefined;
    if (curHeight && curWeight && curGender === gender && patient.ageYears >= 16) {
      matchedH = ADULT_SHOCK_HEIGHTS.reduce((prev, curr) => Math.abs(curr - curHeight) < Math.abs(prev - curHeight) ? curr : prev);
      matchedW = ADULT_SHOCK_WEIGHTS.reduce((prev, curr) => Math.abs(curr - curWeight) < Math.abs(prev - curWeight) ? curr : prev);
    }

    const rowsHtml = ADULT_SHOCK_HEIGHTS.map(h => {
      const isRowHighlight = matchedH === h;
      const cellsHtml = ADULT_SHOCK_WEIGHTS.map(w => {
        const cell = getAdultShockCell(h, w, gender);
        const isCurrent = matchedH === h && matchedW === w;
        const cellClass = isCurrent
          ? 'cdss-matrix-cell cdss-matrix-cell--current'
          : cell.isAdjusted
            ? 'cdss-matrix-cell cdss-matrix-cell--adjusted'
            : 'cdss-matrix-cell cdss-matrix-cell--real';

        const tooltip = `Cao ${h}cm, Nặng ${w}kg → BMI ${cell.bmi} kg/m² ${cell.isAdjusted ? '(≥25: Béo phì)' : '(<25: Chuẩn)'} → Cân chống sốc: ${cell.tableWeight}kg (Click để áp dụng)`;

        return `
          <td class="${cellClass}" data-h="${h}" data-w="${w}" data-eff="${cell.tableWeight}" title="${tooltip}">
            ${cell.isAdjusted ? cell.tableWeight : '<span style="opacity:0.4; font-size:0.6rem;">BN</span>'}
          </td>
        `;
      }).join('');

      return `
        <tr class="${isRowHighlight ? 'cdss-matrix-row--highlight' : ''}">
          <th class="cdss-matrix-th-left">${h}</th>
          ${cellsHtml}
          <th class="cdss-matrix-th-right">${h}</th>
        </tr>
      `;
    }).join('');

    return `
      <div>
        <div class="cdss-matrix-guide-bar">
          <div>
            <strong style="color:${isMale ? '#0284c7' : '#ec4899'}; font-size:0.85rem;">
              <i class="fa-solid ${isMale ? 'fa-mars' : 'fa-venus'}"></i>
              BẢNG CÂN NẶNG CHỐNG SỐC SXHD — ${isMale ? 'NAM' : 'NỮ'} (PHỤ LỤC 11 · QĐ 3848/2026)
            </strong>
            <div style="color:var(--cdss-text-muted); margin-top:2px;">
              Chiều cao: 145 – 187 cm &bull; Cân nặng thực tế: 45 – 101 kg. Click vào ô bất kỳ để điền nhanh vào form tính dịch.
            </div>
          </div>
          <div class="cdss-matrix-legend">
            <div class="cdss-matrix-legend-item">
              <span class="cdss-matrix-legend-box" style="background:#e0f2fe;"></span>
              <span><strong>BMI &lt; 25:</strong> Sử dụng cân nặng thực BN</span>
            </div>
            <div class="cdss-matrix-legend-item">
              <span class="cdss-matrix-legend-box" style="background:#ffffff; border:1px solid #cbd5e1;"></span>
              <span><strong>BMI &ge; 25:</strong> Cân nặng hiệu chỉnh (AdjBW)</span>
            </div>
            ${matchedH && matchedW ? `
              <div class="cdss-matrix-legend-item" style="color:var(--cdss-danger); font-weight:700;">
                <span class="cdss-matrix-legend-box" style="background:#ef4444; border-color:#facc15;"></span>
                <span>BN hiện tại: Cao ${matchedH}cm, Nặng ${matchedW}kg</span>
              </div>
            ` : ''}
          </div>
        </div>

        <div class="cdss-matrix-wrapper">
          <table class="cdss-matrix-table">
            <thead>
              <tr>
                <th class="cdss-matrix-corner">Cao (cm)</th>
                ${ADULT_SHOCK_WEIGHTS.map(w => `<th class="cdss-matrix-th-top">${w}</th>`).join('')}
                <th class="cdss-matrix-corner">Cao (cm)</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  private renderCDCTableHtml(): string {
    const patient = this.currentPlan?.patient;
    const curAge = patient?.ageYears;
    const curGender = patient?.gender || 'male';

    const ages = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
    const rowsHtml = ages.map(age => {
      const entry = CDC_STANDARD_WEIGHT[age];
      const isCurrentAge = curAge !== undefined && Math.round(curAge) === age;
      const targetWeight = curGender === 'male' ? entry.male : entry.female;

      return `
        <tr class="cdss-cdc-row ${isCurrentAge ? 'current-age-row' : ''}" data-age="${age}" data-weight="${targetWeight}" style="cursor:pointer;" title="Click để áp dụng cho trẻ ${age} tuổi">
          <td style="font-weight:700;">${age} tuổi ${isCurrentAge ? '<span style="font-size:0.7rem; color:var(--cdss-primary); font-weight:800;">(BN Hiện Tại)</span>' : ''}</td>
          <td style="color:${curGender === 'male' && isCurrentAge ? 'var(--cdss-primary)' : 'inherit'}; font-weight:${curGender === 'male' && isCurrentAge ? '900' : '600'};">${entry.male} kg</td>
          <td style="color:${curGender === 'female' && isCurrentAge ? 'var(--cdss-primary)' : 'inherit'}; font-weight:${curGender === 'female' && isCurrentAge ? '900' : '600'};">${entry.female} kg</td>
        </tr>
      `;
    }).join('');

    return `
      <div style="max-width:760px; margin:0 auto;">
        <div style="background:var(--cdss-surface); border:1px solid var(--cdss-border); border-radius:8px; padding:0.85rem 1.1rem; margin-bottom:1rem;">
          <h4 style="margin:0 0 0.4rem 0; font-size:0.92rem; font-weight:800; color:var(--cdss-text); display:flex; align-items:center; gap:0.4rem;">
            <i class="fa-solid fa-child text-primary"></i>
            <span>1. CÂN NẶNG HIỆU CHỈNH Ở TRẺ EM THỪA CÂN HOẶC BÉO PHÌ (Mức 50% Bách Phân Vị)</span>
          </h4>
          <div style="font-size:0.78rem; color:var(--cdss-text-muted); font-style:italic; margin-bottom:0.5rem;">
            (Dựa theo hướng dẫn của CDC 2014 — Trích Phụ lục 11 Quyết định số 3848/QĐ-BYT ngày 08/12/2026)
          </div>
          <div style="font-size:0.75rem; color:var(--cdss-danger); background:rgba(239,68,68,0.06); border-left:3px solid var(--cdss-danger); padding:0.5rem 0.75rem; border-radius:4px; line-height:1.45;">
            <strong>Khuyến cáo QĐ 3848/BYT (2026):</strong> Nên đánh giá lại <strong>sau giờ đầu tiên</strong> bằng cách đo áp lực tĩnh mạch trung tâm (CVP) hoặc <u>siêu âm tại giường (POCUS) khảo sát sự biến thiên đường kính tĩnh mạch chủ dưới (IVC)</u> để quyết định tốc độ dịch truyền tiếp theo. Tính lượng nước tiểu theo cân nặng hiệu chỉnh (Mục 5.6.2).
          </div>
        </div>

        <div class="cdss-cdc-table-wrap">
          <table class="cdss-cdc-table">
            <thead>
              <tr>
                <th>Tuổi (năm)</th>
                <th><i class="fa-solid fa-mars" style="color:#0284c7;"></i> Nam (kg)</th>
                <th><i class="fa-solid fa-venus" style="color:#ec4899;"></i> Nữ (kg)</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  private renderFormulaGuideHtml(): string {
    return `
      <div class="cdss-formula-card">
        <h4 style="margin:0 0 0.75rem 0; font-size:1rem; font-weight:800; color:var(--cdss-text); border-bottom:1px solid var(--cdss-border-subtle); padding-bottom:0.5rem;">
          <i class="fa-solid fa-book-medical text-primary"></i>
          HƯỚNG DẪN TÍNH CÂN NẶNG BÙ DỊCH CHỐNG SỐC SXHD (PHỤ LỤC 11 · QĐ 3848/QĐ-BYT 2026)
        </h4>

        <!-- Phần Người Lớn -->
        <div style="margin-bottom:1.25rem;">
          <h5 style="font-size:0.88rem; font-weight:800; color:var(--cdss-primary); margin:0 0 0.5rem 0;">
            1. Cân nặng (CN) chống sốc ở người lớn &amp; PNCT 3 tháng cuối (Mục 3.3.2 &amp; 5.4.2 &amp; PL 11)
          </h5>
          <div style="font-size:0.8rem; line-height:1.6; color:var(--cdss-text); padding-left:0.5rem;">
            <div><strong>a) BMI &lt; 25 kg/m²:</strong> sử dụng <u>Cân nặng thực tế</u>.</div>
            <div><strong>b) BMI &ge; 25 kg/m² (hoặc PNCT 3 tháng cuối):</strong> sử dụng <u>Cân nặng hiệu chỉnh</u> (áp dụng cho cả dịch truyền, liều thuốc và chế phẩm máu).</div>
            
            <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border); border-radius:8px; padding:0.75rem 1rem; margin:0.6rem 0;">
              <div style="font-weight:700; color:var(--cdss-text); margin-bottom:0.35rem;">+ CN lý tưởng (IBW - kg):</div>
              <div style="font-family:var(--cdss-font-mono); font-size:0.82rem; color:var(--cdss-text); padding-left:0.75rem;">
                &bull; <strong>Nữ:</strong> 45,5 + 0,91 &times; (chiều cao (cm) - 152,4)<br/>
                &bull; <strong>Nam:</strong> 50,0 + 0,91 &times; (chiều cao (cm) - 152,4)
              </div>
              <div style="font-weight:700; color:var(--cdss-primary); margin-top:0.6rem; margin-bottom:0.35rem;">+ CN hiệu chỉnh (AdjBW - kg):</div>
              <div style="font-family:var(--cdss-font-mono); font-size:0.85rem; font-weight:800; color:var(--cdss-primary); padding-left:0.75rem;">
                CN hiệu chỉnh = CN lý tưởng + 0,4 &times; (CN thực - CN lý tưởng)
              </div>
            </div>
          </div>
        </div>

        <!-- Phần Trẻ Em -->
        <div>
          <h5 style="font-size:0.88rem; font-weight:800; color:#0284c7; margin:0 0 0.5rem 0;">
            2. Cân nặng hiệu chỉnh ở trẻ em thừa cân hoặc béo phì (CDC 2014 — Phụ lục 11)
          </h5>
          <div style="font-size:0.8rem; line-height:1.6; color:var(--cdss-text); padding-left:0.5rem;">
            <div>&bull; Khi cân nặng thực của trẻ vượt quá ngưỡng thừa cân (&gt; 120% so với cân nặng chuẩn theo tuổi CDC 2014): <strong>Áp dụng Cân nặng hiệu chỉnh mức 50% bách phân vị</strong> theo bảng CDC 2014 để tính lượng dịch, tốc độ truyền, thuốc và chế phẩm máu.</div>
            <div>&bull; <em>Điểm mới QĐ 3848 (2026): Nên đánh giá lại sau giờ đầu tiên bằng đo CVP hoặc siêu âm tại giường POCUS khảo sát biến thiên đường kính tĩnh mạch chủ dưới (IVC) để quyết định tốc độ dịch truyền tiếp theo.</em></div>
          </div>
        </div>
      </div>
    `;
  }

  private renderAlerts(plan: DengueCDSSPlan): void {
    const wrap = document.getElementById('cdss-alerts-wrap');
    if (!wrap) return;

    if (plan.alerts.length === 0) {
      wrap.innerHTML = '';
      return;
    }

    wrap.innerHTML = plan.alerts.map(a => `
      <div class="cdss-alert-box cdss-alert-box--${a.level}">
        <i class="fa-solid ${a.level === 'danger' ? 'fa-triangle-exclamation' : a.level === 'warning' ? 'fa-circle-exclamation' : 'fa-circle-info'}"></i>
        <div class="cdss-alert-body">
          <strong>${a.title}</strong>
          <div>${a.message}</div>
        </div>
      </div>
    `).join('');
  }

  private renderDirective(plan: DengueCDSSPlan): void {
    const wrap = document.getElementById('cdss-directive-wrap');
    if (!wrap) return;

    const { branchDecision, patient } = plan;
    const isDanger = branchDecision.branchType === 'blood' || branchDecision.branchType === 'refractory_shock';
    const isWarning = branchDecision.branchType === 'cpt';

    wrap.innerHTML = `
      <div class="cdss-directive-card ${isDanger ? 'directive--danger' : isWarning ? 'directive--warning' : ''}">
        <div class="cdss-directive-header">
          <h2 class="cdss-directive-title">
            <i class="fa-solid ${isDanger ? 'fa-triangle-exclamation text-danger' : isWarning ? 'fa-arrow-trend-up text-warning' : 'fa-circle-check text-primary'}"></i>
            <span>${branchDecision.title}</span>
          </h2>
          <span class="cdss-directive-tag" style="background:${isDanger ? 'rgba(239,68,68,0.1)' : isWarning ? 'rgba(245,158,11,0.1)' : 'rgba(2,132,199,0.1)'}; color:${isDanger ? 'var(--cdss-danger)' : isWarning ? 'var(--cdss-warning)' : 'var(--cdss-primary)'};">
            ${branchDecision.branchType === 'blood' ? 'MẤT MÁU CẤP' : branchDecision.branchType === 'cpt' ? 'THOÁT HUYẾT TƯƠNG TRƠ' : branchDecision.branchType === 'refractory_shock' ? 'SỐC KHÁNG TRỊ' : 'ĐÁP ỨNG CHUẨN'}
          </span>
        </div>

        <div class="cdss-directive-action-banner ${isDanger ? 'action--danger' : isWarning ? 'action--warning' : 'action--primary'}">
          <i class="fa-solid fa-arrow-right-arrow-left" style="font-size:1.1rem;"></i>
          <div>
            <div style="font-size:0.72rem; text-transform:uppercase; letter-spacing:0.04em; font-weight:800; opacity:0.85;">Khuyến Cáo Xử Trí Ưu Tiên (QĐ 3848/QĐ-BYT):</div>
            <strong style="font-size:0.95rem;">${branchDecision.recommendedFluid}</strong>
          </div>
        </div>

        <div class="cdss-directive-reasoning">
          <strong>Lý luận lâm sàng:</strong> ${branchDecision.reasoning}
        </div>

        <!-- Thanh Thử Nghiệm Kịch Bản Lâm Sàng 1 Chạm -->
        <div class="cdss-scenario-bar">
          <div class="cdss-scenario-bar-header">
            <span class="cdss-scenario-title">
              <i class="fa-solid fa-shuffle text-primary"></i> <span>Diễn Tiến &amp; Kịch Bản:</span>
            </span>
            <div class="cdss-scenario-select-wrap">
              <select id="cdss-scenario-quick-select" class="cdss-scenario-quick-select" onchange="window.__dengueSetScenario(this.value);" aria-label="Xổ chọn nhanh kịch bản diễn tiến">
                <option value="good" ${patient.clinicalResponse === 'good' ? 'selected' : ''}>Ổn định — Bù dịch nấc thang chuẩn</option>
                <option value="refractory_hct_high" ${patient.clinicalResponse === 'refractory_hct_high' ? 'selected' : ''}>Hct cao ≥ 40% — Đổi CPT (WHO 2025)</option>
                <option value="refractory_bleeding" ${patient.clinicalResponse === 'refractory_bleeding' ? 'selected' : ''}>Xuất huyết nặng / ẩn — Truyền máu HCL (PL 12)</option>
                <option value="refractory_shock_cvp" ${patient.clinicalResponse === 'refractory_shock_cvp' ? 'selected' : ''}>Sốc thất bại bù dịch — CVP / POCUS &amp; Vận mạch</option>
                <option value="liver_failure" ${patient.clinicalResponse === 'liver_failure' ? 'selected' : ''}>Tổn thương gan cấp — NAC 3 mốc CN (Mục 4.6)</option>
                <option value="fluid_overload" ${patient.clinicalResponse === 'fluid_overload' ? 'selected' : ''}>Dư dịch / Phù phổi / Suy hô hấp (Mục 4.2–4.3)</option>
              </select>
              <i class="fa-solid fa-chevron-down cdss-scenario-select-arrow"></i>
            </div>
          </div>

          <div class="cdss-scenario-chips-row">
            <button type="button" class="cdss-scenario-btn ${patient.clinicalResponse === 'good' ? 'active' : ''}" onclick="window.__dengueSetScenario('good');" title="Đáp ứng tốt sau bù dịch, tiếp tục nấc thang giảm dần">
              <span class="cdss-scen-dot cdss-scen-dot--good"></span>
              <span>Ổn định</span>
            </button>
            <button type="button" class="cdss-scenario-btn cdss-scenario-btn--warn ${patient.clinicalResponse === 'refractory_hct_high' ? 'active' : ''}" onclick="window.__dengueSetScenario('refractory_hct_high');" title="Hct còn cao ≥ 40%: Thoát huyết tương nặng → Đổi CPT (Dextran/Gelatin)">
              <span class="cdss-scen-dot cdss-scen-dot--cpt"></span>
              <span>Hct ≥ 40% (Đổi CPT)</span>
            </button>
            <button type="button" class="cdss-scenario-btn cdss-scenario-btn--danger ${patient.clinicalResponse === 'refractory_bleeding' ? 'active' : ''}" onclick="window.__dengueSetScenario('refractory_bleeding');" title="Hct tụt hoặc xuất huyết nặng → Báo động đỏ truyền máu HCL (PL 12)">
              <span class="cdss-scen-dot cdss-scen-dot--blood"></span>
              <span>Xuất huyết (Máu HCL)</span>
            </button>
            <button type="button" class="cdss-scenario-btn cdss-scenario-btn--cvp ${patient.clinicalResponse === 'refractory_shock_cvp' ? 'active' : ''}" onclick="window.__dengueSetScenario('refractory_shock_cvp');" title="Sốc thất bại bù dịch ≥ 40–60 ml/kg → CVP / POCUS 3 nhánh & Vận mạch">
              <span class="cdss-scen-dot cdss-scen-dot--cvp"></span>
              <span>CVP / POCUS &amp; Vận Mạch</span>
            </button>
            <button type="button" class="cdss-scenario-btn cdss-scenario-btn--liver ${patient.clinicalResponse === 'liver_failure' ? 'active' : ''}" onclick="window.__dengueSetScenario('liver_failure');" title="AST/ALT ≥ 1000 U/L → Phác đồ NAC 3 mức cân nặng (Mục 4.6)">
              <span class="cdss-scen-dot cdss-scen-dot--liver"></span>
              <span>Suy Gan (NAC)</span>
            </button>
            <button type="button" class="cdss-scenario-btn cdss-scenario-btn--overload ${patient.clinicalResponse === 'fluid_overload' ? 'active' : ''}" onclick="window.__dengueSetScenario('fluid_overload');" title="Quá tải tuần hoàn, tràn dịch đa màng, phù phổi cấp → Ngưng dịch, NCPAP, Furosemid">
              <span class="cdss-scen-dot cdss-scen-dot--overload"></span>
              <span>Dư Dịch / Phù Phổi</span>
            </button>
          </div>
        </div>
      </div>
    `;

    // Global scenario setter helper
    (window as any).__dengueSetScenario = (scenario: string) => {
      const respEl = document.getElementById('input-response') as HTMLSelectElement | null;
      if (respEl) {
        respEl.value = scenario;
      }
      const quickSel = document.getElementById('cdss-scenario-quick-select') as HTMLSelectElement | null;
      if (quickSel && quickSel.value !== scenario) {
        quickSel.value = scenario;
      }
      if (scenario === 'refractory_bleeding') {
        const bl = document.getElementById('input-bleeding') as HTMLInputElement | null;
        if (bl) bl.checked = true;
      } else if (scenario === 'liver_failure') {
        const ast = document.getElementById('input-ast-alt') as HTMLInputElement | null;
        if (ast && !ast.value) ast.value = '1500';
      }
      this.routeForClinicalResponse(scenario);
      this.recalculate();
    };
  }

  private updateWorkspaceModeSwitcher(plan: DengueCDSSPlan): void {
    const stageBtns = document.querySelectorAll('.cdss-stage-btn');
    stageBtns.forEach(btn => {
      const m = btn.getAttribute('data-mode');
      if (m === this.activeWorkspaceMode) {
        btn.classList.add('active');
        if (m === 'stage_icu' && plan.patient.clinicalResponse !== 'good') {
          btn.classList.add('mode-danger');
        } else {
          btn.classList.remove('mode-danger');
        }
      } else {
        btn.classList.remove('active', 'mode-danger');
      }
    });

    const dot = document.getElementById('refractory-alert-dot');
    if (dot) {
      const isIcuResp = plan.patient.clinicalResponse !== 'good' && plan.patient.clinicalResponse !== 'refractory_hct_high';
      dot.style.display = isIcuResp ? 'inline-flex' : 'none';
    }

    const colloidDot = document.getElementById('colloid-alert-dot');
    if (colloidDot) {
      colloidDot.style.display = (plan.colloidPlan.isOverLimit || plan.patient.clinicalResponse === 'refractory_hct_high') ? 'inline-flex' : 'none';
    }

    const timelineBadge = document.getElementById('timeline-count-badge');
    if (timelineBadge) {
      timelineBadge.textContent = String(this.timelineEntries.length);
      timelineBadge.style.display = this.timelineEntries.length > 0 ? 'inline-flex' : 'none';
    }
  }

  private renderWorkspaceContent(): void {
    const container = document.getElementById('cdss-workspace-content');
    if (!container || !this.currentPlan) return;

    const plan = this.currentPlan;

    switch (this.activeWorkspaceMode) {
      case 'stage_triage':
        this.renderOutpatientSpecialView(container, plan);
        break;
      case 'stage_fluids':
        this.renderStageFluidsView(container, plan);
        break;
      case 'stage_icu':
        this.renderStageIcuView(container, plan);
        break;
      case 'stage_monitoring':
        this.renderStageMonitoringView(container, plan);
        break;
    }
  }

  // STAGE 2: TRUYỀN DỊCH HỒI SỨC (HỢP NHẤT ĐIỆN GIẢI TINH THỂ <-> CAO PHÂN TỬ WHO 2025 & ALBUMIN)
  private renderStageFluidsView(container: HTMLElement, plan: DengueCDSSPlan): void {
    const isColloidRecommended = plan.branchDecision.branchType === 'cpt' || plan.patient.clinicalResponse === 'refractory_hct_high';
    const isOverLimit = plan.colloidPlan.isOverLimit;

    container.innerHTML = `
      <div class="cdss-subnav-bar">
        <div class="cdss-subnav-segment" role="tablist" aria-label="Phân hệ truyền dịch">
          <button type="button" class="cdss-subnav-btn ${this.activeFluidSubMode === 'crystalloid' ? 'active' : ''}" data-fluid-sub="crystalloid" role="tab">
            <i class="fa-solid fa-table-list" aria-hidden="true"></i>
            <span>Điện giải tinh thể (PL 3–10)</span>
          </button>
          <button type="button" class="cdss-subnav-btn ${this.activeFluidSubMode === 'colloid' ? 'active' : ''} ${isColloidRecommended ? 'is-attention' : ''}" data-fluid-sub="colloid" role="tab">
            <i class="fa-solid fa-flask-vial" aria-hidden="true"></i>
            <span>Cao phân tử (WHO 2025) &amp; Albumin</span>
            ${isOverLimit ? '<span class="cdss-inline-flag is-danger">Vượt ngưỡng</span>' : isColloidRecommended ? '<span class="cdss-inline-flag is-warn">Khuyến cáo</span>' : ''}
          </button>
        </div>

        <div class="cdss-subnav-quick-scenario">
          <span class="cdss-subnav-meta">Chuyển nhanh nhánh:</span>
          <button type="button" class="cdss-mini-link" data-quick-resp="good">Chuẩn</button>
          <button type="button" class="cdss-mini-link is-warn" data-quick-resp="refractory_hct_high">Hct ≥ 40%</button>
          <button type="button" class="cdss-mini-link is-danger" data-quick-resp="refractory_bleeding">Xuất huyết</button>
          <button type="button" class="cdss-mini-link is-danger" data-quick-resp="refractory_shock_cvp">Sốc trơ ICU</button>
        </div>
      </div>

      <div id="cdss-stage-fluids-body"></div>
    `;

    const bodyEl = container.querySelector('#cdss-stage-fluids-body') as HTMLElement | null;
    if (bodyEl) {
      if (this.activeFluidSubMode === 'colloid') {
        this.renderColloidScheduleView(bodyEl, plan);
      } else {
        this.renderFluidScheduleView(bodyEl, plan);
      }
    }

    container.querySelectorAll('[data-fluid-sub]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const sub = (e.currentTarget as HTMLElement).getAttribute('data-fluid-sub') as FluidSubMode;
        if (sub && sub !== this.activeFluidSubMode) {
          this.activeFluidSubMode = sub;
          this.renderStageFluidsView(container, plan);
        }
      });
    });

    container.querySelectorAll('[data-quick-resp]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const resp = (e.currentTarget as HTMLElement).getAttribute('data-quick-resp');
        if (resp && typeof (window as any).__dengueSetScenario === 'function') {
          (window as any).__dengueSetScenario(resp);
        }
      });
    });
  }

  // VIEW 1: BẢNG CỌC DỊCH BAN ĐẦU (INITIAL FLUID VIEW — QĐ 3848/QĐ-BYT 2026)
  private renderFluidScheduleView(container: HTMLElement, plan: DengueCDSSPlan): void {
    const mlPerKg = Math.round(plan.totalVolumeMl / plan.weightResult.adjustedWeightKg);
    const bottles500 = Math.ceil(plan.totalVolumeMl / 500);

    const ageGroup = plan.ageGroup;
    const tpls = DENGUE_FLUID_TEMPLATES[plan.patient.severity][ageGroup];
    const discontinueItems = plan.discontinuationChecklist || DENGUE_DISCONTINUATION_CHECKLIST;

    const selectedPref = plan.patient.preferredFluid || 'auto';
    const activeFluidSpec = plan.fluidInfo.id === 'ringer_lactate'
      ? 'Na⁺ 130 · K⁺ 4 · Cl⁻ 109 · Lactat 28 mEq/L (273 mOsm/L)'
      : plan.fluidInfo.id === 'ringer_acetate'
        ? 'Na⁺ 130 · K⁺ 4 · Cl⁻ 109 · Acetat 28 mEq/L (270 mOsm/L · không qua gan)'
        : 'Na⁺ 154 · Cl⁻ 154 mEq/L (308 mOsm/L · đẳng trương)';

    container.innerHTML = `
      <!-- Compact 3-Cell Clinical Metric Strip -->
      <div class="cdss-fluid-kpi-strip">
        <div class="cdss-fluid-kpi-cell">
          <span class="cdss-fluid-kpi-k">Tổng dịch ban đầu</span>
          <div class="cdss-fluid-kpi-row">
            <strong class="cdss-fluid-kpi-v">${plan.totalVolumeMl.toLocaleString('vi-VN')} <small>ml</small></strong>
            <span class="cdss-fluid-kpi-sub">~${mlPerKg} ml/kg</span>
          </div>
        </div>

        <div class="cdss-fluid-kpi-cell">
          <span class="cdss-fluid-kpi-k">Thời lượng dự kiến</span>
          <div class="cdss-fluid-kpi-row">
            <strong class="cdss-fluid-kpi-v">${plan.totalDurationHours} <small>giờ</small></strong>
            <span class="cdss-fluid-kpi-sub">${plan.fluidRows.length} bậc giảm tốc</span>
          </div>
        </div>

        <div class="cdss-fluid-kpi-cell" id="kpi-card-fluid">
          <span class="cdss-fluid-kpi-k">Dự trù chai 500ml</span>
          <div class="cdss-fluid-kpi-row">
            <strong class="cdss-fluid-kpi-v">${bottles500} <small>chai</small></strong>
            <span class="cdss-fluid-kpi-sub ${plan.fluidInfo?.isContraindicatedRL ? 'is-danger' : ''}">${plan.fluidInfo?.name || 'Ringer Lactate'}</span>
          </div>
        </div>
      </div>

      <!-- Compact Single-Row Crystalloid Selector Bar -->
      <section class="cdss-fluid-selector-card cdss-fluid-selector-card--minimal" id="cdss-fluid-selector-card">
        <div class="cdss-fluid-min-row">
          <div class="cdss-fluid-min-left">
            <span class="cdss-fluid-min-label">Dịch tinh thể</span>
            <div class="cdss-fluid-seg-group" role="group" aria-label="Chọn dịch truyền tinh thể">
              <button type="button" class="cdss-fluid-tile cdss-fluid-seg-btn ${selectedPref === 'auto' ? 'is-active' : ''}" data-fluid-id="auto" title="Tự động chuẩn hóa theo men gan và bệnh nền (QĐ 3848)">
                Tự động
              </button>
              <button type="button" class="cdss-fluid-tile cdss-fluid-seg-btn ${selectedPref === 'ringer_lactate' ? 'is-active' : ''} ${plan.fluidInfo.isContraindicatedRL ? 'is-contraindicated' : ''}" data-fluid-id="ringer_lactate" title="${plan.fluidInfo.isContraindicatedRL ? plan.fluidInfo.reason : 'Ringer Lactate chuẩn BYT'}">
                Ringer Lactat${plan.fluidInfo.isContraindicatedRL ? ' · Tránh' : ''}
              </button>
              <button type="button" class="cdss-fluid-tile cdss-fluid-seg-btn ${selectedPref === 'ringer_acetate' ? 'is-active' : ''}" data-fluid-id="ringer_acetate" title="Ưu tiên khi tổn thương gan AST/ALT ≥ 400–1000 U/L hoặc thiếu máu tan máu">
                Ringer Acetat
              </button>
              <button type="button" class="cdss-fluid-tile cdss-fluid-seg-btn ${selectedPref === 'nacl_09' ? 'is-active' : ''}" data-fluid-id="nacl_09" title="NaCl 0,9% đẳng trương thay thế">
                NaCl 0,9%
              </button>
            </div>
          </div>

          <button type="button" id="btn-toggle-fluid-compare" class="cdss-text-btn cdss-fluid-compare-btn" title="Xem bảng so sánh điện giải 3 loại dịch tinh thể">
            <i class="fa-solid fa-scale-balanced" aria-hidden="true"></i>
            <span>${this.showFluidCompareTable ? 'Ẩn điện giải' : 'So sánh điện giải'}</span>
          </button>
        </div>

        <div class="cdss-fluid-min-meta ${plan.fluidInfo.isContraindicatedRL ? 'is-danger' : ''}">
          ${plan.fluidInfo.isContraindicatedRL
            ? `<i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> <span><strong>Tránh Ringer Lactat</strong> (tổn thương gan / tan máu — Mục 4.6, 5.5). Đang áp dụng <strong>${plan.fluidInfo.name}</strong> · ${activeFluidSpec}</span>`
            : `<span>Đang dùng <strong>${plan.fluidInfo.name}</strong> · ${activeFluidSpec}</span>`}
        </div>

        ${this.showFluidCompareTable ? `
          <div class="cdss-fluid-compare-wrap">
            <div style="font-size:0.76rem; font-weight:700; color:var(--cdss-text); margin-bottom:0.35rem;">
              So sánh điện giải 3 dịch tinh thể (QĐ 3848/QĐ-BYT 2026)
            </div>
            <div class="cdss-table-scroll">
              <table class="cdss-fluid-compare-table">
                <thead>
                  <tr>
                    <th>Chỉ tiêu so sánh</th>
                    <th>Ringer Lactate (RL)</th>
                    <th>Ringer Acetat (RA)</th>
                    <th>Natri Clorid 0,9% (NaCl)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Nồng độ Na⁺ (mmol/L)</strong></td>
                    <td>130</td>
                    <td>130</td>
                    <td>154 (Cao hơn sinh lý)</td>
                  </tr>
                  <tr>
                    <td><strong>Nồng độ Cl⁻ (mmol/L)</strong></td>
                    <td>109 (Gần sinh lý)</td>
                    <td>109 (Gần sinh lý)</td>
                    <td>154 (Nguy cơ toan tăng clo)</td>
                  </tr>
                  <tr>
                    <td><strong>Nồng độ K⁺ / Ca²⁺</strong></td>
                    <td>K⁺ 4 / Ca²⁺ 1,5 mmol/L</td>
                    <td>K⁺ 4 / Ca²⁺ 1,5 mmol/L</td>
                    <td>0 / 0</td>
                  </tr>
                  <tr>
                    <td><strong>Hệ đệm kiềm hóa</strong></td>
                    <td>Lactate 28 mmol/L</td>
                    <td>Acetate 28 mmol/L</td>
                    <td>Không có hệ đệm</td>
                  </tr>
                  <tr>
                    <td><strong>Cơ quan chuyển hóa đệm</strong></td>
                    <td>Gan (oxy hóa tạo Bicarbonate)</td>
                    <td>Cơ vân &amp; mô ngoại biên (không qua gan)</td>
                    <td>Thận bài xuất</td>
                  </tr>
                  <tr>
                    <td><strong>Áp lực thẩm thấu</strong></td>
                    <td>273 mOsm/L (Đẳng trương)</td>
                    <td>270 mOsm/L (Đẳng trương)</td>
                    <td>308 mOsm/L (Hơi ưu trương)</td>
                  </tr>
                  <tr>
                    <td><strong>Chỉ định chính (QĐ 3848)</strong></td>
                    <td>SXHD có DHCB, Sốc SXHD, ưu tiên ở bệnh nhân Đái tháo đường</td>
                    <td>Ưu tiên khi AST/ALT ≥ 400–1000 U/L, suy gan cấp, Thalassemia</td>
                    <td>Thay thế khi tổn thương gan, Thalassemia, hạ Natri máu</td>
                  </tr>
                  <tr>
                    <td><strong>Chống chỉ định / Thận trọng</strong></td>
                    <td><span style="color:var(--cdss-danger); font-weight:700;">Tránh dùng khi tổn thương gan trung bình–nặng (Mục 4.6.3; CCĐ tương đối ở NL khi AST/ALT ≥ 1000)</span></td>
                    <td>Không truyền chung dây với chế phẩm máu có Citrate (chứa Ca²⁺)</td>
                    <td>Tránh truyền lượng lớn kéo dài (gây toan chuyển hóa tăng clo máu)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        ` : ''}
      </section>

      <!-- VISUAL FLUID TIMELINE -->
      <div class="cdss-timeline-card">
        <div class="cdss-timeline-header">
          <span class="cdss-timeline-title">
            <i class="fa-solid fa-chart-gantt"></i> Tiến Trình Bậc Dịch Truyền Ban Đầu Theo Giờ (QĐ 3848)
          </span>
          <span class="cdss-brand-badge" style="background:var(--cdss-primary-light); color:var(--cdss-primary); border-color:var(--cdss-primary);">
            ${plan.totalDurationHours} Giờ Truyền &bull; ${plan.fluidInfo?.name || 'Điện giải'}
          </span>
        </div>
        <div class="cdss-timeline-track" id="cdss-timeline-track">
          ${plan.fluidRows.map((r, idx) => {
            const colors = ['cdss-seg-1', 'cdss-seg-2', 'cdss-seg-3', 'cdss-seg-4', 'cdss-seg-5'];
            const colClass = colors[idx % colors.length];
            return `
              <div class="cdss-timeline-segment ${colClass}" style="flex: ${r.durationHours};" title="Cữ ${r.stepIndex}: ${r.rateMlKgH} ml/kg/h (${r.durationHours}h) - Cần ${r.totalMl} ml">
                <span>${r.rateMlKgH} ml/kg/h</span>
                <small>Cữ ${r.stepIndex} (${r.durationHours}h)</small>
              </div>
            `;
          }).join('')}
        </div>
        <div class="cdss-timeline-ticks">
          <span><i class="fa-regular fa-clock"></i> Khởi đầu: <strong>${plan.fluidRows[0]?.timeWindow.split(' - ')[0] || '08:00'}</strong></span>
          <span>${plan.fluidRows.length} giai đoạn bù dịch liên tục</span>
          <span>Kết thúc: <strong>${plan.fluidRows[plan.fluidRows.length - 1]?.timeWindow.split(' - ')[1]?.split(' ')[0] || '24h'}</strong></span>
        </div>
      </div>

      <!-- BẢNG ĐIỀU PHỐI CỌC DỊCH 5 CỘT CHUẨN LÂM SÀNG -->
      <section class="cdss-table-card">
        ${plan.fluidInfo?.isContraindicatedRL ? `
          <div style="background: rgba(239, 68, 68, 0.08); border: 1.5px solid var(--cdss-danger); border-radius: 8px; padding: 0.65rem 0.9rem; margin-bottom: 1rem; display: flex; align-items: flex-start; gap: 0.65rem; color: var(--cdss-danger); font-size: 0.8rem; line-height: 1.45;">
            <i class="fa-solid fa-triangle-exclamation" style="font-size: 1.15rem; margin-top: 0.15rem; flex-shrink: 0;"></i>
            <div>
              <div style="font-weight: 700; text-transform: uppercase; margin-bottom: 0.15rem;">Cảnh Báo Tránh Dùng Ringer Lactate (Mục 4.6 &amp; 5.5 — QĐ 3848/2026)</div>
              <div>${plan.fluidInfo.reason} Hệ thống CDSS đã <strong>tự động chuyển toàn bộ dịch trên cọc và câu lệnh EMR sang ${plan.fluidInfo.name}</strong>.</div>
            </div>
          </div>
        ` : ''}

        <div class="cdss-table-header-wrap">
          <div class="cdss-table-title-area">
            <h2 class="cdss-table-title">
              <i class="fa-solid fa-table-list"></i> Bảng Điều Phối Cọc Dịch Truyền Lâm Sàng
              <span class="cdss-table-title-badge">
                <i class="fa-solid fa-calculator"></i> Máy Infusomat® P &bull; KVO ${plan.fluidRows[0]?.kvoRateMlH || 3} ml/h
              </span>
            </h2>
            <p class="cdss-table-desc">
              Cân tính dịch: <strong>${plan.weightResult.adjustedWeightKg} kg</strong> (${plan.weightResult.isObese ? (plan.patient.ageYears >= 16 ? 'Phụ lục 11 BYT 2026' : 'PL 11 · CDC 2014') : 'Cân thực tế'}). Cung cấp trực tiếp 2 thông số cài máy: <strong>Tốc độ (ml/h)</strong> &amp; <strong>Thể tích cữ VTBI (ml)</strong>.
            </p>
          </div>
          <div style="display: flex; gap: 0.45rem; align-items: center;">
            <button type="button" id="btn-print-schedule-table" class="cdss-btn-copy-all" style="background:var(--cdss-surface); border:1px solid var(--cdss-border); color:var(--cdss-text); font-weight:600;" title="In phiếu y lệnh truyền dịch tinh thể chuẩn A4" aria-label="In Phiếu Y Lệnh">
              <i class="fa-solid fa-print" style="color:var(--cdss-primary);"></i>
              <span>In Phiếu (A4)</span>
            </button>
            <button id="btn-copy-emr-all" class="cdss-btn-copy-all" title="Copy toàn bộ y lệnh cách dùng các cữ vào Bệnh Án Điện Tử (EMR)" aria-label="Copy Y Lệnh EMR">
              <i class="fa-regular fa-copy"></i>
              <span>Copy Y Lệnh EMR</span>
            </button>
            <button id="btn-reset-durations-sub" class="cdss-action-btn cdss-action-btn--icon-only" title="Khôi phục thời lượng và tốc độ chuẩn QĐ 3848" aria-label="Đặt Lại Giờ Chuẩn">
              <i class="fa-solid fa-clock-rotate-left"></i>
            </button>
          </div>
        </div>

        <!-- Desktop / Tablet Table -->
        <div class="cdss-table-scroll">
          <table class="cdss-table">
            <thead>
              <tr>
                <th style="width: 17%;">Cột 1: Cữ &amp; Mốc Giờ</th>
                <th style="width: 20%;">Cột 2: Tốc Độ Bơm (ml/h)</th>
                <th style="width: 18%;">Cột 3: Thể Tích Cữ (VTBI)</th>
                <th style="width: 21%;">Cột 4: Chuẩn Bị Tại Cọc</th>
                <th style="width: 24%;">Cột 5: Theo Dõi &amp; Hct</th>
              </tr>
            </thead>
            <tbody>
              ${plan.fluidRows.map((r, idx) => {
                const tpl = tpls[idx];
                const durationOptions = tpl?.durationOptions || [r.durationHours];
                const optionsHtml = durationOptions.map(dur => `
                  <option value="${dur}" ${dur === r.durationHours ? 'selected' : ''}>${dur} giờ</option>
                `).join('');

                const rateOptions = tpl?.rateOptions || [r.rateMlKgH];
                const hasRateChoices = rateOptions.length > 1;
                const rateOptionsHtml = rateOptions.map(rt => `
                  <option value="${rt}" ${rt === r.rateMlKgH ? 'selected' : ''}>${rt} ml/kg/h</option>
                `).join('');

                return `
                  <tr>
                    <td>
                      <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.35rem; margin-bottom: 0.35rem;">
                        <span class="cdss-step-badge">Cữ ${r.stepIndex}</span>
                        <button type="button" class="cdss-copy-icon-btn cdss-btn-copy-row" data-row-idx="${idx}" title="Copy cách dùng Cữ ${r.stepIndex} vào EMR: ${r.emrOrderText || ''}" aria-label="Copy Y Lệnh Cữ ${r.stepIndex}">
                          <i class="fa-regular fa-copy"></i>
                        </button>
                      </div>
                      <div class="cdss-time-bold">${r.timeWindow}</div>
                      <div style="display: flex; align-items: center; gap: 0.35rem; margin-bottom: 0.35rem;">
                        <select class="cdss-duration-select cdss-picker-clean" data-row-idx="${idx}" aria-label="Thời lượng cữ ${r.stepIndex}">
                          ${optionsHtml}
                        </select>
                      </div>
                      <div class="cdss-stage-title">
                        ${r.stageName}
                        <span style="display:inline-block; margin-top:0.2rem; padding:0.12rem 0.45rem; background:rgba(14,165,233,0.1); color:var(--cdss-primary); border-radius:4px; font-size:0.68rem; font-weight:700;">
                          ${r.fluidName || plan.fluidInfo.name}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div class="cdss-val-block">
                        <div class="cdss-big-val">
                          ${r.pumpRateMlH} <span class="cdss-big-unit">ml/h</span>
                        </div>
                        ${hasRateChoices ? `
                          <div style="margin: 0.15rem 0;">
                            <select class="cdss-rate-select cdss-picker-clean" data-row-idx="${idx}" aria-label="Liều cữ ${r.stepIndex}">
                              ${rateOptionsHtml}
                            </select>
                          </div>
                        ` : `
                          <div class="cdss-sub-hint">${r.rateMlKgH} ml/kg/h &bull; Phím [RATE]</div>
                        `}
                        <div class="cdss-sub-drip">
                          <i class="fa-solid fa-water text-info" style="font-size:0.65rem;"></i> ~${r.dropsPerMin} giọt/phút <small>(${ageGroup === 'child' ? 'dây 60g' : 'dây 20g'})</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div class="cdss-val-block">
                        <div class="cdss-big-val text-primary">
                          ${r.totalMl.toLocaleString('vi-VN')} <span class="cdss-big-unit">ml</span>
                        </div>
                        <div class="cdss-sub-hint">
                          Phím [VOL] &bull; trong ${r.durationHours}h
                        </div>
                        <div style="margin-top: 0.25rem;">
                          <span class="cdss-kvo-clean" title="Khi hết thể tích cữ, máy tự hãm KVO giữ ven chống phù phổi">
                            <i class="fa-solid fa-shield-halved"></i> KVO: ${r.kvoRateMlH} ml/h
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div class="cdss-val-block">
                        ${r.bottlesToHang > 0 ? `
                          <div class="cdss-hang-clean hang-active">
                            <i class="fa-solid fa-plus-circle"></i> Treo thêm: <strong>${r.bottlesToHang}</strong> chai 500ml
                          </div>
                        ` : `
                          <div class="cdss-hang-clean">
                            <i class="fa-solid fa-circle-check text-success"></i> 0 (Dùng dịch sẵn)
                          </div>
                        `}
                        <div style="font-size:0.74rem; color:var(--cdss-text-muted);">Loại dịch: <strong>${r.fluidName || plan.fluidInfo.name}</strong></div>
                        <div style="font-size:0.74rem; color:var(--cdss-text-muted);">Có sẵn: <strong>${r.existingFluidMl} ml</strong></div>
                        <div class="cdss-pole-clean">Trên cọc: <strong>${r.totalAtPoleMl.toLocaleString('vi-VN')} ml</strong></div>
                        <div style="font-size:0.72rem; color:var(--cdss-text-muted);">Dư sau cữ: <strong>${Math.max(0, r.totalAtPoleMl - r.totalMl)} ml</strong></div>
                      </div>
                    </td>
                    <td>
                      ${r.hctCheckRequired ? `
                        <div class="cdss-hct-pill-clean">
                          <i class="fa-solid fa-vial"></i> Đo lại Hct (${r.durationHours}h)
                        </div>
                      ` : ''}
                      <div class="cdss-monitor-clean">
                        ${r.monitoringNotes}
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>

        <!-- Mobile Adaptive Fluid Cards Stack (< 768px) -->
        <div class="cdss-fluid-cards-stack">
          ${plan.fluidRows.map((r, idx) => {
            const tpl = tpls[idx];
            const durationOptions = tpl?.durationOptions || [r.durationHours];
            const optionsHtml = durationOptions.map(dur => `
              <option value="${dur}" ${dur === r.durationHours ? 'selected' : ''}>${dur} giờ</option>
            `).join('');

            const rateOptions = tpl?.rateOptions || [r.rateMlKgH];
            const hasRateChoices = rateOptions.length > 1;
            const rateOptionsHtml = rateOptions.map(rt => `
              <option value="${rt}" ${rt === r.rateMlKgH ? 'selected' : ''}>${rt} ml/kg/h</option>
            `).join('');

            return `
              <div class="cdss-mfluid-card ${r.hctCheckRequired ? 'cdss-mfluid-card--hct' : ''}">
                <div class="cdss-mfluid-card-header">
                  <div class="cdss-step-badge">Cữ ${r.stepIndex}</div>
                  <button type="button" class="cdss-copy-icon-btn cdss-btn-copy-row" data-row-idx="${idx}" title="Copy cách dùng Cữ ${r.stepIndex} vào EMR: ${r.emrOrderText || ''}" style="margin-left: 0.35rem;" aria-label="Copy Y Lệnh Cữ ${r.stepIndex}">
                    <i class="fa-regular fa-copy"></i>
                  </button>
                  <div class="cdss-mfluid-timewindow">${r.timeWindow}</div>
                  <div class="cdss-duration-picker" style="margin-left:auto;">
                    <select class="cdss-duration-select cdss-picker-clean" data-row-idx="${idx}" aria-label="Thời lượng cữ ${r.stepIndex}">
                      ${optionsHtml}
                    </select>
                  </div>
                </div>

                ${hasRateChoices ? `
                  <div style="margin: 0.25rem 0 0.4rem 0;">
                    <label style="font-size:0.72rem; color:var(--cdss-text-muted);"><i class="fa-solid fa-sliders"></i> Liều:</label>
                    <select class="cdss-rate-select cdss-picker-clean" data-row-idx="${idx}" aria-label="Liều cữ ${r.stepIndex}">
                      ${rateOptionsHtml}
                    </select>
                  </div>
                ` : ''}

                <div class="cdss-mfluid-stage-title" style="margin-bottom:0.5rem;">${r.stageName}</div>

                <div class="cdss-mfluid-stats-grid">
                  <div class="cdss-mfluid-stat">
                    <span class="cdss-mfluid-stat-label"><i class="fa-solid fa-calculator"></i> Tốc độ (ml/h)</span>
                    <strong class="cdss-mfluid-stat-val text-primary">${r.pumpRateMlH} <small>ml/h</small></strong>
                    <span class="cdss-mfluid-stat-sub">${r.rateMlKgH} ml/kg/h &bull; ~${r.dropsPerMin} giọt/ph</span>
                  </div>
                  <div class="cdss-mfluid-stat">
                    <span class="cdss-mfluid-stat-label"><i class="fa-solid fa-droplet text-primary"></i> Thể tích (VTBI)</span>
                    <strong class="cdss-mfluid-stat-val">${r.totalMl.toLocaleString('vi-VN')} <small>ml</small></strong>
                    <span class="cdss-mfluid-stat-sub">${r.durationHours}h &bull; KVO: ${r.kvoRateMlH} ml/h</span>
                  </div>
                  <div class="cdss-mfluid-stat">
                    <span class="cdss-mfluid-stat-label">Treo Thêm</span>
                    <strong class="cdss-mfluid-stat-val ${r.bottlesToHang > 0 ? 'text-danger' : ''}">
                      ${r.bottlesToHang > 0 ? `+${r.bottlesToHang} chai 500ml` : '0 (Dùng sẵn)'}
                    </strong>
                    <span class="cdss-mfluid-stat-sub">Có sẵn: ${r.existingFluidMl} ml</span>
                  </div>
                  <div class="cdss-mfluid-stat">
                    <span class="cdss-mfluid-stat-label">Tại Cọc</span>
                    <strong class="cdss-mfluid-stat-val text-teal-600">${r.totalAtPoleMl.toLocaleString('vi-VN')} <small>ml</small></strong>
                    <span class="cdss-mfluid-stat-sub">Dư: ${Math.max(0, r.totalAtPoleMl - r.totalMl)} ml</span>
                  </div>
                </div>

                ${r.hctCheckRequired ? `
                  <div class="cdss-hct-pill-clean" style="margin-top:0.45rem; width:100%; justify-content:center;">
                    <i class="fa-solid fa-vial"></i> BẮT BUỘC ĐO LẠI HCT SAU CỮ NÀY (${r.durationHours}h)
                  </div>
                ` : ''}

                <div class="cdss-monitor-clean" style="margin-top:0.4rem;">
                  ${r.monitoringNotes}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <!-- BẢNG KIỂM TIÊU CHUẨN NGƯNG TRUYỀN DỊCH (MỤC 3.4.1.4 — QĐ 3848/QĐ-BYT 2026) -->
      <section class="cdss-table-card" style="margin-top: 1.25rem; border: 1.5px solid rgba(13, 148, 136, 0.35);">
        <div class="cdss-table-header-wrap" style="background: rgba(13, 148, 136, 0.05); padding: 0.85rem 1rem; border-bottom: 1px solid var(--cdss-border);">
          <div class="cdss-table-title-area">
            <h2 class="cdss-table-title" style="color: var(--cdss-primary); font-size: 0.95rem;">
              <i class="fa-solid fa-clipboard-check"></i> Tiêu Chuẩn Ngưng Truyền Dịch (Mục 3.4.1.4 — QĐ 3848/QĐ-BYT 2026)
              <span class="cdss-table-title-badge" style="background: rgba(13, 148, 136, 0.15); color: var(--cdss-primary);">
                An Toàn Cai Dịch
              </span>
            </h2>
            <p class="cdss-table-desc" style="color: var(--cdss-text-muted); font-size: 0.78rem;">
              Rà soát ngưng truyền dịch sớm nhất có thể khi đạt các tiêu chuẩn dưới đây để <strong>phòng ngừa quá tải và phù phổi cấp giai đoạn tái hấp thu</strong>.
            </p>
          </div>
          <button type="button" id="btn-copy-discontinue-checklist" class="cdss-btn-copy-all" style="background: var(--cdss-surface); border: 1px solid var(--cdss-border); color: var(--cdss-text);" title="Copy bảng kiểm ngưng dịch vào EMR" aria-label="Copy Bảng Kiểm Ngưng Dịch">
            <i class="fa-regular fa-copy"></i>
            <span>Copy Bảng Kiểm</span>
          </button>
        </div>

        <div style="padding: 1rem;">
          <div style="display: flex; flex-direction: column; gap: 0.65rem;">
            ${discontinueItems.map((item, idx) => `
              <label style="display: flex; align-items: flex-start; gap: 0.75rem; padding: 0.6rem 0.8rem; background: var(--cdss-surface-alt); border: 1px solid var(--cdss-border-subtle); border-radius: 8px; cursor: pointer; transition: all 0.2s ease;">
                <input type="checkbox" class="discontinue-chk-item" data-idx="${idx}" style="margin-top: 0.2rem; width: 17px; height: 17px; accent-color: var(--cdss-primary);" />
                <span style="font-size: 0.82rem; line-height: 1.45; color: var(--cdss-text); font-weight: 500;">
                  ${item.replace(/^(Lâm sàng ổn định|Hct ổn định|Thời điểm ngưng|Tổng dịch truyền|NGƯNG DỊCH NGAY)/, '<strong>$1</strong>')}
                </span>
              </label>
            `).join('')}
          </div>

          <div id="discontinue-status-bar" style="margin-top: 0.9rem; padding: 0.75rem 1rem; border-radius: 8px; background: rgba(245, 158, 11, 0.08); border: 1px solid rgba(245, 158, 11, 0.3); display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; flex-wrap: wrap;">
            <div style="display: flex; align-items: center; gap: 0.6rem; font-size: 0.8rem; color: #b45309;">
              <i class="fa-solid fa-triangle-exclamation" style="font-size: 1rem;"></i>
              <span id="discontinue-status-text">Đang duy trì truyền dịch theo bậc phác đồ. Đánh giá lại lâm sàng, PI/CRT và Hct trước mỗi lần giảm tốc độ.</span>
            </div>
            <span id="discontinue-count-badge" style="font-size: 0.75rem; font-weight: 700; padding: 0.2rem 0.55rem; border-radius: 6px; background: rgba(245, 158, 11, 0.2); color: #b45309;">
              0/${discontinueItems.length} Tiêu chuẩn
            </span>
          </div>
        </div>
      </section>
    `;

    // Attach row duration select events
    const selects = container.querySelectorAll('.cdss-duration-select');
    selects.forEach(sel => {
      sel.addEventListener('change', (e) => {
        const target = e.target as HTMLSelectElement;
        const rowIdx = parseInt(target.getAttribute('data-row-idx') || '0', 10);
        const newDur = parseFloat(target.value);
        this.customDurations[rowIdx] = newDur;
        this.recalculate();
      });
    });

    // Attach row rate select events
    const rateSelects = container.querySelectorAll('.cdss-rate-select');
    rateSelects.forEach(sel => {
      sel.addEventListener('change', (e) => {
        const target = e.target as HTMLSelectElement;
        const rowIdx = parseInt(target.getAttribute('data-row-idx') || '0', 10);
        const newRate = parseFloat(target.value);
        this.customRates[rowIdx] = newRate;
        this.recalculate();
      });
    });

    // Copy từng cữ vào clipboard
    const copyRowBtns = container.querySelectorAll('.cdss-btn-copy-row');
    copyRowBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const target = btn as HTMLButtonElement;
        const rowIdx = parseInt(target.getAttribute('data-row-idx') || '0', 10);
        const row = plan.fluidRows[rowIdx];
        if (row && row.emrOrderText) {
          this.copyToClipboard(row.emrOrderText, `Đã copy cách dùng Cữ ${row.stepIndex}: "${row.emrOrderText}"`);
          const icon = target.querySelector('i');
          if (icon) {
            icon.className = 'fa-solid fa-check text-success';
            target.classList.add('copied');
            setTimeout(() => {
              icon.className = 'fa-regular fa-copy';
              target.classList.remove('copied');
            }, 1500);
          }
        }
      });
    });

    // Copy toàn bộ các cữ vào clipboard
    const copyAllBtn = container.querySelector('#btn-copy-emr-all');
    if (copyAllBtn) {
      copyAllBtn.addEventListener('click', () => {
        const allText = plan.fluidRows.map(r => r.emrOrderText).filter(Boolean).join('\n');
        this.copyToClipboard(allText, `Đã copy toàn bộ ${plan.fluidRows.length} cữ y lệnh cách dùng EMR!`);
        const icon = copyAllBtn.querySelector('i');
        if (icon) {
          icon.className = 'fa-solid fa-check text-success';
          copyAllBtn.classList.add('copied');
          setTimeout(() => {
            icon.className = 'fa-regular fa-copy';
            copyAllBtn.classList.remove('copied');
          }, 1500);
        }
      });
    }

    const printScheduleBtn = container.querySelector('#btn-print-schedule-table');
    if (printScheduleBtn) {
      printScheduleBtn.addEventListener('click', () => {
        this.openPrintModal('crystalloid');
      });
    }

    const btnSub = container.querySelector('#btn-reset-durations-sub');
    if (btnSub) {
      btnSub.addEventListener('click', () => {
        this.customDurations = {};
        this.customRates = {};
        this.recalculate();
        this.showToast('Đã khôi phục thông số thời lượng và tốc độ chuẩn QĐ 3848/QĐ-BYT!');
      });
    }

    // Tương tác Lựa Chọn Dịch Truyền Phác Đồ
    const quickFluidSelect = container.querySelector('#kpi-quick-fluid-select') as HTMLSelectElement | null;
    if (quickFluidSelect) {
      quickFluidSelect.addEventListener('change', (e) => {
        const val = (e.target as HTMLSelectElement).value as any;
        this.setFluidPreference(val);
      });
    }

    const fluidTiles = container.querySelectorAll('.cdss-fluid-tile');
    fluidTiles.forEach(tile => {
      tile.addEventListener('click', () => {
        const fluidId = tile.getAttribute('data-fluid-id') as any;
        if (fluidId) {
          this.setFluidPreference(fluidId);
        }
      });
      tile.addEventListener('keydown', (e: Event) => {
        const ke = e as KeyboardEvent;
        if (ke.key === 'Enter' || ke.key === ' ') {
          ke.preventDefault();
          const fluidId = tile.getAttribute('data-fluid-id') as any;
          if (fluidId) {
            this.setFluidPreference(fluidId);
          }
        }
      });
    });

    const toggleCompareBtn = container.querySelector('#btn-toggle-fluid-compare');
    if (toggleCompareBtn) {
      toggleCompareBtn.addEventListener('click', () => {
        this.showFluidCompareTable = !this.showFluidCompareTable;
        this.renderWorkspaceContent();
      });
    }

    const switchColloidBtn = container.querySelector('#btn-switch-to-colloid');
    if (switchColloidBtn) {
      switchColloidBtn.addEventListener('click', () => {
        this.activeWorkspaceMode = 'stage_fluids';
        this.activeFluidSubMode = 'colloid';
        if (this.currentPlan) {
          this.updateWorkspaceModeSwitcher(this.currentPlan);
        }
        this.renderWorkspaceContent();
        this.showToast('Đã chuyển sang Phác đồ Cao phân tử (WHO 2025) & Albumin');
      });
    }

    // Tương tác Bảng Kiểm Tiêu Chuẩn Ngưng Truyền Dịch (dynamic item count)
    const copyDiscontinueBtn = container.querySelector('#btn-copy-discontinue-checklist');
    if (copyDiscontinueBtn) {
      copyDiscontinueBtn.addEventListener('click', () => {
        const checklistText = [
          `--- TIÊU CHUẨN NGƯNG TRUYỀN DỊCH SXHD (MỤC 3.4.1.4 — QĐ 3848/QĐ-BYT 2026) ---`,
          ...discontinueItems.map((item, idx) => `[ ] ${idx + 1}. ${item}`)
        ].join('\n');
        this.copyToClipboard(checklistText, 'Đã copy Bảng kiểm Tiêu chuẩn Ngưng Truyền Dịch vào EMR!');
        const icon = copyDiscontinueBtn.querySelector('i');
        if (icon) {
          icon.className = 'fa-solid fa-check text-success';
          copyDiscontinueBtn.classList.add('copied');
          setTimeout(() => {
            icon.className = 'fa-regular fa-copy';
            copyDiscontinueBtn.classList.remove('copied');
          }, 1500);
        }
      });
    }

    const discontinueCheckboxes = container.querySelectorAll<HTMLInputElement>('.discontinue-chk-item');
    const statusBar = container.querySelector<HTMLElement>('#discontinue-status-bar');
    const statusText = container.querySelector<HTMLElement>('#discontinue-status-text');
    const countBadge = container.querySelector<HTMLElement>('#discontinue-count-badge');

    if (discontinueCheckboxes.length > 0 && statusBar && statusText && countBadge) {
      const dangerIndex = discontinueCheckboxes.length - 1;
      const safeThreshold = Math.min(4, Math.max(3, discontinueCheckboxes.length - 1));

      discontinueCheckboxes.forEach(chk => {
        chk.addEventListener('change', () => {
          let checkedCount = 0;
          let isDangerChecked = false;
          discontinueCheckboxes.forEach(c => {
            if (c.checked) {
              checkedCount++;
              const idx = parseInt(c.getAttribute('data-idx') || '-1', 10);
              if (idx === dangerIndex) {
                isDangerChecked = true;
              }
            }
          });

          countBadge.textContent = `${checkedCount}/${discontinueCheckboxes.length} Tiêu chuẩn`;

          if (isDangerChecked) {
            statusBar.style.background = 'rgba(239, 68, 68, 0.12)';
            statusBar.style.borderColor = 'rgba(239, 68, 68, 0.4)';
            statusText.style.color = 'var(--cdss-danger)';
            countBadge.style.background = 'rgba(239, 68, 68, 0.25)';
            countBadge.style.color = 'var(--cdss-danger)';
            statusText.innerHTML = '<strong>CẢNH BÁO NGUY CƠ QUÁ TẢI / DỌA PHÙ PHỔI:</strong> Ngưng ngay dịch truyền! Nằm đầu cao, thở oxy/NCPAP, kiểm tra ran ẩm, CVP/POCUS IVC và cân nhắc Furosemid 0,5–1 mg/kg TM.';
          } else if (checkedCount >= safeThreshold) {
            statusBar.style.background = 'rgba(16, 185, 129, 0.12)';
            statusBar.style.borderColor = 'rgba(16, 185, 129, 0.4)';
            statusText.style.color = '#047857';
            countBadge.style.background = 'rgba(16, 185, 129, 0.25)';
            countBadge.style.color = '#047857';
            statusText.innerHTML = '<strong>ĐỦ ĐIỀU KIỆN AN TOÀN ĐỂ NGƯNG DỊCH:</strong> Huyết động và Hct ổn định, tiểu khá. Tiến hành khóa dịch (lưu kim tĩnh mạch theo dõi) phòng quá tải tái hấp thu.';
          } else {
            statusBar.style.background = 'rgba(245, 158, 11, 0.08)';
            statusBar.style.borderColor = 'rgba(245, 158, 11, 0.3)';
            statusText.style.color = '#b45309';
            countBadge.style.background = 'rgba(245, 158, 11, 0.2)';
            countBadge.style.color = '#b45309';
            statusText.textContent = 'Đang duy trì truyền dịch theo bậc phác đồ. Đánh giá lại lâm sàng, PI/CRT và Hct trước mỗi lần giảm tốc độ.';
          }
        });
      });
    }
  }

  // VIEW 2: BẢNG CỌC DỊCH CAO PHÂN TỬ (COLLOID VIEW — QĐ 3848 & WHO 2025)
  private renderColloidScheduleView(container: HTMLElement, plan: DengueCDSSPlan): void {
    const colloidPlan = calculateColloidSchedule(
      plan.patient,
      plan.weightResult.adjustedWeightKg,
      this.selectedColloidType
    );
    plan.colloidPlan = colloidPlan;

    const meta = DENGUE_COLLOID_METADATA[this.selectedColloidType];
    const isAdult = plan.ageGroup === 'adult';
    const safeLimitPerKg = isAdult ? 30 : 60;
    const warnPerKg = isAdult ? 20 : 45;
    const pctOfSafeLimit = Math.min(100, Math.round((colloidPlan.totalColloidMlPerKg / safeLimitPerKg) * 100));
    const isOverLimit = colloidPlan.isOverLimit;
    const isNearLimit = !isOverLimit && colloidPlan.totalColloidMlPerKg >= warnPerKg;

    // Tính liều Albumin hỗ trợ theo QĐ 3848 (Trẻ em: công thức huyết tương; Người lớn: 1 g/kg trong 4–6h)
    const currentAlbumin = plan.patient.serumAlbuminGDl || 2.0;
    const albResult = calculateAlbuminDose(
      plan.weightResult.adjustedWeightKg,
      currentAlbumin,
      3.5,
      plan.patient.ageYears
    );

    const rankLabel = (rank: string) => {
      if (rank === 'priority') return 'Ưu tiên WHO/BYT';
      if (rank === 'restricted') return 'Hạn chế (WHO 2025)';
      return 'Thay thế';
    };

    container.innerHTML = `
      <!-- Bento Stats & Cảnh Báo Trần CPT (${safeLimitPerKg} ml/kg) -->
      <div class="cdss-kpi-grid" style="margin-bottom: 1.25rem;">
        <div class="cdss-kpi-card ${isOverLimit ? 'cdss-kpi-card--danger' : isNearLimit ? 'cdss-kpi-card--warning' : ''}">
          <div class="cdss-kpi-icon ${isOverLimit ? 'cdss-kpi-icon--red' : isNearLimit ? 'cdss-kpi-icon--amber' : 'cdss-kpi-icon--teal'}">
            <i class="fa-solid fa-flask-vial"></i>
          </div>
          <div class="cdss-kpi-content">
            <span class="cdss-kpi-label">Tổng Liều CPT Tích Lũy</span>
            <span class="cdss-kpi-value ${isOverLimit ? 'text-danger' : ''}">${colloidPlan.totalColloidMlPerKg} <small>ml/kg</small></span>
            <span class="cdss-kpi-sub">
              ${isOverLimit
                ? `<i class="fa-solid fa-triangle-exclamation text-danger"></i> VƯỢT NGƯỠNG ${safeLimitPerKg} ml/kg`
                : isNearLimit
                  ? `<i class="fa-solid fa-triangle-exclamation text-warning"></i> CẬN NGƯỠNG ${safeLimitPerKg} ml/kg`
                  : `<i class="fa-solid fa-circle-check text-success"></i> Trong ngưỡng an toàn`}
            </span>
          </div>
        </div>

        <div class="cdss-kpi-card">
          <div class="cdss-kpi-icon cdss-kpi-icon--blue">
            <i class="fa-solid fa-shield-halved"></i>
          </div>
          <div class="cdss-kpi-content">
            <span class="cdss-kpi-label">Ngưỡng Cảnh Báo CPT (${safeLimitPerKg} ml/kg)</span>
            <span class="cdss-kpi-value">${colloidPlan.safeLimitVolumeMl.toLocaleString('vi-VN')} <small>ml</small></span>
            <span class="cdss-kpi-sub">${plan.weightResult.adjustedWeightKg} kg × ${safeLimitPerKg} ml/kg (${isAdult ? 'Người lớn' : 'Trẻ em'})</span>
          </div>
        </div>

        <div class="cdss-kpi-card">
          <div class="cdss-kpi-icon cdss-kpi-icon--purple">
            <i class="fa-solid fa-gauge"></i>
          </div>
          <div class="cdss-kpi-content">
            <span class="cdss-kpi-label">Lượng CPT Còn Phép Dùng</span>
            <span class="cdss-kpi-value ${colloidPlan.remainingSafeMl <= 0 ? 'text-danger' : 'text-primary'}">
              ${colloidPlan.remainingSafeMl.toLocaleString('vi-VN')} <small>ml</small>
            </span>
            <span class="cdss-kpi-sub">
              ${colloidPlan.remainingSafeMl <= 0 ? 'Đã chạm ngưỡng chuyển Albumin' : `~ ${Math.round(colloidPlan.remainingSafeMl / plan.weightResult.adjustedWeightKg)} ml/kg còn lại`}
            </span>
          </div>
        </div>
      </div>

      <!-- THANH ĐO TÍCH LŨY CPT SO VỚI NGƯỠNG AN TOÀN -->
      <div class="cdss-timeline-card" style="margin-bottom:1.25rem;">
        <div class="cdss-timeline-header">
          <span class="cdss-timeline-title">
            <i class="fa-solid fa-chart-simple text-primary"></i> Mức Độ Sử Dụng Dung Lượng Dịch Cao Phân Tử (${isAdult ? 'Người lớn: 20–30 ml/kg' : 'Trẻ em: 40–60 ml/kg'})
          </span>
          <span class="cdss-brand-badge ${isOverLimit ? 'cdss-brand-badge--danger' : ''}">
            ${colloidPlan.totalColloidMlPerKg} / ${safeLimitPerKg} ml/kg (${pctOfSafeLimit}%)
          </span>
        </div>
        <div style="background:var(--cdss-surface-alt); border-radius:8px; height:18px; width:100%; overflow:hidden; position:relative; border:1px solid var(--cdss-border-subtle); margin:0.6rem 0;">
          <div style="height:100%; width:${pctOfSafeLimit}%; background:${isOverLimit ? '#ef4444' : isNearLimit ? '#f59e0b' : 'var(--cdss-primary)'}; transition:width 0.4s ease;"></div>
        </div>
        <div style="display:flex; justify-content:space-between; font-size:0.75rem; color:var(--cdss-text-muted);">
          <span>0 ml/kg (Bắt đầu)</span>
          <span style="color:#f59e0b; font-weight:700;">${warnPerKg} ml/kg (Ngưỡng hội chẩn / xét Albumin)</span>
          <span style="color:#ef4444; font-weight:800;">${safeLimitPerKg} ml/kg (Trần an toàn QĐ 3848)</span>
        </div>
        ${isOverLimit ? `
          <div style="margin-top:0.75rem; background:rgba(239, 68, 68, 0.08); border:1.5px solid var(--cdss-danger); border-radius:8px; padding:0.85rem 1rem;">
            <div style="font-size:0.88rem; font-weight:800; color:var(--cdss-danger); margin-bottom:0.25rem;">
              <i class="fa-solid fa-triangle-exclamation"></i> CẢNH BÁO TRẦN CAO PHÂN TỬ: ĐÃ DÙNG ${colloidPlan.totalColloidMlPerKg} ML/KG (≥ ${safeLimitPerKg} ML/KG)
            </div>
            <div style="font-size:0.78rem; line-height:1.45; color:var(--cdss-text);">
              Theo QĐ 3848/QĐ-BYT (2026), hạn chế vượt quá ${safeLimitPerKg} ml/kg CPT để tránh rối loạn đông máu và tổn thương thận cấp.
              <strong>Nếu còn sốc:</strong> Đo CVP hoặc siêu âm POCUS IVC, điều trị gói ABCD, chuyển sang <strong>${isAdult ? 'Albumin 10–20% (1 g/kg trong 4–6h)' : 'Albumin 10% (KHÔNG phối hợp CPT)'}</strong> khi có chỉ định và phối hợp vận mạch (Adrenalin / Noradrenalin / Dobutamin) khi CVP &gt; 15 cmH₂O.
            </div>
          </div>
        ` : ''}
      </div>

      <!-- SELECTOR CHỌN LOẠI DỊCH CAO PHÂN TỬ & KHUYẾN CÁO WHO (2025) -->
      <section class="cdss-table-card" style="margin-bottom:1.25rem;">
        <div class="cdss-table-header-wrap">
          <div class="cdss-table-title-area">
            <h2 class="cdss-table-title">
              <i class="fa-solid fa-vial-circle-check"></i> Lựa Chọn Dung Dịch Cao Phân Tử (QĐ 3848 &amp; WHO 2025)
            </h2>
            <p class="cdss-table-desc">
              <strong>WHO (2025) &amp; Mục 3.3.1.2:</strong> Ưu tiên dịch tinh thể; khi có chỉ định CPT, <strong>ưu tiên Dextran 40/70 hoặc Gelatin</strong>. Hạn chế tối đa HES (hydroxyethyl starch) do tăng nguy cơ AKI, rối loạn đông máu và tử vong ở bệnh nhân nặng.
            </p>
          </div>
        </div>

        <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-bottom:1rem;" id="colloid-type-selector">
          ${(Object.keys(DENGUE_COLLOID_METADATA) as ColloidType[]).map(key => {
            const cMeta = DENGUE_COLLOID_METADATA[key];
            const isSel = key === this.selectedColloidType;
            const isRestricted = cMeta.bytrank === 'alternative' || !!cMeta.whoCaution;
            return `
              <button type="button" class="cdss-case-pill ${isSel ? 'active' : ''}" data-colloid-type="${key}" style="font-size:0.8rem; padding:0.5rem 0.85rem;">
                <i class="fa-solid ${isRestricted ? 'fa-triangle-exclamation text-warning' : 'fa-droplet text-primary'}"></i>
                <strong>${cMeta.shortName}</strong>
                <span style="font-size:0.68rem; opacity:0.85;">(${rankLabel(cMeta.bytrank)})</span>
              </button>
            `;
          }).join('')}
        </div>

        <!-- THẺ DƯỢC LÝ LÂM SÀNG CỦA DỊCH CPT ĐANG CHỌN -->
        <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:10px; padding:0.85rem 1rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.6rem; flex-wrap:wrap; gap:6px;">
            <strong style="font-size:0.95rem; color:var(--cdss-primary);">
              <i class="fa-solid fa-info-circle"></i> ${meta.name}
            </strong>
            <span class="cdss-brand-badge ${meta.bytrank === 'alternative' || !!meta.whoCaution ? 'cdss-brand-badge--danger' : ''}">${rankLabel(meta.bytrank)}</span>
          </div>

          ${meta.whoCaution ? `
            <div class="cdss-who-caution-box">
              <i class="fa-solid fa-triangle-exclamation" style="margin-top:2px; flex-shrink:0;"></i>
              <div><strong>Khuyến cáo WHO (2025) &amp; QĐ 3848:</strong> ${meta.whoCaution}</div>
            </div>
          ` : ''}

          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap:0.6rem; margin-bottom:0.75rem;">
            <div style="background:var(--cdss-surface); border-radius:6px; padding:0.5rem; border:1px solid var(--cdss-border-subtle);">
              <div style="font-size:0.68rem; color:var(--cdss-text-muted); text-transform:uppercase;">Áp Lực Keo</div>
              <strong style="font-size:0.82rem;">${meta.oncoticPower}</strong>
            </div>
            <div style="background:var(--cdss-surface); border-radius:6px; padding:0.5rem; border:1px solid var(--cdss-border-subtle);">
              <div style="font-size:0.68rem; color:var(--cdss-text-muted); text-transform:uppercase;">Lưu Lòng Mạch</div>
              <strong style="font-size:0.82rem; color:var(--cdss-primary);">${meta.intravascularHalfLife}</strong>
            </div>
            <div style="background:var(--cdss-surface); border-radius:6px; padding:0.5rem; border:1px solid var(--cdss-border-subtle);">
              <div style="font-size:0.68rem; color:var(--cdss-text-muted); text-transform:uppercase;">Tăng Thể Tích</div>
              <strong style="font-size:0.82rem; color:var(--cdss-success);">${meta.volumeExpansionRatio}</strong>
            </div>
            <div style="background:var(--cdss-surface); border-radius:6px; padding:0.5rem; border:1px solid var(--cdss-border-subtle);">
              <div style="font-size:0.68rem; color:var(--cdss-text-muted); text-transform:uppercase;">Ngưỡng Liều Khuyến Cáo</div>
              <strong style="font-size:0.82rem; color:var(--cdss-danger);">${meta.maxTotalDose}</strong>
            </div>
          </div>

          <div style="font-size:0.78rem; line-height:1.45; color:var(--cdss-text-muted);">
            <div><strong style="color:var(--cdss-text);">Hướng dẫn &amp; Chỉ định:</strong> ${meta.notes}</div>
            <div style="margin-top:4px;"><strong style="color:var(--cdss-danger);">Chống chỉ định &amp; Cảnh báo:</strong> ${meta.contraindications}</div>
          </div>
        </div>
      </section>

      <!-- BẢNG CỌC DỊCH CAO PHÂN TỬ 5 CỘT -->
      <section class="cdss-table-card" style="margin-bottom:1.25rem;">
        <div class="cdss-table-header-wrap">
          <div class="cdss-table-title-area">
            <h2 class="cdss-table-title">
              <i class="fa-solid fa-table-list"></i> Bảng Cọc Dịch Cao Phân Tử Nấc Thang &amp; Chuyển Điện Giải (Phụ Lục 6–10)
              <span class="cdss-table-title-badge">
                <i class="fa-solid fa-calculator"></i> Máy Infusomat® P &bull; KVO ${colloidPlan.rows[0]?.kvoRateMlH || 3} ml/h
              </span>
            </h2>
            <p class="cdss-table-desc">
              ${isAdult
                ? `Người lớn (PL 9 &amp; 10): CPT 10–15 ml/kg/h (1h) → Ra sốc chuyển Điện giải 10 (2h) → 6 (2h) → 3 (5–7h) → 1,5 ml/kg/h (12h).`
                : `Trẻ em (PL 6–8): CPT 10–20 → 10 → 7 → 5 ml/kg/h → Ra sốc chuyển Điện giải 5 (3–4h) → 3 (4–6h) → 1,5 ml/kg/h (${plan.fluidInfo?.name}).`}
            </p>
          </div>
          <div style="display: flex; gap: 0.45rem; align-items: center;">
            <button type="button" id="btn-print-colloid-table" class="cdss-btn-copy-all" style="background:var(--cdss-surface); border:1px solid var(--cdss-border); color:var(--cdss-text); font-weight:600;" title="In phiếu y lệnh bù dịch cao phân tử chuẩn A4" aria-label="In Phiếu CPT">
              <i class="fa-solid fa-print" style="color:var(--cdss-warning);"></i>
              <span>In Phiếu CPT (A4)</span>
            </button>
            <button id="btn-copy-colloid-emr-all" class="cdss-btn-copy-all" title="Copy toàn bộ y lệnh cách dùng CPT vào Bệnh Án Điện Tử (EMR)" aria-label="Copy Y Lệnh CPT EMR">
              <i class="fa-regular fa-copy"></i>
              <span>Copy Y Lệnh EMR</span>
            </button>
          </div>
        </div>

        <div class="cdss-table-scroll">
          <table class="cdss-table">
            <thead>
              <tr>
                <th style="width: 17%;">Cột 1: Cữ &amp; Mốc Giờ</th>
                <th style="width: 20%;">Cột 2: Tốc Độ Bơm (ml/h)</th>
                <th style="width: 18%;">Cột 3: Thể Tích Cữ (VTBI)</th>
                <th style="width: 21%;">Cột 4: Tích Lũy CPT (Trần ${safeLimitPerKg} ml/kg)</th>
                <th style="width: 24%;">Cột 5: Đánh Giá &amp; Theo Dõi</th>
              </tr>
            </thead>
            <tbody>
              ${colloidPlan.rows.map(r => {
                const rowPct = Math.round((r.cumulativeColloidMlPerKg / safeLimitPerKg) * 100);
                const isStepOver = r.exceedsThreshold;
                return `
                  <tr class="${isStepOver ? 'cdss-row--danger' : ''}">
                    <td>
                      <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.35rem; margin-bottom: 0.35rem;">
                        <span class="cdss-step-badge">Cữ ${r.stepIndex}</span>
                        <button type="button" class="cdss-copy-icon-btn cdss-btn-copy-colloid-row" data-row-idx="${r.stepIndex - 1}" title="Copy cách dùng Cữ ${r.stepIndex} vào EMR:\n${r.emrOrderText || ''}" aria-label="Copy Y Lệnh Cữ ${r.stepIndex}">
                          <i class="fa-regular fa-copy"></i>
                        </button>
                      </div>
                      <div class="cdss-time-bold">${r.timeWindow}</div>
                      <div class="cdss-stage-title" style="margin-top:2px; font-weight:700; color:${r.fluidKind === 'colloid' ? 'var(--cdss-primary)' : 'var(--cdss-teal)'};">
                        ${r.stageName}
                      </div>
                      <div style="font-size:0.72rem; color:var(--cdss-text-muted);">
                        <i class="fa-solid fa-flask"></i> ${r.fluidName}
                      </div>
                    </td>
                    <td>
                      <div class="cdss-val-block">
                        <div class="cdss-big-val">
                          ${r.pumpRateMlH} <span class="cdss-big-unit">ml/h</span>
                        </div>
                        <div class="cdss-sub-hint">
                          ${r.rateMlKgH} ml/kg/h &bull; Phím [RATE]
                        </div>
                        <div class="cdss-sub-drip">
                          <i class="fa-solid fa-water text-info" style="font-size:0.65rem;"></i> ~${r.dropsPerMin} giọt/phút <small>(${plan.ageGroup === 'child' ? 'dây 60g' : 'dây 20g'})</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div class="cdss-val-block">
                        <div class="cdss-big-val text-primary">
                          ${r.stepVolumeMl.toLocaleString('vi-VN')} <span class="cdss-big-unit">ml</span>
                        </div>
                        <div class="cdss-sub-hint">
                          Phím [VOL] &bull; trong ${r.durationHours}h
                        </div>
                        <div style="margin-top: 0.25rem;">
                          <span class="cdss-kvo-clean" title="Khi hết thể tích cữ, máy tự hãm KVO giữ ven">
                            <i class="fa-solid fa-shield-halved"></i> KVO: ${r.kvoRateMlH} ml/h
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div class="cdss-val-block">
                        <div style="font-size:0.85rem; font-weight:800; color:${isStepOver ? 'var(--cdss-danger)' : 'var(--cdss-text)'};">
                          Tích lũy: ${r.cumulativeColloidMlPerKg} ml/kg
                        </div>
                        <div style="font-size:0.72rem; color:var(--cdss-text-muted);">
                          Tổng CPT: ${r.cumulativeColloidMl.toLocaleString('vi-VN')} ml
                        </div>
                        <div style="margin-top:4px; height:6px; width:100%; background:var(--cdss-surface-alt); border-radius:3px; overflow:hidden; border:1px solid var(--cdss-border-subtle);">
                          <div style="height:100%; width:${Math.min(100, rowPct)}%; background:${isStepOver ? '#ef4444' : rowPct >= 70 ? '#f59e0b' : 'var(--cdss-primary)'};"></div>
                        </div>
                        <div style="font-size:0.68rem; margin-top:2px; color:${isStepOver ? 'var(--cdss-danger)' : 'var(--cdss-text-muted)'};">
                          ${isStepOver ? `<i class="fa-solid fa-triangle-exclamation"></i> Đã chạm/vượt trần ${safeLimitPerKg} ml/kg` : `${rowPct}% trần an toàn`}
                        </div>
                      </div>
                    </td>
                    <td>
                      ${r.hctCheckRequired ? `
                        <div class="cdss-hct-pill-clean">
                          <i class="fa-solid fa-vial"></i> Đo lại Hct (${r.durationHours}h)
                        </div>
                      ` : ''}
                      <div class="cdss-monitor-clean">
                        ${r.monitoringNotes}
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <!-- 7 TIÊU CHUẨN DE-ESCALATION CHUYỂN CPT SANG ĐIỆN GIẢI (QĐ 3848) -->
      <section class="cdss-card" style="margin-bottom:1.25rem;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-list-check text-success"></i> 7 Tiêu Chuẩn Giảm Liều &amp; Chuyển Từ CPT Sang Điện Giải (Mục 3.3.1 &amp; PL 6–10)
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              Kiểm tra lâm sàng, PI/CRT, Hct và Lactat máu trước khi hạ bậc tốc độ CPT hoặc chuyển sang ${plan.fluidInfo?.name || 'Ringer Lactate / NaCl 0,9%'}.
            </div>
          </div>
          <button type="button" id="btn-check-all-de-escalation" class="cdss-action-btn cdss-action-btn--icon-only" title="Đánh dấu chọn tất cả tiêu chuẩn hạ bậc" aria-label="Chọn Tất Cả">
            <i class="fa-solid fa-check-double"></i>
          </button>
        </div>

        <div style="padding:1rem;">
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:0.65rem;">
            ${DENGUE_DE_ESCALATION_CHECKLIST.map((crit, idx) => {
              const isChecked = !!this.deEscalationChecked[idx];
              return `
                <label style="display:flex; align-items:flex-start; gap:0.65rem; padding:0.65rem 0.8rem; background:var(--cdss-surface-alt); border:1px solid ${isChecked ? 'var(--cdss-success)' : 'var(--cdss-border-subtle)'}; border-radius:8px; cursor:pointer; transition:all 0.2s ease;">
                  <input type="checkbox" class="cdss-de-esc-cb" data-crit-idx="${idx}" ${isChecked ? 'checked' : ''} style="margin-top:3px; width:16px; height:16px; accent-color:var(--cdss-success);" />
                  <span style="font-size:0.8rem; line-height:1.4; color:var(--cdss-text);">
                    ${crit}
                  </span>
                </label>
              `;
            }).join('')}
          </div>

          <div id="de-escalation-verdict" style="margin-top:0.85rem;"></div>
        </div>
      </section>

      <!-- WIDGET BÙ ALBUMIN KHI CPT ĐẠT TRẦN HOẶC GIẢM ALBUMIN MÁU (MỤC 3.4.1 & 3.4.2 — QĐ 3848) -->
      <section class="cdss-card" style="margin-bottom:0;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-droplet" style="color:var(--cdss-purple);"></i> Phác Đồ Bù Albumin Tĩnh Mạch (Mục 3.4.1 &amp; 3.4.2 — QĐ 3848/2026)
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              ${isAdult
                ? 'Người lớn: Albumin ≤ 2,5 g/dL kèm suy gan/suy thận/ARDS hoặc tổng CPT ≥ 20–30 ml/kg còn sốc → Albumin 10–20% liều 1 g/kg trong 4–6h.'
                : 'Trẻ em: Albumin < 2,5 g/dL, ARDS, hoặc tổng CPT ≥ 40–60 ml/kg còn sốc → Albumin 10% (KHÔNG phối hợp đồng thời với CPT).'}
            </div>
          </div>
          <span class="cdss-brand-badge" style="background:var(--cdss-purple-light); color:var(--cdss-purple); border-color:var(--cdss-purple);">
            ${isAdult ? 'Albumin 10–20% (1 g/kg)' : 'Albumin 10% (Không phối hợp CPT)'}
          </span>
        </div>

        <div style="padding:1rem;">
          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:0.75rem; margin-bottom:0.75rem;">
            <div class="cdss-recipe-box">
              <div class="cdss-recipe-row">
                <span class="cdss-recipe-key">Albumin máu tính toán:</span>
                <strong>${currentAlbumin} g/dL</strong>
              </div>
              <div class="cdss-recipe-row">
                <span class="cdss-recipe-key">Tổng lượng Albumin cần bù:</span>
                <strong>${albResult.albuminGrams} gam</strong>
              </div>
              <div class="cdss-recipe-row">
                <span class="cdss-recipe-key">Tương đương lọ 20% 50ml:</span>
                <strong style="color:var(--cdss-purple);">${albResult.vials20Percent50ml} lọ (50ml/lọ)</strong>
              </div>
              <div class="cdss-recipe-row">
                <span class="cdss-recipe-key">Tốc độ truyền khuyến cáo:</span>
                <span>${albResult.infusionRateMlH}</span>
              </div>
            </div>

            <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; padding:0.75rem;">
              <div style="font-size:0.8rem; font-weight:800; color:var(--cdss-purple); margin-bottom:0.35rem;">
                <i class="fa-solid fa-mortar-pestle"></i> Hướng Dẫn Pha &amp; Nguyên Tắc Truyền (QĐ 3848):
              </div>
              <div style="font-size:0.76rem; line-height:1.48; color:var(--cdss-text);">
                • <strong>Pha Albumin 10% (Trẻ em chuẩn):</strong> ${albResult.preparation10Percent}<br>
                • <strong>Pha Albumin 5%:</strong> ${albResult.preparation5Percent}<br>
                • <strong>Lưu ý an toàn:</strong> ${albResult.indicationNotes}
              </div>
            </div>
          </div>
        </div>
      </section>
    `;

    // Attach colloid type selection events
    const colloidBtns = container.querySelectorAll('#colloid-type-selector button');
    colloidBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const target = e.currentTarget as HTMLElement;
        const cType = target.getAttribute('data-colloid-type') as ColloidType;
        if (cType) {
          this.selectedColloidType = cType;
          this.renderColloidScheduleView(container, plan);
          this.showToast(`Đã chuyển loại CPT: ${DENGUE_COLLOID_METADATA[cType].shortName}`);
        }
      });
    });

    // Copy từng cữ CPT vào clipboard
    const colloidCopyBtns = container.querySelectorAll('.cdss-btn-copy-colloid-row');
    colloidCopyBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const target = btn as HTMLButtonElement;
        const rowIdx = parseInt(target.getAttribute('data-row-idx') || '0', 10);
        const row = colloidPlan.rows[rowIdx];
        if (row && row.emrOrderText) {
          this.copyToClipboard(row.emrOrderText, `Đã copy cách dùng Cữ ${row.stepIndex}: "${row.emrOrderText}"`);
          const icon = target.querySelector('i');
          if (icon) {
            icon.className = 'fa-solid fa-check text-success';
            target.classList.add('copied');
            setTimeout(() => {
              icon.className = 'fa-regular fa-copy';
              target.classList.remove('copied');
            }, 1500);
          }
        }
      });
    });

    // Copy toàn bộ các cữ CPT vào clipboard
    const copyColloidAllBtn = container.querySelector('#btn-copy-colloid-emr-all');
    if (copyColloidAllBtn) {
      copyColloidAllBtn.addEventListener('click', () => {
        const allText = colloidPlan.rows.map(r => r.emrOrderText).filter(Boolean).join('\n');
        this.copyToClipboard(allText, `Đã copy toàn bộ ${colloidPlan.rows.length} cữ y lệnh CPT vào EMR!`);
        const icon = copyColloidAllBtn.querySelector('i');
        if (icon) {
          icon.className = 'fa-solid fa-check text-success';
          copyColloidAllBtn.classList.add('copied');
          setTimeout(() => {
            icon.className = 'fa-regular fa-copy';
            copyColloidAllBtn.classList.remove('copied');
          }, 1500);
        }
      });
    }

    const printColloidBtn = container.querySelector('#btn-print-colloid-table');
    if (printColloidBtn) {
      printColloidBtn.addEventListener('click', () => {
        this.openPrintModal('colloid');
      });
    }

    // Attach de-escalation checkboxes
    const cbList = container.querySelectorAll('.cdss-de-esc-cb');
    const updateVerdict = () => {
      const checkedCount = Object.values(this.deEscalationChecked).filter(Boolean).length;
      const totalCount = DENGUE_DE_ESCALATION_CHECKLIST.length;
      const verdictEl = container.querySelector('#de-escalation-verdict');
      if (verdictEl) {
        if (checkedCount >= 5) {
          verdictEl.innerHTML = `
            <div style="background:rgba(16, 185, 129, 0.1); border:1.5px solid var(--cdss-success); border-radius:8px; padding:0.75rem 1rem; display:flex; align-items:center; gap:0.6rem;">
              <i class="fa-solid fa-circle-check text-success" style="font-size:1.25rem;"></i>
              <div>
                <strong style="color:var(--cdss-success); font-size:0.88rem;">ĐÃ ĐẠT ${checkedCount}/${totalCount} TIÊU CHUẨN DE-ESCALATION (QĐ 3848)</strong>
                <div style="font-size:0.76rem; color:var(--cdss-text);">Bệnh nhân ra sốc ổn định (PI/CRT, HA, nước tiểu, Hct, Lactat đạt). Đủ điều kiện giảm bậc CPT hoặc chuyển sang điện giải (${plan.fluidInfo?.name}).</div>
              </div>
            </div>
          `;
        } else {
          verdictEl.innerHTML = `
            <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; padding:0.6rem 0.85rem; font-size:0.76rem; color:var(--cdss-text-muted);">
              Đã đạt <strong>${checkedCount}/${totalCount}</strong> tiêu chuẩn. Tiếp tục duy trì phác đồ CPT hiện tại và đánh giá lại lâm sàng, PI/CRT, Hct sau 1 giờ.
            </div>
          `;
        }
      }
    };

    cbList.forEach(cb => {
      cb.addEventListener('change', (e) => {
        const target = e.target as HTMLInputElement;
        const idx = parseInt(target.getAttribute('data-crit-idx') || '0', 10);
        this.deEscalationChecked[idx] = target.checked;
        const label = target.closest('label');
        if (label) {
          label.style.borderColor = target.checked ? 'var(--cdss-success)' : 'var(--cdss-border-subtle)';
        }
        updateVerdict();
      });
    });

    const btnCheckAll = container.querySelector('#btn-check-all-de-escalation');
    if (btnCheckAll) {
      btnCheckAll.addEventListener('click', () => {
        DENGUE_DE_ESCALATION_CHECKLIST.forEach((_, idx) => {
          this.deEscalationChecked[idx] = true;
        });
        cbList.forEach(cb => {
          (cb as HTMLInputElement).checked = true;
          const label = cb.closest('label');
          if (label) label.style.borderColor = 'var(--cdss-success)';
        });
        updateVerdict();
        this.showToast('Đã đánh dấu đạt 7/7 tiêu chuẩn chuyển điện giải!');
      });
    }

    updateVerdict();
  }

  // STAGE 3: HỒI SỨC SỐC TRƠ & BIẾN CHỨNG NẶNG (GỘP GỌN 4 PHÂN HỆ KHÔNG TRÙNG LẶP — QĐ 3848/2026)
  private renderStageIcuView(container: HTMLElement, plan: DengueCDSSPlan): void {
    const isBleedingAlert = plan.patient.massiveBleeding || plan.patient.clinicalResponse === 'refractory_bleeding';
    const isLiverAlert = (plan.patient.liverEnzymesAST_ALT || 0) >= 400 || plan.patient.clinicalResponse === 'liver_failure';
    const isOverloadAlert = plan.patient.clinicalResponse === 'fluid_overload' || plan.pocusInterpretation.status === 'distended' || (plan.patient.cvpValue !== undefined && plan.patient.cvpValue > 15);

    container.innerHTML = `
      <div class="cdss-subnav-bar">
        <div class="cdss-subnav-segment cdss-subnav-segment--wrap" role="tablist" aria-label="Phân hệ hồi sức ICU">
          <button type="button" class="cdss-subnav-btn ${this.activeIcuSubTab === 'hemodynamics' ? 'active' : ''}" data-icu-sub="hemodynamics" role="tab">
            <i class="fa-solid fa-heart-pulse" aria-hidden="true"></i>
            <span>1. Huyết động · CVP/POCUS &amp; Vận mạch</span>
          </button>
          <button type="button" class="cdss-subnav-btn ${this.activeIcuSubTab === 'bleeding' ? 'active' : ''} ${isBleedingAlert ? 'is-attention' : ''}" data-icu-sub="bleeding" role="tab">
            <i class="fa-solid fa-droplet" aria-hidden="true"></i>
            <span>2. Xuất huyết nặng &amp; Máu (PL 12)</span>
            ${isBleedingAlert ? '<span class="cdss-inline-flag is-danger">Cấp cứu</span>' : ''}
          </button>
          <button type="button" class="cdss-subnav-btn ${this.activeIcuSubTab === 'metabolic_liver' ? 'active' : ''} ${isLiverAlert ? 'is-attention' : ''}" data-icu-sub="metabolic_liver" role="tab">
            <i class="fa-solid fa-kit-medical" aria-hidden="true"></i>
            <span>3. ABCD, Hạ Na⁺, Suy Gan (NAC) &amp; Thận</span>
            ${isLiverAlert ? '<span class="cdss-inline-flag is-warn">Gan</span>' : ''}
          </button>
          <button type="button" class="cdss-subnav-btn ${this.activeIcuSubTab === 'resp_organs' ? 'active' : ''} ${isOverloadAlert ? 'is-attention' : ''}" data-icu-sub="resp_organs" role="tab">
            <i class="fa-solid fa-lungs" aria-hidden="true"></i>
            <span>4. Hô hấp, Quá tải, Não, Tim &amp; HLH</span>
            ${isOverloadAlert ? '<span class="cdss-inline-flag is-warn">Quá tải</span>' : ''}
          </button>
        </div>

        <button type="button" class="cdss-mini-link" id="btn-icu-jump-colloid" title="Mở nhanh bảng giảm bậc Cao phân tử WHO 2025">
          <i class="fa-solid fa-flask-vial" aria-hidden="true"></i> Bảng Cao phân tử (GĐ 2)
        </button>
      </div>

      <div id="cdss-stage-icu-body"></div>
    `;

    const bodyEl = container.querySelector('#cdss-stage-icu-body') as HTMLElement | null;
    if (bodyEl) {
      this.renderIcuSubTabContent(bodyEl, plan);
    }

    container.querySelectorAll('[data-icu-sub]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const sub = (e.currentTarget as HTMLElement).getAttribute('data-icu-sub') as IcuSubTab;
        if (sub && sub !== this.activeIcuSubTab) {
          this.activeIcuSubTab = sub;
          this.renderStageIcuView(container, plan);
        }
      });
    });

    const jumpColloid = container.querySelector('#btn-icu-jump-colloid');
    if (jumpColloid) {
      jumpColloid.addEventListener('click', () => {
        this.activeWorkspaceMode = 'stage_fluids';
        this.activeFluidSubMode = 'colloid';
        this.updateWorkspaceModeSwitcher(plan);
        this.renderWorkspaceContent();
      });
    }
  }

  private renderIcuSubTabContent(body: HTMLElement, plan: DengueCDSSPlan): void {
    const effectiveWeight = plan.weightResult.adjustedWeightKg;
    const currentAlbumin = plan.patient.serumAlbuminGDl || 2.0;
    const albuminCalc = calculateAlbuminDose(effectiveWeight, currentAlbumin, 3.5, plan.patient.ageYears);
    const isAdult = plan.ageGroup === 'adult';

    switch (this.activeIcuSubTab) {
      case 'hemodynamics': {
        // Hợp nhất duy nhất CVP/POCUS 3 nhánh + PLR/CPT Test + Bơm tiêm điện Vận mạch 50ml
        this.renderVasopressorsView(body, plan);
        break;
      }

      case 'bleeding': {
        const bloodScen = DENGUE_REFRACTORY_SCENARIOS.occult_bleeding;
        const products = plan.bloodProducts;
        body.innerHTML = `
          <div class="cdss-card" style="margin-top:0;">
            <div class="cdss-card-header">
              <div>
                <h2 class="cdss-card-title" style="color:var(--cdss-danger);">
                  <i class="fa-solid fa-droplet"></i> ${bloodScen.name}
                </h2>
                <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
                  ${bloodScen.triggerCriteria}
                </div>
              </div>
              <span class="cdss-dose-badge cdss-dose-badge--danger">${bloodScen.appendixRef}</span>
            </div>

            <div style="padding:1rem;">
              <div class="cdss-table-scroll">
                <table class="cdss-ref-table">
                  <thead>
                    <tr>
                      <th style="width: 24%;">Chế Phẩm Máu / Thuốc</th>
                      <th style="width: 24%;">Liều Tính Ra (${effectiveWeight} kg)</th>
                      <th style="width: 29%;">Chỉ Định &amp; Ngưỡng Truyền (QĐ 3848)</th>
                      <th style="width: 23%;">Lưu Ý An Toàn</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${products.map(p => `
                      <tr>
                        <td>
                          <div style="font-weight:700; color:var(--cdss-text);">${p.productName}</div>
                          <div style="font-size:0.72rem; color:var(--cdss-text-muted);">${p.doseFormula}</div>
                        </td>
                        <td>
                          <span class="cdss-dose-badge ${p.thresholdMet ? 'cdss-dose-badge--danger' : ''}">${p.calculatedDose}</span>
                        </td>
                        <td style="font-size:0.76rem;">${p.indication}</td>
                        <td style="font-size:0.74rem; color:var(--cdss-text-muted);">${p.precautions}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>

              <div class="cdss-flat-note" style="margin:0.9rem 0;">
                <strong style="color:var(--cdss-danger);"><i class="fa-solid fa-stethoscope"></i> Lưu đồ xử trí XHTH trên nặng (Phụ lục 12 &amp; Mục 4.1.3):</strong>
                <ul style="margin:0.35rem 0 0 1.2rem; padding:0; font-size:0.78rem; line-height:1.5;">
                  ${bloodScen.keyOrders.map(o => `<li>${o}</li>`).join('')}
                </ul>
              </div>

              <div class="cdss-albumin-calc-card">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem; flex-wrap:wrap; gap:6px;">
                  <div style="font-size:0.88rem; font-weight:800; color:var(--cdss-primary);">
                    <i class="fa-solid fa-flask-vial"></i> Tính Liều Bù Albumin (Mục 3.4.1 &amp; 3.4.2 — QĐ 3848)
                  </div>
                  <span class="cdss-brand-badge">${isAdult ? 'Người lớn: 1 g/kg (4–6h)' : 'Trẻ em: Albumin 10% (Không phối hợp CPT)'}</span>
                </div>
                <div style="font-size:0.78rem; color:var(--cdss-text); margin-bottom:0.6rem;">
                  ${albuminCalc.indicationNotes}
                </div>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:0.6rem; background:var(--cdss-surface); border-radius:6px; padding:0.65rem; border:1px solid var(--cdss-border);">
                  <div>
                    <div style="font-size:0.72rem; color:var(--cdss-text-muted);">Liều Albumin nguyên chất (Alb ${currentAlbumin} g/dL)</div>
                    <strong style="font-size:1.05rem; color:var(--cdss-primary); font-family:var(--cdss-font-mono);">${albuminCalc.albuminGrams} g</strong>
                    <div style="font-size:0.7rem; color:var(--cdss-text-muted);">Cần ${albuminCalc.vials20Percent50ml} lọ Albumin 20% 50ml</div>
                  </div>
                  <div>
                    <div style="font-size:0.72rem; color:var(--cdss-text-muted);">Cách pha Albumin 10% chuẩn BYT</div>
                    <div style="font-size:0.76rem; font-weight:600;">${albuminCalc.preparation10Percent}</div>
                  </div>
                  <div>
                    <div style="font-size:0.72rem; color:var(--cdss-text-muted);">Tốc độ truyền khuyến cáo</div>
                    <div style="font-size:0.76rem; font-weight:700; color:var(--cdss-primary);">${albuminCalc.infusionRateMlH}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
        break;
      }

      case 'metabolic_liver': {
        const abcs = plan.abcsChecklist;
        const nac = plan.nacProtocol;
        const liverScen = DENGUE_REFRACTORY_SCENARIOS.acute_liver_failure;
        const akiScen = DENGUE_REFRACTORY_SCENARIOS.aki_crrt;

        body.innerHTML = `
          <!-- KHỐI 1: GÓI ABCD + HẠ NATRI MÁU (MỤC 4.4) -->
          <section class="cdss-card" style="margin-top:0; margin-bottom:1rem;">
            <div class="cdss-card-header">
              <div>
                <h2 class="cdss-card-title">
                  <i class="fa-solid fa-kit-medical text-primary"></i> Gói Điều Trị ABCD &amp; Hạ Natri Máu (${abcs.protocolLabel || (isAdult ? 'Người lớn' : 'Trẻ em')})
                </h2>
                <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
                  Tách biệt phác đồ Trẻ em (4.4.1) và Người lớn (4.4.2) — kiểm soát tốc độ nâng Na⁺ chống hủy myelin thẩm thấu.
                </div>
              </div>
              <span class="cdss-brand-badge">${isAdult ? 'Mục 4.4.2 · Người lớn' : 'Mục 4.4.1 · Trẻ em'}</span>
            </div>
            <div style="padding:1rem;">
              <div class="cdss-abcs-grid">
                <div class="cdss-abcs-card cdss-abcs-card--acidosis">
                  <div class="cdss-abcs-card-title"><i class="fa-solid fa-vial-virus text-danger"></i> ${abcs.acidosis.title}</div>
                  <div class="cdss-abcs-criteria">Ngưỡng: ${abcs.acidosis.criteria}</div>
                  <div class="cdss-abcs-action">${abcs.acidosis.action}</div>
                </div>
                <div class="cdss-abcs-card cdss-abcs-card--bleeding">
                  <div class="cdss-abcs-card-title"><i class="fa-solid fa-droplet text-danger"></i> ${abcs.bleeding.title}</div>
                  <div class="cdss-abcs-criteria">Ngưỡng: ${abcs.bleeding.criteria}</div>
                  <div class="cdss-abcs-action">${abcs.bleeding.action}</div>
                </div>
                <div class="cdss-abcs-card cdss-abcs-card--calcium">
                  <div class="cdss-abcs-card-title"><i class="fa-solid fa-bone text-warning"></i> ${abcs.calcium.title}</div>
                  <div class="cdss-abcs-criteria">Ngưỡng: ${abcs.calcium.criteria}</div>
                  <div class="cdss-abcs-action">${abcs.calcium.action}</div>
                </div>
                <div class="cdss-abcs-card cdss-abcs-card--sugar">
                  <div class="cdss-abcs-card-title"><i class="fa-solid fa-cubes-stacked text-success"></i> ${abcs.sugar.title}</div>
                  <div class="cdss-abcs-criteria">Ngưỡng: ${abcs.sugar.criteria}</div>
                  <div class="cdss-abcs-action">${abcs.sugar.action}</div>
                </div>
                ${abcs.hyponatremia ? `
                  <div class="cdss-abcs-card" style="border-left:4px solid #0ea5e9; grid-column: 1 / -1;">
                    <div class="cdss-abcs-card-title"><i class="fa-solid fa-bolt text-info"></i> ${abcs.hyponatremia.title}</div>
                    <div class="cdss-abcs-criteria">Ngưỡng: ${abcs.hyponatremia.criteria}</div>
                    <div class="cdss-abcs-action">${abcs.hyponatremia.action}</div>
                  </div>
                ` : ''}
              </div>
            </div>
          </section>

          <!-- KHỐI 2: TỔN THƯƠNG GAN NẶNG / SUY GAN CẤP — NAC 3 MỐC (MỤC 4.6) -->
          <section class="cdss-card" style="margin-top:0; margin-bottom:1rem;">
            <div class="cdss-card-header">
              <div>
                <h2 class="cdss-card-title" style="color:var(--cdss-danger);">
                  <i class="fa-solid fa-triangle-exclamation"></i> ${liverScen.name}
                </h2>
                <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
                  ${nac.summary}
                </div>
              </div>
              <span class="cdss-dose-badge cdss-dose-badge--danger">${liverScen.appendixRef}</span>
            </div>
            <div style="padding:1rem;">
              <div style="background:rgba(239, 68, 68, 0.06); border:1px solid rgba(239, 68, 68, 0.3); border-radius:8px; padding:0.75rem 0.9rem; margin-bottom:0.85rem;">
                <div style="font-size:0.82rem; font-weight:800; color:var(--cdss-danger); margin-bottom:0.25rem;">
                  <i class="fa-solid fa-ban"></i> TRÁNH RINGER LACTATE &amp; PARACETAMOL — HẠN CHẾ DỊCH 2/3–3/4 NHU CẦU
                </div>
                <div style="font-size:0.77rem; line-height:1.48; color:var(--cdss-text);">
                  Chọn <strong>NaCl 0,9%, Ringer Acetate hoặc Dextrosaline</strong>; hạn chế CPT, ưu tiên <strong>Albumin 5–10%</strong>. Phối hợp Vitamin K1 1 mg/kg/ngày (tối đa 10 mg/ngày × 3 ngày), FFP, Lactulose, Rifaximin, CVVHDF hoặc HV-TPE khi suy đa tạng.
                </div>
              </div>

              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:0.45rem;">
                <strong style="font-size:0.83rem; color:var(--cdss-text);">Phác Đồ N-Acetylcysteine (NAC) Tĩnh Mạch 3 Mốc Cân Nặng (Mục 4.6.3)</strong>
                <span class="cdss-brand-badge">${nac.weightTierLabel || `${effectiveWeight} kg`}</span>
              </div>

              <div class="cdss-table-scroll">
                <table class="cdss-ref-table">
                  <thead>
                    <tr>
                      <th style="width: 24%;">Giai Đoạn</th>
                      <th style="width: 16%;">Liều mg/kg</th>
                      <th style="width: 22%;">Tổng Lượng (${effectiveWeight} kg)</th>
                      <th style="width: 38%;">Dung Môi &amp; Tốc Độ Bơm Tiêm</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${nac.phases.map(p => `
                      <tr>
                        <td><strong>${p.phaseName}</strong></td>
                        <td><span class="cdss-dose-badge">${p.doseMgKg} mg/kg</span></td>
                        <td><strong style="font-family:var(--cdss-font-mono);">${p.totalMg.toLocaleString('vi-VN')} mg</strong></td>
                        <td style="font-size:0.77rem;">
                          <div>${p.diluent}</div>
                          <div style="color:var(--cdss-primary); font-weight:700;">Tốc độ: ${p.pumpRateMlH}</div>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>

              <ul style="margin:0.7rem 0 0 1.15rem; padding:0; font-size:0.76rem; line-height:1.5; color:var(--cdss-text-muted);">
                ${nac.precautions.map(pr => `<li>${pr}</li>`).join('')}
              </ul>
            </div>
          </section>

          <!-- KHỐI 3: TỔN THƯƠNG THẬN CẤP (KDIGO 2012) & LỌC MÁU LIÊN TỤC CRRT (MỤC 4.7) -->
          <section class="cdss-card" style="margin-top:0;">
            <div class="cdss-card-header">
              <div>
                <h2 class="cdss-card-title" style="color:#0284c7;">
                  <i class="fa-solid fa-kidneys"></i> ${akiScen.name}
                </h2>
                <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">${akiScen.triggerCriteria}</div>
              </div>
              <span class="cdss-brand-badge">${akiScen.appendixRef}</span>
            </div>
            <div style="padding:1rem; font-size:0.78rem; line-height:1.5;">
              <div style="font-weight:700; color:var(--cdss-text); margin-bottom:0.45rem;">${akiScen.primaryAction}</div>
              <ul style="margin:0 0 0.5rem 1.2rem; padding:0; color:var(--cdss-text);">
                ${akiScen.keyOrders.map(o => `<li>${o}</li>`).join('')}
              </ul>
              <div style="font-size:0.74rem; color:var(--cdss-text-muted); border-top:1px dashed var(--cdss-border); padding-top:0.45rem;">
                <strong>Lưu ý lâm sàng:</strong> ${akiScen.precautions}
              </div>
            </div>
          </section>
        `;
        break;
      }

      case 'resp_organs': {
        const overScen = DENGUE_REFRACTORY_SCENARIOS.fluid_overload;
        const neuroScen = DENGUE_REFRACTORY_SCENARIOS.encephalopathy_icp;
        const myoScen = DENGUE_REFRACTORY_SCENARIOS.myocarditis;
        const hlhScen = DENGUE_REFRACTORY_SCENARIOS.hlh_shis;

        const furoDose = Math.round(0.75 * effectiveWeight * 10) / 10;
        const diazepamDose = Math.min(10, Math.round(0.2 * effectiveWeight * 10) / 10);
        const nacl3Dose = Math.round(4 * effectiveWeight);
        const mannitolGram = Math.round(0.5 * effectiveWeight * 10) / 10;
        const mannitol20Ml = Math.round(mannitolGram * 5);

        const renderOrganCard = (scen: typeof myoScen, icon: string, accentColor: string) => `
          <section class="cdss-card" style="margin-top:0; margin-bottom:0.9rem;">
            <div class="cdss-card-header">
              <div>
                <h2 class="cdss-card-title" style="color:${accentColor};">
                  <i class="${icon}"></i> ${scen.name}
                </h2>
                <div style="font-size:0.77rem; color:var(--cdss-text-muted); margin-top:2px;">${scen.triggerCriteria}</div>
              </div>
              <span class="cdss-brand-badge">${scen.appendixRef}</span>
            </div>
            <div style="padding:0.9rem 1rem; font-size:0.78rem; line-height:1.5;">
              <div style="font-weight:700; color:var(--cdss-text); margin-bottom:0.45rem;">${scen.primaryAction}</div>
              <ul style="margin:0 0 0.5rem 1.2rem; padding:0; color:var(--cdss-text);">
                ${scen.keyOrders.map(o => `<li>${o}</li>`).join('')}
              </ul>
              <div style="font-size:0.74rem; color:var(--cdss-text-muted); border-top:1px dashed var(--cdss-border); padding-top:0.4rem;">
                <strong>Lưu ý lâm sàng:</strong> ${scen.precautions}
              </div>
            </div>
          </section>
        `;

        body.innerHTML = `
          <!-- KHỐI 1: SUY HÔ HẤP & QUÁ TẢI DỊCH (MỤC 4.2 & 4.3) -->
          <section class="cdss-card" style="margin-top:0; margin-bottom:0.9rem;">
            <div class="cdss-card-header">
              <div>
                <h2 class="cdss-card-title" style="color:var(--cdss-warning);">
                  <i class="fa-solid fa-lungs"></i> ${overScen.name}
                </h2>
                <div style="font-size:0.77rem; color:var(--cdss-text-muted); margin-top:2px;">${overScen.triggerCriteria}</div>
              </div>
              <span class="cdss-dose-badge" style="background:var(--cdss-warning-light); color:var(--cdss-warning); border-color:var(--cdss-warning);">${overScen.appendixRef}</span>
            </div>
            <div style="padding:0.9rem 1rem;">
              <div style="background:rgba(245, 158, 11, 0.07); border:1px solid rgba(245, 158, 11, 0.35); border-radius:8px; padding:0.8rem 0.95rem;">
                <div style="font-size:0.84rem; font-weight:800; color:var(--cdss-warning); margin-bottom:0.35rem;">
                  <i class="fa-solid fa-stop-circle"></i> NGƯNG NGAY DỊCH TRUYỀN KHI PHÙ PHỔI — AN THẦN NKQ ƯU TIÊN KETAMIN!
                </div>
                <div style="font-size:0.78rem; line-height:1.52; color:var(--cdss-text);">
                  &bull; <strong>Hô hấp:</strong> Nằm đầu cao &rarr; Thở oxy &rarr; <strong>NCPAP</strong> (4–6 cmH₂O, FiO₂ 40–60%, tăng dần đến 8–10 cmH₂O) hoặc <strong>HFNC</strong> (trẻ lớn/người lớn). Khi đặt NKQ thở máy: <strong>ưu tiên Ketamin TM</strong> (tránh Midazolam/Diazepam/Morphin gây tụt HA).<br>
                  &bull; <strong>Thuốc phù phổi:</strong> <strong>Dobutamin 5–10 µg/kg/phút</strong> + <strong>Furosemid 0,5–1 mg/kg TM chậm</strong> (BN ${effectiveWeight} kg &asymp; <strong>${furoDose} mg</strong> TM, lặp sau 1h khi HA cho phép).<br>
                  &bull; <strong>Chọc hút giải áp (sau điều chỉnh RLĐM):</strong> Màng bụng khi thất bại NCPAP + áp lực bàng quang <strong>&gt; 27 cmH₂O</strong> (&asymp; 20 mmHg) hoặc thở máy <strong>&gt; 34 cmH₂O</strong> (&asymp; 25 mmHg) kèm APP &lt; 60 mmHg. Chọc hút màng phổi khi mờ &gt; 1/2 phế trường gây chèn ép (<strong>không đặt dẫn lưu màng phổi</strong>).
                </div>
              </div>
            </div>
          </section>

          <!-- KHỐI 2: TỔN THƯƠNG THẦN KINH & TĂNG ÁP LỰC NỘI SỌ (MỤC 4.8) -->
          <section class="cdss-card" style="margin-top:0; margin-bottom:0.9rem;">
            <div class="cdss-card-header">
              <div>
                <h2 class="cdss-card-title" style="color:var(--cdss-purple);">
                  <i class="fa-solid fa-brain"></i> ${neuroScen.name}
                </h2>
                <div style="font-size:0.77rem; color:var(--cdss-text-muted); margin-top:2px;">${neuroScen.triggerCriteria}</div>
              </div>
              <span class="cdss-brand-badge">${neuroScen.appendixRef}</span>
            </div>
            <div style="padding:0.9rem 1rem; font-size:0.78rem; line-height:1.5;">
              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:0.65rem; margin-bottom:0.6rem;">
                <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:6px; padding:0.6rem 0.75rem;">
                  <div style="font-size:0.68rem; color:var(--cdss-text-muted); text-transform:uppercase;">Chống co giật (Mục 4.8.3)</div>
                  <strong style="font-family:var(--cdss-font-mono);">Diazepam ${diazepamDose} mg TM chậm</strong>
                  <div style="font-size:0.72rem; color:var(--cdss-text-muted); margin-top:2px;">Lặp sau 10p (tối đa 3 liều) &rarr; Thất bại: Phenobarbital 10–20 mg/kg (NL 200–400 mg) TTM 15–30p</div>
                </div>
                <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:6px; padding:0.6rem 0.75rem;">
                  <div style="font-size:0.68rem; color:var(--cdss-text-muted); text-transform:uppercase;">Chống phù não / Tăng ALNS</div>
                  <strong style="font-family:var(--cdss-font-mono);">Mannitol 20%: ${mannitol20Ml} ml (${mannitolGram}g)</strong>
                  <div style="font-size:0.72rem; color:var(--cdss-text-muted); margin-top:2px;">TTM 30p mỗi 6–8h; xen kẽ NaCl 3% <strong>${nacl3Dose} ml</strong> (4 ml/kg/30p). Dịch = 3/4 NCCB.</div>
                </div>
                <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:6px; padding:0.6rem 0.75rem;">
                  <div style="font-size:0.68rem; color:var(--cdss-text-muted); text-transform:uppercase;">NKQ &amp; Ngoại thần kinh</div>
                  <strong style="font-family:var(--cdss-font-mono);">GCS &le; 8 &rarr; NKQ (PaCO₂ 35–40)</strong>
                  <div style="font-size:0.72rem; color:var(--cdss-text-muted); margin-top:2px;">Trước mổ lấy máu tụ nội sọ: đạt <strong>Tiểu cầu &ge; 100 G/L</strong> &amp; <strong>INR &le; 1,5–1,7</strong>.</div>
                </div>
              </div>
              <div style="color:var(--cdss-text-muted); font-size:0.75rem;"><strong>Lưu ý:</strong> ${neuroScen.precautions}</div>
            </div>
          </section>

          <!-- KHỐI 3 & 4: VIÊM CƠ TIM (MỤC 4.5) & HLH / TĂNG VIÊM NẶNG (MỤC 4.9) -->
          ${renderOrganCard(myoScen, 'fa-solid fa-heart-crack', '#dc2626')}
          ${renderOrganCard(hlhScen, 'fa-solid fa-fire-flame-curved', '#7c3aed')}
        `;
        break;
      }
    }
  }

  // VIEW 4: THUỐC VẬN MẠCH & LƯU ĐỒ HUYẾT ĐỘNG CVP / POCUS 3 NHÁNH (PHỤ LỤC 8, 9, 10 — QĐ 3848/2026)
  private renderVasopressorsView(container: HTMLElement, plan: DengueCDSSPlan): void {
    const effectiveWeight = plan.weightResult.adjustedWeightKg;
    const isAdult = plan.patient.ageYears >= 16;
    const {
      vasopressorDopamin: d,
      vasopressorNoradrenalin: n,
      vasopressorDobutamin: dob,
      vasopressorAdrenalin: adr
    } = plan;

    // Bảo đảm đồng bộ cvpTier 3 mức theo QĐ 3848/2026
    const activeCvpTier: 'low' | 'mid' | 'high' = this.currentHemodynamic.cvpTier
      ?? (this.currentHemodynamic.cvpLevel === 'high' ? 'high' : 'mid');
    this.currentHemodynamic.cvpTier = activeCvpTier;
    this.currentHemodynamic.cvpLevel = activeCvpTier === 'high' ? 'high' : 'low_normal';

    // Đánh giá lưu đồ theo trạng thái huyết động hiện tại
    const decision = evaluateVasopressorAlgorithm(
      this.currentHemodynamic,
      effectiveWeight,
      plan.patient.ageYears
    );
    plan.vasopressorDecision = decision;

    // Tính toán cho Test dịch CPT 5 ml/kg trong 30 phút (Phụ lục 8 & Mục 3.4.1)
    const cptTestMl = Math.round(5 * effectiveWeight);
    const cptTestPumpRate = Math.round(10 * effectiveWeight);

    // Tính toán cho bộ tính liều 2 chiều
    const curDrug = this.interactiveDrugName;
    const isNoraOrAdr = curDrug.toLowerCase().includes('noradrenalin') || curDrug.toLowerCase().includes('adrenalin');
    const calcRecipeTotalMg = isNoraOrAdr
      ? Math.round(0.3 * effectiveWeight * 100) / 100
      : Math.round(3 * effectiveWeight * 10) / 10;
    const calcEquivText = isNoraOrAdr
      ? '1 ml/giờ = 0,1 µg/kg/phút'
      : '1 ml/giờ = 1 µg/kg/phút';
    const standardDoseGuide = curDrug.toLowerCase().includes('adrenalin') && !curDrug.toLowerCase().includes('noradrenalin')
      ? '0,05 – 1,0 µg/kg/p (QĐ 3848)'
      : curDrug.toLowerCase().includes('noradrenalin')
        ? (isAdult ? '0,05 – 2,0 µg/kg/p (Người lớn — QĐ 3848)' : '0,05 – 1,0 µg/kg/p (Trẻ em — QĐ 3848)')
        : curDrug.toLowerCase().includes('dobutamin')
          ? '5 – 10 µg/kg/p (Phù phổi / Giảm co bóp)'
          : '5 – 10 µg/kg/p (Tham khảo)';

    container.innerHTML = `
      <!-- KHỐI 1: LƯU ĐỒ CHỌN THUỐC VẬN MẠCH THEO CVP 3 NHÁNH & POCUS (PHỤ LỤC 8, 9, 10 — QĐ 3848/2026) -->
      <section class="cdss-card" style="margin-top:0; margin-bottom:1.25rem;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-diagram-project text-primary"></i> Lưu Đồ Vận Mạch &amp; Inotrope Theo CVP 3 Nhánh / Siêu Âm POCUS IVC
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              Phân tầng CVP (&lt;10 / 10–15 / &gt;15 cmH₂O) hoặc POCUS IVC, Co bóp cơ tim và Trương lực mạch — Phụ lục 8, 9, 10 &amp; Mục 3.4 (QĐ 3848/QĐ-BYT 2026)
            </div>
          </div>
          <span class="cdss-brand-badge">PL 8, 9, 10 &bull; QĐ 3848</span>
        </div>

        <div style="padding:1rem;">
          <!-- BỘ CHỌN 4 TRỤC HUYẾT ĐỘNG HỌC -->
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(225px, 1fr)); gap:0.75rem; margin-bottom:1rem;">
            <!-- 1. Mức CVP / POCUS IVC 3 Nhánh -->
            <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; padding:0.65rem 0.8rem;">
              <div style="font-size:0.72rem; font-weight:800; text-transform:uppercase; color:var(--cdss-text-muted); margin-bottom:0.4rem;">
                <i class="fa-solid fa-gauge-high text-primary"></i> 1. CVP / Siêu Âm POCUS IVC:
              </div>
              <div style="display:flex; flex-direction:column; gap:0.35rem;">
                <button type="button" class="cdss-segmented-btn ${activeCvpTier === 'low' ? 'active' : ''}" data-hemo-prop="cvpTier" data-hemo-val="low" style="font-size:0.74rem; text-align:left; padding:0.38rem 0.6rem;">
                  <strong>CVP &lt; 10 cmH₂O</strong> / IVC xẹp &gt;50% (Thiếu dịch rõ)
                </button>
                <button type="button" class="cdss-segmented-btn ${activeCvpTier === 'mid' ? 'active' : ''}" data-hemo-prop="cvpTier" data-hemo-val="mid" style="font-size:0.74rem; text-align:left; padding:0.38rem 0.6rem;">
                  <strong>CVP 10–15 cmH₂O</strong> / Nghi thiếu dịch &rarr; PLR / Test CPT
                </button>
                <button type="button" class="cdss-segmented-btn ${activeCvpTier === 'high' ? 'active' : ''}" data-hemo-prop="cvpTier" data-hemo-val="high" style="font-size:0.74rem; text-align:left; padding:0.38rem 0.6rem;">
                  <strong>CVP &gt; 15 cmH₂O</strong> / IVC căng &lt;20% (Vận mạch / Ngưng dịch)
                </button>
              </div>
            </div>

            <!-- 2. Sức co bóp cơ tim -->
            <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; padding:0.65rem 0.8rem;">
              <div style="font-size:0.72rem; font-weight:800; text-transform:uppercase; color:var(--cdss-text-muted); margin-bottom:0.4rem;">
                <i class="fa-solid fa-heart-pulse text-danger"></i> 2. Co Bóp Cơ Tim (POCUS Tim):
              </div>
              <div style="display:flex; flex-direction:column; gap:0.35rem;">
                <button type="button" class="cdss-segmented-btn ${this.currentHemodynamic.cardiacContractility === 'normal' ? 'active' : ''}" data-hemo-prop="cardiacContractility" data-hemo-val="normal" style="font-size:0.74rem; text-align:left; padding:0.38rem 0.6rem;">
                  <strong>Bình thường / Tăng động</strong>
                </button>
                <button type="button" class="cdss-segmented-btn ${this.currentHemodynamic.cardiacContractility === 'reduced' ? 'active' : ''}" data-hemo-prop="cardiacContractility" data-hemo-val="reduced" style="font-size:0.74rem; text-align:left; padding:0.38rem 0.6rem;">
                  <strong>Giảm co bóp</strong> (Viêm cơ tim / Sốc tim / EF &lt; 30%)
                </button>
              </div>
            </div>

            <!-- 3. Trương lực mạch & Huyết áp -->
            <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; padding:0.65rem 0.8rem;">
              <div style="font-size:0.72rem; font-weight:800; text-transform:uppercase; color:var(--cdss-text-muted); margin-bottom:0.4rem;">
                <i class="fa-solid fa-bolt text-warning"></i> 3. Trương Lực Mạch &amp; HA:
              </div>
              <div style="display:flex; flex-direction:column; gap:0.35rem;">
                <button type="button" class="cdss-segmented-btn ${this.currentHemodynamic.vascularTone === 'normal' ? 'active' : ''}" data-hemo-prop="vascularTone" data-hemo-val="normal" style="font-size:0.74rem; text-align:left; padding:0.38rem 0.6rem;">
                  <strong>Sốc lạnh / Co mạch</strong> (Ưu tiên Adrenalin)
                </button>
                <button type="button" class="cdss-segmented-btn ${this.currentHemodynamic.vascularTone === 'low_warm_shock' ? 'active' : ''}" data-hemo-prop="vascularTone" data-hemo-val="low_warm_shock" style="font-size:0.74rem; text-align:left; padding:0.38rem 0.6rem;">
                  <strong>Giảm kháng lực mạch / Sốc giãn mạch</strong> (Noradrenalin)
                </button>
              </div>
            </div>

            <!-- 4. Quá tải tuần hoàn -->
            <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; padding:0.65rem 0.8rem;">
              <div style="font-size:0.72rem; font-weight:800; text-transform:uppercase; color:var(--cdss-text-muted); margin-bottom:0.4rem;">
                <i class="fa-solid fa-water text-teal-600"></i> 4. Quá Tải / Phù Phổi Cấp:
              </div>
              <div style="display:flex; flex-direction:column; gap:0.35rem;">
                <button type="button" class="cdss-segmented-btn ${!this.currentHemodynamic.isOverloaded ? 'active' : ''}" data-hemo-prop="isOverloaded" data-hemo-val="false" style="font-size:0.74rem; text-align:left; padding:0.38rem 0.6rem;">
                  <strong>Không phù phổi / Không quá tải</strong>
                </button>
                <button type="button" class="cdss-segmented-btn ${this.currentHemodynamic.isOverloaded ? 'active' : ''}" data-hemo-prop="isOverloaded" data-hemo-val="true" style="font-size:0.74rem; text-align:left; padding:0.38rem 0.6rem;">
                  <strong>Có quá tải / Phù phổi cấp</strong> (&ge; 3 B-line / Ran ẩm)
                </button>
              </div>
            </div>
          </div>

          <!-- KẾT QUẢ CHỈ ĐẠO LÂM SÀNG THEO THUẬT TOÁN QĐ 3848/2026 -->
          <div style="background:var(--cdss-surface-alt); border:1.5px solid var(--cdss-primary); border-radius:10px; padding:1rem;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:0.75rem; flex-wrap:wrap; gap:8px;">
              <div>
                <span style="font-size:0.7rem; font-weight:800; text-transform:uppercase; color:var(--cdss-primary); letter-spacing:0.5px;">
                  Chỉ Định Vận Mạch &amp; Xử Trí Khuyến Cáo (QĐ 3848/QĐ-BYT 2026):
                </span>
                <div style="font-size:1.12rem; font-weight:800; color:var(--cdss-text); margin-top:2px;">
                  ${decision.primaryDrug}
                </div>
              </div>
              <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
                <span class="cdss-dose-badge cdss-dose-badge--danger" style="font-size:0.8rem;">Liều: ${decision.primaryDose}</span>
                <span class="cdss-dose-badge" style="font-size:0.8rem; background:rgba(13,148,136,0.12); color:var(--cdss-primary); border-color:var(--cdss-primary);">
                  Bơm điện: ${decision.primaryPumpRateMlH}
                </span>
              </div>
            </div>

            <!-- Hành Động Với Dịch Truyền -->
            <div style="background:var(--cdss-surface); border:1px solid var(--cdss-border-subtle); border-radius:6px; padding:0.65rem 0.85rem; margin-bottom:0.65rem;">
              <strong style="color:var(--cdss-danger); font-size:0.82rem;">
                <i class="fa-solid fa-hand-holding-droplet"></i> Hành động dịch truyền:
              </strong>
              <span style="font-size:0.8rem; color:var(--cdss-text); margin-left:4px;">
                ${decision.fluidAction}
              </span>
            </div>

            <!-- Thuốc Phối Hợp / Cứu Nguy nếu có -->
            ${decision.secondaryDrug || decision.rescueDrug ? `
              <div style="display:flex; gap:0.75rem; flex-wrap:wrap; margin-bottom:0.65rem; font-size:0.78rem;">
                ${decision.secondaryDrug ? `
                  <div style="background:var(--cdss-surface); border:1px solid var(--cdss-border-subtle); border-radius:6px; padding:0.45rem 0.75rem;">
                    <strong>Phối hợp / Thay thế:</strong> <span style="color:var(--cdss-purple); font-weight:700;">${decision.secondaryDrug}</span> ${decision.secondaryDose ? `(${decision.secondaryDose})` : ''}
                  </div>
                ` : ''}
                ${decision.rescueDrug ? `
                  <div style="background:var(--cdss-surface); border:1px solid var(--cdss-danger); border-radius:6px; padding:0.45rem 0.75rem; color:var(--cdss-danger);">
                    <strong>Cứu nguy:</strong> <span style="font-weight:800;">${decision.rescueDrug}</span>
                  </div>
                ` : ''}
              </div>
            ` : ''}

            <!-- Lý luận lâm sàng & Chỉ dẫn theo dõi -->
            <div style="font-size:0.78rem; line-height:1.48; color:var(--cdss-text-muted);">
              <div><strong>Lý luận lâm sàng:</strong> ${decision.clinicalRationale}</div>
              <ul style="margin:0.4rem 0 0 1.2rem; padding:0;">
                ${decision.monitoringDirectives.map(dir => `<li>${dir}</li>`).join('')}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <!-- KHỐI 2: NGHIỆM PHÁP NÂNG CHÂN THỤ ĐỘNG (PLR) & TEST DỊCH CPT 5 ML/KG / 30 PHÚT (MỤC 3.4.1 & PL 8, 10) -->
      <section class="cdss-card" style="margin-bottom:1.25rem;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-stopwatch text-teal-600"></i> Nghiệm Pháp Nâng Chân Thụ Động (PLR) &amp; Test Dịch CPT 5 ml/kg / 30 Phút
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              Chỉ định khi <strong>CVP 10–15 cmH₂O</strong> hoặc POCUS nghi thiếu dịch (không có dấu quá tải) để đánh giá đáp ứng bù dịch — Mục 3.4.1 &amp; PL 8, 10 (QĐ 3848/2026)
            </div>
          </div>
          <span class="cdss-brand-badge" style="background:var(--cdss-primary-light); color:var(--cdss-primary); border-color:var(--cdss-primary);">PLR / CPT 5 ml/kg</span>
        </div>

        <div style="padding:1rem;">
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:0.75rem;">
            <div class="cdss-recipe-box">
              <div class="cdss-recipe-row">
                <span class="cdss-recipe-key">Cân nặng tính dịch (PL 11):</span>
                <strong>${effectiveWeight} kg</strong>
              </div>
              <div class="cdss-recipe-row">
                <span class="cdss-recipe-key">Thể tích Test CPT (5 ml/kg):</span>
                <strong style="color:var(--cdss-primary); font-size:1.05rem;">${cptTestMl} ml</strong>
              </div>
              <div class="cdss-recipe-row">
                <span class="cdss-recipe-key">Thời gian truyền:</span>
                <span>Chính xác <strong>30 phút</strong></span>
              </div>
              <div class="cdss-recipe-row cdss-recipe-highlight text-primary">
                <span>Tốc độ cài máy:</span>
                <span><strong>${cptTestPumpRate} ml/giờ</strong> trong 30 phút</span>
              </div>
            </div>

            <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; padding:0.75rem; font-size:0.78rem; line-height:1.5;">
              <strong style="color:var(--cdss-primary); font-size:0.82rem; display:block; margin-bottom:0.35rem;">
                <i class="fa-solid fa-stethoscope"></i> Tiêu Chuẩn Đánh Giá Đáp Ứng Bù Dịch (QĐ 3848/QĐ-BYT 2026):
              </strong>
              &bull; <strong>Có đáp ứng bù dịch:</strong> Lâm sàng cải thiện HOẶC siêu âm <strong>cung lượng tim (CO / VTI) tăng &ge; 10%</strong> HOẶC chỉ số tưới máu ngoại biên <strong>PI tăng &ge; 10%</strong> &rarr; Người bệnh còn thiếu dịch, tiếp tục bù dịch (CPT ${isAdult ? '10–15' : '10–20'} ml/kg/h hoặc Albumin khi có chỉ định).<br>
              &bull; <strong>Không đáp ứng / Có dấu quá tải (CVP &gt; 15 cmH₂O / IVC căng):</strong> Ngưng bù dịch ngay &rarr; Dùng <strong>Dobutamin 5–10 µg/kg/p</strong> nếu phù phổi/giảm co bóp, hoặc <strong>Adrenalin / Noradrenalin</strong> nếu còn sốc. Tìm nguyên nhân sốc khác &amp; xử trí gói ABCD.
            </div>
          </div>
        </div>
      </section>

      <!-- KHỐI 3: BỘ TÍNH LIỀU & TỐC ĐỘ BƠM TIÊM ĐIỆN 50ML HAI CHIỀU THỜI GIAN THỰC -->
      <section class="cdss-card" style="margin-bottom:1.25rem;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-calculator text-primary"></i> Bộ Tính Liều &amp; Tốc Độ Bơm Tiêm Điện 50ml Hai Chiều Tương Tác
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              Nhập Liều (µg/kg/phút) &rarr; Tự tính Tốc độ bơm (ml/h) HOẶC Nhập Tốc độ bơm (ml/h) &rarr; Tự tính Liều
            </div>
          </div>
          <span class="cdss-brand-badge">Realtime 2-Way</span>
        </div>

        <div style="padding:1rem;">
          <!-- Nút chọn 4 loại thuốc vận mạch sắp xếp theo thứ tự ưu tiên QĐ 3848/2026 -->
          <div style="display:flex; gap:0.4rem; flex-wrap:wrap; margin-bottom:1rem;" id="calc-drug-selector">
            ${['Adrenalin', 'Noradrenalin', 'Dobutamin', 'Dopamin'].map(dr => `
              <button type="button" class="cdss-case-pill ${dr === this.interactiveDrugName ? 'active' : ''}" data-calc-drug="${dr}" style="font-size:0.8rem; padding:0.45rem 0.85rem;">
                <i class="fa-solid fa-syringe ${dr.includes('Noradrenalin') || dr.includes('Adrenalin') ? 'text-danger' : 'text-primary'}"></i>
                <span>${dr}</span>
              </button>
            `).join('')}
          </div>

          <!-- Card công thức pha của thuốc đang chọn -->
          <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; padding:0.75rem 1rem; margin-bottom:1rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <div>
              <span style="font-size:0.72rem; color:var(--cdss-text-muted); text-transform:uppercase;">Công Thức Pha Bơm Tiêm Điện 50ml:</span>
              <div style="font-size:0.95rem; font-weight:800; color:var(--cdss-text); margin-top:2px;">
                ${curDrug}: Pha <strong>${calcRecipeTotalMg} mg</strong> trong Glucose 5% vừa đủ 50 ml
              </div>
            </div>
            <div class="cdss-brand-badge" style="font-size:0.8rem; background:rgba(13,148,136,0.12); color:var(--cdss-primary); border-color:var(--cdss-primary);">
              Quy đổi: ${calcEquivText}
            </div>
          </div>

          <!-- Bảng 2 input song song + Slider -->
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:1rem; margin-bottom:1rem;">
            <!-- Input 1: Liều (µg/kg/phút) -->
            <div style="background:var(--cdss-surface); border:1.5px solid var(--cdss-primary); border-radius:8px; padding:0.85rem;">
              <label class="cdss-form-label" style="font-size:0.78rem; font-weight:800; color:var(--cdss-primary);">
                <i class="fa-solid fa-weight-hanging"></i> Liều Thuốc (µg/kg/phút):
              </label>
              <div class="cdss-input-group" style="margin-top:4px;">
                <input type="number" id="calc-input-dose" min="0" max="30" step="${isNoraOrAdr ? '0.01' : '0.5'}" value="${this.interactiveDose}" class="cdss-input" style="font-size:1.15rem; font-weight:800; font-family:var(--cdss-font-mono);" />
                <span class="cdss-input-suffix">µg/kg/p</span>
              </div>
              <div style="font-size:0.7rem; color:var(--cdss-text-muted); margin-top:4px;">
                Liều chuẩn: ${standardDoseGuide}
              </div>
            </div>

            <!-- Input 2: Tốc độ bơm tiêm điện (ml/giờ) -->
            <div style="background:var(--cdss-surface); border:1.5px solid var(--cdss-teal); border-radius:8px; padding:0.85rem;">
              <label class="cdss-form-label" style="font-size:0.78rem; font-weight:800; color:var(--cdss-teal);">
                <i class="fa-solid fa-sliders"></i> Tốc Độ Bơm Tiêm Điện 50ml (ml/giờ):
              </label>
              <div class="cdss-input-group" style="margin-top:4px;">
                <input type="number" id="calc-input-rate" min="0" max="50" step="0.1" value="${this.interactivePumpRate}" class="cdss-input" style="font-size:1.15rem; font-weight:800; font-family:var(--cdss-font-mono); color:var(--cdss-teal);" />
                <span class="cdss-input-suffix">ml/giờ</span>
              </div>
              <div style="font-size:0.7rem; color:var(--cdss-text-muted); margin-top:4px;">
                Cài đặt trực tiếp trên máy bơm tiêm điện 50ml
              </div>
            </div>
          </div>

          <!-- Slider kéo tốc độ -->
          <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; padding:0.75rem 1rem;">
            <div style="display:flex; justify-content:space-between; font-size:0.75rem; margin-bottom:4px;">
              <span>Kéo chỉnh tốc độ bơm nhanh:</span>
              <strong id="slider-rate-label" style="color:var(--cdss-primary); font-family:var(--cdss-font-mono);">${this.interactivePumpRate} ml/giờ (${this.interactiveDose} µg/kg/p)</strong>
            </div>
            <input type="range" id="calc-slider-rate" min="0" max="${isNoraOrAdr ? '20' : '30'}" step="${isNoraOrAdr ? '0.1' : '0.5'}" value="${this.interactivePumpRate}" style="width:100%; height:6px; accent-color:var(--cdss-primary); cursor:pointer;" />
          </div>
        </div>
      </section>

      <!-- KHỐI 4: 4 THẺ THUỐC VẬN MẠCH CHUẨN BƠM TIÊM ĐIỆN 50ML (SẮP XẾP THEO QĐ 3848/2026) -->
      <div class="cdss-card" style="margin-top:0;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-pills text-primary"></i> Tra Cứu Thuốc Vận Mạch &amp; Tăng Co Bóp Chuẩn Bơm Tiêm Điện 50ml
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              Ưu tiên hàng đầu QĐ 3848/QĐ-BYT 2026: Adrenalin, Noradrenalin, Dobutamin (Tính theo ${effectiveWeight} kg)
            </div>
          </div>
          <span class="cdss-brand-badge">Bơm Tiêm 50ml</span>
        </div>

        <div style="padding:1rem;">
          <div class="cdss-vaso-quad-grid">
            <!-- 1. Adrenalin (Ưu tiên sốc lạnh / sốc nặng CVP > 15 cmH2O — QĐ 3848) -->
            <div class="cdss-vaso-card">
              <div class="cdss-vaso-card-header">
                <div>
                  <div class="cdss-drug-name text-danger">1. Adrenalin</div>
                  <div class="cdss-drug-indication">Đầu tay khi còn sốc với CVP &gt; 15 / Sốc lạnh</div>
                </div>
                <span class="cdss-brand-badge cdss-brand-badge--danger">Ưu tiên QĐ 3848</span>
              </div>
              <div class="cdss-recipe-box">
                <div class="cdss-recipe-row">
                  <span class="cdss-recipe-key">Công thức pha:</span>
                  <span><strong>${adr.totalMg} mg</strong> Adrenalin (0,3 &times; ${adr.patientWeightKg} kg)</span>
                </div>
                <div class="cdss-recipe-row">
                  <span class="cdss-recipe-key">Dung môi:</span>
                  <span>Glucose 5% vừa đủ <strong>50 ml</strong></span>
                </div>
                <div class="cdss-recipe-row cdss-recipe-highlight text-danger">
                  <span>Quy đổi liều:</span>
                  <span>Tốc độ 1 ml/giờ = 0,1 µg/kg/phút</span>
                </div>
              </div>
              <div class="cdss-dosing-strip">
                <div>
                  <div style="font-size:0.7rem; color:var(--cdss-text-muted); text-transform:uppercase;">Liều QĐ 3848</div>
                  <strong>${adr.standardDoseRange}</strong>
                </div>
                <div style="text-align:right;">
                  <div style="font-size:0.7rem; color:var(--cdss-text-muted); text-transform:uppercase;">Tốc Độ Bơm</div>
                  <strong style="color:var(--cdss-danger); font-size:1.05rem;">${adr.recommendedPumpRateMlH}</strong>
                </div>
              </div>
              <p class="cdss-vaso-warning">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <span>${adr.precautions}</span>
              </p>
            </div>

            <!-- 2. Noradrenalin (Giảm kháng lực mạch máu / Người lớn 0,05-2 µg/kg/p) -->
            <div class="cdss-vaso-card">
              <div class="cdss-vaso-card-header">
                <div>
                  <div class="cdss-drug-name cdss-drug-name--danger">2. Noradrenalin</div>
                  <div class="cdss-drug-indication">Giảm kháng lực mạch / Sốc giãn mạch / Người lớn</div>
                </div>
                <span class="cdss-brand-badge cdss-brand-badge--danger">Ưu tiên QĐ 3848</span>
              </div>
              <div class="cdss-recipe-box">
                <div class="cdss-recipe-row">
                  <span class="cdss-recipe-key">Công thức pha:</span>
                  <span><strong>${n.totalMg} mg</strong> Noradrenalin (0,3 &times; ${n.patientWeightKg} kg)</span>
                </div>
                <div class="cdss-recipe-row">
                  <span class="cdss-recipe-key">Dung môi:</span>
                  <span>Glucose 5% vừa đủ <strong>50 ml</strong></span>
                </div>
                <div class="cdss-recipe-row cdss-recipe-highlight text-danger">
                  <span>Quy đổi liều:</span>
                  <span>Tốc độ 1 ml/giờ = 0,1 µg/kg/phút</span>
                </div>
              </div>
              <div class="cdss-dosing-strip">
                <div>
                  <div style="font-size:0.7rem; color:var(--cdss-text-muted); text-transform:uppercase;">Liều QĐ 3848</div>
                  <strong>${n.standardDoseRange}</strong>
                </div>
                <div style="text-align:right;">
                  <div style="font-size:0.7rem; color:var(--cdss-text-muted); text-transform:uppercase;">Tốc Độ Bơm</div>
                  <strong style="color:var(--cdss-danger); font-size:1.05rem;">${n.recommendedPumpRateMlH}</strong>
                </div>
              </div>
              <p class="cdss-vaso-warning">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <span>${n.precautions}</span>
              </p>
            </div>

            <!-- 3. Dobutamin (Phù phổi / Quá tải / Viêm cơ tim / EF < 30%) -->
            <div class="cdss-vaso-card">
              <div class="cdss-vaso-card-header">
                <div>
                  <div class="cdss-drug-name" style="color:var(--cdss-purple);">3. Dobutamin</div>
                  <div class="cdss-drug-indication">Phù phổi / Quá tải / Giảm co bóp cơ tim</div>
                </div>
                <span class="cdss-brand-badge" style="background:var(--cdss-purple-light); color:var(--cdss-purple); border-color:var(--cdss-purple);">Inotrope</span>
              </div>
              <div class="cdss-recipe-box">
                <div class="cdss-recipe-row">
                  <span class="cdss-recipe-key">Công thức pha:</span>
                  <span><strong>${dob.totalMg} mg</strong> Dobutamin (3 &times; ${dob.patientWeightKg} kg)</span>
                </div>
                <div class="cdss-recipe-row">
                  <span class="cdss-recipe-key">Dung môi:</span>
                  <span>Glucose 5% vừa đủ <strong>50 ml</strong></span>
                </div>
                <div class="cdss-recipe-row cdss-recipe-highlight" style="color:var(--cdss-purple);">
                  <span>Quy đổi liều:</span>
                  <span>Tốc độ 1 ml/giờ = 1 µg/kg/phút</span>
                </div>
              </div>
              <div class="cdss-dosing-strip">
                <div>
                  <div style="font-size:0.7rem; color:var(--cdss-text-muted); text-transform:uppercase;">Liều QĐ 3848</div>
                  <strong>${dob.standardDoseRange}</strong>
                </div>
                <div style="text-align:right;">
                  <div style="font-size:0.7rem; color:var(--cdss-text-muted); text-transform:uppercase;">Tốc Độ Bơm</div>
                  <strong style="color:var(--cdss-purple); font-size:1.05rem;">${dob.recommendedPumpRateMlH}</strong>
                </div>
              </div>
              <p class="cdss-vaso-warning">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <span>${dob.precautions}</span>
              </p>
            </div>

            <!-- 4. Dopamin (Tham khảo / Lựa chọn dự phòng) -->
            <div class="cdss-vaso-card">
              <div class="cdss-vaso-card-header">
                <div>
                  <div class="cdss-drug-name cdss-drug-name--primary">4. Dopamin</div>
                  <div class="cdss-drug-indication">Tham khảo (QĐ 3848 ưu tiên Adrenalin / Noradrenalin)</div>
                </div>
                <span class="cdss-brand-badge">Tham khảo</span>
              </div>
              <div class="cdss-recipe-box">
                <div class="cdss-recipe-row">
                  <span class="cdss-recipe-key">Công thức pha:</span>
                  <span><strong>${d.totalMg} mg</strong> Dopamin (3 &times; ${d.patientWeightKg} kg)</span>
                </div>
                <div class="cdss-recipe-row">
                  <span class="cdss-recipe-key">Dung môi:</span>
                  <span>Glucose 5% vừa đủ <strong>50 ml</strong></span>
                </div>
                <div class="cdss-recipe-row cdss-recipe-highlight text-primary">
                  <span>Quy đổi liều:</span>
                  <span>Tốc độ 1 ml/giờ = 1 µg/kg/phút</span>
                </div>
              </div>
              <div class="cdss-dosing-strip">
                <div>
                  <div style="font-size:0.7rem; color:var(--cdss-text-muted); text-transform:uppercase;">Liều Tham Khảo</div>
                  <strong>${d.standardDoseRange}</strong>
                </div>
                <div style="text-align:right;">
                  <div style="font-size:0.7rem; color:var(--cdss-text-muted); text-transform:uppercase;">Tốc Độ Bơm</div>
                  <strong style="color:var(--cdss-primary); font-size:1.05rem;">${d.recommendedPumpRateMlH}</strong>
                </div>
              </div>
              <p class="cdss-vaso-warning">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <span>${d.precautions}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    `;

    // Gắn sự kiện cho các nút chọn trục huyết động
    const hemoBtns = container.querySelectorAll('.cdss-segmented-btn[data-hemo-prop]');
    hemoBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const target = e.currentTarget as HTMLElement;
        const prop = target.getAttribute('data-hemo-prop') as keyof HemodynamicProfile;
        const val = target.getAttribute('data-hemo-val');
        if (prop && val !== null) {
          if (prop === 'isOverloaded') {
            this.currentHemodynamic.isOverloaded = val === 'true';
          } else if (prop === 'cvpTier') {
            this.currentHemodynamic.cvpTier = val as 'low' | 'mid' | 'high';
            this.currentHemodynamic.cvpLevel = val === 'high' ? 'high' : 'low_normal';
          } else {
            (this.currentHemodynamic as any)[prop] = val;
          }
          this.renderVasopressorsView(container, plan);
          this.showToast('Đã cập nhật lưu đồ huyết động QĐ 3848!');
        }
      });
    });

    // Gắn sự kiện cho bộ chọn thuốc trong bộ tính 2 chiều
    const calcDrugBtns = container.querySelectorAll('#calc-drug-selector button');
    calcDrugBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const target = e.currentTarget as HTMLElement;
        const drug = target.getAttribute('data-calc-drug');
        if (drug) {
          this.interactiveDrugName = drug;
          if (drug.toLowerCase().includes('noradrenalin') || drug.toLowerCase().includes('adrenalin')) {
            this.interactiveDose = 0.1;
            this.interactivePumpRate = 1.0;
          } else {
            this.interactiveDose = 5.0;
            this.interactivePumpRate = 5.0;
          }
          this.renderVasopressorsView(container, plan);
        }
      });
    });

    // Gắn sự kiện 2 chiều cho input Liều & input Tốc độ bơm
    const inputDose = container.querySelector('#calc-input-dose') as HTMLInputElement | null;
    const inputRate = container.querySelector('#calc-input-rate') as HTMLInputElement | null;
    const sliderRate = container.querySelector('#calc-slider-rate') as HTMLInputElement | null;
    const sliderLabel = container.querySelector('#slider-rate-label');

    const syncFromDose = (dose: number) => {
      this.interactiveDose = dose;
      const rate = calculatePumpRateFromDose(this.interactiveDrugName, dose);
      this.interactivePumpRate = rate;
      if (inputRate) inputRate.value = rate.toString();
      if (sliderRate) sliderRate.value = rate.toString();
      if (sliderLabel) sliderLabel.textContent = `${rate} ml/giờ (${dose} µg/kg/p)`;
    };

    const syncFromRate = (rate: number) => {
      this.interactivePumpRate = rate;
      const dose = calculateDoseFromPumpRate(this.interactiveDrugName, rate);
      this.interactiveDose = dose;
      if (inputDose) inputDose.value = dose.toString();
      if (sliderRate) sliderRate.value = rate.toString();
      if (sliderLabel) sliderLabel.textContent = `${rate} ml/giờ (${dose} µg/kg/p)`;
    };

    if (inputDose) {
      inputDose.addEventListener('input', () => {
        const dose = parseFloat(inputDose.value) || 0;
        syncFromDose(dose);
      });
    }

    if (inputRate) {
      inputRate.addEventListener('input', () => {
        const rate = parseFloat(inputRate.value) || 0;
        syncFromRate(rate);
      });
    }

    if (sliderRate) {
      sliderRate.addEventListener('input', () => {
        const rate = parseFloat(sliderRate.value) || 0;
        syncFromRate(rate);
      });
    }
  }

  // VIEW 5: NGOẠI TRÚ, POCUS / PI, XUẤT VIỆN & ĐỐI TƯỢNG ĐẶC BIỆT (MỤC 3.1, 3.5, 5.1–5.7, PL 13–14 — QĐ 3848/2026)
  private renderOutpatientSpecialView(container: HTMLElement, plan: DengueCDSSPlan): void {
    const oral = plan.outpatientOralPlan;
    const activePiStatus = plan.piInterpretation?.category || '';
    const activeIvcStatus = plan.patient.ivcStatus || 'unknown';
    const dischargeTotal = DENGUE_DISCHARGE_CRITERIA.length;
    const checkedCount = DENGUE_DISCHARGE_CRITERIA.filter((_, idx) => !!this.dischargeChecked[idx]).length;
    const readyForDischarge = checkedCount === dischargeTotal;

    const activeSpecialIds = new Set(plan.specialPopulationDirectives.map(sp => sp.id));

    container.innerHTML = `
      <!-- PHẦN A: BÙ DỊCH ĐƯỜNG UỐNG & HẠ SỐT PARACETAMOL (MỤC 3.1.1 & 3.1.2) -->
      <section class="cdss-card" style="margin-top:0; margin-bottom:1.25rem;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-glass-water text-primary"></i> Bù Dịch Đường Uống &amp; Hạ Sốt Paracetamol An Toàn (Mục 3.1.1 &amp; 3.1.2)
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              Tính tự động theo cân nặng (${plan.weightResult.adjustedWeightKg} kg) — Oresol áp lực thẩm thấu thấp, nước trái cây, nước cháo loãng muối
            </div>
          </div>
          <span class="cdss-brand-badge">Mục 3.1 &bull; QĐ 3848</span>
        </div>

        <div style="padding:1rem;">
          <div class="cdss-oral-plan-grid">
            <div class="cdss-oral-kpi-card">
              <div class="cdss-oral-kpi-label">Nhu Cầu Cơ Bản (SXHD Ngoại Trú)</div>
              <div class="cdss-oral-kpi-val" style="color:var(--cdss-primary);">
                &ge; ${oral.basicNeedMlDay.toLocaleString('vi-VN')} <small style="font-size:0.72rem; font-weight:600;">ml / 24h</small>
              </div>
              <div style="font-size:0.72rem; color:var(--cdss-text-muted); margin-top:4px; line-height:1.4;">
                ${oral.oralSummary}
              </div>
            </div>

            <div class="cdss-oral-kpi-card">
              <div class="cdss-oral-kpi-label">Uống Khi Có Dấu Hiệu Cảnh Báo (1,5&times; NCCB)</div>
              <div class="cdss-oral-kpi-val" style="color:#d97706;">
                ~${oral.warningSignOralMlDay.toLocaleString('vi-VN')} <small style="font-size:0.72rem; font-weight:600;">ml / 24h</small>
              </div>
              <div style="font-size:0.72rem; color:var(--cdss-text-muted); margin-top:4px; line-height:1.4;">
                Chia nhiều lần; điều chỉnh theo sốt, nôn, nước tiểu và diễn biến Hct. <strong>Không</strong> uống đồ màu đỏ/nâu (xá xị, sô cô la).
              </div>
            </div>

            <div class="cdss-oral-kpi-card">
              <div class="cdss-oral-kpi-label">Hạ Sốt Paracetamol Đơn Chất (Khi &ge; 38,5&deg;C)</div>
              <div class="cdss-oral-kpi-val" style="color:var(--cdss-text);">
                ${oral.paracetamolSingleMinMg} – ${oral.paracetamolSingleMaxMg} <small style="font-size:0.72rem; font-weight:600;">mg / lần</small>
              </div>
              <div style="font-size:0.72rem; color:var(--cdss-text-muted); margin-top:4px; line-height:1.4;">
                Cách nhau mỗi 4–6 giờ. Trần tối đa 24h: <strong>${oral.paracetamolMaxDailyMg.toLocaleString('vi-VN')} mg/ngày</strong>.
              </div>
            </div>
          </div>

          <div style="margin-top:0.85rem; padding:0.7rem 0.9rem; background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; font-size:0.77rem; line-height:1.5; color:var(--cdss-text);">
            <div><strong style="color:var(--cdss-danger);"><i class="fa-solid fa-ban"></i> Chống chỉ định tuyệt đối:</strong> KHÔNG dùng NSAID (Aspirin, Ibuprofen, Diclofenac...) vì gây xuất huyết và toan máu. KHÔNG dùng Corticoid trong SXHD không biến chứng.</div>
            <div style="margin-top:4px; color:var(--cdss-text-muted);"><strong>Ghi chú Y học cổ truyền (Mục 3.1.2):</strong> Có thể kết hợp hỗ trợ YHCT ở SXHD <em>chưa có dấu hiệu cảnh báo</em> theo hướng dẫn của Bộ Y tế; không làm chậm theo dõi và không dùng chế phẩm gây xuất huyết hoặc độc gan.</div>
          </div>
        </div>
      </section>

      <!-- PHẦN B: TRA CỨU SIÊU ÂM POCUS IVC (PL 13) & CHỈ SỐ TƯỚI MÁU NGOẠI BIÊN PI (PL 14) -->
      <section class="cdss-card" style="margin-bottom:1.25rem;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-wave-square text-primary"></i> Bảng Tra Cứu Siêu Âm POCUS IVC (Phụ Lục 13) &amp; Chỉ Số PI (Phụ Lục 14)
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              Đánh giá tiền tải không xâm lấn thay thế CVP (đặc biệt ở nhũ nhi, béo phì) và phát hiện sớm sốc bằng Perfusion Index
            </div>
          </div>
          <span class="cdss-brand-badge">PL 13 &amp; 14 &bull; QĐ 3848</span>
        </div>

        <div style="padding:1rem; display:flex; flex-direction:column; gap:1rem;">
          <!-- Bảng 1: POCUS IVC -->
          <div>
            <div style="font-size:0.78rem; font-weight:800; color:var(--cdss-text); margin-bottom:0.45rem;">
              <i class="fa-solid fa-ultrasound text-primary"></i> 1. Đánh Giá Tĩnh Mạch Chủ Dưới (IVC) Ở Người Bệnh Còn Tự Thở (Mục 3.3.1.4 &amp; Phụ Lục 13)
            </div>
            <div style="overflow-x:auto;">
              <table class="cdss-pocus-ref-table">
                <thead>
                  <tr>
                    <th>Thể Tích Tuần Hoàn</th>
                    <th>Người Lớn (Đường Kính IVC)</th>
                    <th>Trẻ Em (Tỷ Lệ IVC / ĐMC Bụng)</th>
                    <th>Chỉ Số Xẹp IVC Theo Nhịp Thở</th>
                    <th>Hướng Xử Trí Lâm Sàng</th>
                  </tr>
                </thead>
                <tbody>
                  ${DENGUE_POCUS_IVC_TABLE.map(row => `
                    <tr class="${row.status === activeIvcStatus ? 'cdss-row-highlight-active' : ''}">
                      <td><strong>${row.volumeState}</strong>${row.status === activeIvcStatus ? ' <span class="cdss-brand-badge" style="margin-left:4px; font-size:0.65rem;">Đang chọn</span>' : ''}</td>
                      <td>${row.adultDiameter}</td>
                      <td>${row.childRatio}</td>
                      <td>${row.collapsibility}</td>
                      <td>${row.action}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <!-- Bảng 2: Chỉ số PI -->
          <div>
            <div style="font-size:0.78rem; font-weight:800; color:var(--cdss-text); margin-bottom:0.45rem;">
              <i class="fa-solid fa-heart-pulse text-danger"></i> 2. Phân Tích Chỉ Số Tưới Máu Ngoại Biên PI (%) — Phụ Lục 14
            </div>
            <div style="overflow-x:auto;">
              <table class="cdss-pocus-ref-table">
                <thead>
                  <tr>
                    <th>Ngưỡng PI (%)</th>
                    <th>Phân Loại</th>
                    <th>Ý Nghĩa &amp; Hành Động Lâm Sàng</th>
                  </tr>
                </thead>
                <tbody>
                  ${DENGUE_PI_REFERENCE.map(row => `
                    <tr class="${row.status === activePiStatus ? 'cdss-row-highlight-active' : ''}">
                      <td><strong style="font-family:var(--cdss-font-mono);">${row.range}</strong>${row.status === activePiStatus ? ' <span class="cdss-brand-badge" style="margin-left:4px; font-size:0.65rem;">BN hiện tại</span>' : ''}</td>
                      <td><strong>${row.label}</strong></td>
                      <td>${row.detail}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
            <div style="font-size:0.73rem; color:var(--cdss-text-muted); margin-top:0.4rem;">
              <strong>Kỹ thuật đo PI chuẩn (PL 14):</strong> Đặt bàn tay ngang tim, ưu tiên ngón giữa/ngón trỏ, lau sạch sơn móng tay, chờ 30–60 giây đến khi dạng sóng mạch (Plethysmograph) đều, rõ nét không nhiễu mới đọc kết quả.
            </div>
          </div>
        </div>
      </section>

      <!-- PHẦN C: 9 DẤU HIỆU TÁI KHÁM NGAY, TIÊU CHUẨN NHẬP VIỆN & BẢNG KIỂM 6 TIÊU CHUẨN XUẤT VIỆN -->
      <section class="cdss-card" style="margin-bottom:1.25rem;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-hospital-user text-warning"></i> Tái Khám Khẩn, Nhập Viện &amp; Bảng Kiểm Xuất Viện (Mục 3.1, 3.5 &amp; PL 2)
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              Tích kiểm tra đủ 6/6 tiêu chuẩn bắt buộc trước khi quyết định cho người bệnh xuất viện
            </div>
          </div>
          <span class="cdss-brand-badge">Mục 3.1 &amp; 3.5</span>
        </div>

        <div style="padding:1rem; display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:1rem;">
          <!-- Cột 1: 9 dấu hiệu tái khám ngay + Tiêu chuẩn nhập viện -->
          <div style="display:flex; flex-direction:column; gap:0.85rem;">
            <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-danger); border-radius:8px; padding:0.8rem 0.9rem;">
              <div style="font-size:0.8rem; font-weight:800; color:var(--cdss-danger); margin-bottom:0.45rem;">
                <i class="fa-solid fa-bell"></i> 9 Dấu Hiệu Nặng Cần Tái Khám Ngay (Mục 3.1.4)
              </div>
              <ol style="margin:0; padding-left:1.2rem; font-size:0.77rem; line-height:1.5; color:var(--cdss-text);">
                ${DENGUE_RETURN_WARNING_SIGNS.map(sign => `<li>${sign}</li>`).join('')}
              </ol>
            </div>

            <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; padding:0.8rem 0.9rem;">
              <div style="font-size:0.8rem; font-weight:800; color:var(--cdss-text); margin-bottom:0.45rem;">
                <i class="fa-solid fa-bed-pulse text-primary"></i> Chỉ Định Nhập Viện Dù Chưa Có DHCB (Mục 3.1 &amp; PL 2)
              </div>
              <ul style="margin:0; padding-left:1.15rem; font-size:0.76rem; line-height:1.48; color:var(--cdss-text);">
                ${DENGUE_ADMISSION_CRITERIA.map(item => `<li>${item}</li>`).join('')}
              </ul>
            </div>
          </div>

          <!-- Cột 2: Bảng kiểm 6 tiêu chuẩn xuất viện tương tác -->
          <div style="background:var(--cdss-surface-alt); border:1.5px solid ${readyForDischarge ? 'var(--cdss-success)' : 'var(--cdss-border)'}; border-radius:8px; padding:0.85rem 0.95rem; display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.6rem;">
                <div style="font-size:0.82rem; font-weight:800; color:var(--cdss-text);">
                  <i class="fa-solid fa-clipboard-check text-success"></i> 6 Tiêu Chuẩn Xuất Viện (Mục 3.5)
                </div>
                <span class="cdss-brand-badge" id="discharge-count-badge" style="${readyForDischarge ? 'background:rgba(16,185,129,0.14); color:#047857; border-color:#10b981;' : ''}">
                  ${checkedCount}/${dischargeTotal} tiêu chuẩn
                </span>
              </div>

              <div style="display:flex; flex-direction:column; gap:0.45rem;">
                ${DENGUE_DISCHARGE_CRITERIA.map((crit, idx) => `
                  <label class="cdss-discharge-check-item ${this.dischargeChecked[idx] ? 'checked' : ''}">
                    <input type="checkbox" class="chk-discharge-item" data-discharge-idx="${idx}" ${this.dischargeChecked[idx] ? 'checked' : ''} style="margin-top:2px; cursor:pointer;" />
                    <span><strong>${idx + 1}.</strong> ${crit}</span>
                  </label>
                `).join('')}
              </div>
            </div>

            <div id="discharge-verdict-box" style="margin-top:0.85rem; padding:0.65rem 0.8rem; border-radius:6px; font-size:0.78rem; font-weight:700; ${readyForDischarge
              ? 'background:rgba(16,185,129,0.12); border:1px solid #10b981; color:#047857;'
              : 'background:var(--cdss-surface); border:1px dashed var(--cdss-border); color:var(--cdss-text-muted);'}">
              ${readyForDischarge
                ? '<i class="fa-solid fa-circle-check"></i> ĐẠT ĐỦ 6/6 TIÊU CHUẨN XUẤT VIỆN (Mục 3.5 — QĐ 3848/2026). Có thể xem xét cho ra viện kèm hướng dẫn phòng bệnh &amp; vắc xin (Mục 7).'
                : '<i class="fa-solid fa-hourglass-half"></i> Chưa đủ cả 6 tiêu chuẩn bắt buộc — tiếp tục theo dõi nội trú.'}
            </div>
          </div>
        </div>
      </section>

      <!-- PHẦN D: HƯỚNG DẪN ĐỐI TƯỢNG ĐẶC BIỆT & BỆNH NỀN (MỤC 5.1 – 5.7) -->
      <section class="cdss-card" style="margin-top:0;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-users-medical text-primary"></i> Hướng Dẫn Đối Tượng Đặc Biệt &amp; Bệnh Nền (Mục 5.1 – 5.7)
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              Sơ sinh/nhũ nhi, người cao tuổi, thai kỳ (Hct 3 tam cá nguyệt), thiếu máu tan máu, đái tháo đường (ADA 2025), tim mạch mạn và bệnh thận mạn
            </div>
          </div>
          <span class="cdss-brand-badge">Mục 5.1 – 5.7</span>
        </div>

        <div style="padding:1rem;">
          <div class="cdss-special-ref-grid">
            ${DENGUE_SPECIAL_POPULATIONS_REF.map(item => {
              const isHighlighted = activeSpecialIds.has(item.id);
              return `
                <div class="cdss-special-ref-card ${isHighlighted ? 'active' : ''}">
                  <div class="cdss-special-ref-header">
                    <h4 style="margin:0; font-size:0.84rem; font-weight:800; color:var(--cdss-text);">
                      ${item.title}
                    </h4>
                    <span class="cdss-brand-badge" style="font-size:0.68rem;">${item.section}${isHighlighted ? ' &bull; Đang áp dụng' : ''}</span>
                  </div>
                  <ul style="margin:0.45rem 0 0 1.1rem; padding:0; font-size:0.76rem; line-height:1.48; color:var(--cdss-text);">
                    ${item.points.map(pt => `<li>${pt}</li>`).join('')}
                  </ul>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </section>
    `;

    // Gắn sự kiện tương tác cho bảng kiểm 6 tiêu chuẩn xuất viện
    const dischargeCheckboxes = container.querySelectorAll('.chk-discharge-item');
    dischargeCheckboxes.forEach(chk => {
      chk.addEventListener('change', (e) => {
        const input = e.currentTarget as HTMLInputElement;
        const idx = parseInt(input.getAttribute('data-discharge-idx') || '-1', 10);
        if (idx >= 0) {
          this.dischargeChecked[idx] = input.checked;
          this.renderOutpatientSpecialView(container, plan);
        }
      });
    });
  }

  // STAGE 4: THEO DÕI DIỄN TIẾN TẠI GIƯỜNG (FLOWSHEET), ĐIỀU DƯỠNG (PL 16–17) & CHUYỂN TUYẾN (PL 15)
  private renderStageMonitoringView(container: HTMLElement, plan: DengueCDSSPlan): void {
    const count = this.timelineEntries.length;

    container.innerHTML = `
      <div class="cdss-subnav-bar">
        <div class="cdss-subnav-segment" role="tablist" aria-label="Phân hệ theo dõi và chuyển tuyến">
          <button type="button" class="cdss-subnav-btn ${this.activeMonitoringSubTab === 'flowsheet' ? 'active' : ''}" data-mon-sub="flowsheet" role="tab">
            <i class="fa-solid fa-chart-line" aria-hidden="true"></i>
            <span>1. Diễn tiến tại giường (Flowsheet)</span>
            ${count > 0 ? `<span class="cdss-inline-flag is-info">${count} mốc</span>` : ''}
          </button>
          <button type="button" class="cdss-subnav-btn ${this.activeMonitoringSubTab === 'nursing' ? 'active' : ''}" data-mon-sub="nursing" role="tab">
            <i class="fa-solid fa-user-nurse" aria-hidden="true"></i>
            <span>2. Chăm sóc Điều dưỡng (PL 16–17)</span>
          </button>
          <button type="button" class="cdss-subnav-btn ${this.activeMonitoringSubTab === 'referral' ? 'active' : ''}" data-mon-sub="referral" role="tab">
            <i class="fa-solid fa-truck-medical" aria-hidden="true"></i>
            <span>3. Giấy Chuyển Tuyến (PL 15)</span>
          </button>
        </div>

        <button type="button" class="cdss-mini-link is-primary" id="btn-mon-print-pl15">
          <i class="fa-solid fa-print" aria-hidden="true"></i> In A4 PL 15
        </button>
      </div>

      <div id="cdss-stage-mon-body"></div>
    `;

    const bodyEl = container.querySelector('#cdss-stage-mon-body') as HTMLElement | null;
    if (bodyEl) {
      if (this.activeMonitoringSubTab === 'flowsheet') {
        this.renderFlowsheetTab(bodyEl, plan);
      } else if (this.activeMonitoringSubTab === 'nursing') {
        this.renderNursingTab(bodyEl, plan);
      } else {
        this.renderReferralTab(bodyEl, plan);
      }
    }

    container.querySelectorAll('[data-mon-sub]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const sub = (e.currentTarget as HTMLElement).getAttribute('data-mon-sub') as MonitoringSubTab;
        if (sub && sub !== this.activeMonitoringSubTab) {
          this.activeMonitoringSubTab = sub;
          this.renderStageMonitoringView(container, plan);
        }
      });
    });

    const btnPrint = container.querySelector('#btn-mon-print-pl15');
    if (btnPrint) {
      btnPrint.addEventListener('click', () => this.openPrintModal('referral'));
    }
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  private renderFlowsheetTab(container: HTMLElement, plan: DengueCDSSPlan): void {
    const { patient, weightResult, fluidRows } = plan;
    const effW = weightResult.adjustedWeightKg;
    const now = new Date();
    const defaultTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    const defaultLimbCrtPi = [
      patient.crtSeconds !== undefined ? `CRT ${patient.crtSeconds}s` : null,
      patient.perfusionIndex !== undefined ? `PI ${patient.perfusionIndex}%` : null
    ].filter(Boolean).join(', ') || (patient.severity === 'warning_signs' ? 'Chi ấm, CRT < 2s' : 'Chi lạnh, CRT > 3s');

    const defaultCvpPocus = patient.cvpValue !== undefined
      ? `CVP ${patient.cvpValue} cmH2O`
      : plan.pocusInterpretation.status !== 'unknown'
        ? plan.pocusInterpretation.label.replace('POCUS IVC: ', 'IVC: ')
        : '';

    const firstRow = fluidRows[0];
    const defaultFluid = firstRow
      ? `${plan.fluidInfo?.name || 'RL/NaCl'} ${firstRow.rateMlKgH} ml/kg/h (${firstRow.pumpRateMlH} ml/h)`
      : (plan.fluidInfo?.name || 'Ringer Lactate');

    const defaultResp = patient.severity !== 'warning_signs' ? 'Oxy gọng mũi 3 L/ph' : 'Khí trời';

    // Phân tích cảnh báo tự động trên chuỗi mốc
    const entries = this.timelineEntries;
    const hctValues = entries.map(e => e.hct).filter((v): v is number => v !== null && !isNaN(v));
    const maxHct = hctValues.length > 0 ? Math.max(...hctValues) : (patient.baselineHctPercent || null);
    const autoWarnings: string[] = [];

    if (entries.length >= 2 && hctValues.length >= 2) {
      const latestHct = hctValues[hctValues.length - 1];
      const peakHct = Math.max(...hctValues.slice(0, -1));
      const dropPct = peakHct > 0 ? Math.round(((peakHct - latestHct) / peakHct) * 100) : 0;
      if (dropPct > 20 || latestHct <= 35) {
        autoWarnings.push(`CẢNH BÁO XUẤT HUYẾT ẨN: Hct giảm ${dropPct > 0 ? `${dropPct}%` : ''} (từ ${peakHct}% xuống ${latestHct}%). Kiểm tra ngay xuất huyết nội & chỉ định truyền HCL theo Phụ lục 12.`);
      } else if (latestHct >= 40) {
        autoWarnings.push(`CÔ ĐẶC MÁU: Hct mốc gần nhất vẫn ≥ 40% (${latestHct}%). Đánh giá lại đáp ứng bù dịch hoặc chuyển Cao phân tử (WHO 2025).`);
      }
    }

    const latestEntry = entries[entries.length - 1];
    if (latestEntry && latestEntry.urineMl) {
      const uNum = parseFloat(latestEntry.urineMl);
      if (!isNaN(uNum) && effW > 0) {
        const uPerKg = Math.round((uNum / effW) * 100) / 100;
        if (uPerKg < 0.5) {
          autoWarnings.push(`THIỂU NIỆU: Nước tiểu mốc ${latestEntry.time} là ${uNum} ml/h (${uPerKg} ml/kg/h < 0,5 ml/kg/h theo CN hiệu chỉnh ${effW} kg). Đánh giá tưới máu & KDIGO.`);
        }
      }
    }

    container.innerHTML = `
      <!-- KHỐI 1: BIỂU MẪU GHI NHẬN 1 CHẠM TỪ TRẠNG THÁI HIỆN TẠI -->
      <section class="cdss-card" style="margin-top:0; margin-bottom:1rem;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-clock-rotate-left text-primary"></i> Bảng Theo Dõi Diễn Tiến Tại Giường (Liên Thông Tự Động Phụ Lục 15)
            </h2>
            <div style="font-size:0.77rem; color:var(--cdss-text-muted); margin-top:2px;">
              Tự động nạp sẵn Hct, CRT/PI, POCUS/CVP và tốc độ dịch từ ca hiện tại (${effW} kg) — lưu cục bộ trên trình duyệt để theo dõi qua nhiều ca trực.
            </div>
          </div>
          <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
            <button type="button" class="cdss-mini-link" id="btn-fs-demo">
              <i class="fa-solid fa-wand-magic-sparkles"></i> Nạp 3 mốc mẫu
            </button>
            ${entries.length > 0 ? `
              <button type="button" class="cdss-mini-link is-danger" id="btn-fs-clear">
                <i class="fa-solid fa-trash-can"></i> Xóa bảng / Ca mới
              </button>
            ` : ''}
          </div>
        </div>

        <div style="padding:0.9rem 1rem;">
          <form id="cdss-flowsheet-form" class="cdss-flowsheet-form">
            <div class="cdss-fs-grid">
              <div class="cdss-fs-field">
                <label for="fs-time">Giờ mốc</label>
                <input type="time" id="fs-time" value="${defaultTime}" required />
              </div>
              <div class="cdss-fs-field">
                <label for="fs-hct">Hct (%)</label>
                <input type="number" id="fs-hct" step="0.5" min="10" max="75" value="${patient.currentHctPercent ?? ''}" placeholder="VD: 46" />
              </div>
              <div class="cdss-fs-field">
                <label for="fs-pulse">Mạch (l/ph)</label>
                <input type="text" id="fs-pulse" placeholder="VD: 124" />
              </div>
              <div class="cdss-fs-field">
                <label for="fs-bp">Huyết áp (mmHg)</label>
                <input type="text" id="fs-bp" placeholder="VD: 90/70" />
              </div>
              <div class="cdss-fs-field">
                <label for="fs-urine">Nước tiểu (ml/h)</label>
                <input type="number" id="fs-urine" step="1" min="0" placeholder="Đích ≥ ${Math.round(0.5 * effW)} ml/h" />
              </div>
              <div class="cdss-fs-field">
                <label for="fs-spo2">SpO₂ (%)</label>
                <input type="text" id="fs-spo2" placeholder="VD: 97" />
              </div>
              <div class="cdss-fs-field">
                <label for="fs-rr">Nhịp thở (l/ph)</label>
                <input type="text" id="fs-rr" placeholder="VD: 24" />
              </div>
              <div class="cdss-fs-field">
                <label for="fs-lactate">Lactat (mmol/L)</label>
                <input type="text" id="fs-lactate" placeholder="VD: 2.4" />
              </div>
              <div class="cdss-fs-field cdss-fs-field--wide">
                <label for="fs-limb">Độ ấm chi / CRT / PI</label>
                <input type="text" id="fs-limb" value="${this.escapeHtml(defaultLimbCrtPi)}" />
              </div>
              <div class="cdss-fs-field cdss-fs-field--wide">
                <label for="fs-cvp">CVP / Siêu âm POCUS</label>
                <input type="text" id="fs-cvp" value="${this.escapeHtml(defaultCvpPocus)}" placeholder="CVP cmH2O hoặc IVC..." />
              </div>
              <div class="cdss-fs-field cdss-fs-field--wide">
                <label for="fs-fluid">Dịch truyền (loại, tốc độ)</label>
                <input type="text" id="fs-fluid" value="${this.escapeHtml(defaultFluid)}" />
              </div>
              <div class="cdss-fs-field">
                <label for="fs-resp">Hỗ trợ hô hấp</label>
                <input type="text" id="fs-resp" value="${this.escapeHtml(defaultResp)}" />
              </div>
              <div class="cdss-fs-field">
                <label for="fs-blood">Máu / Chế phẩm</label>
                <input type="text" id="fs-blood" placeholder="HCL / FFP / TC..." />
              </div>
              <div class="cdss-fs-field cdss-fs-field--wide">
                <label for="fs-note">Xử trí khác (Vận mạch, ABCD, ghi chú)</label>
                <input type="text" id="fs-note" placeholder="Ghi chú lâm sàng / y lệnh kèm theo..." />
              </div>
            </div>

            <div class="cdss-fs-actions">
              <span class="cdss-fs-hint">Mục tiêu nước tiểu BN (${effW} kg): <strong>&ge; ${Math.round(0.5 * effW)} ml/giờ</strong> (&ge; 0,5 ml/kg/h). Tối đa 5 mốc gần nhất đồng bộ trực tiếp vào bảng in A4 Phụ lục 15.</span>
              <button type="submit" class="cdss-action-btn cdss-action-btn--primary" style="padding:0.42rem 0.9rem; font-size:0.8rem;">
                <i class="fa-solid fa-plus"></i> Lưu mốc hiện tại
              </button>
            </div>
          </form>

          ${autoWarnings.length > 0 ? `
            <div class="cdss-fs-warnings">
              ${autoWarnings.map(w => `
                <div class="cdss-fs-warning-item">
                  <i class="fa-solid fa-triangle-exclamation"></i>
                  <span>${w}</span>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
      </section>

      <!-- KHỐI 2: BIỂU ĐỒ XU HƯỚNG MINI (SVG THUẦN: HCT % & NƯỚC TIỂU ML/KG/H) -->
      ${entries.length > 0 ? this.renderTrendChartsSvg(entries, effW, patient.baselineHctPercent) : ''}

      <!-- KHỐI 3: BẢNG DIỄN TIẾN THEO TRỤC THỜI GIAN -->
      <section class="cdss-card" style="margin-top:0;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-table text-primary"></i> Chuỗi Mốc Đã Ghi Nhận (${entries.length} mốc)
            </h2>
            <div style="font-size:0.76rem; color:var(--cdss-text-muted); margin-top:2px;">
              Dữ liệu tự động điền vào tab 3 (Giấy chuyển tuyến PL 15) và phiếu in A4.
            </div>
          </div>
          ${entries.length > 0 ? `
            <button type="button" class="cdss-mini-link is-primary" id="btn-fs-open-pl15">
              Xem trước Phụ lục 15 <i class="fa-solid fa-arrow-right"></i>
            </button>
          ` : ''}
        </div>

        <div style="padding:0.85rem 1rem;">
          ${entries.length === 0 ? `
            <div class="cdss-fs-empty">
              <i class="fa-solid fa-clipboard-list"></i>
              <div>Chưa có mốc theo dõi nào được ghi nhận cho ca bệnh này.</div>
              <div style="font-size:0.75rem; color:var(--cdss-text-muted);">Nhấn <strong>"Lưu mốc hiện tại"</strong> ở biểu mẫu trên để bắt đầu theo dõi diễn tiến Hct, mạch, huyết áp, nước tiểu và tốc độ dịch, hoặc nhấn <strong>"Nạp 3 mốc mẫu"</strong> để xem biểu đồ xu hướng.</div>
            </div>
          ` : `
            <div class="cdss-table-scroll">
              <table class="cdss-ref-table cdss-fs-table">
                <thead>
                  <tr>
                    <th style="width:7%;">Giờ</th>
                    <th style="width:12%;">Hct (%)</th>
                    <th style="width:13%;">Mạch / HA / SpO₂</th>
                    <th style="width:13%;">Chi · CRT / PI</th>
                    <th style="width:13%;">Nước tiểu</th>
                    <th style="width:12%;">CVP / POCUS</th>
                    <th style="width:18%;">Dịch &amp; Xử trí</th>
                    <th style="width:7%;">Lactat</th>
                    <th style="width:5%; text-align:center;">Xóa</th>
                  </tr>
                </thead>
                <tbody>
                  ${entries.map((entry, idx) => {
                    const uNum = entry.urineMl ? parseFloat(entry.urineMl) : NaN;
                    const uPerKg = !isNaN(uNum) && effW > 0 ? Math.round((uNum / effW) * 100) / 100 : null;
                    const isOliguria = uPerKg !== null && uPerKg < 0.5;
                    const isHctHigh = entry.hct !== null && entry.hct >= 40;
                    const prevHcts = entries.slice(0, idx).map(e => e.hct).filter((v): v is number => v !== null);
                    const prevMax = prevHcts.length > 0 ? Math.max(...prevHcts) : null;
                    const dropPct = (entry.hct !== null && prevMax && prevMax > 0)
                      ? Math.round(((prevMax - entry.hct) / prevMax) * 100)
                      : 0;
                    const isHctDrop = (entry.hct !== null && entry.hct <= 35) || dropPct > 20;

                    return `
                      <tr>
                        <td><strong style="font-family:var(--cdss-font-mono);">${this.escapeHtml(entry.time)}</strong></td>
                        <td>
                          ${entry.hct !== null ? `
                            <span class="cdss-mono-val ${isHctDrop ? 'is-danger' : isHctHigh ? 'is-warn' : ''}">${entry.hct}%</span>
                            ${dropPct > 20 ? `<div class="cdss-fs-flag is-danger">Giảm ${dropPct}%</div>` : isHctDrop ? `<div class="cdss-fs-flag is-danger">&le; 35%</div>` : isHctHigh ? `<div class="cdss-fs-flag is-warn">Cô đặc</div>` : ''}
                          ` : '—'}
                        </td>
                        <td style="font-size:0.75rem; font-family:var(--cdss-font-mono);">
                          <div>M: ${this.escapeHtml(entry.pulse || '-')} · HA: ${this.escapeHtml(entry.bp || '-')}</div>
                          <div style="color:var(--cdss-text-muted);">SpO₂: ${this.escapeHtml(entry.spo2 || '-')} · NT: ${this.escapeHtml(entry.respRate || '-')}</div>
                        </td>
                        <td style="font-size:0.75rem;">${this.escapeHtml(entry.limbCrtPi || '-')}</td>
                        <td style="font-size:0.75rem; font-family:var(--cdss-font-mono);">
                          ${uPerKg !== null ? `
                            <strong class="${isOliguria ? 'text-danger' : 'text-success'}">${uNum} ml</strong>
                            <div style="font-size:0.7rem; color:${isOliguria ? 'var(--cdss-danger)' : 'var(--cdss-text-muted)'};">${uPerKg} ml/kg/h</div>
                          ` : (this.escapeHtml(entry.urineMl || '-'))}
                        </td>
                        <td style="font-size:0.75rem;">${this.escapeHtml(entry.cvpOrPocus || '-')}</td>
                        <td style="font-size:0.74rem; line-height:1.4;">
                          <div><strong>${this.escapeHtml(entry.fluidOrder || '-')}</strong></div>
                          ${entry.respSupport ? `<div style="color:var(--cdss-text-muted);">HH: ${this.escapeHtml(entry.respSupport)}</div>` : ''}
                          ${entry.bloodOrder ? `<div style="color:var(--cdss-danger); font-weight:600;">Máu: ${this.escapeHtml(entry.bloodOrder)}</div>` : ''}
                          ${entry.note ? `<div style="color:var(--cdss-text-muted);">${this.escapeHtml(entry.note)}</div>` : ''}
                        </td>
                        <td style="font-family:var(--cdss-font-mono); font-size:0.76rem;">${this.escapeHtml(entry.lactate || '-')}</td>
                        <td style="text-align:center;">
                          <button type="button" class="cdss-fs-del-btn" data-del-id="${entry.id}" title="Xóa mốc này" aria-label="Xóa mốc">
                            <i class="fa-solid fa-xmark"></i>
                          </button>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      </section>
    `;

    // Bind form submit
    const form = container.querySelector('#cdss-flowsheet-form') as HTMLFormElement | null;
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const getVal = (id: string) => ((container.querySelector(`#${id}`) as HTMLInputElement | null)?.value || '').trim();
        const hctRaw = getVal('fs-hct');
        const hctParsed = hctRaw ? parseFloat(hctRaw) : null;

        const newEntry: BedsideTimelineEntry = {
          id: `ts_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          time: getVal('fs-time') || defaultTime,
          limbCrtPi: getVal('fs-limb') || '-',
          pulse: getVal('fs-pulse') || '-',
          bp: getVal('fs-bp') || '-',
          respRate: getVal('fs-rr') || '-',
          urineMl: getVal('fs-urine'),
          spo2: getVal('fs-spo2') || '-',
          cvpOrPocus: getVal('fs-cvp') || '-',
          hct: hctParsed !== null && !isNaN(hctParsed) ? hctParsed : null,
          lactate: getVal('fs-lactate') || '-',
          respSupport: getVal('fs-resp') || '-',
          fluidOrder: getVal('fs-fluid') || '-',
          bloodOrder: getVal('fs-blood') || '-',
          note: getVal('fs-note') || ''
        };

        this.timelineEntries.push(newEntry);
        this.saveTimelineToStorage();
        this.updateWorkspaceModeSwitcher(plan);
        this.renderPrintSheet(plan);
        this.renderStageMonitoringView(document.getElementById('cdss-workspace-content') as HTMLElement, plan);
        this.showToast(`Đã lưu mốc diễn tiến ${newEntry.time} (tự đồng bộ Phụ lục 15).`);
      });
    }

    // Bind delete buttons
    container.querySelectorAll('.cdss-fs-del-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = (e.currentTarget as HTMLElement).getAttribute('data-del-id');
        if (!id) return;
        this.timelineEntries = this.timelineEntries.filter(item => item.id !== id);
        this.saveTimelineToStorage();
        this.updateWorkspaceModeSwitcher(plan);
        this.renderPrintSheet(plan);
        this.renderStageMonitoringView(document.getElementById('cdss-workspace-content') as HTMLElement, plan);
      });
    });

    // Bind clear button
    const btnClear = container.querySelector('#btn-fs-clear');
    if (btnClear) {
      btnClear.addEventListener('click', () => {
        this.timelineEntries = [];
        this.saveTimelineToStorage();
        this.updateWorkspaceModeSwitcher(plan);
        this.renderPrintSheet(plan);
        this.renderStageMonitoringView(document.getElementById('cdss-workspace-content') as HTMLElement, plan);
        this.showToast('Đã xóa sạch bảng theo dõi cho ca bệnh mới.');
      });
    }

    // Bind demo seed button
    const btnDemo = container.querySelector('#btn-fs-demo');
    if (btnDemo) {
      btnDemo.addEventListener('click', () => {
        const baseHct = patient.currentHctPercent || 47;
        const rate1 = firstRow ? firstRow.pumpRateMlH : Math.round(15 * effW);
        const rate2 = fluidRows[1] ? fluidRows[1].pumpRateMlH : Math.round(10 * effW);
        const rate3 = fluidRows[2] ? fluidRows[2].pumpRateMlH : Math.round(6 * effW);
        const u1 = Math.max(5, Math.round(0.3 * effW));
        const u2 = Math.max(10, Math.round(0.6 * effW));
        const u3 = Math.max(15, Math.round(0.9 * effW));

        this.timelineEntries = [
          {
            id: `demo_1_${Date.now()}`,
            time: '08:00',
            limbCrtPi: 'Chi lạnh, CRT 4s, PI 0.6%',
            pulse: '132',
            bp: '85/70',
            respRate: '26',
            urineMl: String(u1),
            spo2: '95',
            cvpOrPocus: 'IVC xẹp >50%',
            hct: baseHct,
            lactate: '3.4',
            respSupport: 'Oxy gọng mũi 3 L/ph',
            fluidOrder: `${plan.fluidInfo?.name || 'RL'} ${firstRow?.rateMlKgH || 15} ml/kg/h (${rate1} ml/h)`,
            bloodOrder: '-',
            note: 'Khởi đầu chống sốc giờ 1'
          },
          {
            id: `demo_2_${Date.now() + 1}`,
            time: '09:00',
            limbCrtPi: 'Chi bớt lạnh, CRT 2.5s, PI 1.2%',
            pulse: '112',
            bp: '95/65',
            respRate: '22',
            urineMl: String(u2),
            spo2: '97',
            cvpOrPocus: 'IVC xẹp 35%',
            hct: Math.max(36, baseHct - 4),
            lactate: '2.1',
            respSupport: 'Oxy gọng mũi 2 L/ph',
            fluidOrder: `${plan.fluidInfo?.name || 'RL'} ${fluidRows[1]?.rateMlKgH || 10} ml/kg/h (${rate2} ml/h)`,
            bloodOrder: '-',
            note: 'Huyết động cải thiện, giảm bậc tốc độ'
          },
          {
            id: `demo_3_${Date.now() + 2}`,
            time: '11:00',
            limbCrtPi: 'Chi ấm, CRT < 2s, PI 2.3%',
            pulse: '92',
            bp: '105/65',
            respRate: '20',
            urineMl: String(u3),
            spo2: '99',
            cvpOrPocus: 'IVC bình thường',
            hct: Math.max(35, baseHct - 7),
            lactate: '1.3',
            respSupport: 'Khí trời',
            fluidOrder: `${plan.fluidInfo?.name || 'RL'} ${fluidRows[2]?.rateMlKgH || 6} ml/kg/h (${rate3} ml/h)`,
            bloodOrder: '-',
            note: 'Ra sốc ổn định, tiểu khá'
          }
        ];
        this.saveTimelineToStorage();
        this.updateWorkspaceModeSwitcher(plan);
        this.renderPrintSheet(plan);
        this.renderStageMonitoringView(document.getElementById('cdss-workspace-content') as HTMLElement, plan);
        this.showToast('Đã nạp 3 mốc diễn tiến mẫu (tự đồng bộ vào biểu đồ & Phụ lục 15).');
      });
    }

    // Bind jump to PL 15 tab
    const btnOpenPl15 = container.querySelector('#btn-fs-open-pl15');
    if (btnOpenPl15) {
      btnOpenPl15.addEventListener('click', () => {
        this.activeMonitoringSubTab = 'referral';
        this.renderStageMonitoringView(document.getElementById('cdss-workspace-content') as HTMLElement, plan);
      });
    }
  }

  private renderTrendChartsSvg(entries: BedsideTimelineEntry[], effectiveWeightKg: number, baselineHct?: number): string {
    const W = 380;
    const H = 132;
    const padL = 34;
    const padR = 16;
    const padT = 16;
    const padB = 24;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    // 1. Hct Chart Data
    const hctPoints = entries
      .map((e, i) => ({ xIdx: i, time: e.time, val: e.hct }))
      .filter((p): p is { xIdx: number; time: string; val: number } => p.val !== null && !isNaN(p.val));

    const hctMin = 25;
    const hctMax = Math.max(55, ...hctPoints.map(p => p.val + 3));
    const mapX = (idx: number, total: number) => total <= 1 ? padL + plotW / 2 : padL + (idx / (total - 1)) * plotW;
    const mapHctY = (v: number) => padT + plotH - ((Math.max(hctMin, Math.min(hctMax, v)) - hctMin) / (hctMax - hctMin)) * plotH;

    const hct40Y = mapHctY(40);
    const hctBaseY = baselineHct ? mapHctY(baselineHct) : null;
    const hctPolyline = hctPoints.map((p, idx) => `${mapX(idx, hctPoints.length).toFixed(1)},${mapHctY(p.val).toFixed(1)}`).join(' ');

    // 2. Urine ml/kg/h Chart Data
    const urinePoints = entries
      .map((e, i) => {
        const raw = e.urineMl ? parseFloat(e.urineMl) : NaN;
        const perKg = !isNaN(raw) && effectiveWeightKg > 0 ? Math.round((raw / effectiveWeightKg) * 100) / 100 : null;
        return { xIdx: i, time: e.time, val: perKg };
      })
      .filter((p): p is { xIdx: number; time: string; val: number } => p.val !== null);

    const uMax = Math.max(1.5, ...urinePoints.map(p => p.val + 0.3));
    const mapUY = (v: number) => padT + plotH - (Math.min(uMax, Math.max(0, v)) / uMax) * plotH;
    const uTargetY = mapUY(0.5);
    const uPolyline = urinePoints.map((p, idx) => `${mapX(idx, urinePoints.length).toFixed(1)},${mapUY(p.val).toFixed(1)}`).join(' ');

    return `
      <div class="cdss-trend-grid" style="margin-bottom:1rem;">
        <!-- Hct Trend Card -->
        <div class="cdss-trend-card">
          <div class="cdss-trend-head">
            <span class="cdss-trend-title"><i class="fa-solid fa-droplet text-danger"></i> Diễn tiến Hct (%)</span>
            <span class="cdss-trend-legend">Ngưỡng cô đặc: 40%${baselineHct ? ` · Nền: ${baselineHct}%` : ''}</span>
          </div>
          ${hctPoints.length === 0 ? `<div class="cdss-trend-empty">Chưa có số liệu Hct trong bảng mốc.</div>` : `
            <svg viewBox="0 0 ${W} ${H}" class="cdss-trend-svg" role="img" aria-label="Biểu đồ diễn tiến Hct">
              <line x1="${padL}" y1="${hct40Y}" x2="${W - padR}" y2="${hct40Y}" stroke="#d97706" stroke-width="1" stroke-dasharray="4 3" />
              <text x="${padL - 4}" y="${hct40Y + 3}" text-anchor="end" font-size="9" fill="#d97706" font-family="monospace">40</text>
              ${hctBaseY !== null ? `
                <line x1="${padL}" y1="${hctBaseY}" x2="${W - padR}" y2="${hctBaseY}" stroke="#0284c7" stroke-width="1" stroke-dasharray="2 3" />
              ` : ''}
              <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--cdss-border)" stroke-width="1" />
              ${hctPoints.length >= 2 ? `<polyline fill="none" stroke="#dc2626" stroke-width="2" points="${hctPolyline}" />` : ''}
              ${hctPoints.map((p, idx) => {
                const cx = mapX(idx, hctPoints.length);
                const cy = mapHctY(p.val);
                return `
                  <circle cx="${cx}" cy="${cy}" r="3.5" fill="${p.val >= 40 ? '#d97706' : p.val <= 35 ? '#dc2626' : '#0284c7'}" stroke="var(--cdss-surface)" stroke-width="1.5" />
                  <text x="${cx}" y="${cy - 7}" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--cdss-text)" font-family="monospace">${p.val}%</text>
                  <text x="${cx}" y="${H - 6}" text-anchor="middle" font-size="9" fill="var(--cdss-text-muted)" font-family="monospace">${this.escapeHtml(p.time)}</text>
                `;
              }).join('')}
            </svg>
          `}
        </div>

        <!-- Urine Trend Card -->
        <div class="cdss-trend-card">
          <div class="cdss-trend-head">
            <span class="cdss-trend-title"><i class="fa-solid fa-faucet-drip text-primary"></i> Nước tiểu (ml/kg/giờ · CN ${effectiveWeightKg}kg)</span>
            <span class="cdss-trend-legend">Đích &ge; 0,5 ml/kg/h</span>
          </div>
          ${urinePoints.length === 0 ? `<div class="cdss-trend-empty">Chưa có số liệu nước tiểu trong bảng mốc.</div>` : `
            <svg viewBox="0 0 ${W} ${H}" class="cdss-trend-svg" role="img" aria-label="Biểu đồ nước tiểu theo giờ">
              <line x1="${padL}" y1="${uTargetY}" x2="${W - padR}" y2="${uTargetY}" stroke="#059669" stroke-width="1" stroke-dasharray="4 3" />
              <text x="${padL - 4}" y="${uTargetY + 3}" text-anchor="end" font-size="9" fill="#059669" font-family="monospace">0.5</text>
              <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--cdss-border)" stroke-width="1" />
              ${urinePoints.length >= 2 ? `<polyline fill="none" stroke="#0284c7" stroke-width="2" points="${uPolyline}" />` : ''}
              ${urinePoints.map((p, idx) => {
                const cx = mapX(idx, urinePoints.length);
                const cy = mapUY(p.val);
                return `
                  <circle cx="${cx}" cy="${cy}" r="3.5" fill="${p.val < 0.5 ? '#dc2626' : '#059669'}" stroke="var(--cdss-surface)" stroke-width="1.5" />
                  <text x="${cx}" y="${cy - 7}" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--cdss-text)" font-family="monospace">${p.val}</text>
                  <text x="${cx}" y="${H - 6}" text-anchor="middle" font-size="9" fill="var(--cdss-text-muted)" font-family="monospace">${this.escapeHtml(p.time)}</text>
                `;
              }).join('')}
            </svg>
          `}
        </div>
      </div>
    `;
  }

  private renderNursingTab(container: HTMLElement, plan: DengueCDSSPlan): void {
    const isAdult = plan.patient.ageYears >= 16;
    container.innerHTML = `
      <section class="cdss-card" style="margin-top:0;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-user-nurse text-success"></i> Quy Trình Điều Dưỡng An Toàn &amp; Chăm Sóc Tại Giường (${isAdult ? 'Người Lớn &ge; 16T' : 'Trẻ Em &lt; 16T'})
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              Chuẩn hóa theo Mục 6, Mục 7 &amp; ${isAdult ? 'Phụ lục 17' : 'Phụ lục 16'} — QĐ 3848/QĐ-BYT (08/12/2026)
            </div>
          </div>
          <span class="cdss-brand-badge">Phụ lục 16 &amp; 17 &amp; Mục 7 &bull; QĐ 3848</span>
        </div>
        <div style="padding:1rem;">
          <ul class="cdss-nursing-list" style="margin:0;">
            ${plan.nursingInstructions.map(item => `
              <li class="cdss-nursing-item">
                <i class="fa-solid fa-circle-check"></i>
                <span>${item}</span>
              </li>
            `).join('')}
          </ul>
        </div>
      </section>
    `;
  }

  private buildDynamicReferralSummaryText(plan: DengueCDSSPlan): string {
    if (this.timelineEntries.length === 0) {
      return plan.referralSummaryText;
    }
    const recent = this.timelineEntries.slice(-5);
    const lines = [
      plan.referralSummaryText,
      '',
      `=== BẢNG DIỄN TIẾN ĐÃ GHI NHẬN TẠI GIƯỜNG (${recent.length} MỐC GẦN NHẤT) ===`,
      ...recent.map((e, i) =>
        `[Mốc ${i + 1} - ${e.time}] Chi/CRT/PI: ${e.limbCrtPi} | M: ${e.pulse}, HA: ${e.bp}, NT: ${e.respRate}, SpO2: ${e.spo2}% | Nước tiểu: ${e.urineMl ? `${e.urineMl} ml/h` : '-'} | CVP/POCUS: ${e.cvpOrPocus} | Hct: ${e.hct !== null ? `${e.hct}%` : '-'}, Lactat: ${e.lactate} | HH: ${e.respSupport} | Dịch: ${e.fluidOrder}${e.bloodOrder && e.bloodOrder !== '-' ? ` | Máu: ${e.bloodOrder}` : ''}${e.note ? ` | Ghi chú: ${e.note}` : ''}`
      )
    ];
    return lines.join('\n');
  }

  private renderReferralTab(container: HTMLElement, plan: DengueCDSSPlan): void {
    const dynamicText = this.buildDynamicReferralSummaryText(plan);
    const syncedCount = Math.min(5, this.timelineEntries.length);

    container.innerHTML = `
      <section class="cdss-card" style="margin-top:0;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-truck-medical text-danger"></i> Giấy Tóm Tắt Điều Trị Kèm Giấy Chuyển Tuyến (Phụ Lục 15 — QĐ 3848/2026)
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              ${syncedCount > 0
                ? `Đang đồng bộ tự động <strong>${syncedCount} mốc diễn tiến</strong> từ Flowsheet vào văn bản sao chép và bảng A4 chuyển tuyến.`
                : 'Hạn chế chuyển tuyến khi đã vào sốc nặng. Ghi nhận thêm các mốc ở tab 1 (Flowsheet) để tự động điền vào bảng chuyển tuyến.'}
            </div>
          </div>
          <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
            <button type="button" class="cdss-action-btn" id="btn-nursing-copy-referral" style="font-size:0.78rem; padding:0.4rem 0.8rem;">
              <i class="fa-solid fa-copy"></i> Sao Chép Mẫu PL 15
            </button>
            <button type="button" class="cdss-action-btn cdss-action-btn--primary" id="btn-nursing-print-referral" style="font-size:0.78rem; padding:0.4rem 0.85rem;">
              <i class="fa-solid fa-print"></i> In A4 Giấy Chuyển Tuyến (PL 15)
            </button>
          </div>
        </div>
        <div style="padding:1rem;">
          <pre style="margin:0; padding:0.85rem; background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; font-family:var(--cdss-font-mono); font-size:0.74rem; line-height:1.52; white-space:pre-wrap; color:var(--cdss-text);">${this.escapeHtml(dynamicText)}</pre>
        </div>
      </section>
    `;

    const btnCopyRef = container.querySelector('#btn-nursing-copy-referral');
    if (btnCopyRef) {
      btnCopyRef.addEventListener('click', () => this.copyReferralSummary());
    }
    const btnPrintRef = container.querySelector('#btn-nursing-print-referral');
    if (btnPrintRef) {
      btnPrintRef.addEventListener('click', () => this.openPrintModal('referral'));
    }
  }

  private updateMobileStickyBar(plan: DengueCDSSPlan): void {
    const elWeight = document.getElementById('mbar-weight');
    const elSeverity = document.getElementById('mbar-severity-badge');
    const elVolume = document.getElementById('mbar-volume-sub');

    if (elWeight) {
      elWeight.textContent = `${plan.weightResult.adjustedWeightKg} kg`;
    }
    if (elSeverity) {
      const sevMap: Record<DengueSeverity, string> = {
        warning_signs: 'Dấu Hiệu Cảnh Báo',
        shock: 'Sốc SXHD',
        severe_shock: 'Sốc Nguy Kịch'
      };
      elSeverity.textContent = sevMap[plan.patient.severity];
    }
    if (elVolume) {
      elVolume.textContent = `Tổng: ${plan.totalVolumeMl.toLocaleString('vi-VN')} ml (${plan.totalDurationHours}h)`;
    }
  }

  public openPrintModal(preferredProtocol?: 'crystalloid' | 'colloid' | 'referral'): void {
    if (preferredProtocol) {
      this.printProtocolType = preferredProtocol;
    } else {
      if (this.activeWorkspaceMode === 'stage_monitoring' && this.activeMonitoringSubTab === 'referral') {
        this.printProtocolType = 'referral';
      } else if (
        (this.activeWorkspaceMode === 'stage_fluids' && this.activeFluidSubMode === 'colloid') ||
        this.currentPlan?.branchDecision.branchType === 'cpt'
      ) {
        this.printProtocolType = 'colloid';
      } else {
        this.printProtocolType = 'crystalloid';
      }
    }

    let modal = document.getElementById('cdss-print-modal-overlay');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'cdss-print-modal-overlay';
      modal.className = 'cdss-print-modal-overlay';
      document.body.appendChild(modal);
    }

    this.renderPrintModalContent();
    modal.classList.add('active');
  }

  public closePrintModal(): void {
    const modal = document.getElementById('cdss-print-modal-overlay');
    if (modal) {
      modal.classList.remove('active');
    }
  }

  private renderPrintModalContent(): void {
    const modal = document.getElementById('cdss-print-modal-overlay');
    if (!modal || !this.currentPlan) return;

    const plan = this.currentPlan;
    const isLiverImpaired = !!plan.fluidInfo?.isContraindicatedRL;
    const isAdult = plan.patient.ageYears >= 16;
    const safeColloidLimitPerKg = isAdult ? 30 : 60;
    const isReferral = this.printProtocolType === 'referral';

    modal.innerHTML = `
      <div class="cdss-print-modal-dialog" onclick="event.stopPropagation()">
        <!-- Header -->
        <div class="cdss-print-modal-header">
          <div style="display:flex; align-items:center; gap:0.6rem;">
            <i class="fa-solid fa-print" style="color:var(--cdss-primary); font-size:1.15rem;"></i>
            <div>
              <h3 style="margin:0; font-size:0.96rem; font-weight:800; color:var(--cdss-text);">
                In Phiếu Y Lệnh &amp; Chuyển Tuyến (Chuẩn A4 — QĐ 3848/2026)
              </h3>
              <div style="font-size:0.73rem; color:var(--cdss-text-muted); margin-top:1px;">
                Định dạng tinh gọn 1 trang A4 &bull; Tối ưu cài máy Infusomat &bull; QĐ 3848/QĐ-BYT (08/12/2026)
              </div>
            </div>
          </div>
          <button type="button" class="cdss-weight-modal-close" id="btn-close-print-modal" title="Đóng">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div class="cdss-print-modal-body">
          <!-- 1. CHỌN MẪU PHIẾU IN -->
          <div>
            <label style="font-weight:700; font-size:0.8rem; color:var(--cdss-text); display:block; margin-bottom:0.4rem;">
              1. Chọn Mẫu Phiếu Cần In
            </label>
            <div class="cdss-print-proto-cards">
              <div class="cdss-print-proto-card ${this.printProtocolType === 'crystalloid' ? 'active' : ''}" id="modal-card-proto-crystalloid">
                <div class="cdss-print-proto-title">
                  <i class="fa-solid fa-droplet text-teal-600"></i>
                  <span>Dịch Tinh Thể</span>
                </div>
                <div class="cdss-print-proto-desc">
                  Phác đồ bù dịch nấc thang chuẩn QĐ 3848/BYT 2026 (RL / Ringer Acetate / NaCl 0,9%).
                </div>
              </div>

              <div class="cdss-print-proto-card ${this.printProtocolType === 'colloid' ? 'active' : ''}" id="modal-card-proto-colloid">
                <div class="cdss-print-proto-title">
                  <i class="fa-solid fa-flask-vial text-amber-600"></i>
                  <span>Cao Phân Tử (WHO 2025)</span>
                </div>
                <div class="cdss-print-proto-desc">
                  PL 6–10: Giảm liều CPT (ưu tiên Dextran / Gelatin) &amp; chuyển điện giải khi ra sốc.
                </div>
              </div>

              <div class="cdss-print-proto-card ${this.printProtocolType === 'referral' ? 'active' : ''}" id="modal-card-proto-referral">
                <div class="cdss-print-proto-title">
                  <i class="fa-solid fa-truck-medical text-danger"></i>
                  <span>Chuyển Tuyến — PL 15</span>
                </div>
                <div class="cdss-print-proto-desc">
                  Mẫu Giấy tóm tắt điều trị SXHD kèm giấy chuyển tuyến chính thức (Phụ lục 15).
                </div>
              </div>
            </div>
          </div>

          ${isReferral ? `
            <div style="padding:0.75rem 0.9rem; background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; font-size:0.78rem; line-height:1.5; color:var(--cdss-text);">
              <strong style="color:var(--cdss-danger);"><i class="fa-solid fa-file-medical"></i> Mẫu Phụ Lục 15 — QĐ 3848/QĐ-BYT (08/12/2026):</strong>
              Phiếu A4 in sẵn thông tin người bệnh, cân nặng hiệu chỉnh (PL 11), thông số hiện tại (Độ ấm chi / CRT / PI, mạch, HA, SpO₂, CVP / POCUS IVC, Hct, Lactat, dịch truyền) kèm các cột theo dõi diễn tiến trên đường chuyển viện và nguyên tắc an toàn bắt buộc trước khi chuyển tuyến.
            </div>
          ` : `
            <!-- 2. LỰA CHỌN DỊCH TRUYỀN CHÍNH XÁC -->
            <div>
              <label style="font-weight:700; font-size:0.8rem; color:var(--cdss-text); display:block; margin-bottom:0.4rem;">
                2. Loại Dịch Truyền In Trên Phiếu
              </label>
              ${this.printProtocolType === 'crystalloid' ? `
                <select id="modal-select-print-fluid" class="cdss-select" style="width:100%; font-weight:600; padding:0.5rem 0.65rem; border-radius:6px; border:1px solid var(--cdss-border); background:var(--cdss-surface); color:var(--cdss-text); font-size:0.82rem;">
                  <option value="auto" ${this.printFluidChoice === 'auto' ? 'selected' : ''}>
                    Tự động chuẩn hóa theo men gan &amp; QĐ 3848 (${plan.fluidInfo?.name || 'Ringer Lactate'})
                  </option>
                  <option value="ringer_acetate" ${this.printFluidChoice === 'ringer_acetate' ? 'selected' : ''}>
                    Ringer Acetate ${isLiverImpaired ? '(Khuyến cáo ưu tiên — Tổn thương gan)' : ''}
                  </option>
                  <option value="ringer_lactate" ${this.printFluidChoice === 'ringer_lactate' ? 'selected' : ''} ${isLiverImpaired ? 'disabled style="color:#94a3b8;"' : ''}>
                    Ringer Lactate ${isLiverImpaired ? '(TRÁNH DÙNG do AST/ALT ≥ 400 U/L)' : ''}
                  </option>
                  <option value="nacl_09" ${this.printFluidChoice === 'nacl_09' ? 'selected' : ''}>
                    Natri Clorid 0,9%
                  </option>
                </select>
                ${isLiverImpaired ? `
                  <div style="margin-top:0.4rem; font-size:0.75rem; color:var(--cdss-danger); background:rgba(239,68,68,0.08); padding:0.35rem 0.6rem; border-radius:6px; border:1px solid rgba(239,68,68,0.25);">
                    <i class="fa-solid fa-triangle-exclamation"></i> <strong>Lưu ý lâm sàng:</strong> Người bệnh có AST/ALT &ge; 400 U/L hoặc suy gan cấp. Phiếu in áp dụng <strong>Ringer Acetate</strong> hoặc <strong>NaCl 0,9%</strong> theo Mục 4.6 QĐ 3848.
                  </div>
                ` : ''}
              ` : `
                <select id="modal-select-print-colloid" class="cdss-select" style="width:100%; font-weight:600; padding:0.5rem 0.65rem; border-radius:6px; border:1px solid var(--cdss-border); background:var(--cdss-surface); color:var(--cdss-text); font-size:0.82rem;">
                  <option value="dextran40" ${this.selectedColloidType === 'dextran40' ? 'selected' : ''}>
                    Dextran 40 10% trong NaCl 0,9% (Ưu tiên hàng đầu — WHO 2025 &amp; QĐ 3848)
                  </option>
                  <option value="dextran70" ${this.selectedColloidType === 'dextran70' ? 'selected' : ''}>
                    Dextran 70 6% trong NaCl 0,9% (Ưu tiên — WHO 2025 &amp; QĐ 3848)
                  </option>
                  <option value="gelatin" ${this.selectedColloidType === 'gelatin' ? 'selected' : ''}>
                    Gelatin 4% (Ưu tiên trước HES theo WHO 2025 — theo dõi sát Hct)
                  </option>
                  <option value="hes200" ${this.selectedColloidType === 'hes200' ? 'selected' : ''}>
                    6% HES 200/0.5 (Hạn chế theo WHO 2025 — cấm ở AKI / RLĐM nặng / suy gan nặng)
                  </option>
                  <option value="hes130" ${this.selectedColloidType === 'hes130' ? 'selected' : ''}>
                    6% HES 130/0.4 (Thay thế khi bất khả kháng — hạn chế theo WHO 2025)
                  </option>
                </select>
                <div style="margin-top:0.4rem; font-size:0.75rem; color:var(--cdss-text-muted);">
                  Ngưỡng cân nhắc Albumin / trần an toàn CPT: <strong>${safeColloidLimitPerKg} ml/kg</strong> (${isAdult ? 'Người lớn: ≥ 20–30 ml/kg' : 'Trẻ em: ≥ 40–60 ml/kg'}). Khi ra sốc chuyển sang điện giải (<strong>${isLiverImpaired ? 'Ringer Acetate / NaCl 0,9%' : 'Ringer Lactate / NaCl 0,9%'}</strong>).
                </div>
              `}
            </div>

            <!-- 3. TÙY CHỌN BỔ SUNG -->
            <div style="padding-top:0.45rem; border-top:1px dashed var(--cdss-border);">
              <label style="display:flex; align-items:center; gap:0.5rem; font-size:0.8rem; cursor:pointer; color:var(--cdss-text);">
                <input type="checkbox" id="modal-chk-print-vaso" ${this.includeVasopressorInPrint ? 'checked' : ''} style="cursor:pointer;" />
                <span>In kèm phác đồ <strong>Thuốc Vận Mạch</strong> bơm tiêm điện 50ml (Adrenalin / Noradrenalin / Dobutamin)</span>
              </label>
            </div>
          `}
        </div>

        <div class="cdss-print-modal-footer">
          <button type="button" class="cdss-action-btn" id="btn-cancel-print" style="padding:0.45rem 0.9rem; font-size:0.82rem;">
            Đóng
          </button>
          <button type="button" class="cdss-action-btn cdss-action-btn--primary" id="btn-execute-print" style="padding:0.45rem 1.25rem; font-size:0.84rem; font-weight:700; display:flex; align-items:center; gap:0.45rem;">
            <i class="fa-solid fa-print"></i>
            <span>${isReferral ? 'In Giấy Chuyển Tuyến (PL 15)' : 'In Phiếu Y Lệnh (A4)'}</span>
          </button>
        </div>
      </div>
    `;

    // Click outside to close
    modal.onclick = (e) => {
      if (e.target === modal) this.closePrintModal();
    };

    const btnClose = document.getElementById('btn-close-print-modal');
    if (btnClose) btnClose.onclick = () => this.closePrintModal();

    const btnCancel = document.getElementById('btn-cancel-print');
    if (btnCancel) btnCancel.onclick = () => this.closePrintModal();

    // Toggle 3 protocol cards
    const cardCryst = document.getElementById('modal-card-proto-crystalloid');
    if (cardCryst) {
      cardCryst.onclick = () => {
        this.printProtocolType = 'crystalloid';
        this.renderPrintModalContent();
      };
    }

    const cardColloid = document.getElementById('modal-card-proto-colloid');
    if (cardColloid) {
      cardColloid.onclick = () => {
        this.printProtocolType = 'colloid';
        this.renderPrintModalContent();
      };
    }

    const cardReferral = document.getElementById('modal-card-proto-referral');
    if (cardReferral) {
      cardReferral.onclick = () => {
        this.printProtocolType = 'referral';
        this.renderPrintModalContent();
      };
    }

    // Change fluid selection
    const selFluid = document.getElementById('modal-select-print-fluid') as HTMLSelectElement | null;
    if (selFluid) {
      selFluid.onchange = () => {
        this.printFluidChoice = selFluid.value;
      };
    }

    const selColloid = document.getElementById('modal-select-print-colloid') as HTMLSelectElement | null;
    if (selColloid) {
      selColloid.onchange = () => {
        this.selectedColloidType = selColloid.value as ColloidType;
      };
    }

    // Checkbox vaso
    const chkVaso = document.getElementById('modal-chk-print-vaso') as HTMLInputElement | null;
    if (chkVaso) {
      chkVaso.onchange = () => {
        this.includeVasopressorInPrint = chkVaso.checked;
        const mainChkVaso = document.getElementById('chk-include-vaso') as HTMLInputElement | null;
        if (mainChkVaso) mainChkVaso.checked = chkVaso.checked;
      };
    }

    // Execute Print
    const btnExecute = document.getElementById('btn-execute-print');
    if (btnExecute) {
      btnExecute.onclick = () => {
        if (selFluid) this.printFluidChoice = selFluid.value;
        if (selColloid) this.selectedColloidType = selColloid.value as ColloidType;
        if (chkVaso) this.includeVasopressorInPrint = chkVaso.checked;

        this.renderPrintSheet(plan);
        this.closePrintModal();

        setTimeout(() => {
          window.print();
        }, 150);
      };
    }
  }

  private renderPrintSheet(plan: DengueCDSSPlan): void {
    const el = document.getElementById('cdss-print-sheet');
    if (!el) return;

    const {
      patient,
      weightResult,
      fluidRows,
      totalVolumeMl,
      totalDurationHours,
      vasopressorAdrenalin: adr,
      vasopressorNoradrenalin: n,
      vasopressorDobutamin: dob,
      branchDecision,
      colloidPlan
    } = plan;

    const now = new Date();
    const dateFormatted = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getFullYear()} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    const severityText = patient.severity === 'warning_signs'
      ? 'SXHD Có Dấu Hiệu Cảnh Báo (DHCB)'
      : patient.severity === 'shock'
        ? 'Sốc SXHD'
        : 'Sốc SXHD Nặng (Mạch 0, HA 0)';

    const genderText = patient.gender === 'male' ? 'Nam' : 'Nữ';
    const perfusionSummary = [
      patient.crtSeconds !== undefined ? `CRT ${patient.crtSeconds}s` : null,
      patient.perfusionIndex !== undefined ? `PI ${patient.perfusionIndex}%` : null,
      plan.pocusInterpretation.status !== 'unknown' ? `POCUS IVC: ${plan.pocusInterpretation.label}` : null
    ].filter(Boolean).join(' | ') || 'Chưa nhập';

    // NHÁNH ĐẶC BIỆT: IN MẪU PHỤ LỤC 15 — GIẤY TÓM TẮT ĐIỀU TRỊ KÈM GIẤY CHUYỂN TUYẾN (QĐ 3848/QĐ-BYT 2026)
    if (this.printProtocolType === 'referral') {
      const firstRow = fluidRows[0];
      const currentFluidText = firstRow
        ? `${plan.fluidInfo?.name || 'RL/NaCl 0,9%'} ${firstRow.rateMlKgH} ml/kg/h (${firstRow.pumpRateMlH} ml/h)`
        : (plan.fluidInfo?.name || '-');
      const hctText = patient.currentHctPercent !== undefined ? `${patient.currentHctPercent}%` : '-';
      const cvpOrPocusText = patient.cvpValue !== undefined
        ? `CVP ${patient.cvpValue} cmH₂O`
        : (plan.pocusInterpretation.status !== 'unknown' ? plan.pocusInterpretation.label : '-');
      const limbCrtPi = [
        patient.crtSeconds !== undefined ? `CRT ${patient.crtSeconds}s` : null,
        patient.perfusionIndex !== undefined ? `PI ${patient.perfusionIndex}%` : null
      ].filter(Boolean).join(', ') || '-';
      const extraLabs = [
        patient.liverEnzymesAST_ALT ? `AST/ALT ${patient.liverEnzymesAST_ALT}` : null,
        patient.plateletsCount ? `TC ${patient.plateletsCount}` : null
      ].filter(Boolean).join(', ') || '-';

      // Đồng bộ tối đa 5 cột thời điểm từ Flowsheet (hoặc điền cột 1 bằng trạng thái hiện tại + 4 cột trống)
      type Pl15Col = {
        time: string;
        limbCrtPi: string;
        pulse: string;
        bp: string;
        respRate: string;
        urine: string;
        spo2: string;
        cvpPocus: string;
        hct: string;
        lactate: string;
        otherLab: string;
        respSupport: string;
        fluid: string;
        blood: string;
        otherTx: string;
      };

      const cols: Pl15Col[] = [];
      if (this.timelineEntries.length > 0) {
        this.timelineEntries.slice(-5).forEach(entry => {
          cols.push({
            time: entry.time,
            limbCrtPi: entry.limbCrtPi || '-',
            pulse: entry.pulse || '-',
            bp: entry.bp || '-',
            respRate: entry.respRate || '-',
            urine: entry.urineMl ? `${entry.urineMl} ml` : '-',
            spo2: entry.spo2 || '-',
            cvpPocus: entry.cvpOrPocus || '-',
            hct: entry.hct !== null ? `${entry.hct}%` : '-',
            lactate: entry.lactate || '-',
            otherLab: '-',
            respSupport: entry.respSupport || '-',
            fluid: entry.fluidOrder || '-',
            blood: entry.bloodOrder || '-',
            otherTx: entry.note || '-'
          });
        });
      } else {
        cols.push({
          time: dateFormatted.split(' ')[1],
          limbCrtPi,
          pulse: '-',
          bp: '-',
          respRate: '-',
          urine: '-',
          spo2: '-',
          cvpPocus: cvpOrPocusText,
          hct: hctText,
          lactate: '-',
          otherLab: extraLabs,
          respSupport: patient.severity !== 'warning_signs' ? 'Thở oxy 2–6 L/ph' : '-',
          fluid: currentFluidText,
          blood: '-',
          otherTx: '-'
        });
      }

      while (cols.length < 5) {
        cols.push({
          time: '.... : ....',
          limbCrtPi: '',
          pulse: '',
          bp: '',
          respRate: '',
          urine: '',
          spo2: '',
          cvpPocus: '',
          hct: '',
          lactate: '',
          otherLab: '',
          respSupport: '',
          fluid: '',
          blood: '',
          otherTx: ''
        });
      }

      const renderRowCells = (getter: (c: Pl15Col) => string, bold = false) =>
        cols.map(c => `<td style="text-align:center;${bold ? ' font-weight:700;' : ''}">${this.escapeHtml(getter(c))}</td>`).join('');

      el.innerHTML = `
        <div class="cdss-print-page">
          <div class="cdss-print-header">
            <div class="cdss-print-header-left">
              <div class="cdss-print-dept">SỞ Y TẾ / BỆNH VIỆN ........................</div>
              <div class="cdss-print-subdept">Khoa: ................ | Mã BA: ................</div>
            </div>
            <div class="cdss-print-header-center">
              <h1 class="cdss-print-main-title">GIẤY TÓM TẮT ĐIỀU TRỊ SXH DENGUE KÈM GIẤY CHUYỂN TUYẾN</h1>
              <div class="cdss-print-sub-title">(Phụ lục 15 — Ban hành kèm theo Quyết định số 3848/QĐ-BYT ngày 08/12/2026 của Bộ trưởng Bộ Y tế)</div>
            </div>
            <div class="cdss-print-header-right">
              <div>Thời điểm lập: <strong>${dateFormatted}</strong></div>
              <div>Đánh dấu &ldquo;-&rdquo; nếu không có thông tin</div>
            </div>
          </div>

          <div class="cdss-print-patient-box">
            <div class="cdss-print-row">
              <span>Họ tên người bệnh: <strong>........................................................................</strong></span>
              <span>Tuổi: <strong>${patient.ageYears} tuổi</strong></span>
              <span>Giới: <strong>${genderText}</strong></span>
              <span>CN thực: <strong>${weightResult.actualWeightKg} kg</strong></span>
              <span class="cdss-print-weight-highlight">CN tính dịch (PL 11): <strong>${weightResult.adjustedWeightKg} kg</strong></span>
            </div>
            <div class="cdss-print-row" style="margin-top:4px; padding-top:3px; border-top:1px dashed #cbd5e1;">
              <span>Chẩn đoán: <strong style="text-transform:uppercase;">${severityText}</strong></span>
              <span>Đáp ứng: <strong>${branchDecision.title}</strong></span>
              <span>Tưới máu / POCUS: <strong>${perfusionSummary}</strong></span>
            </div>
          </div>

          <table class="cdss-print-table">
            <thead>
              <tr>
                <th style="width:12%;">NHÓM</th>
                <th style="width:23%;">THÔNG SỐ THEO DÕI</th>
                ${cols.map(c => `<th style="width:13%;">${this.escapeHtml(c.time)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td rowspan="7" style="font-weight:800; text-align:center;">Lâm sàng</td>
                <td><strong>Độ ấm chi, CRT hoặc PI</strong></td>
                ${renderRowCells(c => c.limbCrtPi)}
              </tr>
              <tr>
                <td><strong>Mạch</strong> (lần/phút)</td>
                ${renderRowCells(c => c.pulse)}
              </tr>
              <tr>
                <td><strong>Huyết áp</strong> (mmHg)</td>
                ${renderRowCells(c => c.bp)}
              </tr>
              <tr>
                <td><strong>Nhịp thở</strong> (lần/phút)</td>
                ${renderRowCells(c => c.respRate)}
              </tr>
              <tr>
                <td><strong>Nước tiểu</strong> (ml)</td>
                ${renderRowCells(c => c.urine)}
              </tr>
              <tr>
                <td><strong>SpO₂</strong> (%)</td>
                ${renderRowCells(c => c.spo2)}
              </tr>
              <tr>
                <td><strong>CVP (cmH₂O) / Siêu âm POCUS</strong></td>
                ${renderRowCells(c => c.cvpPocus)}
              </tr>
              <tr>
                <td rowspan="3" style="font-weight:800; text-align:center;">Xét nghiệm</td>
                <td><strong>Hct</strong> (%)</td>
                ${renderRowCells(c => c.hct, true)}
              </tr>
              <tr>
                <td><strong>Lactat</strong> (mmol/L)</td>
                ${renderRowCells(c => c.lactate)}
              </tr>
              <tr>
                <td><strong>Khác</strong> (AST/ALT, TC, Đường huyết...)</td>
                ${renderRowCells(c => c.otherLab)}
              </tr>
              <tr>
                <td rowspan="4" style="font-weight:800; text-align:center;">Xử trí</td>
                <td><strong>Hỗ trợ hô hấp</strong></td>
                ${renderRowCells(c => c.respSupport)}
              </tr>
              <tr>
                <td><strong>Dịch truyền</strong> (loại, tốc độ)</td>
                ${renderRowCells(c => c.fluid)}
              </tr>
              <tr>
                <td><strong>Máu / Chế phẩm máu</strong></td>
                ${renderRowCells(c => c.blood)}
              </tr>
              <tr>
                <td><strong>Khác</strong> (Vận mạch, ABCD, ghi rõ)</td>
                ${renderRowCells(c => c.otherTx)}
              </tr>
            </tbody>
          </table>

          <div class="cdss-print-safety-notes" style="margin-top:8px;">
            <strong>LƯU Ý BẮT BUỘC KHI CHUYỂN TUYẾN (Phụ lục 15 — QĐ 3848/QĐ-BYT 08/12/2026):</strong><br>
            (1) Hạn chế chuyển tuyến đối với người bệnh SXH Dengue đã vào sốc nặng. Bệnh viện tuyến tỉnh xây dựng năng lực xử trí như tuyến cuối khu vực; tăng cường hội chẩn bệnh viện tuyến trên.<br>
            (2) Trong trường hợp bắt buộc chuyển viện: Đánh giá và ổn định tình trạng huyết động trước khi chuyển, thiết lập đường truyền tĩnh mạch vững chắc, chuẩn bị đầy đủ phương tiện cấp cứu cơ bản và tiếp tục cấp cứu liên tục trên đường vận chuyển. Giấy chuyển tuyến sử dụng mẫu theo quy định hiện hành.
          </div>

          <div class="cdss-print-signatures">
            <div class="cdss-print-sign-col">
              <div style="font-weight:bold;">NHÂN VIÊN Y TẾ HỘ TỐNG</div>
              <div style="font-style:italic; font-size:0.82em;">(Ký và ghi rõ họ tên)</div>
              <div style="margin-top:30px; font-weight:bold;">............................................................</div>
            </div>
            <div class="cdss-print-sign-col">
              <div style="font-weight:bold;">BÁC SĨ ĐIỀU TRỊ / CHUYỂN TUYẾN</div>
              <div style="font-style:italic; font-size:0.82em;">(Ký và ghi rõ họ tên)</div>
              <div style="margin-top:30px; font-weight:bold;">............................................................</div>
            </div>
          </div>
        </div>
      `;
      return;
    }

    const isColloid = this.printProtocolType === 'colloid';
    const colloidMeta = DENGUE_COLLOID_METADATA[this.selectedColloidType] || DENGUE_COLLOID_METADATA.dextran40;

    // 1. Xác định tên dịch truyền chỉ định chính xác
    let indicatedFluidName = '';
    let isContraindicatedRL = false;

    if (isColloid) {
      indicatedFluidName = colloidMeta.name;
    } else {
      if (this.printFluidChoice === 'ringer_acetate') {
        indicatedFluidName = 'Ringer Acetate';
      } else if (this.printFluidChoice === 'nacl_09') {
        indicatedFluidName = 'Natri Clorid 0,9%';
      } else if (this.printFluidChoice === 'ringer_lactate') {
        indicatedFluidName = 'Ringer Lactate';
      } else {
        indicatedFluidName = plan.fluidInfo?.name || 'Ringer Lactate';
      }
      isContraindicatedRL = !!plan.fluidInfo?.isContraindicatedRL;
    }

    // 2. Tiêu đề phiếu in
    const sheetTitle = isColloid
      ? 'PHIẾU THEO DÕI TRUYỀN DỊCH CAO PHÂN TỬ (CPT) SXHD DENGUE'
      : 'PHIẾU THEO DÕI &amp; Y LỆNH TRUYỀN DỊCH TINH THỂ SXHD DENGUE';
    const sheetSubtitle = isColloid
      ? '(Phác đồ Giảm liều CPT WHO 2025 &amp; Chuyển Điện giải — Phụ lục 6–10, QĐ 3848/QĐ-BYT 08/12/2026)'
      : '(Phác đồ Bù dịch Tinh thể Nấc thang — Quyết định số 3848/QĐ-BYT ngày 08/12/2026)';

    // 3. Chuẩn bị danh sách hàng hiển thị
    interface PrintRowDisplay {
      stepIndex: number;
      durationHours: number;
      timeWindow: string;
      stageShort: string;
      fluidName: string;
      pumpRateMlH: number;
      vtbiMl: number;
      rateMlKgH: number;
      bottlesToHang: number;
      totalAtPoleMl: number;
      remainingAfterStep: number;
      hctCheckRequired: boolean;
      monitorShort: string;
    }

    const displayRows: PrintRowDisplay[] = [];

    if (isColloid) {
      colloidPlan.rows.forEach(r => {
        const stageShort = r.stageName.replace(/^Cữ\s*\d+\s*:\s*/i, '').trim();
        let monitorShort = r.monitoringNotes
          .replace(/Bù dịch cao phân tử đẳng trương\.?\s*/gi, '')
          .replace(/Bù dịch tinh thể đẳng trương\.?\s*/gi, '')
          .replace(/Đo Hct ngay kết thúc/gi, 'Đo Hct sau')
          .trim();
        if (!monitorShort) monitorShort = 'Theo dõi M, HA, CRT/PI, NT, nước tiểu';

        const rowFluidName = r.fluidKind === 'colloid'
          ? colloidMeta.shortName
          : (plan.fluidInfo?.isContraindicatedRL ? 'Ringer Acetate (Điện giải)' : 'Ringer Lactate (Điện giải)');

        displayRows.push({
          stepIndex: r.stepIndex,
          durationHours: r.durationHours,
          timeWindow: r.timeWindow,
          stageShort,
          fluidName: rowFluidName,
          pumpRateMlH: r.pumpRateMlH,
          vtbiMl: r.vtbiMl,
          rateMlKgH: r.rateMlKgH,
          bottlesToHang: r.bottlesToHang,
          totalAtPoleMl: r.totalAtPoleMl,
          remainingAfterStep: Math.max(0, r.totalAtPoleMl - r.vtbiMl),
          hctCheckRequired: !!r.hctCheckRequired,
          monitorShort
        });
      });
    } else {
      fluidRows.forEach(r => {
        const stageShort = r.stageName.replace(/^Cữ\s*\d+\s*:\s*/i, '').trim();
        let monitorShort = r.monitoringNotes
          .replace(/Bù dịch tinh thể đẳng trương\.?\s*/gi, '')
          .replace(/Đo Hct ngay kết thúc/gi, 'Đo Hct sau')
          .trim();
        if (!monitorShort) monitorShort = 'Theo dõi M, HA, CRT/PI, NT, nước tiểu';

        displayRows.push({
          stepIndex: r.stepIndex,
          durationHours: r.durationHours,
          timeWindow: r.timeWindow,
          stageShort,
          fluidName: indicatedFluidName,
          pumpRateMlH: r.pumpRateMlH,
          vtbiMl: r.totalMl,
          rateMlKgH: r.rateMlKgH,
          bottlesToHang: r.bottlesToHang,
          totalAtPoleMl: r.totalAtPoleMl,
          remainingAfterStep: Math.max(0, r.totalAtPoleMl - r.totalMl),
          hctCheckRequired: !!r.hctCheckRequired,
          monitorShort
        });
      });
    }

    // 4. Tổng kết số liệu
    const colloidScheduleVol = isColloid ? colloidPlan.rows.reduce((sum, r) => sum + r.stepVolumeMl, 0) : 0;
    const colloidScheduleDur = isColloid ? colloidPlan.rows.reduce((sum, r) => sum + r.durationHours, 0) : 0;
    const totalVol = isColloid ? colloidScheduleVol : totalVolumeMl;
    const totalDur = isColloid ? (colloidScheduleDur || 8) : totalDurationHours;
    const mlPerKg = Math.round(totalVol / weightResult.adjustedWeightKg);

    let bottlesSummary = '';
    if (isColloid) {
      const cBot = Math.ceil(colloidPlan.totalColloidVolumeMl / 500);
      const cryBot = Math.max(0, Math.ceil((colloidScheduleVol - colloidPlan.totalColloidVolumeMl) / 500));
      bottlesSummary = `${cBot} chai ${colloidMeta.shortName} (500ml) + ${cryBot} chai Điện giải (${plan.fluidInfo?.name || 'Ringer Lactate'})`;
    } else {
      const b500 = Math.ceil(totalVolumeMl / 500);
      bottlesSummary = `${b500} chai 500ml (${indicatedFluidName})`;
    }

    const isVasopressorNeeded = this.includeVasopressorInPrint ||
      patient.clinicalResponse === 'refractory_shock_cvp' ||
      branchDecision.branchType === 'refractory_shock';

    el.innerHTML = `
      <div class="cdss-print-page">
        <!-- 1. HEADER CƠ QUAN TINH GIẢN CHUẨN BỆNH VIỆN -->
        <div class="cdss-print-header">
          <div class="cdss-print-header-left">
            <div class="cdss-print-dept">KHOA CẤP CỨU / HỒI SỨC TÍCH CỰC</div>
            <div class="cdss-print-subdept">Buồng/Giường: ................ | Mã BA: ................</div>
          </div>
          <div class="cdss-print-header-center">
            <h1 class="cdss-print-main-title">${sheetTitle}</h1>
            <div class="cdss-print-sub-title">${sheetSubtitle}</div>
          </div>
          <div class="cdss-print-header-right">
            <div>Thời điểm lập: <strong>${dateFormatted}</strong></div>
            <div>Bác sĩ chỉ định: <strong>BS. ........................</strong></div>
          </div>
        </div>

        <!-- 2. THÔNG TIN BỆNH NHÂN & DỊCH CHỈ ĐỊNH TINH GỌN -->
        <div class="cdss-print-patient-box">
          <div class="cdss-print-row">
            <span>Họ và tên người bệnh: <strong>...........................................................................</strong></span>
            <span>Tuổi: <strong>${patient.ageYears} tuổi</strong></span>
            <span>Giới: <strong>${genderText}</strong></span>
            <span>Cân thực: <strong>${weightResult.actualWeightKg} kg</strong></span>
            <span class="cdss-print-weight-highlight">
              CÂN TÍNH DỊCH (PL 11): <strong>${weightResult.adjustedWeightKg} kg</strong>
              ${weightResult.isObese ? '<em style="font-size:0.8em; color:#b91c1c;">(ĐÃ HIỆU CHỈNH)</em>' : ''}
            </span>
          </div>

          <div class="cdss-print-row" style="margin-top: 4px; padding-top: 3px; border-top: 1px dashed #cbd5e1;">
            <span>Chẩn đoán: <strong style="text-transform:uppercase;">${severityText}</strong></span>
            <span>Tưới máu / POCUS: <strong>${perfusionSummary}</strong></span>
            <span>
              Dịch chỉ định: <strong style="font-size:1.02em; text-transform:uppercase; color:#0369a1;">${indicatedFluidName}</strong>
              ${isContraindicatedRL ? '<span style="color:#b91c1c; font-weight:700; font-size:0.82em; margin-left:4px;">(TRÁNH RL DO TỔN THƯƠNG GAN)</span>' : ''}
            </span>
          </div>
        </div>

        <!-- 3. BẢNG CỌC DỊCH 5 CỘT CHUẨN LÂM SÀNG -->
        <table class="cdss-print-table">
          <thead>
            <tr>
              <th style="width: 17%;">CỮ TRUYỀN &amp; GIỜ</th>
              <th style="width: 20%;">LOẠI DỊCH TRUYỀN</th>
              <th style="width: 25%;">CÀI MÁY TRUYỀN DỊCH</th>
              <th style="width: 21%;">TREO DỊCH TẠI CỌC</th>
              <th style="width: 17%;">THEO DÕI &amp; ĐD KÝ</th>
            </tr>
          </thead>
          <tbody>
            ${displayRows.map(r => `
              <tr>
                <td style="text-align: center;">
                  <div style="font-weight: 800; font-size: 1.05em;">Cữ ${r.stepIndex} <span style="font-size:0.85em; font-weight:600;">(${r.durationHours}h)</span></div>
                  <div style="font-weight: 700; margin: 2px 0; font-size: 0.95em;">${r.timeWindow}</div>
                  <div style="font-size: 0.78em; color: #444;">${r.stageShort}</div>
                </td>
                <td>
                  <div style="font-weight: 800; font-size: 0.98em; color: #0f172a;">${r.fluidName}</div>
                  <div style="font-size: 0.76em; color: #555; margin-top: 1px;">Quy cách: Chai 500ml</div>
                </td>
                <td>
                  <div>TỐC ĐỘ CÀI MÁY: <strong style="font-size: 1.15em; color: #0284c7;">${r.pumpRateMlH} ml/h</strong></div>
                  <div style="font-size: 0.88em; margin-top: 1px;">THỂ TÍCH (VTBI): <strong>${r.vtbiMl.toLocaleString('vi-VN')} ml</strong> / ${r.durationHours}h</div>
                  <div style="font-size: 0.76em; color: #555; margin-top: 1px;">Phác đồ: ${r.rateMlKgH} ml/kg/h</div>
                </td>
                <td>
                  <div style="font-weight: 700; font-size: 0.92em;">
                    ${r.bottlesToHang > 0 ? `Treo thêm: +${r.bottlesToHang} chai 500ml` : 'Dùng dịch sẵn có'}
                  </div>
                  <div style="font-size: 0.82em; margin-top: 1px;">
                    Tổng tại cọc: <strong>${r.totalAtPoleMl.toLocaleString('vi-VN')} ml</strong>
                  </div>
                  ${r.remainingAfterStep > 0 ? `
                    <div style="font-size: 0.76em; color: #555;">(Dư sau cữ: ${r.remainingAfterStep} ml)</div>
                  ` : ''}
                </td>
                <td>
                  ${r.hctCheckRequired ? `
                    <div style="font-weight: 800; color: #b91c1c; font-size: 0.84em; margin-bottom: 2px;">
                      [!] ĐO LẠI HCT (${r.durationHours}h)
                    </div>
                  ` : ''}
                  <div style="font-size: 0.78em; color: #444; line-height: 1.25;">${r.monitorShort}</div>
                  <div style="font-size: 0.76em; color: #555; margin-top: 4px;">ĐD Ký: ............</div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <!-- 4. DẢI TỔNG KẾT DỊCH -->
        <div class="cdss-print-summary-strip">
          <span>Tổng lượng dịch: <strong>${totalVol.toLocaleString('vi-VN')} ml</strong> (~<strong>${mlPerKg} ml/kg</strong>)</span>
          <span>Thời gian dự kiến: <strong>${totalDur} giờ</strong> (${displayRows.length} cữ)</span>
          <span>Dự trù số chai: <strong>${bottlesSummary}</strong></span>
        </div>

        <!-- 5. PHÁC ĐỒ VẬN MẠCH BƠM TIÊM ĐIỆN 50ML (QĐ 3848/QĐ-BYT 2026) -->
        ${isVasopressorNeeded ? `
          <div class="cdss-print-vaso-box">
            <div style="font-weight: bold; text-transform: uppercase; font-size: 0.85em; margin-bottom: 2px; border-bottom: 1px dotted #666; padding-bottom: 2px;">
              PHÁC ĐỒ VẬN MẠCH BƠM TIÊM ĐIỆN 50ML — QĐ 3848/QĐ-BYT 2026 (ÁP DỤNG KHI CVP &gt; 15 cmH₂O / POCUS DƯ DỊCH)
            </div>
            <div style="font-size: 8.4pt; line-height: 1.38; margin-top: 3px;">
              <div><strong>&bull; Adrenalin (Còn sốc / sốc lạnh):</strong> Pha <strong>${adr.totalMg} mg</strong> (0,3 &times; ${adr.patientWeightKg}kg) vừa đủ 50ml Glucose 5%. Liều: <strong>${adr.standardDoseRange}</strong> (Tốc độ bơm: <strong>${adr.recommendedPumpRateMlH}</strong>; 1 ml/h = 0,1 µg/kg/p).</div>
              <div><strong>&bull; Noradrenalin (Giảm kháng lực mạch):</strong> Pha <strong>${n.totalMg} mg</strong> (0,3 &times; ${n.patientWeightKg}kg) vừa đủ 50ml Glucose 5%. Liều: <strong>${n.standardDoseRange}</strong> (Tốc độ bơm: <strong>${n.recommendedPumpRateMlH}</strong>; 1 ml/h = 0,1 µg/kg/p).</div>
              <div><strong>&bull; Dobutamin (Quá tải / Phù phổi / Giảm co bóp):</strong> Pha <strong>${dob.totalMg} mg</strong> (3 &times; ${dob.patientWeightKg}kg) vừa đủ 50ml Glucose 5%. Liều: <strong>${dob.standardDoseRange}</strong> (Tốc độ bơm: <strong>${dob.recommendedPumpRateMlH}</strong>; 1 ml/h = 1 µg/kg/p).</div>
              <div style="font-size: 7.8pt; color: #444; margin-top: 2px;">
                <em>* Nếu CVP 10–15 cmH₂O (không quá tải): làm PLR hoặc Test CPT 5 ml/kg/30p; chỉ bù tiếp nếu CO/VTI hoặc PI tăng &ge; 10%.</em>
              </div>
            </div>
          </div>
        ` : ''}

        <!-- 6. LƯU Ý ĐIỀU DƯỠNG AN TOÀN -->
        <div class="cdss-print-safety-notes">
          <strong>Lưu ý điều dưỡng an toàn (QĐ 3848/QĐ-BYT 08/12/2026):</strong>
          (1) Đánh giá độ ấm chi, CRT (&lt; 2s) hoặc chỉ số PI (&gt; 1,4%), mạch, HA, SpO₂ và đo lại Hct tại giường trước mỗi lần thay đổi tốc độ dịch.
          (2) Đích nước tiểu &ge; 0,5 – 1 ml/kg/giờ. Báo Bác sĩ ngay và NGƯNG DỊCH nếu xuất hiện quá tải tuần hoàn hoặc dọa phù phổi cấp.
          (3) Ngưng truyền dịch tĩnh mạch khi lâm sàng và Hct ổn định (thường 24 giờ sau khi hết sốc, giai đoạn hồi phục sau N6–7).
        </div>

        <!-- 7. CHỮ KÝ XÁC NHẬN Y LỆNH -->
        <div class="cdss-print-signatures">
          <div class="cdss-print-sign-col">
            <div style="font-weight: bold;">ĐIỀU DƯỠNG THEO DÕI</div>
            <div style="font-style: italic; font-size: 0.82em;">(Ký và ghi rõ họ tên)</div>
            <div style="margin-top: 30px; font-weight: bold;">............................................................</div>
          </div>
          <div class="cdss-print-sign-col">
            <div style="font-weight: bold;">BÁC SĨ CHỈ ĐỊNH Y LỆNH</div>
            <div style="font-style: italic; font-size: 0.82em;">(Ký và ghi rõ họ tên)</div>
            <div style="margin-top: 30px; font-weight: bold;">............................................................</div>
          </div>
        </div>
      </div>
    `;
  }

  private copyReferralSummary(): void {
    if (!this.currentPlan) return;
    this.copyToClipboard(
      this.buildDynamicReferralSummaryText(this.currentPlan),
      'Đã sao chép Mẫu Giấy Tóm Tắt Điều Trị Chuyển Tuyến (Phụ lục 15 — QĐ 3848)!'
    );
  }

  private copyHandoverReport(): void {
    if (!this.currentPlan) return;
    const p = this.currentPlan;
    const perfusionLine = [
      p.patient.crtSeconds !== undefined ? `CRT: ${p.patient.crtSeconds}s` : null,
      p.patient.perfusionIndex !== undefined ? `PI: ${p.patient.perfusionIndex}% (${p.piInterpretation?.label || ''})` : null,
      p.pocusInterpretation.status !== 'unknown' ? `POCUS IVC: ${p.pocusInterpretation.label}` : null
    ].filter(Boolean).join(' | ');

    const text = [
      `BÁO CÁO GIAO BAN DỊCH TRUYỀN SXHD DENGUE (QĐ 3848/QĐ-BYT 08/12/2026)`,
      `- Bệnh nhân: ${p.patient.ageYears} tuổi (${p.patient.gender === 'male' ? 'Nam' : 'Nữ'}) | Nặng thực tế: ${p.weightResult.actualWeightKg} kg`,
      `- Cân tính dịch (Phụ lục 11): ${p.weightResult.adjustedWeightKg} kg ${p.weightResult.isObese ? '(ĐÃ HIỆU CHỈNH)' : ''}`,
      `- Phân độ: ${p.patient.severity === 'warning_signs' ? 'SXHD có dấu hiệu cảnh báo' : p.patient.severity === 'shock' ? 'Sốc SXHD' : 'Sốc SXHD nặng'}`,
      perfusionLine ? `- Tưới máu / POCUS: ${perfusionLine}` : null,
      `- Đánh giá đáp ứng: ${p.branchDecision.title}`,
      `- Hướng xử trí: ${p.branchDecision.recommendedFluid}`,
      `- Kế hoạch cọc dịch:`,
      ...p.fluidRows.map(r => `  + Cữ ${r.stepIndex} (${r.timeWindow}): Cài máy ${r.pumpRateMlH} ml/h (VTBI: ${r.totalMl} ml, KVO: ${r.kvoRateMlH} ml/h) | Phác đồ: ${r.rateMlKgH} ml/kg/h (${r.dropsPerMin} giọt/phút) | Treo thêm: ${r.bottlesToHang} chai | Tại cọc: ${r.totalAtPoleMl} ml`),
      `- Tổng dịch: ${p.totalVolumeMl} ml trong ${p.totalDurationHours} giờ.`,
      `- Lưu ý theo dõi: Độ ấm chi, CRT/PI, SpO2, nước tiểu >= 0,5-1 ml/kg/h, đo lại Hct trước khi giảm tốc độ dịch.`
    ].filter(Boolean).join('\n');

    this.copyToClipboard(text, 'Đã sao chép bảng bàn giao cọc dịch (QĐ 3848) vào bộ nhớ tạm!');
  }

  private copySoapPlan(): void {
    if (!this.currentPlan) return;
    this.copyToClipboard(
      this.currentPlan.soapExportText,
      'Đã sao chép Kế hoạch SOAP Plan QĐ 3848 (Bệnh Án / DocSpace)!'
    );
  }

  private copyToClipboard(text: string, successMsg: string): void {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        this.showToast(successMsg);
      }).catch(() => {
        this.fallbackCopyText(text, successMsg);
      });
    } else {
      this.fallbackCopyText(text, successMsg);
    }
  }

  private fallbackCopyText(text: string, successMsg: string): void {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    textArea.style.top = '0';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      this.showToast(successMsg);
    } catch (err) {
      this.showToast('Không thể sao chép y lệnh, vui lòng thử lại!');
    }
    document.body.removeChild(textArea);
  }

  private showToast(msg: string): void {
    const toast = document.getElementById('cdss-toast');
    const toastText = document.getElementById('cdss-toast-text');
    if (!toast || !toastText) return;

    toastText.textContent = msg;
    toast.classList.add('visible');

    setTimeout(() => {
      toast.classList.remove('visible');
    }, 3200);
  }
}

// Global window registration for fallback environments
if (typeof window !== 'undefined') {
  (window as any).DengueCDSSController = DengueCDSSController;
}
