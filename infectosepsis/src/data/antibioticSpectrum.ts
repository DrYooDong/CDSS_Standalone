export type SpectrumLevel = '+++' | '++' | '+' | '+/-' | '0';

export const SPECTRUM_LEVEL_RANK: Record<SpectrumLevel, number> = {
  '+++': 4,
  '++': 3,
  '+': 2,
  '+/-': 1,
  '0': 0
};

export interface SpectrumCell {
  level: SpectrumLevel;
  note?: string;
  /** Highlight critical clinical gap (e.g. bold **0** or intrinsic resistance) */
  emphasis?: boolean;
}

export type SpectrumColumnGroup =
  | 'gram_pos'
  | 'gram_neg'
  | 'anaerobe'
  | 'atypical'
  | 'ambler_a'
  | 'ambler_b'
  | 'ambler_c'
  | 'ambler_d';

export interface SpectrumColumn {
  id: string;
  label: string;
  subLabel?: string;
  group?: SpectrumColumnGroup;
}

export type DrugClassCategory =
  | 'beta_lactam'
  | 'gram_pos_agent'
  | 'gram_neg_mdr'
  | 'broad_atypical'
  | 'anaerobe_agent';

export interface SpectrumRow {
  id: string;
  name: string;
  representatives?: string;
  classCategory?: DrugClassCategory;
  cells: Record<string, SpectrumCell>;
  clinicalNote?: string;
  /** Extra search terms / Vietnamese aliases */
  keywords?: string[];
  /** Matching drug IDs from src/data/antibiotics.ts for 1-click dosing lookup */
  linkedDrugIds?: string[];
}

export type SpectrumTableId =
  | 'overview'
  | 'mdr_ambler'
  | 'beta_lactam'
  | 'gram_pos'
  | 'gram_neg'
  | 'anaerobe_atypical';

export interface SpectrumTableDef {
  id: SpectrumTableId;
  tabLabelVi: string;
  tabLabelEn: string;
  titleVi: string;
  titleEn: string;
  subtitleVi: string;
  subtitleEn: string;
  hasClinicalNoteCol?: boolean;
  hasClassFilter?: boolean;
  columns: SpectrumColumn[];
  rows: SpectrumRow[];
}

export interface PathogenDrugChip {
  label: string;
  note?: string;
  /** Matching ID from src/data/antibiotics.ts if available */
  drugId?: string;
}

export type PathogenGuideCategory = 'gram_pos' | 'gram_neg' | 'mdr' | 'anaerobe_atypical';

export interface PathogenGuideItem {
  id: string;
  name: string;
  subtitle?: string;
  category: PathogenGuideCategory;
  keywords?: string[];
  firstLine: PathogenDrugChip[];
  alternative: PathogenDrugChip[];
  intrinsicResistance: string[];
  clinicalPearlVi?: string;
  clinicalPearlEn?: string;
}

export interface SpectrumGapRule {
  id: number;
  titleVi: string;
  titleEn: string;
  tag: string;
  accent: 'rose' | 'amber' | 'sky' | 'purple' | 'teal' | 'orange' | 'indigo';
  summaryVi: string;
  summaryEn: string;
  highlights: string[];
}

export interface QuickSpectrumPreset {
  id: string;
  labelVi: string;
  labelEn: string;
  badge: string;
  targetTab: SpectrumTableId;
  colIds: string[];
  minLevel: '+++' | '++' | '+';
  matchMode: 'and' | 'or';
  accent: 'rose' | 'teal' | 'amber' | 'indigo' | 'purple' | 'sky';
}

export const DRUG_CLASS_CATEGORIES: {
  id: DrugClassCategory;
  labelVi: string;
  labelEn: string;
}[] = [
  { id: 'beta_lactam', labelVi: 'β-Lactam', labelEn: 'β-Lactams' },
  { id: 'gram_pos_agent', labelVi: 'Kháng Gram (+)', labelEn: 'Anti-Gram(+)' },
  { id: 'gram_neg_mdr', labelVi: 'Gram (-) / MDR', labelEn: 'Gram(-) / MDR' },
  { id: 'broad_atypical', labelVi: 'Phổ rộng / KĐH', labelEn: 'Broad / Atypical' },
  { id: 'anaerobe_agent', labelVi: 'Kỵ khí', labelEn: 'Anaerobic' }
];

export const SPECTRUM_LEGEND: {
  level: SpectrumLevel;
  labelVi: string;
  labelEn: string;
  descVi: string;
}[] = [
  {
    level: '+++',
    labelVi: 'Mạnh / Ưu tiên hàng đầu',
    labelEn: 'First-line / Strong activity',
    descVi: 'Có hoạt tính nhạy cảm cao, thường được ưu tiên chỉ định lâm sàng.'
  },
  {
    level: '++',
    labelVi: 'Trung bình / Thay thế tin cậy',
    labelEn: 'Good activity / Reliable alternative',
    descVi: 'Có hiệu quả đối với đa số chủng hoặc là lựa chọn thay thế.'
  },
  {
    level: '+',
    labelVi: 'Hạn chế / Một số chủng',
    labelEn: 'Limited / Strain-dependent',
    descVi: 'Hoạt tính yếu, chỉ hiệu quả trên một số chủng nhạy cảm hoặc cần phối hợp.'
  },
  {
    level: '+/-',
    labelVi: 'Đề kháng cao / Không ổn định',
    labelEn: 'High resistance / Variable',
    descVi: 'Tỷ lệ đề kháng cao hoặc chỉ nhạy khi chưa có cơ chế kháng đặc hiệu.'
  },
  {
    level: '0',
    labelVi: 'Không hoạt tính / Kháng tự nhiên',
    labelEn: 'No activity / Intrinsic resistance',
    descVi: 'Không có hiệu quả lâm sàng hoặc vi khuẩn đề kháng tự nhiên.'
  }
];

export const SPECTRUM_QUADRILATERAL = [
  {
    id: 'gram_pos',
    titleVi: 'Gram dương hiếu khí',
    titleEn: 'Aerobic Gram-Positive',
    examples: 'MSSA, MRSA, S. pneumoniae, Enterococcus (VRE), Listeria',
    colorClass: 'bg-indigo-50 border-indigo-200 text-indigo-800'
  },
  {
    id: 'gram_neg',
    titleVi: 'Gram âm hiếu khí',
    titleEn: 'Aerobic Gram-Negative',
    examples: 'Enterobacterales, ESBL, AmpC, CRE (KPC/NDM/OXA-48), P. aeruginosa, CRAB',
    colorClass: 'bg-rose-50 border-rose-200 text-rose-800'
  },
  {
    id: 'anaerobe',
    titleVi: 'Vi khuẩn kỵ khí (Anaerobes)',
    titleEn: 'Anaerobes',
    examples: 'B. fragilis, Prevotella, Fusobacterium, Peptostreptococcus, C. difficile',
    colorClass: 'bg-amber-50 border-amber-200 text-amber-800'
  },
  {
    id: 'atypical',
    titleVi: 'Vi khuẩn không điển hình (Atypicals)',
    titleEn: 'Atypicals',
    examples: 'Mycoplasma pneumoniae, Chlamydia pneumoniae, Legionella pneumophila',
    colorClass: 'bg-teal-50 border-teal-200 text-teal-800'
  }
];

export const QUICK_SPECTRUM_PRESETS: QuickSpectrumPreset[] = [
  {
    id: 'preset-mrsa',
    labelVi: 'Phủ MRSA',
    labelEn: 'Cover MRSA',
    badge: 'Gram+',
    targetTab: 'gram_pos',
    colIds: ['mrsa'],
    minLevel: '++',
    matchMode: 'and',
    accent: 'indigo'
  },
  {
    id: 'preset-pa',
    labelVi: 'Phủ Pseudomonas',
    labelEn: 'Anti-Pseudomonal',
    badge: 'PA',
    targetTab: 'overview',
    colIds: ['pa'],
    minLevel: '+++',
    matchMode: 'and',
    accent: 'rose'
  },
  {
    id: 'preset-anaerobe',
    labelVi: 'Phủ Kỵ khí',
    labelEn: 'Anaerobic',
    badge: 'B. fragilis',
    targetTab: 'overview',
    colIds: ['anaerobe'],
    minLevel: '++',
    matchMode: 'and',
    accent: 'amber'
  },
  {
    id: 'preset-pa-anaerobe',
    labelVi: 'Phủ PA + Kỵ khí',
    labelEn: 'PA + Anaerobes',
    badge: 'Giao phổ',
    targetTab: 'overview',
    colIds: ['pa', 'anaerobe'],
    minLevel: '++',
    matchMode: 'and',
    accent: 'teal'
  },
  {
    id: 'preset-atypical',
    labelVi: 'Phủ Không điển hình',
    labelEn: 'Atypicals',
    badge: 'CAP',
    targetTab: 'overview',
    colIds: ['atypical'],
    minLevel: '+++',
    matchMode: 'and',
    accent: 'sky'
  },
  {
    id: 'preset-esbl',
    labelVi: 'Phủ ESBL',
    labelEn: 'ESBL',
    badge: 'Ambler A',
    targetTab: 'gram_neg',
    colIds: ['esbl'],
    minLevel: '+++',
    matchMode: 'and',
    accent: 'purple'
  },
  {
    id: 'preset-mbl',
    labelVi: 'CRE sinh MBL/NDM',
    labelEn: 'MBL / NDM CRE',
    badge: 'Ambler B',
    targetTab: 'mdr_ambler',
    colIds: ['mbl'],
    minLevel: '+++',
    matchMode: 'and',
    accent: 'rose'
  },
  {
    id: 'preset-kpc-oxa',
    labelVi: 'CRE KPC / OXA-48',
    labelEn: 'KPC / OXA-48',
    badge: 'Ambler A/D',
    targetTab: 'mdr_ambler',
    colIds: ['kpc', 'oxa48'],
    minLevel: '+++',
    matchMode: 'and',
    accent: 'purple'
  },
  {
    id: 'preset-crab',
    labelVi: 'Phủ CRAB',
    labelEn: 'Cover CRAB',
    badge: 'A. baumannii',
    targetTab: 'gram_neg',
    colIds: ['ab'],
    minLevel: '++',
    matchMode: 'and',
    accent: 'rose'
  },
  {
    id: 'preset-vre',
    labelVi: 'Phủ VRE',
    labelEn: 'Cover VRE',
    badge: 'E. faecium',
    targetTab: 'gram_pos',
    colIds: ['efaecium'],
    minLevel: '+++',
    matchMode: 'and',
    accent: 'indigo'
  }
];

const c = (level: SpectrumLevel, note?: string, emphasis?: boolean): SpectrumCell => ({
  level,
  ...(note ? { note } : {}),
  ...(emphasis ? { emphasis } : {})
});

