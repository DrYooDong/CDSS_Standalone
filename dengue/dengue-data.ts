/**
 * CliniPortal CDSS — Dengue Data & Knowledge Base (Bộ Y Tế 2026)
 * Chuẩn hóa 100% theo Quyết định số 3848/QĐ-BYT ngày 08/12/2026 (thay thế QĐ 2760/QĐ-BYT năm 2023)
 */

import { Gender, DengueAgeGroup, ColloidType } from '../cdss-types';

/**
 * Bảng Cân Nặng Chuẩn CDC 2014 Theo Tuổi & Giới (Phụ lục 11 - QĐ 3848/QĐ-BYT ngày 08/12/2026)
 */
export const CDC_STANDARD_WEIGHT: Record<number, { male: number; female: number }> = {
  2:  { male: 13, female: 12 },
  3:  { male: 14, female: 14 },
  4:  { male: 16, female: 16 },
  5:  { male: 18, female: 18 },
  6:  { male: 21, female: 20 },
  7:  { male: 23, female: 23 },
  8:  { male: 26, female: 26 },
  9:  { male: 29, female: 29 },
  10: { male: 32, female: 33 },
  11: { male: 36, female: 37 },
  12: { male: 40, female: 42 },
  13: { male: 45, female: 46 },
  14: { male: 51, female: 49 },
  15: { male: 56, female: 52 },
  16: { male: 61, female: 54 },
};

/**
 * Lấy cân nặng chuẩn theo tuổi và giới tính (Phụ lục 11 - CDC 2014)
 */
export function getCDCStandardWeight(age: number, gender: Gender): number {
  if (age < 2) {
    return gender === 'male' ? 10 : 9.5;
  }
  if (age > 16) {
    return gender === 'male' ? 60 : 50;
  }
  const entry = CDC_STANDARD_WEIGHT[Math.round(age)];
  return entry ? entry[gender] : 30;
}

/**
 * Danh sách Chiều Cao (cm) & Cân Nặng (kg) trong 02 Bảng Tra Nhanh Chống Sốc SXH Người Lớn
 * (Phụ lục 11 - Quyết định 3848/QĐ-BYT ngày 08/12/2026)
 */
export const ADULT_SHOCK_HEIGHTS = [
  145, 147, 149, 151, 153, 155, 157, 159, 161, 163, 165,
  167, 169, 171, 173, 175, 177, 179, 181, 183, 185, 187
];

export const ADULT_SHOCK_WEIGHTS = [
  45, 47, 49, 51, 53, 55, 57, 59, 61, 63, 65, 67, 69, 71,
  73, 75, 77, 79, 81, 83, 85, 87, 89, 91, 93, 95, 97, 99, 101
];

/**
 * Tính giá trị ô trong Bảng Cân Nặng Chống Sốc SXH Người Lớn (Phụ lục 11 - QĐ 3848/QĐ-BYT)
 * - BMI < 25 kg/m²: Sử dụng cân nặng thực tế BN
 * - BMI >= 25 kg/m²: CN hiệu chỉnh = CN lý tưởng + 0.4 x (CN thực - CN lý tưởng)
 */
export function getAdultShockCell(heightCm: number, weightKg: number, gender: Gender): {
  bmi: number;
  isAdjusted: boolean;
  ibw: number;
  adjBw: number;
  tableWeight: number;
} {
  const heightM = heightCm / 100;
  const bmi = Math.round((weightKg / (heightM * heightM)) * 10) / 10;
  const isAdjusted = bmi >= 25.0;

  const ibwRaw = gender === 'male'
    ? 50.0 + 0.91 * (heightCm - 152.4)
    : 45.5 + 0.91 * (heightCm - 152.4);
  const ibw = Math.round(ibwRaw * 10) / 10;

  const adjBwRaw = ibwRaw + 0.4 * (weightKg - ibwRaw);
  const adjBw = Math.round(adjBwRaw * 10) / 10;
  const tableWeight = isAdjusted ? Math.round(Math.round(adjBwRaw * 10) / 10) : weightKg;

  return {
    bmi,
    isAdjusted,
    ibw,
    adjBw,
    tableWeight
  };
}

/**
 * Định nghĩa template bậc truyền dịch theo Phân độ và Độ tuổi (QĐ 3848/QĐ-BYT 08/12/2026)
 */
export interface FluidStageTemplate {
  stageName: string;
  fluidKind?: 'crystalloid' | 'colloid';
  defaultRateMlKgH: number;
  rateOptions: number[];
  defaultDurationHours: number;
  durationOptions: number[];
  hctCheckRequired: boolean;
  notes: string;
}

export const DENGUE_FLUID_TEMPLATES = {
  // 1. SXHD có Dấu hiệu cảnh báo (Phụ lục 3, 4, 5 — QĐ 3848/QĐ-BYT 2026)
  warning_signs: {
    child: [
      {
        stageName: 'Cữ 1: Bù dịch ban đầu (Trẻ em < 16T)',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 6,
        rateOptions: [6, 7, 10],
        defaultDurationHours: 2,
        durationOptions: [1, 2, 3],
        hctCheckRequired: true,
        notes: 'Phụ lục 3 (QĐ 3848/BYT 2026): RL/Ringer acetat/NaCl 0.9% 6 - 7 ml/kg/h x 1 - 3 giờ. Nếu chi mát, CRT ≥ 3s hoặc PI < 0.7, mạch nhanh, HA bình thường: chọn tốc độ 10 ml/kg/h x 1 giờ rồi đánh giá lại (cải thiện → 6-7 ml/kg/h; sốc → 20 ml/kg/h).'
      },
      {
        stageName: 'Cữ 2: Giảm tốc độ bậc 1 (5 ml/kg/h)',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 5,
        rateOptions: [5],
        defaultDurationHours: 3,
        durationOptions: [2, 3, 4],
        hctCheckRequired: true,
        notes: 'Phụ lục 3 (QĐ 3848/BYT 2026): Truyền 5 ml/kg/h trong 2 - 4 giờ. Theo dõi độ ấm chi, CRT hoặc PI, mạch, HA, nước tiểu và Hct mỗi 2 - 4 giờ.'
      },
      {
        stageName: 'Cữ 3: Giảm tốc độ bậc 2 (3 ml/kg/h)',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 3,
        rateOptions: [3],
        defaultDurationHours: 3,
        durationOptions: [2, 3, 4],
        hctCheckRequired: true,
        notes: 'Phụ lục 3 (QĐ 3848/BYT 2026): Nếu mạch, HA ổn định, Hct giảm, nước tiểu ≥ 0.5 ml/kg/h: giảm 3 ml/kg/h trong 2 - 4 giờ.'
      },
      {
        stageName: 'Cữ 4: Duy trì 1.5 ml/kg/h & Cai dịch (Mới 2026)',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 1.5,
        rateOptions: [1.5],
        defaultDurationHours: 6,
        durationOptions: [4, 6, 8, 12],
        hctCheckRequired: true,
        notes: 'Cập nhật mới Phụ lục 3 & Mục 3.2.1.4 (QĐ 3848/BYT 2026): Sau nấc 3 ml/kg/h tiếp tục duy trì 1.5 ml/kg/h. Nếu lâm sàng tiếp tục cải thiện, Hct bình thường, nước tiểu ≥ 0.5 ml/kg/h → NGƯNG DỊCH sau 24 - 48 giờ.'
      }
    ],
    adolescent: [
      {
        stageName: 'Cữ 1: Khởi đầu (Thiếu niên 13 - 15 tuổi)',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 6,
        rateOptions: [6, 7, 10],
        defaultDurationHours: 2,
        durationOptions: [1, 2, 3],
        hctCheckRequired: true,
        notes: 'Phụ lục 4 (QĐ 3848/BYT 2026): RL/Ringer acetat/NaCl 0.9% 6 - 7 ml/kg/h x 1 - 3 giờ (hoặc 10 ml/kg/h x 1h nếu chi mát, CRT ≥ 3s hoặc PI < 1, mạch nhanh, HA bình thường).'
      },
      {
        stageName: 'Cữ 2: Giảm tốc độ nấc 1 (5 ml/kg/h)',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 5,
        rateOptions: [5],
        defaultDurationHours: 2,
        durationOptions: [2, 3, 4],
        hctCheckRequired: true,
        notes: 'Phụ lục 4 (QĐ 3848/BYT 2026): Truyền 5 ml/kg/h trong 2 - 4 giờ. Theo dõi lâm sàng, PI/CRT và Hct mỗi 1 - 2 giờ.'
      },
      {
        stageName: 'Cữ 3: Giảm tốc độ nấc 2 (3 ml/kg/h)',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 3,
        rateOptions: [3],
        defaultDurationHours: 2,
        durationOptions: [2, 3, 4],
        hctCheckRequired: true,
        notes: 'Phụ lục 4 (QĐ 3848/BYT 2026): Truyền 3 ml/kg/h trong 2 - 4 giờ khi mạch, HA ổn định, Hct giảm, nước tiểu ≥ 0.5 ml/kg/h.'
      },
      {
        stageName: 'Cữ 4: Duy trì 1.5 ml/kg/h & Ngưng dịch',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 1.5,
        rateOptions: [1.5],
        defaultDurationHours: 6,
        durationOptions: [4, 6, 8, 12],
        hctCheckRequired: true,
        notes: 'Phụ lục 4 (QĐ 3848/BYT 2026): Duy trì 1.5 ml/kg/h trong 4 - 12 giờ. NGƯNG DỊCH sau 24 - 48 giờ khi lâm sàng cải thiện, Hct bình thường, ăn uống được.'
      }
    ],
    adult: [
      {
        stageName: 'Cữ 1: Bù ban đầu (Người lớn ≥ 16 tuổi)',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 6,
        rateOptions: [6],
        defaultDurationHours: 2,
        durationOptions: [1, 2],
        hctCheckRequired: true,
        notes: 'Phụ lục 5 & Mục 3.2.2.2 (QĐ 3848/BYT 2026): RL, Ringer acetat (nếu tổn thương gan) hoặc NaCl 0.9% 6 ml/kg/h trong 1 - 2 giờ. Nếu vào sốc → chống sốc theo Phụ lục 9 với liều đầu là CAO PHÂN TỬ 10 - 15 ml/kg/h.'
      },
      {
        stageName: 'Cữ 2: Giảm tốc độ bậc 1 (3 ml/kg/h)',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 3,
        rateOptions: [3],
        defaultDurationHours: 3,
        durationOptions: [2, 3, 4],
        hctCheckRequired: true,
        notes: 'Phụ lục 5 (QĐ 3848/BYT 2026): Truyền 3 ml/kg/h trong 2 - 4 giờ. Theo dõi lâm sàng, CRT hoặc PI và Hct mỗi 2 - 4 giờ.'
      },
      {
        stageName: 'Cữ 3: Duy trì 1.5 ml/kg/h & Cai dịch',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 1.5,
        rateOptions: [1.5],
        defaultDurationHours: 8,
        durationOptions: [6, 8, 12, 18],
        hctCheckRequired: true,
        notes: 'Phụ lục 5 (QĐ 3848/BYT 2026): Nếu chi ấm, CRT/PI bình thường, nước tiểu ≥ 0.5 - 1 ml/kg/h → duy trì 1.5 ml/kg/h trong 6 - 18 giờ. NGƯNG DỊCH sau 24 - 48 giờ.'
      }
    ]
  },

  // 2. Sốc SXHD (Phụ lục 6, 7, 9 — QĐ 3848/QĐ-BYT 2026)
  shock: {
    child: [
      {
        stageName: 'Cữ 1: Tải dịch chống sốc giờ đầu (20 ml/kg/1h hoặc 30ph)',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 20,
        rateOptions: [20, 40],
        defaultDurationHours: 1,
        durationOptions: [0.5, 1],
        hctCheckRequired: true,
        notes: 'Phụ lục 6 & Mục 3.3.1.2 (QĐ 3848/BYT 2026): RL hoặc NaCl 0.9% 20 ml/kg/1h. Nếu tụt HA nặng (HATT < 70 + 2×tuổi ở trẻ < 10T; < 90 mmHg ở trẻ ≥ 10T): truyền 20 ml/kg/30 phút (40 ml/kg/h x 0.5h). Đánh giá lại lâm sàng, PI/CRT và Hct.'
      },
      {
        stageName: 'Cữ 2: Cải thiện - Giảm xuống 10 ml/kg/h',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 10,
        rateOptions: [10],
        defaultDurationHours: 1,
        durationOptions: [1, 2],
        hctCheckRequired: true,
        notes: 'Phụ lục 6 (QĐ 3848/BYT 2026): Truyền 10 ml/kg/h trong 1 - 2 giờ. Nếu không cải thiện hoặc Hct ≥ 40% → chuyển Cao phân tử 10 - 20 ml/kg/h x 1h.'
      },
      {
        stageName: 'Cữ 3: Giảm xuống 7 ml/kg/h (Cập nhật 2026)',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 7,
        rateOptions: [7],
        defaultDurationHours: 2,
        durationOptions: [1, 2],
        hctCheckRequired: false,
        notes: 'Cập nhật mới Phụ lục 6 (QĐ 3848/BYT 2026): Giảm tốc độ xuống 7 ml/kg/h (thay cho mức 7.5 cũ) trong 1 - 2 giờ nếu lâm sàng cải thiện và Hct giảm.'
      },
      {
        stageName: 'Cữ 4: Giảm xuống 5 ml/kg/h',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 5,
        rateOptions: [5],
        defaultDurationHours: 3,
        durationOptions: [3, 4],
        hctCheckRequired: true,
        notes: 'Phụ lục 6 (QĐ 3848/BYT 2026): Truyền 5 ml/kg/h trong 3 - 4 giờ. Theo dõi DHST, PI/CRT, nước tiểu và Hct.'
      },
      {
        stageName: 'Cữ 5: Giảm xuống 3 ml/kg/h',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 3,
        rateOptions: [3],
        defaultDurationHours: 4,
        durationOptions: [4, 5, 6],
        hctCheckRequired: true,
        notes: 'Phụ lục 6 (QĐ 3848/BYT 2026): Truyền 3 ml/kg/h trong 4 - 6 giờ.'
      },
      {
        stageName: 'Cữ 6: Duy trì 1.5 ml/kg/h & Cai dịch (Mới 2026)',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 1.5,
        rateOptions: [1.5],
        defaultDurationHours: 6,
        durationOptions: [4, 6, 8, 12],
        hctCheckRequired: true,
        notes: 'Cập nhật mới Phụ lục 6 (QĐ 3848/BYT 2026): Sau nấc 3 ml/kg/h giảm tiếp 1.5 ml/kg/h. Xem xét NGƯNG DỊCH sau 24 - 48 giờ khi lâm sàng ổn định, Hct bình thường, nước tiểu ≥ 0.5 ml/kg/h.'
      }
    ],
    adolescent: [
      {
        stageName: 'Cữ 1: Tải nhanh giờ đầu (Thiếu niên 13 - 15T: 20 ml/kg/h)',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 20,
        rateOptions: [20],
        defaultDurationHours: 1,
        durationOptions: [1],
        hctCheckRequired: true,
        notes: 'Phụ lục 7 & Mục 5.2.2 (QĐ 3848/BYT 2026): RL hoặc NaCl 0.9% 20 ml/kg/h x 1 giờ. Sử dụng cân nặng hiệu chỉnh (Phụ lục 11) nếu thừa cân/béo phì.'
      },
      {
        stageName: 'Cữ 2: Cải thiện - Giảm xuống 10 ml/kg/h',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 10,
        rateOptions: [10],
        defaultDurationHours: 1,
        durationOptions: [1],
        hctCheckRequired: true,
        notes: 'Phụ lục 7 (QĐ 3848/BYT 2026): Thời gian mỗi mức giảm bằng 1/2 trẻ nhỏ (1 giờ) để phòng quá tải dịch.'
      },
      {
        stageName: 'Cữ 3: Giảm xuống 7 ml/kg/h (Cập nhật 2026)',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 7,
        rateOptions: [7],
        defaultDurationHours: 1,
        durationOptions: [1],
        hctCheckRequired: false,
        notes: 'Cập nhật mới Phụ lục 7 (QĐ 3848/BYT 2026): Truyền 7 ml/kg/h trong 1 giờ (thay cho mức 7.5 cũ).'
      },
      {
        stageName: 'Cữ 4: Giảm xuống 5 ml/kg/h',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 5,
        rateOptions: [5],
        defaultDurationHours: 1,
        durationOptions: [1],
        hctCheckRequired: true,
        notes: 'Phụ lục 7 (QĐ 3848/BYT 2026): Truyền 5 ml/kg/h trong 1 giờ. Đánh giá lâm sàng, PI/CRT và Hct.'
      },
      {
        stageName: 'Cữ 5: Giảm xuống 3 ml/kg/h trong 4 - 6 giờ (Cập nhật 2026)',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 3,
        rateOptions: [3],
        defaultDurationHours: 4,
        durationOptions: [4, 5, 6],
        hctCheckRequired: true,
        notes: 'Cập nhật mới Phụ lục 7 (QĐ 3848/BYT 2026): Truyền RL/NaCl 0.9% 3 ml/kg/h trong 4 - 6 giờ trước khi xuống mức 1.5 ml/kg/h.'
      },
      {
        stageName: 'Cữ 6: Duy trì 1.5 ml/kg/h & Cai dịch',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 1.5,
        rateOptions: [1.5],
        defaultDurationHours: 12,
        durationOptions: [12, 14, 18],
        hctCheckRequired: true,
        notes: 'Phụ lục 7 (QĐ 3848/BYT 2026): Duy trì 1.5 ml/kg/h trong 12 - 18 giờ. NGƯNG DỊCH sau 24 - 48 giờ khi ra sốc và Hct bình thường.'
      }
    ],
    adult: [
      {
        stageName: 'Cữ 1: Tải dịch chống sốc người lớn (15 ml/kg/h)',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 15,
        rateOptions: [15],
        defaultDurationHours: 1,
        durationOptions: [1],
        hctCheckRequired: true,
        notes: 'Phụ lục 9 & Mục 3.3.2 (QĐ 3848/BYT 2026): RL hoặc NaCl 0.9% 15 ml/kg/h x 1 giờ (ưu tiên Ringer acetat nếu AST/ALT ≥ 1000 U/L). Đánh giá lại lâm sàng, CRT/PI và Hct ngay sau 1 giờ.'
      },
      {
        stageName: 'Cữ 2: Cải thiện - Giảm 10 ml/kg/h trong 2 giờ',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 10,
        rateOptions: [10],
        defaultDurationHours: 2,
        durationOptions: [1, 2],
        hctCheckRequired: true,
        notes: 'Phụ lục 9 (QĐ 3848/BYT 2026): Truyền 10 ml/kg/h trong 2 giờ. Nếu không cải thiện hoặc Hct tăng → chuyển Cao phân tử 10 - 15 ml/kg/h x 1 giờ.'
      },
      {
        stageName: 'Cữ 3: Giảm xuống 6 ml/kg/h trong 2 giờ',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 6,
        rateOptions: [6],
        defaultDurationHours: 2,
        durationOptions: [2],
        hctCheckRequired: false,
        notes: 'Phụ lục 9 (QĐ 3848/BYT 2026): Giảm tốc độ còn 6 ml/kg/h trong 2 giờ. Theo dõi ran phổi, SpO2 và nước tiểu.'
      },
      {
        stageName: 'Cữ 4: Giảm xuống 3 ml/kg/h trong 5 - 7 giờ',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 3,
        rateOptions: [3],
        defaultDurationHours: 5,
        durationOptions: [5, 6, 7],
        hctCheckRequired: true,
        notes: 'Phụ lục 9 (QĐ 3848/BYT 2026): Truyền 3 ml/kg/h trong 5 - 7 giờ. Theo dõi Hct và lượng bài tiết nước tiểu (≥ 0.5 ml/kg/h).'
      },
      {
        stageName: 'Cữ 5: Duy trì 1.5 ml/kg/h trong 12 giờ & Cai dịch',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 1.5,
        rateOptions: [1.5],
        defaultDurationHours: 12,
        durationOptions: [6, 12],
        hctCheckRequired: true,
        notes: 'Phụ lục 9 (QĐ 3848/BYT 2026): Duy trì 1.5 ml/kg/h trong 12 giờ. Xem xét NGƯNG DỊCH truyền sau 24 giờ khi lâm sàng và Hct ổn định.'
      }
    ]
  },

  // 3. Sốc SXHD Nặng / Nguy kịch (Phụ lục 8 & 10 — QĐ 3848/QĐ-BYT 2026)
  severe_shock: {
    child: [
      {
        stageName: 'Cữ 1: Kiểm tra mạch trung tâm → Bơm TM 20 ml/kg trong 15 phút',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 80,
        rateOptions: [80],
        defaultDurationHours: 0.25,
        durationOptions: [0.25],
        hctCheckRequired: true,
        notes: 'Phụ lục 8 & Mục 3.4.1 (QĐ 3848/BYT 2026): Đánh giá ngay đường thở, nhịp thở, MẠCH TRUNG TÂM (cảnh/bẹn; cánh tay ở nhũ nhi) — nếu không có mạch trung tâm phải CPR ngay! Còn mạch: bơm trực tiếp TM RL/NaCl 0.9% 20 ml/kg/15 phút.'
      },
      {
        stageName: 'Cữ 2: Tiếp nối Cao Phân Tử 10 ml/kg/h trong 1 giờ',
        fluidKind: 'colloid',
        defaultRateMlKgH: 10,
        rateOptions: [10, 15, 20],
        defaultDurationHours: 1,
        durationOptions: [1],
        hctCheckRequired: true,
        notes: 'Phụ lục 8 (QĐ 3848/BYT 2026): Mạch rõ, HA bình thường hết kẹt → CPT 10 ml/kg/h x 1h. Nếu HA còn kẹt/hạ: CPT 15 - 20 ml/kg/h x 1h. Nếu M = 0, HA = 0: CPT 20 ml/kg/h (hoặc bơm 20 ml/kg/15 phút).'
      },
      {
        stageName: 'Cữ 3: Giảm Cao Phân Tử xuống 7 ml/kg/h (Cập nhật 2026)',
        fluidKind: 'colloid',
        defaultRateMlKgH: 7,
        rateOptions: [7],
        defaultDurationHours: 2,
        durationOptions: [1, 2],
        hctCheckRequired: false,
        notes: 'Cập nhật mới Phụ lục 8 (QĐ 3848/BYT 2026): Nếu cải thiện lâm sàng và Hct giảm ≤ 10% → giảm CPT xuống 7 ml/kg/h (thay cho 7.5 cũ) trong 1 - 2 giờ.'
      },
      {
        stageName: 'Cữ 4: Giảm Cao Phân Tử xuống 5 ml/kg/h',
        fluidKind: 'colloid',
        defaultRateMlKgH: 5,
        rateOptions: [5],
        defaultDurationHours: 2,
        durationOptions: [1, 2],
        hctCheckRequired: true,
        notes: 'Phụ lục 8 (QĐ 3848/BYT 2026): Giảm CPT 5 ml/kg/h trong 1 - 2 giờ. Đánh giá tiêu chuẩn ra sốc (chi ấm, CRT < 2s, PI bình thường, Hct bình thường) trước khi chuyển điện giải.'
      },
      {
        stageName: 'Cữ 5: Chuyển điện giải RL/NaCl 0.9% 5 ml/kg/h',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 5,
        rateOptions: [5],
        defaultDurationHours: 3,
        durationOptions: [2, 3, 4],
        hctCheckRequired: true,
        notes: 'Phụ lục 8 (QĐ 3848/BYT 2026): Ra sốc và Hct bình thường → chuyển RL/NaCl 0.9% 5 ml/kg/h trong 2 - 4 giờ.'
      },
      {
        stageName: 'Cữ 6: Giảm điện giải 3 ml/kg/h trong 4 - 6 giờ (Cập nhật 2026)',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 3,
        rateOptions: [3],
        defaultDurationHours: 4,
        durationOptions: [4, 5, 6],
        hctCheckRequired: true,
        notes: 'Cập nhật mới Phụ lục 8 (QĐ 3848/BYT 2026): Tiếp đến 3 ml/kg/h trong 4 - 6 giờ (thay cho bậc 2-3 ml/kg/h x 24-36h cũ).'
      },
      {
        stageName: 'Cữ 7: Duy trì điện giải 1.5 ml/kg/h & Cai dịch (Mới 2026)',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 1.5,
        rateOptions: [1.5],
        defaultDurationHours: 8,
        durationOptions: [6, 8, 12],
        hctCheckRequired: true,
        notes: 'Cập nhật mới Phụ lục 8 (QĐ 3848/BYT 2026): Sau nấc 3 ml/kg/h giảm còn 1.5 ml/kg/h. Xem xét NGƯNG DỊCH sau 24 - 48 giờ nếu mạch, HA, Hct bình thường, nước tiểu ≥ 0.5 ml/kg/h.'
      }
    ],
    adolescent: [
      {
        stageName: 'Cữ 1: Kiểm tra mạch trung tâm → Bơm TM 20 ml/kg trong 15 phút',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 80,
        rateOptions: [80],
        defaultDurationHours: 0.25,
        durationOptions: [0.25],
        hctCheckRequired: true,
        notes: 'Phụ lục 7 & 8 (QĐ 3848/BYT 2026): Kiểm tra đường thở, mạch trung tâm (CPR nếu mất). Còn mạch: bơm TM RL/NaCl 0.9% 20 ml/kg trong 15 phút (dùng cân nặng hiệu chỉnh nếu thừa cân).'
      },
      {
        stageName: 'Cữ 2: Tiếp nối Cao Phân Tử 10 ml/kg/h trong 1 giờ',
        fluidKind: 'colloid',
        defaultRateMlKgH: 10,
        rateOptions: [10, 15, 20],
        defaultDurationHours: 1,
        durationOptions: [1],
        hctCheckRequired: true,
        notes: 'Phụ lục 7 & 8 (QĐ 3848/BYT 2026): Tiếp nối CPT 10 ml/kg/h x 1 giờ (15 - 20 ml/kg/h nếu HA còn kẹt/hạ).'
      },
      {
        stageName: 'Cữ 3: Giảm Cao Phân Tử xuống 7 ml/kg/h (Cập nhật 2026)',
        fluidKind: 'colloid',
        defaultRateMlKgH: 7,
        rateOptions: [7],
        defaultDurationHours: 1,
        durationOptions: [1],
        hctCheckRequired: false,
        notes: 'Phụ lục 7 & 8 (QĐ 3848/BYT 2026): Thời gian mỗi mức giảm CPT ở thiếu niên bằng 1/2 trẻ nhỏ (1 giờ).'
      },
      {
        stageName: 'Cữ 4: Giảm Cao Phân Tử xuống 5 ml/kg/h',
        fluidKind: 'colloid',
        defaultRateMlKgH: 5,
        rateOptions: [5],
        defaultDurationHours: 1,
        durationOptions: [1],
        hctCheckRequired: true,
        notes: 'Truyền CPT 5 ml/kg/h trong 1 giờ. Đánh giá tiêu chuẩn ra sốc và chuyển điện giải.'
      },
      {
        stageName: 'Cữ 5: Chuyển điện giải RL/NaCl 0.9% 5 ml/kg/h',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 5,
        rateOptions: [5],
        defaultDurationHours: 1,
        durationOptions: [1, 2],
        hctCheckRequired: true,
        notes: 'Phụ lục 7 (QĐ 3848/BYT 2026): Chuyển sang điện giải 5 ml/kg/h trong 1 - 2 giờ.'
      },
      {
        stageName: 'Cữ 6: Giảm điện giải 3 ml/kg/h trong 4 - 6 giờ',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 3,
        rateOptions: [3],
        defaultDurationHours: 4,
        durationOptions: [4, 5, 6],
        hctCheckRequired: false,
        notes: 'Phụ lục 7 (QĐ 3848/BYT 2026): Duy trì điện giải 3 ml/kg/h trong 4 - 6 giờ.'
      },
      {
        stageName: 'Cữ 7: Duy trì 1.5 ml/kg/h trong 12 - 18 giờ & Cai dịch',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 1.5,
        rateOptions: [1.5],
        defaultDurationHours: 12,
        durationOptions: [12, 14, 18],
        hctCheckRequired: true,
        notes: 'Phụ lục 7 (QĐ 3848/BYT 2026): Duy trì 1.5 ml/kg/h trong 12 - 18 giờ. NGƯNG DỊCH sau 24 - 48 giờ.'
      }
    ],
    adult: [
      {
        stageName: 'Cữ 1: Kiểm tra mạch trung tâm → Bơm TM 15 ml/kg trong 15 phút',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 60,
        rateOptions: [60],
        defaultDurationHours: 0.25,
        durationOptions: [0.25],
        hctCheckRequired: true,
        notes: 'Phụ lục 10 & Mục 3.4.2 (QĐ 3848/BYT 2026): Kiểm tra ngay đường thở, nhịp thở, MẠCH TRUNG TÂM (cảnh/bẹn) — CPR nếu mất! Còn mạch: truyền nhanh RL/NaCl 0.9% 15 ml/kg trong 15 phút, đánh giá NGAY sau bolus.'
      },
      {
        stageName: 'Cữ 2: Chưa phục hồi ổn định → Cao Phân Tử 15 ml/kg/h x 1 giờ',
        fluidKind: 'colloid',
        defaultRateMlKgH: 15,
        rateOptions: [15],
        defaultDurationHours: 1,
        durationOptions: [1],
        hctCheckRequired: true,
        notes: 'Phụ lục 10 (QĐ 3848/BYT 2026): Nếu mạch, HA chưa phục hồi ổn định sau bolus → CPT 15 ml/kg/h x 1 giờ. (Lưu ý mới 2026: Nếu sau bolus 15 phút huyết động phục hồi tốt, có thể đi thẳng sang điện giải 15 ml/kg/h x 1 giờ ở Cữ 3!).'
      },
      {
        stageName: 'Cữ 3: Cải thiện → Chuyển điện giải 15 ml/kg/h trong 1 giờ',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 15,
        rateOptions: [15],
        defaultDurationHours: 1,
        durationOptions: [1],
        hctCheckRequired: true,
        notes: 'Phụ lục 10 (QĐ 3848/BYT 2026): Chi ấm, CRT ≤ 2s, PI bình thường, HA bình thường, hiệu áp > 20 mmHg → điện giải RL/NaCl 0.9% 15 ml/kg/h x 1 giờ.'
      },
      {
        stageName: 'Cữ 4: Giảm điện giải 10 ml/kg/h trong 1 - 2 giờ',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 10,
        rateOptions: [10],
        defaultDurationHours: 2,
        durationOptions: [1, 2],
        hctCheckRequired: true,
        notes: 'Phụ lục 10 (QĐ 3848/BYT 2026): Giảm còn 10 ml/kg/h trong 1 - 2 giờ. Theo dõi sinh hiệu, CRT/PI, Hct và nước tiểu.'
      },
      {
        stageName: 'Cữ 5: Giảm điện giải 6 ml/kg/h trong 2 giờ',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 6,
        rateOptions: [6],
        defaultDurationHours: 2,
        durationOptions: [2],
        hctCheckRequired: false,
        notes: 'Phụ lục 10 (QĐ 3848/BYT 2026): Truyền 6 ml/kg/h trong 2 giờ. Lắng nghe ran phổi, đánh giá POCUS IVC.'
      },
      {
        stageName: 'Cữ 6: Giảm điện giải 3 ml/kg/h trong 5 - 7 giờ',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 3,
        rateOptions: [3],
        defaultDurationHours: 5,
        durationOptions: [5, 6, 7],
        hctCheckRequired: true,
        notes: 'Phụ lục 10 (QĐ 3848/BYT 2026): Truyền 3 ml/kg/h trong 5 - 7 giờ.'
      },
      {
        stageName: 'Cữ 7: Duy trì 1.5 ml/kg/h trong 12 giờ & Ngưng dịch',
        fluidKind: 'crystalloid',
        defaultRateMlKgH: 1.5,
        rateOptions: [1.5],
        defaultDurationHours: 12,
        durationOptions: [6, 12],
        hctCheckRequired: true,
        notes: 'Phụ lục 10 (QĐ 3848/BYT 2026): Duy trì 1.5 ml/kg/h trong 12 giờ rồi xem xét ngưng dịch truyền.'
      }
    ]
  }
};