export const SPECTRUM_TABLES: SpectrumTableDef[] = [
  /* ============================================================================
   * BẢNG 1 (pho-ks.md): TỔNG QUAN PHỔ TÁC ĐỘNG 24 NHÓM KHÁNG SINH PHỔ BIẾN
   * ============================================================================ */
  {
    id: 'overview',
    tabLabelVi: 'Tổng Quan 24 Nhóm',
    tabLabelEn: 'Overview (24 Classes)',
    titleVi: 'Bảng 1: Tổng Quan Phổ Tác Động Theo 24 Nhóm Kháng Sinh Phổ Biến',
    titleEn: 'Table 1: Comprehensive Spectrum Overview Across 24 Major Antibiotic Classes',
    subtitleVi:
      'Đối chiếu nhanh toàn bộ các nhóm kháng sinh từ β-lactam đến Glycopeptide, Aminoglycoside, Fluoroquinolone, Polymyxin, Fosfomycin trên 7 trục vi sinh cốt lõi.',
    subtitleEn:
      'Quick side-by-side comparison of all 24 major antibiotic classes across 7 core clinical pathogen axes.',
    hasClassFilter: true,
    columns: [
      { id: 'gram_pos', label: 'Gram (+) Hiếu Khí', subLabel: 'MSSA, Strep', group: 'gram_pos' },
      { id: 'gram_neg', label: 'Gram (-) Hiếu Khí', subLabel: 'Enterobacterales', group: 'gram_neg' },
      { id: 'pa', label: 'P. aeruginosa', subLabel: 'Trực khuẩn mủ xanh', group: 'gram_neg' },
      { id: 'anaerobe', label: 'Vi Khuẩn Kỵ Khí', subLabel: 'B. fragilis, Clostridium', group: 'anaerobe' },
      { id: 'atypical', label: 'Không Điển Hình', subLabel: 'Mycoplasma, Legionella', group: 'atypical' },
      { id: 'mrsa_vre', label: 'MRSA / VRE', subLabel: 'Gram (+) đa kháng', group: 'gram_pos' },
      { id: 'mdr_gn', label: 'ESBL / CRE / CRAB', subLabel: 'Gram (-) đa kháng', group: 'gram_neg' }
    ],
    rows: [
      {
        id: 'ov-pen-nat',
        name: 'Penicillin Tự Nhiên',
        representatives: 'Penicillin G, Penicillin V',
        classCategory: 'beta_lactam',
        keywords: ['penicillin', 'giang mai', 'lien cau', 'strep'],
        clinicalNote: 'Nhạy tốt với liên cầu (Strep) và kỵ khí trên cơ hoành; hầu hết S. aureus tiết penicillinase đã kháng.',
        cells: {
          gram_pos: c('++', 'trừ S. aureus'),
          gram_neg: c('+', 'N. meningitidis'),
          pa: c('0'),
          anaerobe: c('++', 'trừ B. fragilis'),
          atypical: c('0'),
          mrsa_vre: c('0'),
          mdr_gn: c('0')
        }
      },
      {
        id: 'ov-pen-staph',
        name: 'Penicillin Kháng Tụ Cầu',
        representatives: 'Oxacillin, Nafcillin, Cloxacillin',
        classCategory: 'beta_lactam',
        keywords: ['antistaphylococcal', 'mssa', 'tu cau'],
        clinicalNote: 'Lựa chọn đầu tay kinh điển cho nhiễm trùng nặng do MSSA (nhiễm khuẩn huyết, viêm nội tâm mạc).',
        cells: {
          gram_pos: c('+++', 'MSSA'),
          gram_neg: c('0'),
          pa: c('0'),
          anaerobe: c('0'),
          atypical: c('0'),
          mrsa_vre: c('0'),
          mdr_gn: c('0')
        }
      },
      {
        id: 'ov-aminopen',
        name: 'Aminopenicillin',
        representatives: 'Ampicillin, Amoxicillin',
        classCategory: 'beta_lactam',
        keywords: ['listeria', 'enterococcus', 'e. faecalis'],
        clinicalNote: 'Ưu tiên hàng đầu cho Listeria monocytogenes và Enterococcus faecalis nhạy ampicillin.',
        cells: {
          gram_pos: c('++', 'Listeria, Enterococcus'),
          gram_neg: c('+', 'E. coli, H. flu'),
          pa: c('0'),
          anaerobe: c('+'),
          atypical: c('0'),
          mrsa_vre: c('0'),
          mdr_gn: c('0')
        }
      },
      {
        id: 'ov-ext-pen',
        name: 'Penicillin Phổ Mở Rộng',
        representatives: 'Piperacillin',
        classCategory: 'beta_lactam',
        keywords: ['ureidopenicillin', 'antipseudomonal'],
        clinicalNote: 'Thường được dùng kết hợp chất ức chế β-lactamase (Tazobactam) để bảo vệ phổ trên MSSA, Gram âm và kỵ khí.',
        cells: {
          gram_pos: c('++'),
          gram_neg: c('++'),
          pa: c('++'),
          anaerobe: c('+'),
          atypical: c('0'),
          mrsa_vre: c('0'),
          mdr_gn: c('0')
        }
      },
      {
        id: 'ov-pen-bli',
        name: 'Penicillin + Chất Ức Chế β-lactamase',
        representatives: 'Amox/Clav, Amp/Sul, Pip/Taz',
        classCategory: 'beta_lactam',
        linkedDrugIds: ['amox_clav', 'ampicillin_sulbactam', 'piperacillin_tazo'],
        keywords: ['augmentin', 'unasyn', 'tazocin', 'sulbactam', 'clavulanic', 'tazobactam', 'acinetobacter'],
        clinicalNote: 'Chỉ Pip/Taz diệt được P. aeruginosa. Riêng Sulbactam (trong Amp/Sul liều cao) có hoạt tính nội tại trên A. baumannii.',
        cells: {
          gram_pos: c('+++', 'MSSA'),
          gram_neg: c('+++'),
          pa: c('+++', 'chỉ Pip/Taz'),
          anaerobe: c('+++'),
          atypical: c('0'),
          mrsa_vre: c('0'),
          mdr_gn: c('0', 'Amp/Sul có hoạt tính trên A. baumannii')
        }
      },
      {
        id: 'ov-ceph1',
        name: 'Cephalosporin TH1',
        representatives: 'Cefazolin, Cephalexin',
        classCategory: 'beta_lactam',
        linkedDrugIds: ['cefazolin'],
        keywords: ['cepha 1', 'mssa', 'du phong phau thuat', 'pebk'],
        clinicalNote: 'Rất mạnh trên MSSA và liên cầu; dự phòng phẫu thuật chuẩn. Không qua hàng rào máu não.',
        cells: {
          gram_pos: c('+++', 'MSSA'),
          gram_neg: c('+', 'E. coli, Proteus'),
          pa: c('0'),
          anaerobe: c('0'),
          atypical: c('0'),
          mrsa_vre: c('0'),
          mdr_gn: c('0')
        }
      },
      {
        id: 'ov-ceph2',
        name: 'Cephalosporin TH2 / Cephamycin',
        representatives: 'Cefuroxime, Cefotiam / Cefoxitin',
        classCategory: 'beta_lactam',
        linkedDrugIds: ['cefuroxim', 'cefoxitin', 'cefotiam'],
        keywords: ['cepha 2', 'cephamycin', 'cefotetan', 'ky khi'],
        clinicalNote: 'Mở rộng hơn trên Gram âm (H. influenzae, Enterobacterales); riêng nhóm Cephamycin (Cefoxitin/Cefotetan) phủ kỵ khí B. fragilis.',
        cells: {
          gram_pos: c('++'),
          gram_neg: c('++'),
          pa: c('0'),
          anaerobe: c('++', 'chỉ Cefoxitin/Cefotetan'),
          atypical: c('0'),
          mrsa_vre: c('0'),
          mdr_gn: c('0')
        }
      },
      {
        id: 'ov-ceph3',
        name: 'Cephalosporin TH3',
        representatives: 'Ceftriaxone, Cefotaxime, Ceftazidime, Cefoperazone/Sulbactam',
        classCategory: 'beta_lactam',
        linkedDrugIds: ['ceftriaxon', 'cefotaxim', 'ceftazidim', 'cefo_sulbactam_11', 'cefo_sulbactam_21'],
        keywords: ['cepha 3', 'rocephin', 'claforan', 'fortum', 'sulperazon', 'viem mang nao', 'phe cau'],
        clinicalNote: 'Ceftriaxone/Cefotaxime rất mạnh trên phế cầu & Gram âm cộng đồng nhưng KHÔNG diệt P. aeruginosa. Chỉ Ceftazidime (và Cefoperazone) diệt PA.',
        cells: {
          gram_pos: c('++', 'S. pneumoniae'),
          gram_neg: c('+++'),
          pa: c('+++', 'chỉ Ceftazidime'),
          anaerobe: c('+', 'yếu / không đáng tin'),
          atypical: c('0'),
          mrsa_vre: c('0'),
          mdr_gn: c('0')
        }
      },
      {
        id: 'ov-ceph4',
        name: 'Cephalosporin TH4',
        representatives: 'Cefepime',
        classCategory: 'beta_lactam',
        linkedDrugIds: ['cefepim'],
        keywords: ['cepha 4', 'maxipime', 'ampc', 'sot giam bach cau hat'],
        clinicalNote: 'Giữ hoạt tính tốt trên cả Gram (+) (MSSA, Strep), Gram (-) kể cả AmpC cảm ứng và P. aeruginosa. Không phủ kỵ khí ruột.',
        cells: {
          gram_pos: c('++', 'MSSA, Strep'),
          gram_neg: c('+++', 'bao gồm AmpC'),
          pa: c('+++'),
          anaerobe: c('0', undefined, true),
          atypical: c('0'),
          mrsa_vre: c('0'),
          mdr_gn: c('0')
        }
      },
      {
        id: 'ov-ceph5',
        name: 'Cephalosporin TH5 / Anti-MRSA',
        representatives: 'Ceftaroline',
        classCategory: 'beta_lactam',
        keywords: ['cepha 5', 'zinforo', 'teflaro', 'pbp2a', 'mrsa'],
        clinicalNote: 'Cephalosporin duy nhất diệt được MRSA nhờ gắn ái lực cao PBP2a; KHÔNG có hoạt tính trên P. aeruginosa hay ESBL.',
        cells: {
          gram_pos: c('+++', 'MRSA'),
          gram_neg: c('++'),
          pa: c('0', undefined, true),
          anaerobe: c('0'),
          atypical: c('0'),
          mrsa_vre: c('+++', 'MRSA'),
          mdr_gn: c('0')
        }
      },
      {
        id: 'ov-carba-classic',
        name: 'Carbapenem Cổ Điển',
        representatives: 'Imipenem, Meropenem, Doripenem',
        classCategory: 'beta_lactam',
        linkedDrugIds: ['meropenem', 'imipenem', 'doripenem'],
        keywords: ['meronem', 'tienam', 'doribax', 'esbl', 'ampc', 'pho rong'],
        clinicalNote: 'Phổ cực rộng: Gram (+), Gram (-) bao gồm ESBL/AmpC, P. aeruginosa và Kỵ khí. Không phủ MRSA, VRE, CRE, CRAB, không điển hình.',
        cells: {
          gram_pos: c('+++', 'MSSA'),
          gram_neg: c('+++', 'bao gồm ESBL'),
          pa: c('+++'),
          anaerobe: c('+++'),
          atypical: c('0'),
          mrsa_vre: c('0'),
          mdr_gn: c('+++', 'chỉ ESBL/AmpC, kháng CRE/CRAB')
        }
      },
      {
        id: 'ov-ertapenem',
        name: 'Carbapenem Không Antipseudomonal',
        representatives: 'Ertapenem',
        classCategory: 'beta_lactam',
        linkedDrugIds: ['ertapenem'],
        keywords: ['invanz', 'nhom 1', 'esbl', 'pea'],
        clinicalNote: 'Lựa chọn hạ bậc lý tưởng cho ESBL & kỵ khí (1 lần/ngày). Lỗ hổng "PEA": KHÔNG diệt Pseudomonas, Enterococcus, Acinetobacter.',
        cells: {
          gram_pos: c('++'),
          gram_neg: c('+++', 'ESBL'),
          pa: c('0', 'Kháng tự nhiên', true),
          anaerobe: c('+++'),
          atypical: c('0'),
          mrsa_vre: c('0'),
          mdr_gn: c('++', 'ESBL')
        }
      },
      {
        id: 'ov-monobactam',
        name: 'Monobactam',
        representatives: 'Aztreonam',
        classCategory: 'beta_lactam',
        linkedDrugIds: ['aztreonam'],
        keywords: ['mbl', 'ndm', 'di ung beta lactam'],
        clinicalNote: 'Chỉ diệt Gram (-) hiếu khí (kể cả P. aeruginosa). Bền vững với men MBL/NDM nên phối hợp CAZ-AVI điều trị CRE sinh MBL.',
        cells: {
          gram_pos: c('0', undefined, true),
          gram_neg: c('+++'),
          pa: c('+++'),
          anaerobe: c('0', undefined, true),
          atypical: c('0'),
          mrsa_vre: c('0'),
          mdr_gn: c('+', 'không bị thủy phân bởi MBL')
        }
      },
      {
        id: 'ov-glycopeptide',
        name: 'Glycopeptide',
        representatives: 'Vancomycin, Teicoplanin',
        classCategory: 'gram_pos_agent',
        linkedDrugIds: ['vancomycin', 'teicoplanin'],
        keywords: ['vanco', 'targocid', 'mrsa', 'c diff', 'clostridium'],
        clinicalNote: 'Nền tảng điều trị MRSA xâm lấn (cần theo dõi AUC/MIC). Đường uống không hấp thu là thuốc đầu tay cho viêm đại tràng C. difficile.',
        cells: {
          gram_pos: c('+++'),
          gram_neg: c('0'),
          pa: c('0'),
          anaerobe: c('++', 'C. difficile đường uống'),
          atypical: c('0'),
          mrsa_vre: c('+++', 'MRSA'),
          mdr_gn: c('0')
        }
      },
      {
        id: 'ov-lipopeptide',
        name: 'Lipopeptide',
        representatives: 'Daptomycin',
        classCategory: 'gram_pos_agent',
        linkedDrugIds: ['daptomycin'],
        keywords: ['cubicin', 'mrsa', 'vre', 'surfactant', 'viem noi tam mac'],
        clinicalNote: 'Diệt khuẩn mạnh MRSA & VRE (ưu tiên nhiễm khuẩn huyết, viêm nội tâm mạc). KHÔNG dùng điều trị viêm phổi vì bị bất hoạt bởi surfactant.',
        cells: {
          gram_pos: c('+++'),
          gram_neg: c('0'),
          pa: c('0'),
          anaerobe: c('0'),
          atypical: c('0'),
          mrsa_vre: c('+++', 'MRSA, VRE'),
          mdr_gn: c('0')
        }
      },
      {
        id: 'ov-oxazolidinone',
        name: 'Oxazolidinone',
        representatives: 'Linezolid',
        classCategory: 'gram_pos_agent',
        linkedDrugIds: ['linezolid'],
        keywords: ['zyvox', 'mrsa', 'vre', 'viem phoi'],
        clinicalNote: 'Thấm mô phổi & dịch não tủy rất tốt, sinh khả dụng đường uống ~100%. Ưu tiên viêm phổi do MRSA hoặc nhiễm trùng VRE; theo dõi tiểu cầu khi dùng > 14 ngày.',
        cells: {
          gram_pos: c('+++'),
          gram_neg: c('0'),
          pa: c('0'),
          anaerobe: c('+'),
          atypical: c('0'),
          mrsa_vre: c('+++', 'MRSA, VRE'),
          mdr_gn: c('0')
        }
      },
      {
        id: 'ov-aminoglycoside',
        name: 'Aminoglycoside',
        representatives: 'Gentamicin, Amikacin, Tobramycin',
        classCategory: 'gram_neg_mdr',
        linkedDrugIds: ['gentamicin', 'amikacin', 'tobramycin'],
        keywords: ['hiep dong', 'doc than', 'doc tai'],
        clinicalNote: 'Diệt khuẩn phụ thuộc nồng độ mạnh trên Gram (-) và P. aeruginosa; hiệp đồng với β-lactam trên Gram (+). Kháng tự nhiên 100% với kỵ khí.',
        cells: {
          gram_pos: c('+', 'hiệp đồng'),
          gram_neg: c('+++'),
          pa: c('+++'),
          anaerobe: c('0', 'Cần O₂ vận chuyển', true),
          atypical: c('0'),
          mrsa_vre: c('0'),
          mdr_gn: c('++', 'Amikacin')
        }
      },
      {
        id: 'ov-macrolide',
        name: 'Macrolide',
        representatives: 'Azithromycin, Clarithromycin',
        classCategory: 'broad_atypical',
        linkedDrugIds: ['azithromycin'],
        keywords: ['zithromax', 'klacid', 'cap', 'mycoplasma', 'legionella', 'chlamydia'],
        clinicalNote: 'Đầu tay phủ vi khuẩn không điển hình trong viêm phổi cộng đồng (CAP); chú ý khoảng QT và tỷ lệ phế cầu kháng macrolide cao tại Việt Nam.',
        cells: {
          gram_pos: c('++', 'Streptococcus'),
          gram_neg: c('+', 'H. flu, Moraxella'),
          pa: c('0'),
          anaerobe: c('0'),
          atypical: c('+++'),
          mrsa_vre: c('0'),
          mdr_gn: c('0')
        }
      },
      {
        id: 'ov-tetra-glycyl',
        name: 'Tetracycline / Glycylcycline',
        representatives: 'Doxycycline / Tigecycline',
        classCategory: 'broad_atypical',
        linkedDrugIds: ['tigecyclin'],
        keywords: ['tygacil', 'minocycline', '3p', 'crab', 'cre', 'vre', 'mrsa'],
        clinicalNote: 'Tigecycline phủ cực rộng (MRSA, VRE, ESBL, CRE, CRAB, Kỵ khí) nhưng KHÔNG diệt nhóm "3P" (Pseudomonas, Proteus, Providencia) và nồng độ máu thấp.',
        cells: {
          gram_pos: c('+++'),
          gram_neg: c('++', 'Tigecycline: +++'),
          pa: c('0', 'Kháng tự nhiên (3P)', true),
          anaerobe: c('+++', 'Tigecycline'),
          atypical: c('+++'),
          mrsa_vre: c('+++', 'MRSA, VRE'),
          mdr_gn: c('+++', 'Tigecycline: ESBL, CRE, CRAB')
        }
      },
      {
        id: 'ov-fluoroquinolone',
        name: 'Fluoroquinolone',
        representatives: 'Ciprofloxacin, Levofloxacin, Moxifloxacin',
        classCategory: 'broad_atypical',
        linkedDrugIds: ['ciprofloxacin', 'levofloxacin', 'moxifloxacin'],
        keywords: ['cipro', 'levo', 'moxi', 'avelox', 'tavanic', 'quinolone ho hap'],
        clinicalNote: 'Cipro/Levo diệt P. aeruginosa; Levo/Moxi là quinolone hô hấp (phủ phế cầu & không điển hình); chỉ Moxifloxacin phủ kỵ khí đáng kể.',
        cells: {
          gram_pos: c('++', 'Levo/Moxi: phế cầu'),
          gram_neg: c('+++'),
          pa: c('+++', 'Cipro/Levo'),
          anaerobe: c('++', 'chỉ Moxifloxacin'),
          atypical: c('+++'),
          mrsa_vre: c('0'),
          mdr_gn: c('0')
        }
      },
      {
        id: 'ov-polymyxin',
        name: 'Polymyxin',
        representatives: 'Colistin, Polymyxin B',
        classCategory: 'gram_neg_mdr',
        linkedDrugIds: ['colistin'],
        keywords: ['cre', 'crab', 'xdr', 'dtr', 'cuu canh'],
        clinicalNote: 'Cứu cánh cho CRE, CRAB, MDR-PA. KHÔNG có tác dụng trên Gram (+), kỵ khí và các chủng kháng tự nhiên: Proteus, Serratia, Providencia, Burkholderia.',
        cells: {
          gram_pos: c('0', undefined, true),
          gram_neg: c('+++'),
          pa: c('+++', 'XDR/DTR'),
          anaerobe: c('0', undefined, true),
          atypical: c('0'),
          mrsa_vre: c('0'),
          mdr_gn: c('+++', 'CRE, CRAB, MDR-PA')
        }
      },
      {
        id: 'ov-metronidazole',
        name: 'Metronidazole',
        representatives: 'Metronidazole, Tinidazole',
        classCategory: 'anaerobe_agent',
        linkedDrugIds: ['metronidazol', 'tinidazol'],
        keywords: ['flagyl', 'ky khi tuyet doi', 'b. fragilis', 'o bung'],
        clinicalNote: 'Chỉ diệt vi khuẩn kỵ khí tuyệt đối (B. fragilis, Clostridium) và đơn bào. KHÔNG cần phối hợp thêm khi đã dùng Carbapenem hoặc Pip/Taz.',
        cells: {
          gram_pos: c('0'),
          gram_neg: c('0'),
          pa: c('0'),
          anaerobe: c('+++', 'kỵ khí tuyệt đối'),
          atypical: c('0'),
          mrsa_vre: c('0'),
          mdr_gn: c('0')
        }
      },
      {
        id: 'ov-cotrim',
        name: 'Co-trimoxazole',
        representatives: 'TMP-SMX (Sulfamethoxazole/Trimethoprim)',
        classCategory: 'broad_atypical',
        linkedDrugIds: ['tmp_smx'],
        keywords: ['bactrim', 'biseptol', 'stenotrophomonas', 'pjp', 'nocardia', 'mrsa'],
        clinicalNote: 'Lựa chọn đầu tay cho Stenotrophomonas maltophilia, Nocardia, PJP; lựa chọn đường uống hiệu quả cho MRSA cộng đồng (da mô mềm).',
        cells: {
          gram_pos: c('++', 'MRSA cộng đồng'),
          gram_neg: c('++'),
          pa: c('0'),
          anaerobe: c('0'),
          atypical: c('0'),
          mrsa_vre: c('++', 'MRSA'),
          mdr_gn: c('+', 'S. maltophilia: +++')
        }
      },
      {
        id: 'ov-fosfomycin',
        name: 'Fosfomycin (IV / Oral)',
        representatives: 'Fosfomycin natri (IV) / Trometamol (PO)',
        classCategory: 'gram_neg_mdr',
        linkedDrugIds: ['fosfomycin'],
        keywords: ['monurol', 'esbl', 'cre', 'tiet nieu', 'uti', 'phoi hop'],
        clinicalNote: 'Đường uống: đầu tay viêm bàng quang cấp (kể cả E. coli sinh ESBL). Đường tĩnh mạch (IV): thường dùng phối hợp điều trị CRE/MDR nặng.',
        cells: {
          gram_pos: c('++'),
          gram_neg: c('+++', 'E. coli'),
          pa: c('+'),
          anaerobe: c('0'),
          atypical: c('0'),
          mrsa_vre: c('++'),
          mdr_gn: c('+++', 'ESBL, CRE')
        }
      }
    ]
  },

  /* ============================================================================
   * BẢNG 2 (pho-ks.md): BETA-LACTAM MỚI & SIDEROPHORE THEO PHÂN LOẠI AMBLER (MDR)
   * ============================================================================ */
  {
    id: 'mdr_ambler',
    tabLabelVi: 'β-Lactam Mới & Ambler',
    tabLabelEn: 'Novel β-Lactams (Ambler)',
    titleVi: 'Bảng 2: Phổ Tác Động β-Lactam Mới & Siderophore Theo Cơ Chế Enzyme Ambler (A / B / C / D)',
    titleEn: 'Table 2: Novel β-Lactams & Siderophore Spectrum by Ambler Carbapenemase Class',
    subtitleVi:
      'Tra cứu chuyên sâu cho CRE, Pseudomonas XDR/DTR và CRAB dựa trên phân loại men carbapenemase: Ambler A (ESBL, KPC), Ambler B (MBL: NDM, VIM, IMP), Ambler C (AmpC), Ambler D (OXA-48).',
    subtitleEn:
      'Targeted MDR Gram-negative matrix stratified by Ambler Class A (ESBL/KPC), Class B (MBL), Class C (AmpC), Class D (OXA-48), XDR-PA, and CRAB.',
    hasClinicalNoteCol: true,
    columns: [
      { id: 'esbl', label: 'ESBL', subLabel: 'Ambler A', group: 'ambler_a' },
      { id: 'kpc', label: 'KPC', subLabel: 'Ambler A', group: 'ambler_a' },
      { id: 'mbl', label: 'MBL (NDM/VIM/IMP)', subLabel: 'Ambler B', group: 'ambler_b' },
      { id: 'ampc', label: 'AmpC', subLabel: 'Ambler C', group: 'ambler_c' },
      { id: 'oxa48', label: 'OXA-48', subLabel: 'Ambler D', group: 'ambler_d' },
      { id: 'xdr_pa', label: 'P. aeruginosa XDR', subLabel: 'DTR-PA', group: 'gram_neg' },
      { id: 'crab', label: 'A. baumannii', subLabel: 'CRAB', group: 'gram_neg' }
    ],
    rows: [
      {
        id: 'ambler-ctol',
        name: 'Ceftolozane-tazobactam',
        representatives: 'Zerbaxa',
        linkedDrugIds: ['ceftolozan_tazo'],
        keywords: ['dtr-pa', 'xdr', 'pseudomonas', 'esbl', 'ampc'],
        clinicalNote: 'Lựa chọn hàng đầu cho P. aeruginosa đa kháng (DTR-PA) không sinh carbapenemase. Không có hoạt tính trên KPC, MBL, OXA-48 hay CRAB.',
        cells: {
          esbl: c('+++'),
          kpc: c('0'),
          mbl: c('0'),
          ampc: c('+++'),
          oxa48: c('0'),
          xdr_pa: c('+++', 'nhạy cao'),
          crab: c('0')
        }
      },
      {
        id: 'ambler-cazavi',
        name: 'Ceftazidime-avibactam (CAZ-AVI)',
        representatives: 'Zavicefta / Avycaz',
        linkedDrugIds: ['ceftazidim_avibactam'],
        keywords: ['caz-avi', 'kpc', 'oxa-48', 'cre', 'dtr-pa'],
        clinicalNote: 'Ưu tiên hàng đầu cho CRE sinh KPC và OXA-48. Vô hiệu đơn trị trên MBL (NDM, VIM, IMP) — cần phối hợp Aztreonam nếu có MBL.',
        cells: {
          esbl: c('+++'),
          kpc: c('+++'),
          mbl: c('0', 'Kháng MBL', true),
          ampc: c('+++'),
          oxa48: c('+++'),
          xdr_pa: c('++'),
          crab: c('0')
        }
      },
      {
        id: 'ambler-cazavi-atm',
        name: 'CAZ-AVI + Aztreonam',
        representatives: 'Phối hợp ức chế kép (Avibactam bảo vệ Aztreonam)',
        linkedDrugIds: ['ceftazidim_avibactam', 'aztreonam'],
        keywords: ['mbl', 'ndm', 'vim', 'imp', 'ambler b', 'cre'],
        clinicalNote: 'Phác đồ chuẩn IDSA 2024 cho CRE sinh Metallo-β-lactamase (NDM, VIM, IMP): Aztreonam bền với MBL, Avibactam ức chế các men ESBL/AmpC/OXA-48 đồng tiết.',
        cells: {
          esbl: c('+++'),
          kpc: c('+++'),
          mbl: c('+++', 'đặc hiệu cho MBL'),
          ampc: c('+++'),
          oxa48: c('+++'),
          xdr_pa: c('++'),
          crab: c('0')
        }
      },
      {
        id: 'ambler-mvb',
        name: 'Meropenem-vaborbactam',
        representatives: 'Vabomere',
        keywords: ['kpc', 'cre', 'ambler a'],
        clinicalNote: 'Ức chế cực mạnh men KPC (Ambler A) với tỷ lệ đề kháng phát sinh rất thấp; không có hoạt tính trên MBL hay OXA-48.',
        cells: {
          esbl: c('+++'),
          kpc: c('+++'),
          mbl: c('0'),
          ampc: c('+++'),
          oxa48: c('0'),
          xdr_pa: c('+/-', 'hạn chế'),
          crab: c('0')
        }
      },
      {
        id: 'ambler-imi-rel',
        name: 'Imipenem-cilastatin-relebactam',
        representatives: 'Recarbrio',
        keywords: ['kpc', 'dtr-pa', 'cre', 'pseudomonas'],
        clinicalNote: 'Hiệu quả cao trên CRE sinh KPC và DTR-Pseudomonas aeruginosa; không ức chế được MBL hoặc OXA-48.',
        cells: {
          esbl: c('+++'),
          kpc: c('+++'),
          mbl: c('0'),
          ampc: c('+++'),
          oxa48: c('0'),
          xdr_pa: c('++'),
          crab: c('0')
        }
      },
      {
        id: 'ambler-cefiderocol',
        name: 'Cefiderocol (Siderophore Cephalosporin)',
        representatives: 'Fetroja / Fetcroja',
        keywords: ['siderophore', 'mbl', 'ndm', 'kpc', 'oxa-48', 'crab', 'xdr', 'stenotrophomonas'],
        clinicalNote: 'Cơ chế "Con ngựa thành Troy" gắn sắt xâm nhập kênh vận chuyển sắt vi khuẩn — bền vững trước cả 4 nhóm men Ambler A, B, C, D, kể cả XDR-PA và CRAB in vitro.',
        cells: {
          esbl: c('+++'),
          kpc: c('+++'),
          mbl: c('+++'),
          ampc: c('+++'),
          oxa48: c('+++'),
          xdr_pa: c('+++'),
          crab: c('+++', 'nhạy cao in vitro')
        }
      }
    ]
  },

  /* ============================================================================
   * MA TRẬN CHI TIẾT β-LACTAM (18 PHÂN NHÓM × 13 TÁC NHÂN)
   * ============================================================================ */
  {
    id: 'beta_lactam',
    tabLabelVi: 'Ma Trận β-Lactam',
    tabLabelEn: 'β-Lactam Matrix',
    titleVi: 'Bảng Ma Trận Chi Tiết: 18 Phân Nhóm β-Lactam',
    titleEn: 'Detailed β-Lactam Activity Matrix (18 Subclasses)',
    subtitleVi: 'Đối chiếu chi tiết 18 phân nhóm Penicillins, Cephalosporins, Carbapenems, Monobactam trên 13 nhóm tác nhân.',
    subtitleEn: 'Detailed comparison of 18 β-Lactam subclasses across 13 clinically relevant pathogen groups.',
    columns: [
      { id: 'mssa', label: 'MSSA', group: 'gram_pos' },
      { id: 'mrsa', label: 'MRSA', group: 'gram_pos' },
      { id: 'strep', label: 'Streptococci', subLabel: 'S. pneumoniae', group: 'gram_pos' },
      { id: 'efaecalis', label: 'E. faecalis', group: 'gram_pos' },
      { id: 'efaecium', label: 'E. faecium', subLabel: '/ VRE', group: 'gram_pos' },
      { id: 'entero', label: 'Enterobacterales', subLabel: '(Nhạy)', group: 'gram_neg' },
      { id: 'esbl_ampc', label: 'ESBL / AmpC', group: 'gram_neg' },
      { id: 'cre', label: 'CRE', subLabel: 'KPC, OXA-48, MBL', group: 'gram_neg' },
      { id: 'pa', label: 'P. aeruginosa', group: 'gram_neg' },
      { id: 'ab', label: 'A. baumannii', group: 'gram_neg' },
      { id: 'anaerobe_gut', label: 'Kỵ khí ruột', subLabel: 'B. fragilis', group: 'anaerobe' },
      { id: 'anaerobe_oral', label: 'Kỵ khí miệng', subLabel: '/ Gram (+)', group: 'anaerobe' },
      { id: 'atypical', label: 'VK không điển hình', group: 'atypical' }
    ],
    rows: [
      {
        id: 'bl-pen-nat',
        name: 'Penicillin tự nhiên',
        representatives: 'Penicillin G/V',
        cells: {
          mssa: c('0'), mrsa: c('0'), strep: c('+++'), efaecalis: c('+'), efaecium: c('0'),
          entero: c('0'), esbl_ampc: c('0'), cre: c('0'), pa: c('0'), ab: c('0'),
          anaerobe_gut: c('0'), anaerobe_oral: c('++'), atypical: c('0')
        }
      },
      {
        id: 'bl-antistaph',
        name: 'Antistaphylococcal Penicillins',
        representatives: 'Oxacillin, Nafcillin',
        cells: {
          mssa: c('+++'), mrsa: c('0'), strep: c('++'), efaecalis: c('0'), efaecium: c('0'),
          entero: c('0'), esbl_ampc: c('0'), cre: c('0'), pa: c('0'), ab: c('0'),
          anaerobe_gut: c('0'), anaerobe_oral: c('+'), atypical: c('0')
        }
      },
      {
        id: 'bl-aminopen',
        name: 'Aminopenicillins',
        representatives: 'Ampicillin, Amoxicillin',
        cells: {
          mssa: c('0'), mrsa: c('0'), strep: c('+++'), efaecalis: c('+++'), efaecium: c('0'),
          entero: c('+'), esbl_ampc: c('0'), cre: c('0'), pa: c('0'), ab: c('0'),
          anaerobe_gut: c('0'), anaerobe_oral: c('++'), atypical: c('0')
        }
      },
      {
        id: 'bl-aminopen-bli',
        name: 'Aminopenicillin + BLI',
        representatives: 'Amox/Clav, Amp/Sulbactam',
        linkedDrugIds: ['amox_clav', 'ampicillin_sulbactam'],
        cells: {
          mssa: c('+++'), mrsa: c('0'), strep: c('+++'), efaecalis: c('+++'), efaecium: c('0'),
          entero: c('++'), esbl_ampc: c('+/-'), cre: c('0'), pa: c('0'), ab: c('+', 'Sulbactam'),
          anaerobe_gut: c('++'), anaerobe_oral: c('+++'), atypical: c('0')
        }
      },
      {
        id: 'bl-pip-tazo',
        name: 'Antipseudomonal Penicillin + BLI',
        representatives: 'Piperacillin/Tazobactam',
        linkedDrugIds: ['piperacillin_tazo'],
        cells: {
          mssa: c('+++'), mrsa: c('0'), strep: c('+++'), efaecalis: c('++'), efaecium: c('0'),
          entero: c('+++'), esbl_ampc: c('+/-'), cre: c('0'), pa: c('+++'), ab: c('+/-'),
          anaerobe_gut: c('+++'), anaerobe_oral: c('+++'), atypical: c('0')
        }
      },
      {
        id: 'bl-ceph1',
        name: 'Cephalosporin TH1',
        representatives: 'Cefazolin, Cephalexin',
        linkedDrugIds: ['cefazolin'],
        cells: {
          mssa: c('+++'), mrsa: c('0'), strep: c('++'), efaecalis: c('0'), efaecium: c('0'),
          entero: c('+'), esbl_ampc: c('0'), cre: c('0'), pa: c('0'), ab: c('0'),
          anaerobe_gut: c('0'), anaerobe_oral: c('+'), atypical: c('0')
        }
      },
      {
        id: 'bl-ceph2',
        name: 'Cephalosporin TH2',
        representatives: 'Cefuroxime, Cefotiam',
        linkedDrugIds: ['cefuroxim', 'cefotiam'],
        cells: {
          mssa: c('++'), mrsa: c('0'), strep: c('++'), efaecalis: c('0'), efaecium: c('0'),
          entero: c('++'), esbl_ampc: c('0'), cre: c('0'), pa: c('0'), ab: c('0'),
          anaerobe_gut: c('0'), anaerobe_oral: c('+'), atypical: c('0')
        }
      },
      {
        id: 'bl-cephamycin',
        name: 'Cephamycins (TH2)',
        representatives: 'Cefoxitin, Cefotetan',
        linkedDrugIds: ['cefoxitin'],
        cells: {
          mssa: c('+'), mrsa: c('0'), strep: c('+'), efaecalis: c('0'), efaecium: c('0'),
          entero: c('++'), esbl_ampc: c('+', 'Bền AmpC'), cre: c('0'), pa: c('0'), ab: c('0'),
          anaerobe_gut: c('++'), anaerobe_oral: c('++'), atypical: c('0')
        }
      },
      {
        id: 'bl-ceph3-nonpa',
        name: 'Cephalosporin TH3 không diệt mủ xanh',
        representatives: 'Ceftriaxone, Cefotaxime',
        linkedDrugIds: ['ceftriaxon', 'cefotaxim'],
        cells: {
          mssa: c('++'), mrsa: c('0'), strep: c('+++'), efaecalis: c('0'), efaecium: c('0'),
          entero: c('+++'), esbl_ampc: c('0'), cre: c('0'), pa: c('0', undefined, true), ab: c('0'),
          anaerobe_gut: c('0'), anaerobe_oral: c('+'), atypical: c('0')
        }
      },
      {
        id: 'bl-ceph3-pa',
        name: 'Cephalosporin TH3 diệt mủ xanh',
        representatives: 'Ceftazidime, Cefoperazone/Sulbactam',
        linkedDrugIds: ['ceftazidim', 'cefo_sulbactam_11', 'cefo_sulbactam_21'],
        cells: {
          mssa: c('+'), mrsa: c('0'), strep: c('+'), efaecalis: c('0'), efaecium: c('0'),
          entero: c('+++'), esbl_ampc: c('0'), cre: c('0'), pa: c('+++'), ab: c('+', 'Cefo/Sul'),
          anaerobe_gut: c('0'), anaerobe_oral: c('0'), atypical: c('0')
        }
      },
      {
        id: 'bl-ceph4',
        name: 'Cephalosporin TH4',
        representatives: 'Cefepime',
        linkedDrugIds: ['cefepim'],
        cells: {
          mssa: c('++'), mrsa: c('0'), strep: c('+++'), efaecalis: c('0'), efaecium: c('0'),
          entero: c('+++'), esbl_ampc: c('++', 'Bền AmpC'), cre: c('0'), pa: c('+++'), ab: c('0'),
          anaerobe_gut: c('0'), anaerobe_oral: c('+'), atypical: c('0')
        }
      },
      {
        id: 'bl-ceph5',
        name: 'Cephalosporin TH5',
        representatives: 'Ceftaroline',
        cells: {
          mssa: c('+++'), mrsa: c('+++'), strep: c('+++'), efaecalis: c('+'), efaecium: c('0'),
          entero: c('++'), esbl_ampc: c('0'), cre: c('0'), pa: c('0', undefined, true), ab: c('0'),
          anaerobe_gut: c('0'), anaerobe_oral: c('+'), atypical: c('0')
        }
      },
      {
        id: 'bl-ceftolozane',
        name: 'Cephalosporin + BLI mới',
        representatives: 'Ceftolozane/Tazobactam',
        linkedDrugIds: ['ceftolozan_tazo'],
        cells: {
          mssa: c('++'), mrsa: c('0'), strep: c('++'), efaecalis: c('0'), efaecium: c('0'),
          entero: c('+++'), esbl_ampc: c('+++'), cre: c('0'), pa: c('+++', 'DTR-PA'), ab: c('0'),
          anaerobe_gut: c('+'), anaerobe_oral: c('+'), atypical: c('0')
        }
      },
      {
        id: 'bl-caz-avi',
        name: 'Cephalosporin + BLI mới',
        representatives: 'Ceftazidime/Avibactam',
        linkedDrugIds: ['ceftazidim_avibactam'],
        cells: {
          mssa: c('+'), mrsa: c('0'), strep: c('+'), efaecalis: c('0'), efaecium: c('0'),
          entero: c('+++'), esbl_ampc: c('+++'), cre: c('+++', 'KPC, OXA-48'), pa: c('+++', 'DTR-PA'), ab: c('0'),
          anaerobe_gut: c('0'), anaerobe_oral: c('0'), atypical: c('0')
        }
      },
      {
        id: 'bl-erta',
        name: 'Carbapenem (nhóm 1)',
        representatives: 'Ertapenem',
        linkedDrugIds: ['ertapenem'],
        cells: {
          mssa: c('++'), mrsa: c('0'), strep: c('++'), efaecalis: c('0'), efaecium: c('0'),
          entero: c('+++'), esbl_ampc: c('+++'), cre: c('0'), pa: c('0', undefined, true), ab: c('0', undefined, true),
          anaerobe_gut: c('+++'), anaerobe_oral: c('+++'), atypical: c('0')
        }
      },
      {
        id: 'bl-mero-imi',
        name: 'Carbapenem (nhóm 2)',
        representatives: 'Meropenem, Imipenem, Doripenem',
        linkedDrugIds: ['meropenem', 'imipenem', 'doripenem'],
        cells: {
          mssa: c('+++'), mrsa: c('0'), strep: c('+++'), efaecalis: c('++', 'E. faecalis'), efaecium: c('0'),
          entero: c('+++'), esbl_ampc: c('+++'), cre: c('0'), pa: c('+++'), ab: c('++'),
          anaerobe_gut: c('+++'), anaerobe_oral: c('+++'), atypical: c('0')
        }
      },
      {
        id: 'bl-carba-bli',
        name: 'Carbapenem + BLI mới',
        representatives: 'Mero/Vaborbactam, Imi/Relebactam',
        cells: {
          mssa: c('+++'), mrsa: c('0'), strep: c('+++'), efaecalis: c('++'), efaecium: c('0'),
          entero: c('+++'), esbl_ampc: c('+++'), cre: c('+++', 'KPC'), pa: c('++', 'Imi-Rel'), ab: c('0'),
          anaerobe_gut: c('+++'), anaerobe_oral: c('+++'), atypical: c('0')
        }
      },
      {
        id: 'bl-aztreonam',
        name: 'Monobactam',
        representatives: 'Aztreonam',
        linkedDrugIds: ['aztreonam'],
        cells: {
          mssa: c('0'), mrsa: c('0'), strep: c('0'), efaecalis: c('0'), efaecium: c('0'),
          entero: c('+++'), esbl_ampc: c('0'), cre: c('0', 'Bền MBL/NDM'), pa: c('+++'), ab: c('0'),
          anaerobe_gut: c('0'), anaerobe_oral: c('0'), atypical: c('0')
        }
      }
    ]
  },

  /* ============================================================================
   * CHI TIẾT GRAM DƯƠNG (16 KHÁNG SINH)
   * ============================================================================ */
  {
    id: 'gram_pos',
    tabLabelVi: 'Gram Dương',
    tabLabelEn: 'Gram-Positive',
    titleVi: 'Chi Tiết: Phổ Tác Dụng Trên Vi Khuẩn Gram Dương',
    titleEn: 'Detailed Gram-Positive Coverage Spectrum',
    subtitleVi: 'MSSA, MRSA, Liên cầu/Phế cầu, Enterococcus faecalis, E. faecium/VRE, Listeria monocytogenes cùng ghi chú lâm sàng.',
    subtitleEn: 'Coverage across MSSA, MRSA, Streptococci, Enterococci (VRE), and Listeria with key clinical pearls.',
    hasClinicalNoteCol: true,
    columns: [
      { id: 'mssa', label: 'MSSA', subLabel: 'Tụ cầu nhạy methicillin', group: 'gram_pos' },
      { id: 'mrsa', label: 'MRSA', subLabel: 'Tụ cầu kháng methicillin', group: 'gram_pos' },
      { id: 'strep', label: 'Liên cầu / Phế cầu', subLabel: 'S. pneumoniae', group: 'gram_pos' },
      { id: 'efaecalis', label: 'E. faecalis', group: 'gram_pos' },
      { id: 'efaecium', label: 'E. faecium / VRE', group: 'gram_pos' },
      { id: 'listeria', label: 'Listeria monocytogenes', group: 'gram_pos' }
    ],
    rows: [
      {
        id: 'gp-pen',
        name: 'Penicillin G / V',
        cells: { mssa: c('0'), mrsa: c('0'), strep: c('+++'), efaecalis: c('++'), efaecium: c('0'), listeria: c('++') },
        clinicalNote: 'Hầu hết tụ cầu hiện nay đã tiết penicillinase kháng penicillin tự nhiên.'
      },
      {
        id: 'gp-oxa',
        name: 'Oxacillin / Nafcillin',
        cells: { mssa: c('+++'), mrsa: c('0'), strep: c('++'), efaecalis: c('0'), efaecium: c('0'), listeria: c('0') },
        clinicalNote: 'Kháng sinh chuẩn đầu tay điều trị nhiễm trùng MSSA nặng.'
      },
      {
        id: 'gp-amp',
        name: 'Ampicillin / Amoxicillin',
        cells: { mssa: c('0'), mrsa: c('0'), strep: c('+++'), efaecalis: c('+++'), efaecium: c('0'), listeria: c('+++') },
        clinicalNote: 'Ampicillin là thuốc ưu tiên hàng đầu cho E. faecalis và Listeria.'
      },
      {
        id: 'gp-amox-clav',
        name: 'Amox/Clav, Amp/Sulbactam',
        linkedDrugIds: ['amox_clav', 'ampicillin_sulbactam'],
        cells: { mssa: c('+++'), mrsa: c('0'), strep: c('+++'), efaecalis: c('+++'), efaecium: c('0'), listeria: c('+++') },
        clinicalNote: 'Phối hợp chất ức chế β-lactamase giúp khôi phục hoạt tính trên MSSA.'
      },
      {
        id: 'gp-pip-tazo',
        name: 'Piperacillin / Tazobactam',
        linkedDrugIds: ['piperacillin_tazo'],
        cells: { mssa: c('+++'), mrsa: c('0'), strep: c('+++'), efaecalis: c('++'), efaecium: c('0'), listeria: c('++') },
        clinicalNote: 'Có tác dụng tốt trên MSSA và E. faecalis nhạy ampicillin.'
      },
      {
        id: 'gp-cefazolin',
        name: 'Cefazolin (Cepha TH1)',
        linkedDrugIds: ['cefazolin'],
        cells: { mssa: c('+++'), mrsa: c('0'), strep: c('++'), efaecalis: c('0'), efaecium: c('0'), listeria: c('0') },
        clinicalNote: 'Lựa chọn hàng đầu cho MSSA (ngoại khoa, viêm nội tâm mạc, mô mềm).'
      },
      {
        id: 'gp-ceftriaxone',
        name: 'Ceftriaxone (Cepha TH3)',
        linkedDrugIds: ['ceftriaxon'],
        cells: { mssa: c('++'), mrsa: c('0'), strep: c('+++'), efaecalis: c('0'), efaecium: c('0'), listeria: c('0') },
        clinicalNote: 'Tác dụng rất mạnh trên phế cầu; hoàn toàn vô hiệu trên Enterococcus.'
      },
      {
        id: 'gp-cefepime',
        name: 'Cefepime (Cepha TH4)',
        linkedDrugIds: ['cefepim'],
        cells: { mssa: c('++'), mrsa: c('0'), strep: c('+++'), efaecalis: c('0'), efaecium: c('0'), listeria: c('0') },
        clinicalNote: 'Giữ hoạt tính tốt trên MSSA và phế cầu; không tác dụng trên Enterococcus.'
      },
      {
        id: 'gp-ceftaroline',
        name: 'Ceftaroline (Cepha TH5)',
        cells: { mssa: c('+++'), mrsa: c('+++'), strep: c('+++'), efaecalis: c('+'), efaecium: c('0'), listeria: c('+') },
        clinicalNote: 'Cephalosporin duy nhất gắn ái lực cao với PBP2a để diệt MRSA.'
      },
      {
        id: 'gp-carba',
        name: 'Carbapenem (Meropenem, Imipenem)',
        linkedDrugIds: ['meropenem', 'imipenem', 'doripenem'],
        cells: { mssa: c('+++'), mrsa: c('0'), strep: c('+++'), efaecalis: c('++', 'faecalis'), efaecium: c('0'), listeria: c('++') },
        clinicalNote: 'E. faecalis nhạy penicillin thì nhạy imipenem/meropenem; E. faecium kháng tự nhiên.'
      },
      {
        id: 'gp-erta',
        name: 'Ertapenem',
        linkedDrugIds: ['ertapenem'],
        cells: { mssa: c('++'), mrsa: c('0'), strep: c('++'), efaecalis: c('0'), efaecium: c('0'), listeria: c('0') },
        clinicalNote: 'Ertapenem không có hoạt tính tin cậy trên Enterococcus.'
      },
      {
        id: 'gp-aztreonam',
        name: 'Aztreonam',
        linkedDrugIds: ['aztreonam'],
        cells: { mssa: c('0'), mrsa: c('0'), strep: c('0'), efaecalis: c('0'), efaecium: c('0'), listeria: c('0') },
        clinicalNote: 'Hoàn toàn không có tác dụng trên vi khuẩn Gram dương.'
      },
      {
        id: 'gp-vanco',
        name: 'Vancomycin / Teicoplanin',
        linkedDrugIds: ['vancomycin', 'teicoplanin'],
        cells: { mssa: c('+++'), mrsa: c('+++'), strep: c('+++'), efaecalis: c('+++'), efaecium: c('0', 'nếu VRE'), listeria: c('+++') },
        clinicalNote: 'Glycopeptide là nền tảng điều trị MRSA xâm lấn; không tác dụng trên chủng VRE.'
      },
      {
        id: 'gp-dapto',
        name: 'Daptomycin',
        linkedDrugIds: ['daptomycin'],
        cells: { mssa: c('+++'), mrsa: c('+++'), strep: c('+++'), efaecalis: c('+++'), efaecium: c('+++', 'kể cả VRE'), listeria: c('++') },
        clinicalNote: 'Bị bất hoạt bởi surfactant phế nang, không dùng cho viêm phổi.'
      },
      {
        id: 'gp-linezolid',
        name: 'Linezolid',
        linkedDrugIds: ['linezolid'],
        cells: { mssa: c('+++'), mrsa: c('+++'), strep: c('+++'), efaecalis: c('+++'), efaecium: c('+++', 'kể cả VRE'), listeria: c('+++') },
        clinicalNote: 'Oxazolidinone kìm khuẩn; lựa chọn thay thế hàng đầu khi MRSA có MIC vancomycin cao hoặc viêm phổi MRSA.'
      },
      {
        id: 'gp-tmpsmx',
        name: 'TMP-SMX (Co-trimoxazole)',
        linkedDrugIds: ['tmp_smx'],
        cells: { mssa: c('++'), mrsa: c('++'), strep: c('+'), efaecalis: c('0'), efaecium: c('0'), listeria: c('+++') },
        clinicalNote: 'Lựa chọn đường uống tốt cho MRSA cộng đồng và điều trị Listeria.'
      }
    ]
  },

  /* ============================================================================
   * CHI TIẾT GRAM ÂM & MDR (19 KHÁNG SINH)
   * ============================================================================ */
  {
    id: 'gram_neg',
    tabLabelVi: 'Gram Âm & MDR',
    tabLabelEn: 'Gram-Negative & MDR',
    titleVi: 'Chi Tiết: Phổ Tác Dụng Trên Trực Khuẩn Gram Âm & Vi Khuẩn Không Lên Men',
    titleEn: 'Detailed Gram-Negative Bacilli & Non-Fermenters Spectrum',
    subtitleVi: 'Enterobacterales, ESBL, AmpC cảm ứng, CRE (KPC/OXA-48/MBL), P. aeruginosa, A. baumannii, Stenotrophomonas maltophilia.',
    subtitleEn: 'Activity against Enterobacterales, ESBL, inducible AmpC, CRE, Pseudomonas, Acinetobacter, and Stenotrophomonas.',
    columns: [
      { id: 'entero', label: 'Enterobacterales', subLabel: 'E. coli, Klebsiella, Proteus', group: 'gram_neg' },
      { id: 'esbl', label: 'Chủng sinh ESBL', group: 'gram_neg' },
      { id: 'ampc', label: 'AmpC cảm ứng', subLabel: 'Enterobacter, Citrobacter', group: 'gram_neg' },
      { id: 'cre', label: 'CRE', subLabel: 'KPC / OXA-48 / MBL', group: 'gram_neg' },
      { id: 'pa', label: 'P. aeruginosa', group: 'gram_neg' },
      { id: 'ab', label: 'A. baumannii', group: 'gram_neg' },
      { id: 'steno', label: 'S. maltophilia', group: 'gram_neg' }
    ],
    rows: [
      {
        id: 'gn-cro',
        name: 'Ceftriaxone / Cefotaxime',
        linkedDrugIds: ['ceftriaxon', 'cefotaxim'],
        cells: {
          entero: c('+++'), esbl: c('0'), ampc: c('0', 'nguy cơ bộc phát đề kháng'),
          cre: c('0'), pa: c('0', undefined, true), ab: c('0'), steno: c('0')
        }
      },
      {
        id: 'gn-caz',
        name: 'Ceftazidime',
        linkedDrugIds: ['ceftazidim'],
        cells: {
          entero: c('+++'), esbl: c('0'), ampc: c('0'),
          cre: c('0'), pa: c('+++'), ab: c('0'), steno: c('0')
        }
      },
      {
        id: 'gn-fep',
        name: 'Cefepime',
        linkedDrugIds: ['cefepim'],
        cells: {
          entero: c('+++'), esbl: c('0'), ampc: c('++', 'Bền vững với enzyme AmpC'),
          cre: c('0'), pa: c('+++'), ab: c('0'), steno: c('0')
        }
      },
      {
        id: 'gn-tzp',
        name: 'Piperacillin / Tazobactam',
        linkedDrugIds: ['piperacillin_tazo'],
        cells: {
          entero: c('+++'), esbl: c('+/-', 'Tránh dùng nhiễm trùng nặng'), ampc: c('+/-'),
          cre: c('0'), pa: c('+++'), ab: c('+/-'), steno: c('0')
        }
      },
      {
        id: 'gn-ampsul',
        name: 'Ampicillin / Sulbactam (liều cao)',
        linkedDrugIds: ['ampicillin_sulbactam', 'cefo_sulbactam_11', 'cefo_sulbactam_21'],
        cells: {
          entero: c('++'), esbl: c('0'), ampc: c('0'),
          cre: c('0'), pa: c('0'), ab: c('+++', 'Sulbactam liều cao 6–9g/ngày'), steno: c('0')
        }
      },
      {
        id: 'gn-erta',
        name: 'Ertapenem',
        linkedDrugIds: ['ertapenem'],
        cells: {
          entero: c('+++'), esbl: c('+++'), ampc: c('+++'),
          cre: c('0'), pa: c('0', undefined, true), ab: c('0', undefined, true), steno: c('0', undefined, true)
        }
      },
      {
        id: 'gn-mero',
        name: 'Meropenem / Imipenem',
        linkedDrugIds: ['meropenem', 'imipenem', 'doripenem'],
        cells: {
          entero: c('+++'), esbl: c('+++'), ampc: c('+++'),
          cre: c('0'), pa: c('+++'), ab: c('++', 'nếu chưa kháng'), steno: c('0')
        }
      },
      {
        id: 'gn-ctol',
        name: 'Ceftolozane / Tazobactam',
        linkedDrugIds: ['ceftolozan_tazo'],
        cells: {
          entero: c('+++'), esbl: c('+++'), ampc: c('+++'),
          cre: c('0'), pa: c('+++', 'Ưu tiên DTR-PA'), ab: c('0'), steno: c('0')
        }
      },
      {
        id: 'gn-cazavi',
        name: 'Ceftazidime / Avibactam',
        linkedDrugIds: ['ceftazidim_avibactam'],
        cells: {
          entero: c('+++'), esbl: c('+++'), ampc: c('+++'),
          cre: c('+++', 'Nhạy KPC, OXA-48; vô hiệu MBL'), pa: c('+++', 'Ưu tiên DTR-PA'), ab: c('0'), steno: c('0')
        }
      },
      {
        id: 'gn-cazavi-atm',
        name: 'CAZ-AVI + Aztreonam',
        linkedDrugIds: ['ceftazidim_avibactam', 'aztreonam'],
        cells: {
          entero: c('+++'), esbl: c('+++'), ampc: c('+++'),
          cre: c('+++', 'Đặc hiệu CRE sinh MBL/NDM'), pa: c('++'), ab: c('0'), steno: c('++', 'Phối hợp cứu cánh')
        }
      },
      {
        id: 'gn-mvb',
        name: 'Meropenem / Vaborbactam',
        cells: {
          entero: c('+++'), esbl: c('+++'), ampc: c('+++'),
          cre: c('+++', 'Đặc hiệu ức chế men KPC'), pa: c('+', 'Không thêm lợi ích so meropenem'), ab: c('0'), steno: c('0')
        }
      },
      {
        id: 'gn-cefiderocol',
        name: 'Cefiderocol (Siderophore)',
        cells: {
          entero: c('+++'), esbl: c('+++'), ampc: c('+++'),
          cre: c('+++', 'Bền cả KPC, MBL, OXA-48'), pa: c('+++', 'XDR/DTR-PA'), ab: c('+++', 'CRAB in vitro'), steno: c('+++')
        }
      },
      {
        id: 'gn-atm',
        name: 'Aztreonam',
        linkedDrugIds: ['aztreonam'],
        cells: {
          entero: c('+++'), esbl: c('0'), ampc: c('0'),
          cre: c('0', 'Bền men MBL, phối hợp CAZ-AVI'), pa: c('+++'), ab: c('0'), steno: c('0')
        }
      },
      {
        id: 'gn-fq',
        name: 'Ciprofloxacin / Levofloxacin',
        linkedDrugIds: ['ciprofloxacin', 'levofloxacin'],
        cells: {
          entero: c('++'), esbl: c('+/-'), ampc: c('+/-'),
          cre: c('0'), pa: c('+++', 'Cipro > Levo'), ab: c('+'), steno: c('++', 'Levofloxacin')
        }
      },
      {
        id: 'gn-ag',
        name: 'Amikacin / Tobramycin / Gentamicin',
        linkedDrugIds: ['amikacin', 'tobramycin', 'gentamicin'],
        cells: {
          entero: c('+++'), esbl: c('++'), ampc: c('++'),
          cre: c('+/-'), pa: c('+++', 'Tobra > Amikacin'), ab: c('++'), steno: c('0')
        }
      },
      {
        id: 'gn-plazo',
        name: 'Plazomicin',
        cells: {
          entero: c('+++'), esbl: c('+++'), ampc: c('+++'),
          cre: c('+++', 'Bền với men biến đổi AMEs'), pa: c('+'), ab: c('0'), steno: c('0')
        }
      },
      {
        id: 'gn-tige',
        name: 'Tigecycline / Eravacycline',
        linkedDrugIds: ['tigecyclin'],
        cells: {
          entero: c('+++', 'Trừ Proteus/Providencia'), esbl: c('+++'), ampc: c('+++'),
          cre: c('++', 'Không dùng nhiễm trùng máu'), pa: c('0', 'Kháng tự nhiên (3P)', true), ab: c('+++'), steno: c('+++')
        }
      },
      {
        id: 'gn-colistin',
        name: 'Colistin / Polymyxin B',
        linkedDrugIds: ['colistin'],
        cells: {
          entero: c('+++', 'Trừ Proteus/Serratia'), esbl: c('+++'), ampc: c('+++'),
          cre: c('+++', 'Lựa chọn cứu cánh cuối cùng'), pa: c('+++'), ab: c('+++'), steno: c('0')
        }
      },
      {
        id: 'gn-fosfo',
        name: 'Fosfomycin (IV / Oral)',
        linkedDrugIds: ['fosfomycin'],
        cells: {
          entero: c('+++', 'E. coli'), esbl: c('+++'), ampc: c('++'),
          cre: c('++', 'Phối hợp IV'), pa: c('+'), ab: c('0'), steno: c('0')
        }
      },
      {
        id: 'gn-tmpsmx',
        name: 'Co-trimoxazole (TMP-SMX)',
        linkedDrugIds: ['tmp_smx'],
        cells: {
          entero: c('++'), esbl: c('+/-'), ampc: c('+/-'),
          cre: c('0'), pa: c('0'), ab: c('+'), steno: c('+++', 'Lựa chọn đầu tay')
        }
      }
    ]
  },

  /* ============================================================================
   * CHI TIẾT KỴ KHÍ & KHÔNG ĐIỂN HÌNH (9 KHÁNG SINH)
   * ============================================================================ */
  {
    id: 'anaerobe_atypical',
    tabLabelVi: 'Kỵ Khí & KĐH',
    tabLabelEn: 'Anaerobes & Atypicals',
    titleVi: 'Chi Tiết: Phổ Tác Dụng Trên Vi Khuẩn Kỵ Khí & Không Điển Hình',
    titleEn: 'Detailed Anaerobes & Atypical Pathogens Spectrum',
    subtitleVi: 'Kỵ khí vùng bụng (B. fragilis), kỵ khí vùng miệng (Prevotella, Fusobacterium), Peptostreptococcus, C. difficile và nhóm Không điển hình.',
    subtitleEn: 'Intra-abdominal & oral anaerobes, C. difficile, and atypical pathogens (Mycoplasma, Chlamydia, Legionella).',
    columns: [
      { id: 'bfrag', label: 'Kỵ khí Gram (-) bụng', subLabel: 'Bacteroides fragilis', group: 'anaerobe' },
      { id: 'oral', label: 'Kỵ khí miệng / Hầu họng', subLabel: 'Prevotella, Fusobacterium', group: 'anaerobe' },
      { id: 'pepto', label: 'Cầu khuẩn kỵ khí Gram (+)', subLabel: 'Peptostreptococcus', group: 'anaerobe' },
      { id: 'cdiff', label: 'Clostridioides difficile', group: 'anaerobe' },
      { id: 'atypical', label: 'VK không điển hình', subLabel: 'Mycoplasma, Chlamydia, Legionella', group: 'atypical' }
    ],
    rows: [
      {
        id: 'aa-metro',
        name: 'Metronidazole / Tinidazole',
        linkedDrugIds: ['metronidazol', 'tinidazol'],
        cells: {
          bfrag: c('+++'),
          oral: c('+++'),
          pepto: c('++'),
          cdiff: c('+', 'Đường uống nhẹ; hiện ưu tiên vanco'),
          atypical: c('0')
        }
      },
      {
        id: 'aa-bl-bli',
        name: 'β-lactam + BLI',
        representatives: 'Amox/Clav, Amp/Sul, Pip/Tazo',
        linkedDrugIds: ['amox_clav', 'ampicillin_sulbactam', 'piperacillin_tazo'],
        cells: {
          bfrag: c('+++'), oral: c('+++'), pepto: c('+++'), cdiff: c('0'), atypical: c('0')
        }
      },
      {
        id: 'aa-carba',
        name: 'Carbapenem',
        representatives: 'Meropenem, Imipenem, Ertapenem',
        linkedDrugIds: ['meropenem', 'imipenem', 'ertapenem'],
        cells: {
          bfrag: c('+++'), oral: c('+++'), pepto: c('+++'), cdiff: c('0'), atypical: c('0')
        }
      },
      {
        id: 'aa-cephamycin',
        name: 'Cephamycins',
        representatives: 'Cefoxitin, Cefotetan',
        linkedDrugIds: ['cefoxitin'],
        cells: {
          bfrag: c('++', 'đang tăng đề kháng'), oral: c('++'), pepto: c('++'), cdiff: c('0'), atypical: c('0')
        }
      },
      {
        id: 'aa-clinda',
        name: 'Clindamycin',
        linkedDrugIds: ['clindamycin'],
        cells: {
          bfrag: c('+', 'Tỷ lệ kháng B. fragilis > 30-40%'),
          oral: c('+++'),
          pepto: c('+++'),
          cdiff: c('0', 'Nguy cơ gây viêm đại tràng giả mạc', true),
          atypical: c('0')
        }
      },
      {
        id: 'aa-vanco-po',
        name: 'Vancomycin (đường uống)',
        linkedDrugIds: ['vancomycin'],
        cells: {
          bfrag: c('0'),
          oral: c('0'),
          pepto: c('0'),
          cdiff: c('+++', 'Thuốc đầu tay trị viêm đại tràng C. diff'),
          atypical: c('0')
        }
      },
      {
        id: 'aa-macrolide',
        name: 'Macrolides',
        representatives: 'Azithromycin, Clarithromycin',
        linkedDrugIds: ['azithromycin'],
        cells: {
          bfrag: c('0'), oral: c('+'), pepto: c('+'), cdiff: c('0'), atypical: c('+++')
        }
      },
      {
        id: 'aa-resp-fq',
        name: 'Quinolone hô hấp',
        representatives: 'Levofloxacin, Moxifloxacin',
        linkedDrugIds: ['levofloxacin', 'moxifloxacin'],
        cells: {
          bfrag: c('++', 'chỉ Moxifloxacin'),
          oral: c('++', 'chỉ Moxifloxacin'),
          pepto: c('++'),
          cdiff: c('0'),
          atypical: c('+++')
        }
      },
      {
        id: 'aa-tetra',
        name: 'Tetracyclines / Tigecycline',
        representatives: 'Doxycycline, Minocycline, Tigecycline',
        linkedDrugIds: ['tigecyclin'],
        cells: {
          bfrag: c('+++', 'Tigecycline'), oral: c('++'), pepto: c('++'), cdiff: c('0'), atypical: c('+++')
        }
      }
    ]
  }
];