/**
 * Hướng Dẫn Điều Dưỡng An Toàn (Phụ lục 16 & 17 — QĐ 3848/QĐ-BYT 2026)
 */
export const DENGUE_NURSING_CHECKLIST = [
  'Đánh giá DHST, độ ấm chi, CRT (< 2s) hoặc chỉ số tưới máu ngoại biên PI (> 1.4), SpO2 và tri giác AVPU mỗi 15–30 phút trong giờ đầu chống sốc và sau mỗi lần đổi tốc độ dịch.',
  'Đo Hct tại giường mỗi 1 giờ khi đang hồi sức sốc, mỗi 2–4 giờ khi mới ra sốc và mỗi 4–6 giờ khi đã ổn định; theo dõi Lactat máu mỗi 2–4 giờ khi sốc nặng.',
  'Theo dõi lượng nước tiểu mỗi 1 giờ khi đang sốc (đặt sonde tiểu khi cần, tính theo cân nặng hiệu chỉnh ở người béo phì); báo BS ngay nếu nước tiểu < 0.5 ml/kg/h.',
  'Cấm tiêm bắp, cấm dùng NSAIDs (Aspirin, Ibuprofen, Diclofenac), không dùng corticoid ở SXHD không biến chứng; tránh lấy máu tĩnh mạch đùi, tĩnh mạch cảnh, tĩnh mạch dưới đòn.',
  'Khi có y lệnh đặt sonde dạ dày trong xuất huyết tiêu hóa ồ ạt: chỉ đặt qua đường MIỆNG, không đặt qua đường mũi. Không cho người bệnh uống thực phẩm có màu nâu/đỏ.',
  'Theo dõi sát dấu hiệu quá tải / tái hấp thu (ho đột ngột, khó thở, SpO2 < 92%, ran ẩm, TM cổ nổi, CVP > 12–15 cmH2O) để báo BS ngưng dịch kịp thời.',
  'Tại cơ sở y tế: cho người bệnh đang trong giai đoạn sốt nằm màn (kể cả ban ngày) để phòng lây truyền qua muỗi; tư vấn tiêm vắc xin phòng SXHD sau hồi phục (Mục 7).'
];

/**
 * 9 Dấu Hiệu Nặng Cần Tái Khám Ngay (Mục 3.1.4 & Phụ lục 16 — QĐ 3848/QĐ-BYT 2026)
 */
export const DENGUE_RETURN_WARNING_SIGNS = [
  'Người bệnh thấy khó chịu hơn mặc dù sốt giảm hoặc hết sốt.',
  'Không ăn, uống được.',
  'Nôn ói nhiều.',
  'Đau bụng nhiều.',
  'Tay chân lạnh, ẩm.',
  'Mệt lả, bứt rứt.',
  'Chảy máu mũi, miệng hoặc xuất huyết âm đạo.',
  'Không tiểu trên 6 giờ.',
  'Biểu hiện hành vi thay đổi như lú lẫn, tăng kích thích, vật vã hoặc li bì.'
];

/**
 * Tiêu Chuẩn Chỉ Định Nhập Viện Dù Chưa Có DHCB (Mục 3.1 & Phụ lục 2 — QĐ 3848/QĐ-BYT 2026)
 */
export const DENGUE_ADMISSION_CRITERIA = [
  'Sống một mình hoặc nhà xa cơ sở y tế, không thể nhập viện kịp thời khi trở nặng.',
  'Gia đình không có khả năng theo dõi sát.',
  'Trẻ sơ sinh, nhũ nhi (≤ 12 tháng tuổi).',
  'Người thừa cân, béo phì.',
  'Phụ nữ có thai.',
  'Người cao tuổi (≥ 60 tuổi).',
  'Bệnh mạn tính đi kèm (thận, tim, gan, hen/COPD kém kiểm soát, đái tháo đường, thiếu máu tan máu...).',
  'Không uống được hoặc uống không đủ lượng dịch theo hướng dẫn.'
];

/**
 * 6 Tiêu Chuẩn Xuất Viện Bắt Buộc (Mục 3.5 — QĐ 3848/QĐ-BYT 2026)
 */
export const DENGUE_DISCHARGE_CRITERIA = [
  'Sau ngày 6 – 7 của bệnh và ít nhất 2 – 3 ngày sau khi ra sốc.',
  'Mạch, huyết áp, nhịp thở, nhiệt độ bình thường.',
  'Không sốt trong ít nhất 48 giờ mà không cần dùng thuốc hạ sốt.',
  'Tổng trạng tốt, ăn uống khá.',
  'Hematocrit bình thường hoặc ổn định.',
  'Số lượng tiểu cầu có xu hướng tăng, tốt nhất là > 50 G/L.'
];

/**
 * Bảng Phân Tích Chỉ Số Tưới Máu Ngoại Biên (PI — Phụ lục 14 QĐ 3848/QĐ-BYT 2026)
 */
export const DENGUE_PI_REFERENCE = [
  { range: 'PI > 1,4', status: 'normal', label: 'Bình thường', detail: 'Tưới máu ngoại biên tốt (bình thường: trẻ em 1,5–4,5%; người lớn 2–10%). Tiếp tục theo dõi định kỳ.' },
  { range: 'PI ≤ 1,4', status: 'warning', label: 'Giảm tưới máu, cảnh báo sốc', detail: 'Tưới máu ngoại biên bắt đầu suy giảm. Tăng tần suất theo dõi mạch, HA, CRT, Hct và lượng dịch vào/ra.' },
  { range: 'PI < 0,7', status: 'shock', label: 'Sốc SXHD', detail: 'Gợi ý mạnh tình trạng sốc. Nếu DHCB + chi lạnh + hiệu áp ≤ 25 mmHg → xử trí ngay như Sốc SXHD.' },
  { range: 'PI < 0,5', status: 'severe_shock', label: 'Sốc SXHD nặng', detail: 'Giảm tưới máu nặng / co mạch ngoại biên cực mạnh. Khẩn trương hồi sức sốc nặng & đánh giá đáp ứng (PI tăng ≥ 10% sau PLR/test dịch = đáp ứng bù dịch).' }
];

/**
 * Bảng Siêu Âm POCUS Tĩnh Mạch Chủ Dưới IVC (Mục 3.3.1.4 & Phụ lục 13 QĐ 3848/QĐ-BYT 2026)
 */
export const DENGUE_POCUS_IVC_TABLE = [
  {
    status: 'normal',
    volumeState: '1. Bình thường',
    adultDiameter: '1,5 – 2,1 cm (IVC/Ao: 1 – 1,5)',
    childRatio: 'IVC/ĐMC bụng: 0,8 – 1,2',
    collapsibility: '20% – 50%',
    action: 'Truyền dịch duy trì hoặc xem xét ngưng dịch.'
  },
  {
    status: 'collapsed',
    volumeState: '2. Thiếu dịch',
    adultDiameter: 'Nhỏ < 1,5 cm (IVC/Ao < 1)',
    childRatio: 'IVC/ĐMC bụng < 0,8',
    collapsibility: '> 50% (IVC nhỏ và xẹp gần hoàn toàn cả 2 thì hô hấp)',
    action: 'Bù dịch nhanh RL/NaCl 0.9% hoặc CPT theo phác đồ.'
  },
  {
    status: 'distended',
    volumeState: '3. Dư dịch / Quá tải',
    adultDiameter: 'To > 2,1 cm (IVC/Ao > 1,5)',
    childRatio: 'IVC/ĐMC bụng > 1,2',
    collapsibility: '< 20% (IVC căng phồng cả 2 thì hô hấp)',
    action: 'Ngưng dịch ngay. Xem xét thuốc tăng co bóp cơ tim (Dobutamin), vận mạch (Adrenalin/Noradrenalin) hoặc lợi tiểu Furosemid.'
  }
];

/**
 * =========================================================================
 * PHÁC ĐỒ XỬ TRÍ KHI BỆNH NHÂN KHÔNG ĐÁP ỨNG / SỐC TRƠ / BIẾN CHỨNG NẶNG
 * Chuẩn hóa 100% theo Quyết định số 3848/QĐ-BYT ngày 08/12/2026
 * =========================================================================
 */

export interface RefractoryScenarioDef {
  id: string;
  code: string;
  name: string;
  tag: string;
  badgeClass: string;
  triggerCriteria: string;
  mechanism: string;
  primaryAction: string;
  keyOrders: string[];
  monitoringSteps: string[];
  precautions: string[];
  appendixRef: string;
}