/* ============================================================================
 * BẢNG 3 (pho-ks.md): TRA CỨU NGƯỢC THEO 12 TÁC NHÂN VI SINH LÂM SÀNG CỤ THỂ
 * ============================================================================ */
export const PATHOGEN_GUIDES: PathogenGuideItem[] = [
  {
    id: 'path-mssa',
    name: 'MSSA',
    subtitle: 'Staphylococcus aureus nhạy Methicillin',
    category: 'gram_pos',
    keywords: ['tu cau vang', 'staph', 'methicillin sensitive'],
    firstLine: [
      { label: 'Oxacillin' },
      { label: 'Nafcillin' },
      { label: 'Cefazolin', drugId: 'cefazolin' }
    ],
    alternative: [
      { label: 'Cefuroxime', drugId: 'cefuroxim' },
      { label: 'Amox/Clav', drugId: 'amox_clav' },
      { label: 'Amp/Sul', drugId: 'ampicillin_sulbactam' },
      { label: 'Vancomycin', drugId: 'vancomycin', note: 'kém hơn β-lactam trên MSSA' }
    ],
    intrinsicResistance: ['Penicillin G/V', 'Aztreonam'],
    clinicalPearlVi: 'Luôn ưu tiên hạ bậc từ Vancomycin xuống Oxacillin hoặc Cefazolin ngay khi cấy ra MSSA — giảm rõ rệt tỷ lệ tử vong.',
    clinicalPearlEn: 'Always de-escalate from Vancomycin to Oxacillin or Cefazolin for confirmed MSSA bacteremia.'
  },
  {
    id: 'path-mrsa',
    name: 'MRSA',
    subtitle: 'Staphylococcus aureus kháng Methicillin',
    category: 'gram_pos',
    keywords: ['tu cau khang', 'pbp2a'],
    firstLine: [
      { label: 'Vancomycin', drugId: 'vancomycin' },
      { label: 'Linezolid', drugId: 'linezolid' },
      { label: 'Daptomycin', drugId: 'daptomycin', note: 'tránh viêm phổi' },
      { label: 'Ceftaroline' }
    ],
    alternative: [
      { label: 'Co-trimoxazole', drugId: 'tmp_smx' },
      { label: 'Doxycycline' },
      { label: 'Clindamycin', drugId: 'clindamycin' },
      { label: 'Teicoplanin', drugId: 'teicoplanin' }
    ],
    intrinsicResistance: ['Tất cả β-lactam thông thường (Penicillin, Cephalosporin TH1–4, Carbapenem)'],
    clinicalPearlVi: 'Daptomycin bị surfactant bất hoạt nên KHÔNG dùng cho viêm phổi MRSA; ưu tiên Linezolid hoặc Vancomycin.',
    clinicalPearlEn: 'Avoid Daptomycin in MRSA pneumonia due to surfactant inactivation; use Linezolid or Vancomycin.'
  },
  {
    id: 'path-efaecalis',
    name: 'Enterococcus faecalis',
    subtitle: 'Cầu khuẩn đường ruột (thường còn nhạy Ampicillin)',
    category: 'gram_pos',
    keywords: ['enterococci', 'cau khuan ruot'],
    firstLine: [
      { label: 'Ampicillin', drugId: 'ampicillin_sulbactam' },
      { label: 'Amoxicillin', drugId: 'amox_clav' },
      { label: 'Penicillin G' }
    ],
    alternative: [
      { label: 'Vancomycin', drugId: 'vancomycin' },
      { label: 'Linezolid', drugId: 'linezolid' },
      { label: 'Daptomycin', drugId: 'daptomycin' }
    ],
    intrinsicResistance: ['Tất cả Cephalosporin (TH1–4)', 'Clindamycin', 'TMP-SMX'],
    clinicalPearlVi: 'Cephalosporin kháng tự nhiên với Enterococcus (quy tắc LAME). Trong viêm nội tâm mạc E. faecalis, phối hợp Ampicillin + Ceftriaxone để hiệp đồng.',
    clinicalPearlEn: 'Intrinsically resistant to cephalosporins (LAME rule). Ampicillin + Ceftriaxone provides synergy for endocarditis.'
  },
  {
    id: 'path-vre',
    name: 'VRE',
    subtitle: 'Enterococcus kháng Vancomycin (chủ yếu E. faecium)',
    category: 'mdr',
    keywords: ['e. faecium', 'vancomycin resistant'],
    firstLine: [
      { label: 'Linezolid', drugId: 'linezolid' },
      { label: 'Daptomycin', drugId: 'daptomycin', note: 'liều cao 8–12 mg/kg' },
      { label: 'Tigecycline', drugId: 'tigecyclin' }
    ],
    alternative: [
      { label: 'Quinupristin-Dalfopristin', note: 'chỉ E. faecium' },
      { label: 'Fosfomycin', drugId: 'fosfomycin', note: 'UTI không biến chứng' }
    ],
    intrinsicResistance: ['Vancomycin', 'Penicillin', 'Tất cả β-lactam thông thường'],
    clinicalPearlVi: 'Với nhiễm khuẩn huyết do VRE, ưu tiên Daptomycin liều cao (8–12 mg/kg/ngày) hoặc Linezolid.',
    clinicalPearlEn: 'High-dose Daptomycin (8–12 mg/kg) or Linezolid are preferred for invasive VRE infections.'
  },
  {
    id: 'path-strep-pneumo',
    name: 'Streptococcus pneumoniae',
    subtitle: 'Phế cầu khuẩn (tác nhân hàng đầu CAP & viêm màng não)',
    category: 'gram_pos',
    keywords: ['phe cau', 'cap', 'viem phoi', 'viem mang nao'],
    firstLine: [
      { label: 'Penicillin G' },
      { label: 'Amoxicillin', drugId: 'amox_clav' },
      { label: 'Ceftriaxone', drugId: 'ceftriaxon' },
      { label: 'Cefotaxime', drugId: 'cefotaxim' }
    ],
    alternative: [
      { label: 'Levofloxacin', drugId: 'levofloxacin' },
      { label: 'Moxifloxacin', drugId: 'moxifloxacin' },
      { label: 'Vancomycin', drugId: 'vancomycin' },
      { label: 'Linezolid', drugId: 'linezolid' }
    ],
    intrinsicResistance: ['Aminoglycoside đơn trị liệu', 'Aztreonam'],
    clinicalPearlVi: 'Trong viêm màng não mủ nghi ngờ phế cầu giảm nhạy cảm, phối hợp kinh nghiệm Ceftriaxone liều cao + Vancomycin.',
    clinicalPearlEn: 'For suspected pneumococcal meningitis, combine high-dose Ceftriaxone + Vancomycin empirically.'
  },
  {
    id: 'path-pa',
    name: 'Pseudomonas aeruginosa',
    subtitle: 'Trực khuẩn mủ xanh (nguy cơ cao ở HAP/VAP, ICU, giảm bạch cầu hạt)',
    category: 'gram_neg',
    keywords: ['mu xanh', 'pa', 'dtr-pa', 'hap', 'vap'],
    firstLine: [
      { label: 'Ceftazidime', drugId: 'ceftazidim' },
      { label: 'Cefepime', drugId: 'cefepim' },
      { label: 'Pip/Taz', drugId: 'piperacillin_tazo' },
      { label: 'Meropenem', drugId: 'meropenem' },
      { label: 'Imipenem', drugId: 'imipenem' },
      { label: 'Ciprofloxacin', drugId: 'ciprofloxacin' },
      { label: 'Levofloxacin', drugId: 'levofloxacin' }
    ],
    alternative: [
      { label: 'Ceftolozane-tazobactam', drugId: 'ceftolozan_tazo' },
      { label: 'CAZ-AVI', drugId: 'ceftazidim_avibactam' },
      { label: 'Colistin', drugId: 'colistin' },
      { label: 'Tobramycin', drugId: 'tobramycin' },
      { label: 'Amikacin', drugId: 'amikacin' }
    ],
    intrinsicResistance: ['Ceftriaxone', 'Ertapenem', 'Amp/Sul', 'Tigecycline', 'Vancomycin', 'Clindamycin', 'Metronidazole'],
    clinicalPearlVi: 'Bẫy lâm sàng kinh điển: Ceftriaxone, Ertapenem và Tigecycline KHÔNG diệt được P. aeruginosa. Ưu tiên truyền kéo dài β-lactam để tối ưu %fT>MIC.',
    clinicalPearlEn: 'Ceftriaxone, Ertapenem, and Tigecycline lack antipseudomonal activity. Use extended infusion β-lactams for severe infections.'
  },
  {
    id: 'path-ab',
    name: 'Acinetobacter baumannii',
    subtitle: 'CRAB — Tác nhân ICU hàng đầu tại Việt Nam',
    category: 'mdr',
    keywords: ['crab', 'acineto', 'vap', 'icu'],
    firstLine: [
      { label: 'Ampicillin-sulbactam', drugId: 'ampicillin_sulbactam', note: 'liều cao' },
      { label: 'Imipenem', drugId: 'imipenem' },
      { label: 'Meropenem', drugId: 'meropenem' }
    ],
    alternative: [
      { label: 'Colistin', drugId: 'colistin' },
      { label: 'Polymyxin B' },
      { label: 'Minocycline' },
      { label: 'Tigecycline', drugId: 'tigecyclin', note: 'liều cao' },
      { label: 'Sulbactam-Durlobactam' },
      { label: 'Cefiderocol' }
    ],
    intrinsicResistance: ['Ceftriaxone', 'Ertapenem', 'Aztreonam', 'Macrolide'],
    clinicalPearlVi: 'Với CRAB nặng, IDSA 2024 khuyến cáo phối hợp ít nhất 2 thuốc có hoạt tính, nền tảng là Sulbactam liều cao (6–9 g/ngày) kết hợp Colistin hoặc Tigecycline/Minocycline.',
    clinicalPearlEn: 'For severe CRAB, use combination therapy anchored on high-dose Sulbactam (6–9 g/day) plus Colistin or Tigecycline/Minocycline.'
  },
  {
    id: 'path-esbl',
    name: 'Enterobacterales sinh ESBL',
    subtitle: 'E. coli, Klebsiella pneumoniae sinh men β-lactamase phổ rộng',
    category: 'mdr',
    keywords: ['e. coli', 'klebsiella', 'ambler a'],
    firstLine: [
      { label: 'Meropenem', drugId: 'meropenem' },
      { label: 'Imipenem', drugId: 'imipenem' },
      { label: 'Ertapenem', drugId: 'ertapenem' }
    ],
    alternative: [
      { label: 'Ceftolozane-tazobactam', drugId: 'ceftolozan_tazo' },
      { label: 'CAZ-AVI', drugId: 'ceftazidim_avibactam' },
      { label: 'Amikacin', drugId: 'amikacin' },
      { label: 'Tigecycline', drugId: 'tigecyclin' },
      { label: 'Fosfomycin', drugId: 'fosfomycin', note: 'viêm bàng quang' }
    ],
    intrinsicResistance: ['Penicillin đơn thuần', 'Cephalosporin TH1–4', 'Aztreonam'],
    clinicalPearlVi: 'Theo thử nghiệm MERINO, tránh dùng Pip/Taz cho nhiễm khuẩn huyết do ESBL nặng; ưu tiên Carbapenem (Meropenem/Imipenem hoặc Ertapenem nếu không có nguy cơ Pseudomonas).',
    clinicalPearlEn: 'Per MERINO trial, Carbapenems remain first-line for invasive ESBL infections over Pip/Taz.'
  },
  {
    id: 'path-cre',
    name: 'CRE',
    subtitle: 'Enterobacterales kháng Carbapenem (KPC / OXA-48 / MBL-NDM)',
    category: 'mdr',
    keywords: ['kpc', 'ndm', 'oxa-48', 'mbl', 'carbapenemase'],
    firstLine: [
      { label: 'CAZ-AVI', drugId: 'ceftazidim_avibactam', note: 'KPC, OXA-48' },
      { label: 'Meropenem-vaborbactam', note: 'KPC' },
      { label: 'Cefiderocol', note: 'KPC, MBL, OXA-48' },
      { label: 'Colistin', drugId: 'colistin' },
      { label: 'Tigecycline', drugId: 'tigecyclin' }
    ],
    alternative: [
      { label: 'CAZ-AVI + Aztreonam', drugId: 'aztreonam', note: 'bắt buộc nếu sinh MBL/NDM' },
      { label: 'Plazomicin' },
      { label: 'Fosfomycin IV', drugId: 'fosfomycin' }
    ],
    intrinsicResistance: ['Carbapenem cổ điển đơn trị liệu', 'Penicillin', 'Cephalosporin tiêu chuẩn'],
    clinicalPearlVi: 'Cần xác định kiểu men carbapenemase nhanh (NG-Test CARBA 5 / PCR): nếu dương tính NDM/MBL, phối hợp CAZ-AVI + Aztreonam hoặc Cefiderocol.',
    clinicalPearlEn: 'Identify carbapenemase genotype rapidly: for NDM/MBL producers, use CAZ-AVI + Aztreonam or Cefiderocol.'
  },
  {
    id: 'path-steno',
    name: 'Stenotrophomonas maltophilia',
    subtitle: 'Trực khuẩn Gram (-) không lên men kháng tự nhiên Carbapenem',
    category: 'mdr',
    keywords: ['steno', 'cotrim', 'khong len men'],
    firstLine: [
      { label: 'Co-trimoxazole (TMP-SMX)', drugId: 'tmp_smx' }
    ],
    alternative: [
      { label: 'Levofloxacin', drugId: 'levofloxacin' },
      { label: 'Minocycline' },
      { label: 'Tigecycline', drugId: 'tigecyclin' },
      { label: 'Cefiderocol' },
      { label: 'CAZ-AVI + Aztreonam', drugId: 'ceftazidim_avibactam', note: 'cứu cánh' }
    ],
    intrinsicResistance: ['Carbapenem (Imipenem, Meropenem — kháng tự nhiên 100%)', 'Aminoglycoside'],
    clinicalPearlVi: 'Thường xuất hiện ở bệnh nhân ICU đã dùng kéo dài Carbapenem. Cân nhắc phối hợp 2 thuốc (TMP-SMX + Levofloxacin/Minocycline) cho ca nặng.',
    clinicalPearlEn: 'Intrinsically resistant to all Carbapenems. Consider dual therapy (TMP-SMX + Levofloxacin or Minocycline) for severe infections.'
  },
  {
    id: 'path-anaerobe',
    name: 'Vi khuẩn Kỵ khí (B. fragilis)',
    subtitle: 'Nhiễm trùng ổ bụng, áp xe, viêm phổi hít, hoại tử mô mềm',
    category: 'anaerobe_atypical',
    keywords: ['ky khi', 'bacteroides', 'o bung', 'ap xe', 'clostridium'],
    firstLine: [
      { label: 'Metronidazole', drugId: 'metronidazol' },
      { label: 'Pip/Taz', drugId: 'piperacillin_tazo' },
      { label: 'Amp/Sul', drugId: 'ampicillin_sulbactam' },
      { label: 'Meropenem', drugId: 'meropenem' },
      { label: 'Imipenem', drugId: 'imipenem' },
      { label: 'Cefoxitin', drugId: 'cefoxitin' }
    ],
    alternative: [
      { label: 'Clindamycin', drugId: 'clindamycin', note: 'kháng B. fragilis tăng' },
      { label: 'Moxifloxacin', drugId: 'moxifloxacin' },
      { label: 'Tigecycline', drugId: 'tigecyclin' }
    ],
    intrinsicResistance: ['Aminoglycoside', 'Aztreonam', 'Ceftriaxone/Cefepime đơn thuần', 'Ciprofloxacin/Levofloxacin'],
    clinicalPearlVi: 'Tránh phủ kép kỵ khí (Double Anaerobic Coverage): KHÔNG thêm Metronidazole khi bệnh nhân đã dùng Pip/Taz, Amp/Sul, Amox/Clav hoặc Carbapenem (trừ điều trị C. difficile).',
    clinicalPearlEn: 'Avoid redundant double anaerobic coverage: do not add Metronidazole to Pip/Taz, Amp/Sul, or Carbapenems.'
  },
  {
    id: 'path-atypical',
    name: 'Vi khuẩn Không điển hình',
    subtitle: 'Mycoplasma pneumoniae, Chlamydia pneumoniae, Legionella pneumophila',
    category: 'anaerobe_atypical',
    keywords: ['atypical', 'cap', 'viem phoi cong dong', 'noi bao'],
    firstLine: [
      { label: 'Azithromycin', drugId: 'azithromycin' },
      { label: 'Clarithromycin' },
      { label: 'Doxycycline' },
      { label: 'Levofloxacin', drugId: 'levofloxacin' },
      { label: 'Moxifloxacin', drugId: 'moxifloxacin' }
    ],
    alternative: [
      { label: 'Ciprofloxacin', drugId: 'ciprofloxacin', note: 'Legionella' },
      { label: 'Minocycline' }
    ],
    intrinsicResistance: ['Tất cả kháng sinh ức chế tổng hợp vách tế bào (Penicillin, Cephalosporin, Carbapenem, Aztreonam, Vancomycin)'],
    clinicalPearlVi: 'Mycoplasma không có vách peptidoglycan; Legionella & Chlamydia ký sinh nội bào -> Bắt buộc dùng kháng sinh thấm nội bào (Macrolide, Tetracycline hoặc Quinolone hô hấp).',
    clinicalPearlEn: 'Cell-wall active agents are completely ineffective. Must use intracellularly active Macrolides, Tetracyclines, or Respiratory Fluoroquinolones.'
  }
];