export const DENGUE_REFRACTORY_SCENARIOS: Record<string, RefractoryScenarioDef> = {
  // 1. Không đáp ứng + Hct cao ≥ 40%
  hct_high_cpt: {
    id: 'hct_high_cpt',
    code: 'CPT_ESCALATION',
    name: 'Không Đáp Ứng + Hct Còn Cao ≥ 40% (Thất Thoát Huyết Tương Tiến Triển)',
    tag: 'Chuyển Cao Phân Tử',
    badgeClass: 'danger',
    triggerCriteria: 'Sau bù dịch tinh thể giờ đầu nhưng chi lạnh, CRT > 3s hoặc PI < 0.7, mạch nhanh nhẹ, HA còn kẹt ≤ 20 mmHg hoặc tụt, Hct còn cao ≥ 40% (hoặc ở người lớn giảm < 20% so với lúc vào sốc).',
    mechanism: 'Thất thoát huyết tương nặng qua nội mô mao mạch; dịch tinh thể thoát nhanh ra khoang thứ ba gây tràn dịch màng phổi/màng bụng mà không duy trì được thể tích lòng mạch.',
    primaryAction: 'Chuyển sang Cao Phân Tử (ưu tiên Dextran 40, Dextran 70 hoặc Gelatin theo WHO 2025; hạn chế HES). Trẻ em: 10–20 ml/kg/h x 1h; Người lớn: 10–15 ml/kg/h x 1h.',
    keyOrders: [
      'Trẻ em (PL 6): CPT 10–20 ml/kg/h x 1 giờ. Nếu cải thiện giảm dần: 10 (1h) → 7 (1–2h) → 5 (1–2h) → ra sốc chuyển điện giải 5 (3–4h) → 3 (4–6h) → 1,5 ml/kg/h.',
      'Thiếu niên 13–15T (PL 7): CPT 10–20 ml/kg/h x 1h → cải thiện giảm 10 (1h) → 7 (1h) → 5 (1h) → điện giải 5 (1h) → 3 (4–6h) → 1,5 ml/kg/h.',
      'Người lớn (PL 9): CPT 10–15 ml/kg/h x 1h. Nếu cải thiện chuyển điện giải 10 (2h) → 6 (2h) → 3 (5–7h) → 1,5 ml/kg/h (12h). Nếu chưa cải thiện: lặp lại CPT 10 ml/kg/h x 1h + điều trị ABCD.',
      'Nếu không cải thiện sau CPT hoặc tổng dịch đã bù ≥ 40–60 ml/kg còn sốc → Kích hoạt Lưu đồ Sốc thất bại bù dịch (PL 8 / PL 10).'
    ],
    monitoringSteps: [
      'Đo lại Hct tại giường sau mỗi giờ truyền CPT.',
      'Theo dõi DHST, độ ấm chi, CRT/PI và SpO2 mỗi 15–30 phút.',
      'Theo dõi nước tiểu mỗi giờ (≥ 0,5–1 ml/kg/h) và Lactat máu mỗi 2–4 giờ.',
      'Theo dõi chức năng thận và đông máu khi tổng liều CPT cao.'
    ],
    precautions: [
      'Khuyến cáo WHO (2025) trong QĐ 3848: Ưu tiên dịch tinh thể; khi dùng CPT ưu tiên Dextran hoặc Gelatin; HẠN CHẾ HES (không dùng ở AKI, RLĐM nặng, tổn thương gan nặng, nhiễm khuẩn huyết).',
      'Khi tổng CPT ≥ 40–60 ml/kg (trẻ em) hoặc ≥ 20–30 ml/kg (người lớn) kèm Albumin ≤ 2,5 g/dL còn sốc: chuyển sang Albumin 10% (trẻ em) hoặc 10–20% 1 g/kg (người lớn), KHÔNG phối hợp Albumin 10% cùng CPT.'
    ],
    appendixRef: 'Mục 3.3.1.2, 3.3.2 & Phụ lục 6, 7, 9 — QĐ 3848/QĐ-BYT (2026)'
  },

  // 2. Xuất huyết nặng & Xuất huyết tiêu hóa trên (Phụ lục 12)
  occult_bleeding: {
    id: 'occult_bleeding',
    code: 'OCCULT_BLEEDING',
    name: 'Xuất Huyết Nặng / Xuất Huyết Tiêu Hóa Trên & Mất Máu Ẩn (Phụ Lục 12)',
    tag: 'Truyền Máu & Nội Soi',
    badgeClass: 'danger',
    triggerCriteria: 'Sốc thất bại/đáp ứng kém với bù dịch ≥ 40–60 ml/kg kèm Hct ≤ 35% hoặc giảm nhanh > 20%; HOẶC Hct ≤ 40% kèm đang xuất huyết ồ ạt; toan chuyển hóa kéo dài dù HA tâm thu bình thường.',
    mechanism: 'Mất máu cấp do xuất huyết tiêu hóa, nội tạng hoặc xuất huyết ẩn kết hợp giảm tiểu cầu nặng, DIC do sốc kéo dài và thiếu Vitamin K.',
    primaryAction: 'Ngưng ăn uống đường miệng, thiết lập 2 đường truyền TM, bù điện giải/CPT 10 ml/kg/h trong lúc chờ máu, truyền Hồng Cầu Lắng khẩn cấp và điều chỉnh đông máu.',
    keyOrders: [
      'Hồng cầu lắng (ưu tiên): 5–10 ml/kg (người lớn 250–500 ml) hoặc Máu toàn phần mới (< 7 ngày) 10–20 ml/kg (người lớn 500–1000 ml) truyền trong 1–2 giờ.',
      'Huyết tương tươi đông lạnh (FFP): 10–20 ml/kg/2–4h (NL 300–500 ml) khi PT > 2 lần bình thường hoặc INR > 1,5 kèm XH nặng / thủ thuật / truyền máu ≥ 1/2 V máu.',
      'Kết tủa lạnh: 1 túi/6 kg (NL 5–10 túi TTM 2–4h) khi XH nặng kèm Fibrinogen < 1 g/L.',
      'Tiểu cầu: Chỉ định khi TC < 50 G/L kèm XH nặng/chọc dò, hoặc TC < 5 G/L (cân nhắc theo ca). NL: 1 đv gạn tách 250–300 ml hoặc pool lọc BC 250 ml; TE: 1 đv từ 250 ml MTP/5 kg (truyền 30–60 phút).',
      'Omeprazol TTM: 1 mg/kg × 2 lần/ngày (trẻ em); 40 mg × 2 lần/ngày TTM (người lớn) hoặc Pantoprazol / Esomeprazol.',
      'Vitamin K1 tiêm TM chậm: 1 mg/kg/ngày, TỐI ĐA 10 mg/ngày (người lớn 10 mg/ngày) trong 3 ngày khi có RLĐM.',
      'Hội chẩn nội soi tiêu hóa cầm máu sau khi điều chỉnh RLĐM; nếu thất bại hội chẩn viện/liên viện xem xét chụp mạch số hóa xóa nền (DSA) nút mạch hoặc phẫu thuật.'
    ],
    monitoringSteps: [
      'Tránh đặt ống thông dạ dày (trừ XHTH ồ ạt → chỉ đặt qua đường MIỆNG).',
      'Đo lại Hct, đông máu, tiểu cầu sau 1 giờ và/hoặc 24 giờ (tính CCI nếu truyền tiểu cầu).',
      'Theo dõi sinh hiệu, SpO2, siêu âm POCUS và các dấu hiệu xuất huyết liên tục.'
    ],
    precautions: [
      'Mục tiêu truyền tiểu cầu là kiểm soát chảy máu, không nhằm đưa số lượng tiểu cầu về mức bình thường.',
      'Chảy máu mũi nặng: Hội chẩn Tai Mũi Họng đặt bấc mũi trước/sau.'
    ],
    appendixRef: 'Mục 4.1 & Phụ lục 12 — QĐ 3848/QĐ-BYT (2026)'
  },

  // 3. Sốc thất bại bù dịch (Phụ lục 8 & 10)
  refractory_shock: {
    id: 'refractory_shock',
    code: 'REFRACTORY_SHOCK',
    name: 'Sốc Thất Bại Bù Dịch / Sốc Kéo Dài / Tái Sốc (Phụ Lục 8 & 10)',
    tag: 'POCUS · CVP · Vận Mạch',
    badgeClass: 'danger',
    triggerCriteria: 'Còn sốc sau khi đã bù tổng lượng dịch điện giải + CPT ≥ 40–60 ml/kg, hoặc tái sốc (sốc trở lại sau khi huyết động ổn định > 6 giờ).',
    mechanism: 'Phối hợp thất thoát huyết tương kéo dài, giảm Albumin máu, rối loạn toan-kiềm/điện giải (ABCD), giảm sức co bóp cơ tim và giãn mạch kháng trị.',
    primaryAction: 'Hội chẩn khoa/bệnh viện/tuyến trên, xử trí gói ABCD, xem xét đặt NKQ thở máy, đo CVP (TM nền khuỷu tay) hoặc siêu âm POCUS IVC + phân nhánh 3 mức CVP/POCUS.',
    keyOrders: [
      'Nhánh 1 — CVP < 10 cmH2O hoặc POCUS thiếu dịch (IVC xẹp > 50%): Truyền CPT 10–20 ml/kg/h (NL 10–15 ml/kg/h) HOẶC Albumin 10% (trẻ em) / 10–20% liều 1 g/kg trong 4–6h (NL) khi Albumin ≤ 2,5 g/dL, ARDS, hoặc tổng CPT cao. KHÔNG phối hợp Albumin 10% cùng CPT.',
      'Nhánh 2 — CVP 10–15 cmH2O hoặc POCUS nghi thiếu dịch (không quá tải): Làm nghiệm pháp nâng chân thụ động (PLR) hoặc Test dịch CPT 5 ml/kg/30 phút. Nếu cung lượng tim hoặc PI tăng ≥ 10% → đáp ứng bù dịch, tiếp tục bù dịch.',
      'Nhánh 3 — CVP > 15 cmH2O hoặc POCUS dư dịch (IVC căng phồng, xẹp < 20%):',
      '  • Nếu còn sốc: Adrenalin 0,05–1 µg/kg/phút hoặc Noradrenalin 0,05–1 µg/kg/phút (Người lớn Noradrenalin 0,05–2 µg/kg/phút).',
      '  • Nếu quá tải / phù phổi: Ngưng dịch ngay + Dobutamin 5–10 µg/kg/phút.',
      'Điều trị đầy đủ gói ABCD theo đúng phác đồ Trẻ em (Mục 4.4.1) hoặc Người lớn (Mục 4.4.2).'
    ],
    monitoringSteps: [
      'Đo HA động mạch xâm lấn (động mạch cổ tay), CVP (TM nền khuỷu tay Seldinger dưới siêu âm — cấm TM cảnh/dưới đòn) hoặc POCUS IVC, siêu âm tim.',
      'Kiểm tra ScvO2 (mục tiêu ≥ 70%), Lactat máu mỗi 2–4 giờ, khí máu, điện giải đồ, đường huyết.',
      'Đánh giá lại Albumin máu sau truyền mỗi 4–6 giờ.'
    ],
    precautions: [
      'Cách pha Albumin 10% (Trẻ em): 1 lọ Albumin 20% 50ml + 50ml NaCl 0,9% = 100ml Albumin 10%; tốc độ 5–20 ml/kg/h.',
      'Người lớn dùng Albumin 20% chỉ khi đang sốc nặng và phải theo dõi sát dấu hiệu quá tải.'
    ],
    appendixRef: 'Mục 3.3.1.4, 3.4.1, 3.4.2 & Phụ lục 8, 10, 13, 14 — QĐ 3848/QĐ-BYT (2026)'
  },

  // 4. Suy hô hấp & Quá tải dịch (Mục 4.2 & 4.3)
  fluid_overload: {
    id: 'fluid_overload',
    code: 'FLUID_OVERLOAD',
    name: 'Suy Hô Hấp, Dư Dịch, Quá Tải & Phù Phổi Cấp (Mục 4.2 & 4.3)',
    tag: 'NCPAP · Ketamin · Giải Áp',
    badgeClass: 'warning',
    triggerCriteria: 'Thở nhanh, co kéo, SpO2 < 92%, ran ẩm nổ, bọt hồng, TM cổ nổi, CVP > 15 cmH2O / IVC căng phồng, tràn dịch đa màng lượng lớn hoặc ARDS.',
    mechanism: 'Quá tải tuần hoàn do truyền dịch nhanh/kéo dài, tái hấp thu dịch ngày 6–7, hoặc chèn ép cơ hoành/phổi do tràn dịch màng bụng – màng phổi lượng lớn.',
    primaryAction: 'Nếu phù phổi: NGƯNG DỊCH NGAY, nằm đầu cao, thở NCPAP/HFNC/thở máy, Dobutamin 5–10 µg/kg/phút và Furosemid 0,5–1 mg/kg TM chậm.',
    keyOrders: [
      'Phù phổi cấp: Ngưng dịch + Đầu cao + NCPAP (khởi đầu 4–6 cmH2O, FiO2 40–60%, tăng tới 8–10 cmH2O, FiO2 80–100%) hoặc HFNC (trẻ lớn/NL) + Dobutamin 5–10 µg/kg/phút + Furosemid 0,5–1 mg/kg TM chậm (lặp lại sau 1h nếu huyết động cho phép).',
      'Quá tải ngày tái hấp thu (N6–N7), không phù phổi, huyết động ổn định: Giảm/ngưng dịch, nằm đầu cao NCPAP, xem xét Furosemid liều thấp 0,5 mg/kg TM chậm vào N7.',
      'Đặt NKQ thở máy (Mục 4.2.3.5): ƯU TIÊN KETAMIN tiêm tĩnh mạch để an thần/giảm đau (tránh Midazolam, Diazepam, Morphin gây tụt HA). Mode kiểm soát áp lực, Vt 6–8 ml/kg, PEEP 6–8 cmH2O (ARDS: Vt 6 ml/kg, PEEP 8–16 cmH2O).',
      'Chỉ định chọc hút - dẫn lưu màng bụng (sau khi chỉnh RLĐM): Thất bại NCPAP + dịch ổ bụng nhiều chèn ép + áp lực bàng quang > 27 cmH2O (≈ 20 mmHg); hoặc đang thở máy có IAP > 34 cmH2O (≈ 25 mmHg) + APP < 60 mmHg (PEEP 14–16, IP 28–30, Vt < 6 ml/kg).',
      'Chọc hút màng phổi (không đặt dẫn lưu): Tràn dịch mờ > 1/2 phế trường gây chèn ép phổi/suy hô hấp sau khi đã điều chỉnh đông máu.'
    ],
    monitoringSteps: [
      'SpO2 liên tục, khí máu động mạch, X-quang ngực, siêu âm POCUS phổi (≥ 3 B-line) và IVC.',
      'Đo áp lực ổ bụng gián tiếp qua bàng quang ở tư thế nằm ngửa, cuối thì thở ra (1 mmHg ≈ 1,36 cmH2O).',
      'Theo dõi chảy máu nơi chọc hút mỗi 15 phút trong giờ đầu.'
    ],
    precautions: [
      'Nếu dư dịch không phù phổi nhưng vẫn đang sốc ngày 4–5: Hct cao → CPT 10 ml/kg trong 1–2h hoặc Albumin 10%; Hct bình thường/thấp → truyền HCL 5 ml/kg/1h.',
      'Không dùng Furosemid khi còn sốc giảm thể tích chưa ổn định.'
    ],
    appendixRef: 'Mục 4.2 & 4.3 — QĐ 3848/QĐ-BYT (2026)'
  },

  // 5. Tổn thương gan nặng & Suy gan cấp (Mục 4.6)
  acute_liver_failure: {
    id: 'acute_liver_failure',
    code: 'ACUTE_LIVER_FAILURE',
    name: 'Tổn Thương Gan Nặng & Suy Gan Cấp — Phác Đồ NAC 3 Mức Cân Nặng (Mục 4.6)',
    tag: 'NAC 3 Bậc · Tránh RL',
    badgeClass: 'danger',
    triggerCriteria: 'Trung bình: AST/ALT 400–<1000 U/L. Nặng: AST/ALT ≥ 1000 U/L. Suy gan cấp: vàng da, gan to, men gan cao, TC giảm kéo dài, PT > 15s, INR ≥ 1,5.',
    mechanism: 'Giảm tưới máu gan do sốc, độc lực trực tiếp vi rút Dengue, phản ứng viêm quá mức hoặc thuốc độc gan (Paracetamol).',
    primaryAction: 'TRÁNH RINGER LACTAT & PARACETAMOL (từ mức trung bình ≥ 400 U/L). Chọn NaCl 0,9% hoặc Ringer acetat, Dextrosaline. Truyền NAC tĩnh mạch theo bảng 3 mốc cân nặng (5–20 / 21–40 / ≥ 41 kg).',
    keyOrders: [
      'Dịch truyền: NaCl 0,9%, Ringer acetat hoặc Dextrosaline. Hạn chế dịch 2/3–3/4 nhu cầu khi hết sốc. Nếu cần CPT ưu tiên Albumin 5% hoặc 10%.',
      'N-Acetylcystein (NAC) TTM khi suy gan cấp / bệnh não gan (pha bằng nước cất, NaCl 0,45% hoặc Dextrose 5%):',
      '  • 5–20 kg: 150 mg/kg (3 ml/kg, 1h) → 50 mg/kg (7 ml/kg, 4h) → 100 mg/kg (14 ml/kg, 16h).',
      '  • 21–40 kg: 150 mg/kg (100 ml, 1h) → 50 mg/kg (250 ml, 4h) → 100 mg/kg (500 ml, 16h).',
      '  • ≥ 41 kg: 150 mg/kg (200 ml, 1h) → 50 mg/kg (500 ml, 4h) → 100 mg/kg (1000 ml, 16h).',
      '  • Duy trì sau đó: 100 mg/kg/ngày TTM trong 48–72 giờ (hoặc dùng phác đồ 100 mg/kg/ngày trực tiếp nếu không do ngộ độc paracetamol).',
      'Vitamin K1 1 mg/kg/ngày TM chậm (TỐI ĐA 10 mg/ngày; NL 10 mg/ngày) × 3 ngày; FFP nếu RLĐM.',
      'Bệnh não gan: Lactulose và/hoặc thụt tháo + Kháng sinh Rifaximin; Kháng sinh phổ rộng nếu nghi nhiễm khuẩn.',
      'Tăng áp lực nội sọ: NaCl 3% 4 ml/kg TTM nhanh 30 phút (cách 6–8h, đích Na+ 145–155 mmol/L); trẻ em có thể xen kẽ Mannitol 20% 0,5 g/kg.',
      'CVVHDF khi suy đa cơ quan / thất bại nội khoa; Thay huyết tương (ưu tiên thể tích cao) khi thất bại CVVHDF hoặc diễn tiến nhanh.'
    ],
    monitoringSteps: [
      'Theo dõi điện giải đồ, đường huyết nhanh, khí máu động mạch, Amoniac (NH3), Lactat máu, đông máu toàn bộ mỗi 4–6 giờ.',
      'Chống sốc tích cực nếu có, xem xét thở máy sớm nếu sốc không cải thiện.'
    ],
    precautions: [
      'Chống chỉ định RL có tính tương đối ở người lớn nhưng ưu tiên tuyệt đối Ringer acetat khi AST/ALT ≥ 1000 U/L và tránh RL/Paracetamol ngay từ ngưỡng ≥ 400 U/L.',
      'Phòng phản ứng phản vệ khi truyền NAC.'
    ],
    appendixRef: 'Mục 4.6 — QĐ 3848/QĐ-BYT (2026)'
  },

  // 6. Tổn thương thần kinh (Mục 4.8)
  encephalopathy_icp: {
    id: 'encephalopathy_icp',
    code: 'ENCEPHALOPATHY_ICP',
    name: 'Tổn Thương Thần Kinh & Tăng Áp Lực Nội Sọ (Mục 4.8)',
    tag: 'PaCO2 35–40 · Chống Phù Não',
    badgeClass: 'danger',
    triggerCriteria: 'Rối loạn hành vi, rối loạn tri giác (GCS ≤ 8), co giật, dấu thần kinh khu trú, hoặc dấu tăng áp lực nội sọ (mất phản xạ mắt búp bê, mất vỏ/mất não, giãn đồng tử, Cheyne-Stokes, tam chứng Cushing).',
    mechanism: 'Viêm não do vi rút, hạ đường huyết, rối loạn điện giải (hạ Na+), thiếu oxy não do sốc kéo dài, suy gan cấp hoặc xuất huyết não – màng não.',
    primaryAction: 'Đầu cao 30°, thở oxy, cắt cơn co giật (Diazepam → Phenobarbital), chống phù não (Mannitol 20% ± NaCl 3%), đặt NKQ thở máy khi GCS ≤ 8 duy trì PaCO2 35–40 mmHg.',
    keyOrders: [
      'Đầu cao 30°, thở oxy; truyền dịch bằng 3/4 nhu cầu cơ bản.',
      'Chống co giật: Diazepam 0,2 mg/kg (NL 10 mg) TM chậm; lặp lại lần 2 sau 10 phút (tối đa 3 liều). Thất bại → Phenobarbital 10–20 mg/kg (NL 200–400 mg) TTM 15–30 phút.',
      'Chống phù não (khi có dấu tăng ALNS): Mannitol 20% 0,5 g/kg/lần TTM nhanh 30 phút (cách 6–8h), có thể phối hợp xen kẽ NaCl 3% 4 ml/kg/30 phút.',
      'Đặt NKQ thở máy khi hôn mê (GCS ≤ 8) hoặc không bảo vệ được đường thở: CẬP NHẬT 2026 duy trì PaCO2 35–40 mmHg (chỉ tăng thông khí tạm thời ngắn hạn khi tụt não/tăng ALNS cấp).',
      'Hạ đường huyết: Dextrose 30% 1–2 ml/kg (trẻ < 1 tuổi: Dextrose 10% 2 ml/kg).',
      'Phẫu thuật thần kinh lấy máu tụ (nếu khối máu tụ lớn choán chỗ/nguy cơ thoát vị não): Hội chẩn ngoại thần kinh, truyền tiểu cầu/huyết tương trước mổ đạt Tiểu cầu ≥ 100 G/L và INR ≤ 1,5–1,7.'
    ],
    monitoringSteps: [
      'Đánh giá GCS/AVPU, đồng tử và dấu thần kinh khu trú mỗi 1–2 giờ.',
      'Trước mỗi liều Mannitol/NaCl 3%: kiểm tra đáp ứng lâm sàng, Na+ máu, áp lực thẩm thấu máu, chức năng thận, huyết động.',
      'Chụp CT hoặc MRI não khi nghi xuất huyết não màng não.'
    ],
    precautions: [
      'Không áp dụng NCPAP khi có xuất huyết tổn thương thần kinh.',
      'Cẩn trọng Paracetamol nếu có tổn thương gan kèm theo.'
    ],
    appendixRef: 'Mục 4.8 — QĐ 3848/QĐ-BYT (2026)'
  },

  // 7. Viêm cơ tim SXHD (Mục 4.5 — MỚI BỔ SUNG)
  myocarditis: {
    id: 'myocarditis',
    code: 'MYOCARDITIS',
    name: 'Viêm Cơ Tim & Sốc Tim Sốt Xuất Huyết Dengue (Mục 4.5)',
    tag: 'POCUS Tim · Inotrope · ECMO',
    badgeClass: 'danger',
    triggerCriteria: 'Đau ngực, khó thở tăng khi truyền dịch, phù phổi, nhịp ngựa phi (gallop), loạn nhịp tim (ST-T, blốc nhĩ thất, rung nhĩ, nhanh/rung thất), tăng Troponin I / CK-MB / NT-proBNP, tụt HA/sốc.',
    mechanism: 'Vi rút xâm nhập trực tiếp cơ tim, bão cytokine gây viêm, thiếu oxy mô/toan chuyển hóa hoặc quá tải dịch.',
    primaryAction: 'Ưu tiên POCUS tim/IVC/phổi để phân biệt sốc tim với sốc giảm thể tích; hỗ trợ hô hấp sớm, đặt NKQ ưu tiên Ketamin, dùng Dobutamin/Noradrenalin/Adrenalin/Milrinon.',
    keyOrders: [
      'POCUS tại giường: Đánh giá tiền tải (IVC), sức co bóp thất trái/phải, dịch màng tim, phổi-màng phổi để phân biệt sốc tim với sốc giảm thể tích/tắc nghẽn.',
      'Hỗ trợ hô hấp sớm; nếu đặt NKQ ưu tiên Ketamin tĩnh mạch.',
      'Vận mạch & tăng co bóp: Dobutamin, Noradrenalin, Adrenalin, Milrinon.',
      'Loạn nhịp tim: Amiodaron, Lidocain hoặc tạo nhịp tim tạm thời (qua da/tĩnh mạch) nếu có chỉ định.',
      'Sốc kháng trị / suy cơ quan tiến triển: Hội chẩn chuyên gia xem xét CRRT, thay huyết tương (TPE), corticoid, IVIG (không dùng thường quy).',
      'Kém đáp ứng điều trị nội khoa: Xem xét chỉ định ECMO.'
    ],
    monitoringSteps: [
      'ECG liên tục, HA động mạch xâm lấn, CVP, siêu âm POCUS IVC và siêu âm tim theo dõi hồi phục.',
      'Theo dõi Lactat máu, Troponin I, CK-MB, NT-proBNP, điện giải đồ và dịch xuất nhập.'
    ],
    precautions: [
      'Tránh bù dịch tốc độ cao khi POCUS cho thấy IVC căng to hoặc giảm co bóp thất nặng.'
    ],
    appendixRef: 'Mục 4.5 — QĐ 3848/QĐ-BYT (2026)'
  },

  // 8. Tổn thương thận cấp AKI & CRRT (Mục 4.7 — MỚI BỔ SUNG)
  aki_crrt: {
    id: 'aki_crrt',
    code: 'AKI_CRRT',
    name: 'Tổn Thương Thận Cấp (KDIGO 2012) & Chỉ Định Lọc Máu Liên Tục (Mục 4.7)',
    tag: 'KDIGO · Cấm HES · CRRT',
    badgeClass: 'warning',
    triggerCriteria: 'Có ≥ 1 tiêu chuẩn KDIGO 2012: Creatinin tăng ≥ 0,3 mg/dL (26,5 µmol/L) trong 48h; HOẶC tăng ≥ 1,5 lần nền trong 7 ngày; HOẶC nước tiểu < 0,5 ml/kg/h trong 6 giờ.',
    mechanism: 'Giảm tưới máu thận do sốc kéo dài, tiêu cơ vân (myoglobin niệu), tăng áp lực ổ bụng hoặc độc tính dịch cao phân tử (HES)/thuốc.',
    primaryAction: 'Chống sốc HẠN CHẾ HES/Dextran (xem xét Albumin), cân bằng dịch xuất-nhập chặt chẽ, tránh thuốc độc thận, chọc dẫn lưu ổ bụng nếu IAP > 27 cmH2O, đánh giá chỉ định CRRT.',
    keyOrders: [
      'Chống sốc: Hạn chế dùng HES và Dextran; ưu tiên xem xét dung dịch Albumin khi có chỉ định.',
      'Tránh thuốc độc thận: Aminoglycosid, Amphotericin B, thuốc cản quang; chỉnh liều mọi thuốc theo eGFR.',
      'Chọc dẫn lưu ổ bụng khi tăng áp lực ổ bụng nặng (áp lực bàng quang > 27 cmH2O ≈ 20 mmHg).',
      'Chỉ định lọc máu liên tục (CRRT) khi có 1 trong 3 tình huống:',
      '  1) AKI có biến chứng không đáp ứng điều trị nội khoa (tăng K+ kháng trị, hội chứng urê máu cao, quá tải kháng lợi tiểu).',
      '  2) Toan chuyển hóa mất bù (pH < 7,35 & HCO3⁻ < 17) kèm Lactat ĐM ≥ 4 mmol/L (hoặc tăng thêm), huyết động không ổn định hoặc suy tạng khác.',
      '  3) Cần truyền dịch/máu nhưng nguy cơ phù phổi cao (tràn dịch đa màng lớn, PaO2/FiO2 ≤ 300 hoặc SpO2/FiO2 ≤ 315, AaDO2 ≥ 250 hoặc suy tim cấp) thất bại lợi tiểu/giãn mạch.'
    ],
    monitoringSteps: [
      'Theo dõi Creatinin, Urê, điện giải đồ hàng ngày, khí máu động mạch, Lactat và cân bằng dịch vào-ra chính xác.',
      'Nếu nước tiểu màu nâu sẫm: xét nghiệm CK, myoglobin niệu; tính FeNa (< 1% trước thận, > 2% thực thể).'
    ],
    precautions: [
      'Nếu bệnh nhân đang chạy thận nhân tạo định kỳ: điều chỉnh lịch lọc, theo dõi HA liên tục, TRÁNH HEPARIN khi tiểu cầu < 50 G/L.'
    ],
    appendixRef: 'Mục 4.7 & 5.7.3 — QĐ 3848/QĐ-BYT (2026)'
  },

  // 9. Hội chứng tăng viêm nặng (SHIS) & Thực bào máu (HLH) (Mục 4.9 — MỚI BỔ SUNG)
  hlh_shis: {
    id: 'hlh_shis',
    code: 'HLH_SHIS',
    name: 'Hội Chứng Tăng Viêm Nặng (SHIS) & Thực Bào Máu (HLH-2004) (Mục 4.9)',
    tag: 'Dexamethason · IVIG',
    badgeClass: 'danger',
    triggerCriteria: 'SHIS: Sốt ≥ 38,5°C kéo dài ≥ 7 ngày + ≥ 4/6 tiêu chuẩn (Ferritin ≥ 5000 µg/L hoặc LDH ≥ 1000 U/L; men gan ≥ 1000 U/L; giảm ≥ 2/3 dòng máu; Fibrinogen < 1,5 g/L; CRP ≥ 30 mg/L; Triglycerid ≥ 265 mg/dL). HLH: ≥ 5/8 tiêu chuẩn HLH-2004.',
    mechanism: 'Hoạt hóa miễn dịch bất thường và cơn bão cytokine sau nhiễm Dengue gây suy đa cơ quan tiến triển.',
    primaryAction: 'Hồi sức tạng suy + Corticoid liều cao tĩnh mạch (Dexamethason 10 mg/m²/ngày hoặc Methylprednisolon 30 mg/kg/ngày) trong 2–3 ngày; đánh giá sau 3–5 ngày, nếu không đáp ứng phối hợp IVIG.',
    keyOrders: [
      'Tấn công (2–3 ngày): Dexamethason TM 10 mg/m² da/ngày (ƯU TIÊN nếu nghi HLH kèm biến chứng thần kinh vì qua hàng rào máu não tốt hơn) HOẶC Methylprednisolon TM 30 mg/kg/ngày (tối đa 1 g/ngày).',
      'Đánh giá sau 3–5 ngày — Nếu đáp ứng tốt:',
      '  • Dexamethason giảm bậc: 5 → 2,5 → 1,25 mg/m² da/ngày trong 1–2 tuần.',
      '  • Methylprednisolon/Prednisolon giảm bậc: 2 → 1 → 0,5 mg/kg/ngày trong 1–2 tuần.',
      'Nếu không đáp ứng sau 3–5 ngày: IVIG 0,5–1 g/kg/ngày TTM 1 lần trong 6–8 giờ × 1–2 ngày + tiếp tục corticoid liều cao đủ 3–5 ngày.',
      'Lọc máu liên tục (CRRT) / Thay huyết tương (TPE) khi suy gan cấp, AKI thất bại nội khoa hoặc không đáp ứng điều hòa miễn dịch.'
    ],
    monitoringSteps: [
      'Theo dõi sốt, kích thước gan lách, công thức máu 3 dòng, Ferritin, LDH, Triglycerid, Fibrinogen, CRP, men gan.',
      'Loại trừ bội nhiễm vi khuẩn trước và trong quá trình dùng corticoid liều cao.'
    ],
    precautions: [
      'Không sử dụng corticoid cho SXHD không có biến chứng (Mục 3.1.2). Chỉ chỉ định điều hòa miễn dịch khi thỏa tiêu chuẩn SHIS/HLH sau hội chẩn.'
    ],
    appendixRef: 'Mục 4.9 — QĐ 3848/QĐ-BYT (2026)'
  }
};

export const DENGUE_NON_RESPONSE_SCENARIOS: Record<string, RefractoryScenarioDef> = {
  ...DENGUE_REFRACTORY_SCENARIOS,
  cpt_escalation: DENGUE_REFRACTORY_SCENARIOS.hct_high_cpt
};

/**
 * =========================================================================
 * PHÁC ĐỒ DỊCH CAO PHÂN TỬ (CPT) CHUẨN THEO QUYẾT ĐỊNH 3848/QĐ-BYT (08/12/2026)
 * Tích hợp khuyến cáo WHO (2025): Ưu tiên Dextran / Gelatin, hạn chế HES
 * =========================================================================
 */

export const DENGUE_COLLOID_METADATA: Record<ColloidType, {
  name: string;
  shortName: string;
  oncoticPower: string;
  volumeExpansionRatio: string;
  intravascularHalfLife: string;
  contraindications: string;
  maxTotalDose: string;
  bytrank: 'priority' | 'alternative';
  whoCaution?: string;
  notes: string;
}> = {
  dextran40: {
    name: 'Dextran 40 10% trong NaCl 0.9%',
    shortName: 'Dextran 40',
    oncoticPower: 'Rất cao (~40 mmHg, gấp đôi áp lực keo huyết tương)',
    volumeExpansionRatio: '1 : 1.8 - 2.0 (Kéo dịch kẽ vào lòng mạch mạnh nhất)',
    intravascularHalfLife: '3 - 6 giờ (Thải trừ chủ yếu qua thận)',
    contraindications: 'Dị ứng Dextran, suy thận cấp thiểu/vô niệu, suy tim ứ huyết nặng',
    maxTotalDose: '40 - 60 ml/kg (Khuyến cáo trần QĐ 3848/BYT 2026)',
    bytrank: 'priority',
    notes: 'Ưu tiên hàng đầu theo QĐ 3848/BYT & WHO 2025 khi có chỉ định CPT. Theo dõi phản ứng quá mẫn mũi đầu, chức năng thận và đông máu.'
  },
  dextran70: {
    name: 'Dextran 70 6% trong NaCl 0.9%',
    shortName: 'Dextran 70',
    oncoticPower: 'Cao (~25 - 30 mmHg)',
    volumeExpansionRatio: '1 : 1.2',
    intravascularHalfLife: '6 - 12 giờ',
    contraindications: 'Quá mẫn, suy tim nặng, rối loạn đông máu nặng, AKI',
    maxTotalDose: '40 - 60 ml/kg',
    bytrank: 'priority',
    notes: 'Ưu tiên theo QĐ 3848/BYT & WHO 2025; phân tử lượng lớn hơn Dextran 40 nên giữ thể tích nội mạch lâu hơn.'
  },
  gelatin: {
    name: 'Dung dịch Gelatin 4% (Gelafundin / Succinylated Gelatin)',
    shortName: 'Gelatin 4%',
    oncoticPower: 'Trung bình (~24 - 26 mmHg)',
    volumeExpansionRatio: '1 : 1.0',
    intravascularHalfLife: '1.5 - 3 giờ (Ngắn hơn Dextran)',
    contraindications: 'Dị ứng Gelatin, tăng calci máu, tăng kali máu',
    maxTotalDose: 'Theo đáp ứng lâm sàng (ít tích lũy mô, ít độc thận hơn HES)',
    bytrank: 'priority',
    notes: 'WHO (2025) & QĐ 3848 ưu tiên Dextran hoặc Gelatin trước HES. Ít ảnh hưởng đông máu và thận hơn HES nhưng thời gian lưu ngắn, cần theo dõi sát Hct và huyết động.'
  },
  hes200: {
    name: '6% Hydroxyethyl Starch 200/0.5 (HES 200.000 Dalton)',
    shortName: '6% HES 200',
    oncoticPower: 'Cao (~30 - 36 mmHg)',
    volumeExpansionRatio: '1 : 1.0 - 1.3',
    intravascularHalfLife: '4 - 8 giờ',
    contraindications: 'KHÔNG DÙNG ở Tổn thương thận cấp (AKI), Rối loạn đông máu nặng, Tổn thương gan nặng, Nhiễm khuẩn huyết',
    maxTotalDose: '40 - 60 ml/kg (Tác dụng phụ tăng mạnh > 60 ml/kg)',
    bytrank: 'alternative',
    whoCaution: 'Cảnh báo WHO (2025) trong QĐ 3848: HẠN CHẾ DÙNG HES do tăng nguy cơ AKI, rối loạn đông máu và tử vong ở BN nặng — chỉ dùng khi không có Dextran/Gelatin.',
    notes: 'Có trong phác đồ nhưng WHO 2025 khuyến cáo hạn chế tối đa; bắt buộc giám sát sát creatinin và đông máu nếu bất khả kháng phải dùng.'
  },
  hes130: {
    name: '6% Hydroxyethyl Starch 130/0.4 (HES 130.000 Dalton)',
    shortName: '6% HES 130',
    oncoticPower: 'Trung bình (~25 - 28 mmHg)',
    volumeExpansionRatio: '1 : 1.0',
    intravascularHalfLife: '2 - 4 giờ',
    contraindications: 'KHÔNG DÙNG ở AKI, Rối loạn đông máu nặng, Tổn thương gan nặng, Nhiễm khuẩn huyết',
    maxTotalDose: '50 ml/kg',
    bytrank: 'alternative',
    whoCaution: 'Cảnh báo WHO (2025) trong QĐ 3848: HẠN CHẾ DÙNG HES — chỉ thay thế khi không có Dextran/Gelatin và không có chống chỉ định thận/gan/đông máu.',
    notes: 'Khả năng tăng thể tích ít và thời gian lưu lòng mạch ngắn; cần theo dõi sát đáp ứng lâm sàng, Hct, thận và đông máu.'
  }
};