/* ============================================================================
 * 7 NGUYÊN TẮC LÂM SÀNG & LỖ HỔNG PHỔ TÁC ĐỘNG (MERGED + pho-ks.md)
 * ============================================================================ */
export const SPECTRUM_GAP_RULES: SpectrumGapRule[] = [
  {
    id: 1,
    titleVi: 'Lỗ hổng phổ Cephalosporin — Quy tắc "LAME"',
    titleEn: 'Cephalosporin Spectrum Gap — The "LAME" Rule',
    tag: 'LAME Rule',
    accent: 'rose',
    summaryVi:
      'Tất cả các Cephalosporin (từ thế hệ 1 đến thế hệ 4) đều KHÔNG có hoạt tính trên 4 tác nhân "LAME". Riêng Ceftaroline (TH5) gắn được PBP2a để diệt MRSA nhưng vẫn không phủ được Listeria, Atypical hay Enterococcus faecium.',
    summaryEn:
      'All 1st–4th generation Cephalosporins lack activity against LAME pathogens. Only 5th-gen Ceftaroline adds MRSA coverage via PBP2a binding.',
    highlights: [
      'L — Listeria monocytogenes: 0',
      'A — Atypical bacteria (Vi khuẩn không điển hình): 0',
      'M — MRSA: 0 (trừ Ceftaroline TH5)',
      'E — Enterococcus spp.: 0'
    ]
  },
  {
    id: 2,
    titleVi: 'Lỗ hổng Antipseudomonal trong Carbapenem & Cephalosporin TH3',
    titleEn: 'Antipseudomonal Gaps in Carbapenems & 3rd-Gen Cephalosporins',
    tag: 'Thiếu nhóm "PEA" & PA',
    accent: 'amber',
    summaryVi:
      'Ertapenem là carbapenem duy nhất KHÔNG có tác dụng trên nhóm "PEA" (Pseudomonas, Enterococcus, Acinetobacter). Tương tự, trong nhóm Cephalosporin TH3, Ceftriaxone và Cefotaxime KHÔNG diệt được Pseudomonas aeruginosa — chỉ có Ceftazidime (TH3) và Cefepime (TH4) có hoạt tính antipseudomonal.',
    summaryEn:
      'Ertapenem lacks activity against "PEA" (Pseudomonas, Enterococcus, Acinetobacter). Among 3rd-gen Cephalosporins, Ceftriaxone/Cefotaxime miss P. aeruginosa (use Ceftazidime or Cefepime).',
    highlights: [
      'Ertapenem: P (Pseudomonas) = 0 | E (Enterococcus) = 0 | A (Acinetobacter) = 0',
      'Ceftriaxone & Cefotaxime: KHÔNG diệt P. aeruginosa',
      'Antipseudomonal Cepha: Ceftazidime (TH3), Cefepime (TH4), Ceftolozane/Tazo, CAZ-AVI'
    ]
  },
  {
    id: 3,
    titleVi: 'Đặc điểm đặc thù của Tigecycline — Nhóm "3P" kháng tự nhiên',
    titleEn: 'Tigecycline Spectrum Gap — Natural "3P" Resistance',
    tag: 'Nhóm "3P" & NKH',
    accent: 'orange',
    summaryVi:
      'Tigecycline có phổ cực rộng trên vi khuẩn đa kháng (MRSA, VRE, ESBL, CRE, CRAB, Kỵ khí). Tuy nhiên, Tigecycline KHÔNG có tác dụng trên nhóm vi khuẩn "3P" và có nồng độ trong máu/nước tiểu rất thấp nên tránh dùng đơn trị cho nhiễm khuẩn huyết hoặc nhiễm khuẩn tiết niệu.',
    summaryEn:
      'Tigecycline covers MRSA, VRE, ESBL, CRE, CRAB & anaerobes, but intrinsically misses the "3P" pathogens and achieves low serum/urine levels.',
    highlights: [
      'Kháng tự nhiên "3P": Pseudomonas aeruginosa, Proteus spp., Providencia/Morganella spp.',
      'Thể tích phân bố lớn, nồng độ huyết thanh thấp → không ưu tiên đơn trị nhiễm khuẩn huyết'
    ]
  },
  {
    id: 4,
    titleVi: 'Đặc điểm đặc thù của Polymyxin (Colistin / Polymyxin B)',
    titleEn: 'Polymyxin (Colistin / Polymyxin B) Intrinsic Resistance',
    tag: 'Kháng tự nhiên MDR',
    accent: 'indigo',
    summaryVi:
      'Polymyxin tác dụng rất mạnh trên trực khuẩn Gram âm hiếu khí đa kháng (CRE, CRAB, MDR-PA), nhưng hoàn toàn KHÔNG có tác dụng trên vi khuẩn Gram dương, vi khuẩn kỵ khí và một số trực khuẩn Gram âm đề kháng tự nhiên.',
    summaryEn:
      'Polymyxins are potent against MDR Gram-negatives (CRE, CRAB, MDR-PA) but have zero activity against Gram-positives, anaerobes, and specific intrinsically resistant Gram-negatives.',
    highlights: [
      'Gram dương: 0 | Vi khuẩn kỵ khí: 0',
      'Gram âm kháng tự nhiên: Proteus spp., Serratia marcescens, Providencia spp., Burkholderia cepacia'
    ]
  },
  {
    id: 5,
    titleVi: 'Khoảng trống của Monobactam (Aztreonam) & Phối hợp cứu cánh MBL',
    titleEn: 'Monobactam (Aztreonam) Narrow Spectrum & MBL Pearl',
    tag: 'Chỉ Gram (-) & MBL',
    accent: 'sky',
    summaryVi:
      'Aztreonam chỉ diệt trực khuẩn Gram âm hiếu khí (Gram dương = 0, Kỵ khí = 0). Điểm giá trị nhất trên lâm sàng: Aztreonam không bị thủy phân bởi metallo-β-lactamase (NDM, VIM, IMP), nên khi phối hợp với Ceftazidime-avibactam tạo thành phác đồ cứu cánh chuẩn cho CRE sinh MBL.',
    summaryEn:
      'Aztreonam covers aerobic Gram-negatives only. Because it resists hydrolysis by metallo-β-lactamases (NDM/VIM/IMP), combining it with CAZ-AVI is first-line for MBL-producing CRE.',
    highlights: [
      'Gram dương: 0 | Kỵ khí: 0 | An toàn hầu hết ca dị ứng Penicillin',
      'Bền vững trước men MBL (NDM / VIM / IMP)',
      'CAZ-AVI + Aztreonam: Phác đồ đầu tay cho CRE sinh MBL'
    ]
  },
  {
    id: 6,
    titleVi: 'Quy luật Vi khuẩn kỵ khí & Aminoglycoside / Metronidazole',
    titleEn: 'Anaerobes vs Aminoglycosides & Metronidazole O₂ Rule',
    tag: 'Cơ chế vận chuyển O₂',
    accent: 'purple',
    summaryVi:
      'Aminoglycoside (Gentamicin, Amikacin, Tobramycin) cần chuỗi vận chuyển electron phụ thuộc oxy để xâm nhập màng tế bào vi khuẩn nên kháng tự nhiên 100% với kỵ khí. Ngược lại, Metronidazole cần môi trường khử của vi khuẩn kỵ khí để hoạt hóa nên hoàn toàn vô hiệu trên vi khuẩn hiếu khí.',
    summaryEn:
      'Aminoglycosides require O₂-dependent active transport (0% anaerobic activity). Conversely, Metronidazole requires anaerobic reduction to activate (0% aerobic activity).',
    highlights: [
      'Aminoglycoside: kháng tự nhiên 100% với toàn bộ vi khuẩn kỵ khí',
      'Metronidazole: hoàn toàn không tác dụng trên vi khuẩn hiếu khí'
    ]
  },
  {
    id: 7,
    titleVi: 'Kháng sinh tác động vách tế bào vô hiệu trên Vi khuẩn Không điển hình',
    titleEn: 'Cell-Wall Active Agents Miss All Atypical Pathogens',
    tag: 'Không vách / Nội bào',
    accent: 'teal',
    summaryVi:
      'Mycoplasma pneumoniae không có vách tế bào peptidoglycan; Chlamydia và Legionella ký sinh nội bào. Do đó, toàn bộ kháng sinh ức chế tổng hợp vách tế bào (Penicillin, Cephalosporin, Carbapenem, Aztreonam, Vancomycin) đều hoàn toàn không có tác dụng.',
    summaryEn:
      'Mycoplasma lacks a peptidoglycan cell wall; Chlamydia and Legionella are intracellular. All β-lactams and Glycopeptides are completely ineffective.',
    highlights: [
      'Tất cả β-lactam & Vancomycin: 0 hoạt tính',
      'Bắt buộc lựa chọn: Macrolide, Tetracycline (Doxycycline) hoặc Fluoroquinolone hô hấp'
    ]
  }
];