export interface ColloidStageTemplate {
  stageName: string;
  fluidKind: 'colloid' | 'crystalloid';
  defaultRateMlKgH: number;
  rateOptions: number[];
  defaultDurationHours: number;
  durationOptions: number[];
  hctCheckRequired: boolean;
  notes: string;
}

export const DENGUE_COLLOID_TEMPLATES: Record<DengueAgeGroup, ColloidStageTemplate[]> = {
  child: [
    {
      stageName: 'Cữ 1: CPT Tải liều nấc 1 (10 - 20 ml/kg/h)',
      fluidKind: 'colloid',
      defaultRateMlKgH: 15,
      rateOptions: [10, 15, 20],
      defaultDurationHours: 1,
      durationOptions: [1],
      hctCheckRequired: true,
      notes: 'Phụ lục 6 (QĐ 3848/BYT 2026): Truyền CPT 10–20 ml/kg/h trong 1 giờ. Đánh giá lại mạch, HA, CRT/PI và Hct ngay sau 1 giờ.'
    },
    {
      stageName: 'Cữ 2: Cải thiện - Giảm CPT xuống 10 ml/kg/h',
      fluidKind: 'colloid',
      defaultRateMlKgH: 10,
      rateOptions: [10],
      defaultDurationHours: 1,
      durationOptions: [1],
      hctCheckRequired: true,
      notes: 'Phụ lục 6 (QĐ 3848/BYT 2026): Giảm CPT 10 ml/kg/h trong 1 giờ.'
    },
    {
      stageName: 'Cữ 3: Giảm CPT xuống 7 ml/kg/h (Cập nhật 2026)',
      fluidKind: 'colloid',
      defaultRateMlKgH: 7,
      rateOptions: [7],
      defaultDurationHours: 2,
      durationOptions: [1, 2],
      hctCheckRequired: false,
      notes: 'Cập nhật mới Phụ lục 6 (QĐ 3848/BYT 2026): Giảm CPT còn 7 ml/kg/h (thay cho 7.5 cũ) trong 1–2 giờ.'
    },
    {
      stageName: 'Cữ 4: Giảm CPT xuống 5 ml/kg/h',
      fluidKind: 'colloid',
      defaultRateMlKgH: 5,
      rateOptions: [5],
      defaultDurationHours: 2,
      durationOptions: [1, 2],
      hctCheckRequired: true,
      notes: 'Phụ lục 6 (QĐ 3848/BYT 2026): Giảm CPT 5 ml/kg/h trong 1–2 giờ. Kiểm tra tiêu chuẩn ra sốc trước khi chuyển điện giải.'
    },
    {
      stageName: 'Cữ 5: Ra sốc → Chuyển điện giải RL/NaCl 0.9% 5 ml/kg/h',
      fluidKind: 'crystalloid',
      defaultRateMlKgH: 5,
      rateOptions: [5],
      defaultDurationHours: 3,
      durationOptions: [3, 4],
      hctCheckRequired: true,
      notes: 'Phụ lục 6 (QĐ 3848/BYT 2026): Khi ra sốc (tỉnh, chi ấm, CRT < 2s, PI bình thường, nước tiểu ≥ 0.5–1 ml/kg/h, Hct & Lactat bình thường) chuyển RL/NaCl 0.9% 5 ml/kg/h x 3–4 giờ.'
    },
    {
      stageName: 'Cữ 6: Giảm điện giải 3 ml/kg/h trong 4 - 6 giờ',
      fluidKind: 'crystalloid',
      defaultRateMlKgH: 3,
      rateOptions: [3],
      defaultDurationHours: 4,
      durationOptions: [4, 5, 6],
      hctCheckRequired: true,
      notes: 'Phụ lục 6 (QĐ 3848/BYT 2026): Truyền 3 ml/kg/h trong 4–6 giờ.'
    },
    {
      stageName: 'Cữ 7: Duy trì điện giải 1.5 ml/kg/h & Cai dịch (Mới 2026)',
      fluidKind: 'crystalloid',
      defaultRateMlKgH: 1.5,
      rateOptions: [1.5],
      defaultDurationHours: 6,
      durationOptions: [4, 6, 8, 12],
      hctCheckRequired: true,
      notes: 'Cập nhật mới Phụ lục 6 (QĐ 3848/BYT 2026): Duy trì 1.5 ml/kg/h, xem xét ngưng dịch truyền sau 24–48 giờ.'
    }
  ],
  adolescent: [
    {
      stageName: 'Cữ 1: CPT Tải liều nấc 1 (10 - 20 ml/kg/h)',
      fluidKind: 'colloid',
      defaultRateMlKgH: 15,
      rateOptions: [10, 15, 20],
      defaultDurationHours: 1,
      durationOptions: [1],
      hctCheckRequired: true,
      notes: 'Phụ lục 7 (QĐ 3848/BYT 2026): Truyền CPT 10–20 ml/kg/h trong 1 giờ. Đánh giá lại lâm sàng và Hct.'
    },
    {
      stageName: 'Cữ 2: Cải thiện - Giảm CPT xuống 10 ml/kg/h',
      fluidKind: 'colloid',
      defaultRateMlKgH: 10,
      rateOptions: [10],
      defaultDurationHours: 1,
      durationOptions: [1],
      hctCheckRequired: true,
      notes: 'Phụ lục 7 (QĐ 3848/BYT 2026): Thời gian mỗi bậc giảm CPT bằng 1/2 trẻ nhỏ (1 giờ).'
    },
    {
      stageName: 'Cữ 3: Giảm CPT xuống 7 ml/kg/h (Cập nhật 2026)',
      fluidKind: 'colloid',
      defaultRateMlKgH: 7,
      rateOptions: [7],
      defaultDurationHours: 1,
      durationOptions: [1],
      hctCheckRequired: false,
      notes: 'Cập nhật mới Phụ lục 7 (QĐ 3848/BYT 2026): Truyền CPT 7 ml/kg/h trong 1 giờ.'
    },
    {
      stageName: 'Cữ 4: Giảm CPT xuống 5 ml/kg/h',
      fluidKind: 'colloid',
      defaultRateMlKgH: 5,
      rateOptions: [5],
      defaultDurationHours: 1,
      durationOptions: [1],
      hctCheckRequired: true,
      notes: 'Phụ lục 7 (QĐ 3848/BYT 2026): Truyền CPT 5 ml/kg/h trong 1 giờ, đánh giá tiêu chuẩn ra sốc.'
    },
    {
      stageName: 'Cữ 5: Ra sốc → Chuyển điện giải RL/NaCl 0.9% 5 ml/kg/h',
      fluidKind: 'crystalloid',
      defaultRateMlKgH: 5,
      rateOptions: [5],
      defaultDurationHours: 1,
      durationOptions: [1, 2],
      hctCheckRequired: true,
      notes: 'Phụ lục 7 (QĐ 3848/BYT 2026): Chuyển sang điện giải 5 ml/kg/h trong 1 giờ.'
    },
    {
      stageName: 'Cữ 6: Giảm điện giải 3 ml/kg/h trong 4 - 6 giờ',
      fluidKind: 'crystalloid',
      defaultRateMlKgH: 3,
      rateOptions: [3],
      defaultDurationHours: 4,
      durationOptions: [4, 5, 6],
      hctCheckRequired: true,
      notes: 'Phụ lục 7 (QĐ 3848/BYT 2026): Truyền điện giải 3 ml/kg/h trong 4–6 giờ.'
    },
    {
      stageName: 'Cữ 7: Duy trì 1.5 ml/kg/h trong 12 - 18 giờ & Cai dịch',
      fluidKind: 'crystalloid',
      defaultRateMlKgH: 1.5,
      rateOptions: [1.5],
      defaultDurationHours: 12,
      durationOptions: [12, 14, 18],
      hctCheckRequired: true,
      notes: 'Phụ lục 7 (QĐ 3848/BYT 2026): Duy trì 1.5 ml/kg/h trong 12–18 giờ. NGƯNG DỊCH sau 24–48 giờ.'
    }
  ],
  adult: [
    {
      stageName: 'Cữ 1: CPT Tải liều người lớn (10 - 15 ml/kg/h)',
      fluidKind: 'colloid',
      defaultRateMlKgH: 15,
      rateOptions: [10, 15],
      defaultDurationHours: 1,
      durationOptions: [1],
      hctCheckRequired: true,
      notes: 'Phụ lục 9 (QĐ 3848/BYT 2026): Bù CPT 10–15 ml/kg/h trong 1 giờ. Nếu không cải thiện: lặp lại lần 2 CPT 10 ml/kg/h x 1h + điều trị ABCD.'
    },
    {
      stageName: 'Cữ 2: Cải thiện → Chuyển điện giải RL/NaCl 10 ml/kg/h trong 2 giờ',
      fluidKind: 'crystalloid',
      defaultRateMlKgH: 10,
      rateOptions: [10],
      defaultDurationHours: 2,
      durationOptions: [1, 2],
      hctCheckRequired: true,
      notes: 'Phụ lục 9 (QĐ 3848/BYT 2026): Khi cải thiện lâm sàng và Hct → chuyển điện giải 10 ml/kg/h x 2 giờ.'
    },
    {
      stageName: 'Cữ 3: Giảm điện giải 6 ml/kg/h trong 2 giờ',
      fluidKind: 'crystalloid',
      defaultRateMlKgH: 6,
      rateOptions: [6],
      defaultDurationHours: 2,
      durationOptions: [2],
      hctCheckRequired: false,
      notes: 'Phụ lục 9 (QĐ 3848/BYT 2026): Nghe ran đáy phổi, đánh giá POCUS IVC.'
    },
    {
      stageName: 'Cữ 4: Giảm điện giải 3 ml/kg/h trong 5 - 7 giờ',
      fluidKind: 'crystalloid',
      defaultRateMlKgH: 3,
      rateOptions: [3],
      defaultDurationHours: 5,
      durationOptions: [5, 6, 7],
      hctCheckRequired: true,
      notes: 'Phụ lục 9 (QĐ 3848/BYT 2026): Kiểm tra Hct và nước tiểu (≥ 0.5 ml/kg/h).'
    },
    {
      stageName: 'Cữ 5: Duy trì 1.5 ml/kg/h trong 12 giờ & Cai dịch',
      fluidKind: 'crystalloid',
      defaultRateMlKgH: 1.5,
      rateOptions: [1.5],
      defaultDurationHours: 12,
      durationOptions: [6, 12],
      hctCheckRequired: true,
      notes: 'Phụ lục 9 (QĐ 3848/BYT 2026): Xem xét ngưng dịch truyền sau 24 giờ.'
    }
  ]
};

/**
 * Tiêu chuẩn ra sốc & chuyển từ Cao Phân Tử sang Điện Giải (Mục 3.3.1.2 & Phụ lục 6, 7, 8 — QĐ 3848/BYT 2026)
 */
export const DENGUE_DE_ESCALATION_CHECKLIST = [
  'Người bệnh tỉnh táo, tiếp xúc tốt (AVPU = A).',
  'Tay chân ấm, thời gian đổ đầy mao mạch CRT < 2 giây.',
  'Chỉ số tưới máu ngoại biên PI bình thường (> 1,4%).',
  'Mạch rõ và huyết áp bình thường theo tuổi, hiệu áp > 20 mmHg.',
  'Lưu lượng nước tiểu ≥ 0,5 – 1 ml/kg/giờ.',
  'Hematocrit giảm về bình thường và Lactat máu bình thường (< 2,0 mmol/L).',
  'CVP 5–10 cmH2O (hoặc 10–15 cmH2O khi đang hồi sức) / POCUS IVC bình thường (xẹp 20–50%).'
];

/**
 * Tiêu Chuẩn Ngưng Truyền Dịch Tĩnh Mạch (Mục 3.4.1.4 — QĐ 3848/QĐ-BYT 2026)
 */
export const DENGUE_DISCONTINUATION_CHECKLIST = [
  'Lâm sàng ổn định: tỉnh táo, chi ấm, CRT < 2 giây, PI bình thường (> 1,4), mạch rõ, HA ổn định, tiểu khá (≥ 0,5–1 ml/kg/h).',
  'Hematocrit (Hct) ổn định và giảm dần về mức nền bình thường.',
  'Thời điểm ngưng: thường 24 giờ sau khi hết sốc và người bệnh có dấu hiệu giai đoạn hồi phục (thường sau ngày 6–7). Tổng dịch truyền thường 120–150 ml/kg trong sốc SXHD.',
  'Nếu sau hồi phục sốc mà huyết áp kẹt nhưng chi ấm, mạch chậm rõ, tiểu nhiều → KHÔNG truyền dịch, lưu kim tĩnh mạch theo dõi tại phòng cấp cứu.',
  'CẢNH BÁO BẮT BUỘC: NGƯNG DỊCH TRUYỀN NGAY LẬP TỨC khi có dấu hiệu quá tải tuần hoàn hoặc dọa phù phổi cấp.'
];

/**
 * Hướng Dẫn Đối Tượng Đặc Biệt & Bệnh Nền (Mục 5.1 – 5.7 — QĐ 3848/QĐ-BYT 2026)
 */
export const DENGUE_SPECIAL_POPULATIONS_REF = [
  {
    id: 'infant',
    title: 'Sơ sinh & Nhũ nhi (≤ 12 tháng)',
    section: 'Mục 5.1',
    points: [
      'Triệu chứng ban đầu không đặc hiệu, khó đo HA nên dễ phát hiện sốc muộn.',
      'Hct bình thường có thể ở mức thấp (30 – 35%) do thiếu máu sinh lý.',
      'Dễ dư dịch/suy hô hấp; khó đo CVP → ưu tiên siêu âm POCUS IVC thay thế CVP.'
    ]
  },
  {
    id: 'elderly',
    title: 'Người cao tuổi (≥ 60 tuổi)',
    section: 'Mục 5.3',
    points: [
      'Tỷ lệ nhập viện và tử vong cao gấp 3 – 5 lần người trẻ; triệu chứng thường không điển hình (sốt nhẹ/không sốt).',
      'Nhịp tim không tăng bù trừ khi tụt HA → dễ bỏ sót sốc sớm.',
      'Ngưng toàn bộ NSAID, Aspirin, Clopidogrel ngay khi nghi SXHD; chỉ dùng Paracetamol. Theo dõi phù phổi mỗi 2–4h và chỉnh liều thuốc theo eGFR.'
    ]
  },
  {
    id: 'pregnant',
    title: 'Phụ nữ mang thai (PNCT)',
    section: 'Mục 5.4',
    points: [
      'Hct sinh lý thay đổi: 3 tháng đầu 31–41%, 3 tháng giữa 30–39%, 3 tháng cuối 28–40% (tăng khi > 38–40% nếu không có Hct nền N1/N2).',
      'Chống sốc 3 tháng cuối: dùng Cân nặng hiệu chỉnh (CN thực lúc nhập viện). Phân biệt với HELLP, gan nhiễm mỡ cấp thai kỳ.',
      'Chấm dứt thai kỳ bắt buộc chỉ cân nhắc ≤ N3 khi TC ≥ 130 G/L. Nếu chuyển dạ: truyền tiểu cầu trong vòng 6h trước sinh, duy trì TC > 50 G/L (sinh thường) và > 75 G/L (mổ lấy thai).'
    ]
  },
  {
    id: 'thalassemia',
    title: 'Thiếu máu tan máu (Thalassemia, G6PD...)',
    section: 'Mục 5.5',
    points: [
      'Hct nền thấp → cô đặc máu khi Hct tăng 20% so với Hct nền; tổn thương tim/gan nhiều hơn.',
      'SXHD / DHCB: truyền máu sớm duy trì Hct 25 – 30%; chọn NaCl 0,9% hoặc Ringer acetat do thường có tổn thương gan.',
      'Sốc SXHD: truyền máu sớm khi Hct < 30% sau bù dịch chống sốc; sốc nặng tốc độ đầu 15–20 ml/kg/15–30 phút.'
    ]
  },
  {
    id: 'diabetes',
    title: 'Đái tháo đường (ĐTĐ)',
    section: 'Mục 5.7.1',
    points: [
      'Nguy cơ SXHD nặng tăng 2–4 lần; dễ nhiễm toan ceton (DKA) đồng thời.',
      'Nhập viện: TẠM NGƯNG Metformin (toan lactic) và SGLT2i (toan ceton đường huyết bình thường). Chuyển Insulin tác dụng nhanh; đích đường huyết ICU 140–180 mg/dL (ADA 2025), ngoài ICU 140–200 mg/dL.',
      'Bù dịch: Ưu tiên Ringer lactat hơn NaCl 0,9%; tránh Dextrose 5% trừ khi hạ đường huyết.'
    ]
  },
  {
    id: 'heart_disease',
    title: 'Bệnh tim mạch mạn tính',
    section: 'Mục 5.7.2',
    points: [
      'Thuốc chẹn beta che lấp nhịp nhanh bù trừ; Aspirin/Clopidogrel tăng xuất huyết; Spironolacton/ARNI tăng K+ nếu có AKI.',
      'Bù dịch thận trọng bằng PLR hoặc test dịch ~5 ml/kg đánh giá lại mỗi 15–30 phút dưới hướng dẫn POCUS IVC.',
      'Xem xét Dobutamin nếu sốc kèm EF giảm nặng (< 30%); tránh Noradrenalin đơn thuần.'
    ]
  },
  {
    id: 'ckd',
    title: 'Bệnh thận mạn (CKD)',
    section: 'Mục 5.7.3',
    points: [
      'CKD giai đoạn 3–5 tăng nguy cơ AKI gấp 3–5 lần; lưu ý Creatinin nền để đánh giá KDIGO 2012.',
      'Bù dịch thận trọng TỐI ĐA 5 – 7 ml/kg/giờ (giảm hơn nữa nếu CKD giai đoạn 4–5); mục tiêu nước tiểu 0,5–1 ml/kg/h.',
      'Tránh thuốc độc thận (Aminoglycosid, Amphotericin B, cản quang), chỉnh liều thuốc theo eGFR. BN chạy thận: tránh Heparin khi TC < 50 G/L.'
    ]
  }
];
