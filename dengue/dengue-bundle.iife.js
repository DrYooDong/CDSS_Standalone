var DengueBundle = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // dengue/dengue-ui.ts
  var dengue_ui_exports = {};
  __export(dengue_ui_exports, {
    DengueCDSSController: () => DengueCDSSController
  });

  // dengue/dengue-data.ts
  var CDC_STANDARD_WEIGHT = {
    2: { male: 13, female: 12 },
    3: { male: 14, female: 14 },
    4: { male: 16, female: 16 },
    5: { male: 18, female: 18 },
    6: { male: 21, female: 20 },
    7: { male: 23, female: 23 },
    8: { male: 26, female: 26 },
    9: { male: 29, female: 29 },
    10: { male: 32, female: 33 },
    11: { male: 36, female: 37 },
    12: { male: 40, female: 42 },
    13: { male: 45, female: 46 },
    14: { male: 51, female: 49 },
    15: { male: 56, female: 52 },
    16: { male: 61, female: 54 }
  };
  function getCDCStandardWeight(age, gender) {
    if (age < 2) {
      return gender === "male" ? 10 : 9.5;
    }
    if (age > 16) {
      return gender === "male" ? 60 : 50;
    }
    const entry = CDC_STANDARD_WEIGHT[Math.round(age)];
    return entry ? entry[gender] : 30;
  }
  var ADULT_SHOCK_HEIGHTS = [
    145,
    147,
    149,
    151,
    153,
    155,
    157,
    159,
    161,
    163,
    165,
    167,
    169,
    171,
    173,
    175,
    177,
    179,
    181,
    183,
    185,
    187
  ];
  var ADULT_SHOCK_WEIGHTS = [
    45,
    47,
    49,
    51,
    53,
    55,
    57,
    59,
    61,
    63,
    65,
    67,
    69,
    71,
    73,
    75,
    77,
    79,
    81,
    83,
    85,
    87,
    89,
    91,
    93,
    95,
    97,
    99,
    101
  ];
  function getAdultShockCell(heightCm, weightKg, gender) {
    const heightM = heightCm / 100;
    const bmi = Math.round(weightKg / (heightM * heightM) * 10) / 10;
    const isAdjusted = bmi >= 25;
    const ibwRaw = gender === "male" ? 50 + 0.91 * (heightCm - 152.4) : 45.5 + 0.91 * (heightCm - 152.4);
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
  var DENGUE_FLUID_TEMPLATES = {
    // 1. SXHD có Dấu hiệu cảnh báo (Phụ lục 3, 4, 5 — QĐ 3848/QĐ-BYT 2026)
    warning_signs: {
      child: [
        {
          stageName: "C\u1EEF 1: B\xF9 d\u1ECBch ban \u0111\u1EA7u (Tr\u1EBB em < 16T)",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 6,
          rateOptions: [6, 7, 10],
          defaultDurationHours: 2,
          durationOptions: [1, 2, 3],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 3 (Q\u0110 3848/BYT 2026): RL/Ringer acetat/NaCl 0.9% 6 - 7 ml/kg/h x 1 - 3 gi\u1EDD. N\u1EBFu chi m\xE1t, CRT \u2265 3s ho\u1EB7c PI < 0.7, m\u1EA1ch nhanh, HA b\xECnh th\u01B0\u1EDDng: ch\u1ECDn t\u1ED1c \u0111\u1ED9 10 ml/kg/h x 1 gi\u1EDD r\u1ED3i \u0111\xE1nh gi\xE1 l\u1EA1i (c\u1EA3i thi\u1EC7n \u2192 6-7 ml/kg/h; s\u1ED1c \u2192 20 ml/kg/h)."
        },
        {
          stageName: "C\u1EEF 2: Gi\u1EA3m t\u1ED1c \u0111\u1ED9 b\u1EADc 1 (5 ml/kg/h)",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 5,
          rateOptions: [5],
          defaultDurationHours: 3,
          durationOptions: [2, 3, 4],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 3 (Q\u0110 3848/BYT 2026): Truy\u1EC1n 5 ml/kg/h trong 2 - 4 gi\u1EDD. Theo d\xF5i \u0111\u1ED9 \u1EA5m chi, CRT ho\u1EB7c PI, m\u1EA1ch, HA, n\u01B0\u1EDBc ti\u1EC3u v\xE0 Hct m\u1ED7i 2 - 4 gi\u1EDD."
        },
        {
          stageName: "C\u1EEF 3: Gi\u1EA3m t\u1ED1c \u0111\u1ED9 b\u1EADc 2 (3 ml/kg/h)",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 3,
          rateOptions: [3],
          defaultDurationHours: 3,
          durationOptions: [2, 3, 4],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 3 (Q\u0110 3848/BYT 2026): N\u1EBFu m\u1EA1ch, HA \u1ED5n \u0111\u1ECBnh, Hct gi\u1EA3m, n\u01B0\u1EDBc ti\u1EC3u \u2265 0.5 ml/kg/h: gi\u1EA3m 3 ml/kg/h trong 2 - 4 gi\u1EDD."
        },
        {
          stageName: "C\u1EEF 4: Duy tr\xEC 1.5 ml/kg/h & Cai d\u1ECBch (M\u1EDBi 2026)",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 1.5,
          rateOptions: [1.5],
          defaultDurationHours: 6,
          durationOptions: [4, 6, 8, 12],
          hctCheckRequired: true,
          notes: "C\u1EADp nh\u1EADt m\u1EDBi Ph\u1EE5 l\u1EE5c 3 & M\u1EE5c 3.2.1.4 (Q\u0110 3848/BYT 2026): Sau n\u1EA5c 3 ml/kg/h ti\u1EBFp t\u1EE5c duy tr\xEC 1.5 ml/kg/h. N\u1EBFu l\xE2m s\xE0ng ti\u1EBFp t\u1EE5c c\u1EA3i thi\u1EC7n, Hct b\xECnh th\u01B0\u1EDDng, n\u01B0\u1EDBc ti\u1EC3u \u2265 0.5 ml/kg/h \u2192 NG\u01AFNG D\u1ECACH sau 24 - 48 gi\u1EDD."
        }
      ],
      adolescent: [
        {
          stageName: "C\u1EEF 1: Kh\u1EDFi \u0111\u1EA7u (Thi\u1EBFu ni\xEAn 13 - 15 tu\u1ED5i)",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 6,
          rateOptions: [6, 7, 10],
          defaultDurationHours: 2,
          durationOptions: [1, 2, 3],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 4 (Q\u0110 3848/BYT 2026): RL/Ringer acetat/NaCl 0.9% 6 - 7 ml/kg/h x 1 - 3 gi\u1EDD (ho\u1EB7c 10 ml/kg/h x 1h n\u1EBFu chi m\xE1t, CRT \u2265 3s ho\u1EB7c PI < 1, m\u1EA1ch nhanh, HA b\xECnh th\u01B0\u1EDDng)."
        },
        {
          stageName: "C\u1EEF 2: Gi\u1EA3m t\u1ED1c \u0111\u1ED9 n\u1EA5c 1 (5 ml/kg/h)",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 5,
          rateOptions: [5],
          defaultDurationHours: 2,
          durationOptions: [2, 3, 4],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 4 (Q\u0110 3848/BYT 2026): Truy\u1EC1n 5 ml/kg/h trong 2 - 4 gi\u1EDD. Theo d\xF5i l\xE2m s\xE0ng, PI/CRT v\xE0 Hct m\u1ED7i 1 - 2 gi\u1EDD."
        },
        {
          stageName: "C\u1EEF 3: Gi\u1EA3m t\u1ED1c \u0111\u1ED9 n\u1EA5c 2 (3 ml/kg/h)",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 3,
          rateOptions: [3],
          defaultDurationHours: 2,
          durationOptions: [2, 3, 4],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 4 (Q\u0110 3848/BYT 2026): Truy\u1EC1n 3 ml/kg/h trong 2 - 4 gi\u1EDD khi m\u1EA1ch, HA \u1ED5n \u0111\u1ECBnh, Hct gi\u1EA3m, n\u01B0\u1EDBc ti\u1EC3u \u2265 0.5 ml/kg/h."
        },
        {
          stageName: "C\u1EEF 4: Duy tr\xEC 1.5 ml/kg/h & Ng\u01B0ng d\u1ECBch",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 1.5,
          rateOptions: [1.5],
          defaultDurationHours: 6,
          durationOptions: [4, 6, 8, 12],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 4 (Q\u0110 3848/BYT 2026): Duy tr\xEC 1.5 ml/kg/h trong 4 - 12 gi\u1EDD. NG\u01AFNG D\u1ECACH sau 24 - 48 gi\u1EDD khi l\xE2m s\xE0ng c\u1EA3i thi\u1EC7n, Hct b\xECnh th\u01B0\u1EDDng, \u0103n u\u1ED1ng \u0111\u01B0\u1EE3c."
        }
      ],
      adult: [
        {
          stageName: "C\u1EEF 1: B\xF9 ban \u0111\u1EA7u (Ng\u01B0\u1EDDi l\u1EDBn \u2265 16 tu\u1ED5i)",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 6,
          rateOptions: [6],
          defaultDurationHours: 2,
          durationOptions: [1, 2],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 5 & M\u1EE5c 3.2.2.2 (Q\u0110 3848/BYT 2026): RL, Ringer acetat (n\u1EBFu t\u1ED5n th\u01B0\u01A1ng gan) ho\u1EB7c NaCl 0.9% 6 ml/kg/h trong 1 - 2 gi\u1EDD. N\u1EBFu v\xE0o s\u1ED1c \u2192 ch\u1ED1ng s\u1ED1c theo Ph\u1EE5 l\u1EE5c 9 v\u1EDBi li\u1EC1u \u0111\u1EA7u l\xE0 CAO PH\xC2N T\u1EEC 10 - 15 ml/kg/h."
        },
        {
          stageName: "C\u1EEF 2: Gi\u1EA3m t\u1ED1c \u0111\u1ED9 b\u1EADc 1 (3 ml/kg/h)",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 3,
          rateOptions: [3],
          defaultDurationHours: 3,
          durationOptions: [2, 3, 4],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 5 (Q\u0110 3848/BYT 2026): Truy\u1EC1n 3 ml/kg/h trong 2 - 4 gi\u1EDD. Theo d\xF5i l\xE2m s\xE0ng, CRT ho\u1EB7c PI v\xE0 Hct m\u1ED7i 2 - 4 gi\u1EDD."
        },
        {
          stageName: "C\u1EEF 3: Duy tr\xEC 1.5 ml/kg/h & Cai d\u1ECBch",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 1.5,
          rateOptions: [1.5],
          defaultDurationHours: 8,
          durationOptions: [6, 8, 12, 18],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 5 (Q\u0110 3848/BYT 2026): N\u1EBFu chi \u1EA5m, CRT/PI b\xECnh th\u01B0\u1EDDng, n\u01B0\u1EDBc ti\u1EC3u \u2265 0.5 - 1 ml/kg/h \u2192 duy tr\xEC 1.5 ml/kg/h trong 6 - 18 gi\u1EDD. NG\u01AFNG D\u1ECACH sau 24 - 48 gi\u1EDD."
        }
      ]
    },
    // 2. Sốc SXHD (Phụ lục 6, 7, 9 — QĐ 3848/QĐ-BYT 2026)
    shock: {
      child: [
        {
          stageName: "C\u1EEF 1: T\u1EA3i d\u1ECBch ch\u1ED1ng s\u1ED1c gi\u1EDD \u0111\u1EA7u (20 ml/kg/1h ho\u1EB7c 30ph)",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 20,
          rateOptions: [20, 40],
          defaultDurationHours: 1,
          durationOptions: [0.5, 1],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 6 & M\u1EE5c 3.3.1.2 (Q\u0110 3848/BYT 2026): RL ho\u1EB7c NaCl 0.9% 20 ml/kg/1h. N\u1EBFu t\u1EE5t HA n\u1EB7ng (HATT < 70 + 2\xD7tu\u1ED5i \u1EDF tr\u1EBB < 10T; < 90 mmHg \u1EDF tr\u1EBB \u2265 10T): truy\u1EC1n 20 ml/kg/30 ph\xFAt (40 ml/kg/h x 0.5h). \u0110\xE1nh gi\xE1 l\u1EA1i l\xE2m s\xE0ng, PI/CRT v\xE0 Hct."
        },
        {
          stageName: "C\u1EEF 2: C\u1EA3i thi\u1EC7n - Gi\u1EA3m xu\u1ED1ng 10 ml/kg/h",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 10,
          rateOptions: [10],
          defaultDurationHours: 1,
          durationOptions: [1, 2],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 6 (Q\u0110 3848/BYT 2026): Truy\u1EC1n 10 ml/kg/h trong 1 - 2 gi\u1EDD. N\u1EBFu kh\xF4ng c\u1EA3i thi\u1EC7n ho\u1EB7c Hct \u2265 40% \u2192 chuy\u1EC3n Cao ph\xE2n t\u1EED 10 - 20 ml/kg/h x 1h."
        },
        {
          stageName: "C\u1EEF 3: Gi\u1EA3m xu\u1ED1ng 7 ml/kg/h (C\u1EADp nh\u1EADt 2026)",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 7,
          rateOptions: [7],
          defaultDurationHours: 2,
          durationOptions: [1, 2],
          hctCheckRequired: false,
          notes: "C\u1EADp nh\u1EADt m\u1EDBi Ph\u1EE5 l\u1EE5c 6 (Q\u0110 3848/BYT 2026): Gi\u1EA3m t\u1ED1c \u0111\u1ED9 xu\u1ED1ng 7 ml/kg/h (thay cho m\u1EE9c 7.5 c\u0169) trong 1 - 2 gi\u1EDD n\u1EBFu l\xE2m s\xE0ng c\u1EA3i thi\u1EC7n v\xE0 Hct gi\u1EA3m."
        },
        {
          stageName: "C\u1EEF 4: Gi\u1EA3m xu\u1ED1ng 5 ml/kg/h",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 5,
          rateOptions: [5],
          defaultDurationHours: 3,
          durationOptions: [3, 4],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 6 (Q\u0110 3848/BYT 2026): Truy\u1EC1n 5 ml/kg/h trong 3 - 4 gi\u1EDD. Theo d\xF5i DHST, PI/CRT, n\u01B0\u1EDBc ti\u1EC3u v\xE0 Hct."
        },
        {
          stageName: "C\u1EEF 5: Gi\u1EA3m xu\u1ED1ng 3 ml/kg/h",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 3,
          rateOptions: [3],
          defaultDurationHours: 4,
          durationOptions: [4, 5, 6],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 6 (Q\u0110 3848/BYT 2026): Truy\u1EC1n 3 ml/kg/h trong 4 - 6 gi\u1EDD."
        },
        {
          stageName: "C\u1EEF 6: Duy tr\xEC 1.5 ml/kg/h & Cai d\u1ECBch (M\u1EDBi 2026)",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 1.5,
          rateOptions: [1.5],
          defaultDurationHours: 6,
          durationOptions: [4, 6, 8, 12],
          hctCheckRequired: true,
          notes: "C\u1EADp nh\u1EADt m\u1EDBi Ph\u1EE5 l\u1EE5c 6 (Q\u0110 3848/BYT 2026): Sau n\u1EA5c 3 ml/kg/h gi\u1EA3m ti\u1EBFp 1.5 ml/kg/h. Xem x\xE9t NG\u01AFNG D\u1ECACH sau 24 - 48 gi\u1EDD khi l\xE2m s\xE0ng \u1ED5n \u0111\u1ECBnh, Hct b\xECnh th\u01B0\u1EDDng, n\u01B0\u1EDBc ti\u1EC3u \u2265 0.5 ml/kg/h."
        }
      ],
      adolescent: [
        {
          stageName: "C\u1EEF 1: T\u1EA3i nhanh gi\u1EDD \u0111\u1EA7u (Thi\u1EBFu ni\xEAn 13 - 15T: 20 ml/kg/h)",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 20,
          rateOptions: [20],
          defaultDurationHours: 1,
          durationOptions: [1],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 7 & M\u1EE5c 5.2.2 (Q\u0110 3848/BYT 2026): RL ho\u1EB7c NaCl 0.9% 20 ml/kg/h x 1 gi\u1EDD. S\u1EED d\u1EE5ng c\xE2n n\u1EB7ng hi\u1EC7u ch\u1EC9nh (Ph\u1EE5 l\u1EE5c 11) n\u1EBFu th\u1EEBa c\xE2n/b\xE9o ph\xEC."
        },
        {
          stageName: "C\u1EEF 2: C\u1EA3i thi\u1EC7n - Gi\u1EA3m xu\u1ED1ng 10 ml/kg/h",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 10,
          rateOptions: [10],
          defaultDurationHours: 1,
          durationOptions: [1],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 7 (Q\u0110 3848/BYT 2026): Th\u1EDDi gian m\u1ED7i m\u1EE9c gi\u1EA3m b\u1EB1ng 1/2 tr\u1EBB nh\u1ECF (1 gi\u1EDD) \u0111\u1EC3 ph\xF2ng qu\xE1 t\u1EA3i d\u1ECBch."
        },
        {
          stageName: "C\u1EEF 3: Gi\u1EA3m xu\u1ED1ng 7 ml/kg/h (C\u1EADp nh\u1EADt 2026)",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 7,
          rateOptions: [7],
          defaultDurationHours: 1,
          durationOptions: [1],
          hctCheckRequired: false,
          notes: "C\u1EADp nh\u1EADt m\u1EDBi Ph\u1EE5 l\u1EE5c 7 (Q\u0110 3848/BYT 2026): Truy\u1EC1n 7 ml/kg/h trong 1 gi\u1EDD (thay cho m\u1EE9c 7.5 c\u0169)."
        },
        {
          stageName: "C\u1EEF 4: Gi\u1EA3m xu\u1ED1ng 5 ml/kg/h",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 5,
          rateOptions: [5],
          defaultDurationHours: 1,
          durationOptions: [1],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 7 (Q\u0110 3848/BYT 2026): Truy\u1EC1n 5 ml/kg/h trong 1 gi\u1EDD. \u0110\xE1nh gi\xE1 l\xE2m s\xE0ng, PI/CRT v\xE0 Hct."
        },
        {
          stageName: "C\u1EEF 5: Gi\u1EA3m xu\u1ED1ng 3 ml/kg/h trong 4 - 6 gi\u1EDD (C\u1EADp nh\u1EADt 2026)",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 3,
          rateOptions: [3],
          defaultDurationHours: 4,
          durationOptions: [4, 5, 6],
          hctCheckRequired: true,
          notes: "C\u1EADp nh\u1EADt m\u1EDBi Ph\u1EE5 l\u1EE5c 7 (Q\u0110 3848/BYT 2026): Truy\u1EC1n RL/NaCl 0.9% 3 ml/kg/h trong 4 - 6 gi\u1EDD tr\u01B0\u1EDBc khi xu\u1ED1ng m\u1EE9c 1.5 ml/kg/h."
        },
        {
          stageName: "C\u1EEF 6: Duy tr\xEC 1.5 ml/kg/h & Cai d\u1ECBch",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 1.5,
          rateOptions: [1.5],
          defaultDurationHours: 12,
          durationOptions: [12, 14, 18],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 7 (Q\u0110 3848/BYT 2026): Duy tr\xEC 1.5 ml/kg/h trong 12 - 18 gi\u1EDD. NG\u01AFNG D\u1ECACH sau 24 - 48 gi\u1EDD khi ra s\u1ED1c v\xE0 Hct b\xECnh th\u01B0\u1EDDng."
        }
      ],
      adult: [
        {
          stageName: "C\u1EEF 1: T\u1EA3i d\u1ECBch ch\u1ED1ng s\u1ED1c ng\u01B0\u1EDDi l\u1EDBn (15 ml/kg/h)",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 15,
          rateOptions: [15],
          defaultDurationHours: 1,
          durationOptions: [1],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 9 & M\u1EE5c 3.3.2 (Q\u0110 3848/BYT 2026): RL ho\u1EB7c NaCl 0.9% 15 ml/kg/h x 1 gi\u1EDD (\u01B0u ti\xEAn Ringer acetat n\u1EBFu AST/ALT \u2265 1000 U/L). \u0110\xE1nh gi\xE1 l\u1EA1i l\xE2m s\xE0ng, CRT/PI v\xE0 Hct ngay sau 1 gi\u1EDD."
        },
        {
          stageName: "C\u1EEF 2: C\u1EA3i thi\u1EC7n - Gi\u1EA3m 10 ml/kg/h trong 2 gi\u1EDD",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 10,
          rateOptions: [10],
          defaultDurationHours: 2,
          durationOptions: [1, 2],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 9 (Q\u0110 3848/BYT 2026): Truy\u1EC1n 10 ml/kg/h trong 2 gi\u1EDD. N\u1EBFu kh\xF4ng c\u1EA3i thi\u1EC7n ho\u1EB7c Hct t\u0103ng \u2192 chuy\u1EC3n Cao ph\xE2n t\u1EED 10 - 15 ml/kg/h x 1 gi\u1EDD."
        },
        {
          stageName: "C\u1EEF 3: Gi\u1EA3m xu\u1ED1ng 6 ml/kg/h trong 2 gi\u1EDD",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 6,
          rateOptions: [6],
          defaultDurationHours: 2,
          durationOptions: [2],
          hctCheckRequired: false,
          notes: "Ph\u1EE5 l\u1EE5c 9 (Q\u0110 3848/BYT 2026): Gi\u1EA3m t\u1ED1c \u0111\u1ED9 c\xF2n 6 ml/kg/h trong 2 gi\u1EDD. Theo d\xF5i ran ph\u1ED5i, SpO2 v\xE0 n\u01B0\u1EDBc ti\u1EC3u."
        },
        {
          stageName: "C\u1EEF 4: Gi\u1EA3m xu\u1ED1ng 3 ml/kg/h trong 5 - 7 gi\u1EDD",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 3,
          rateOptions: [3],
          defaultDurationHours: 5,
          durationOptions: [5, 6, 7],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 9 (Q\u0110 3848/BYT 2026): Truy\u1EC1n 3 ml/kg/h trong 5 - 7 gi\u1EDD. Theo d\xF5i Hct v\xE0 l\u01B0\u1EE3ng b\xE0i ti\u1EBFt n\u01B0\u1EDBc ti\u1EC3u (\u2265 0.5 ml/kg/h)."
        },
        {
          stageName: "C\u1EEF 5: Duy tr\xEC 1.5 ml/kg/h trong 12 gi\u1EDD & Cai d\u1ECBch",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 1.5,
          rateOptions: [1.5],
          defaultDurationHours: 12,
          durationOptions: [6, 12],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 9 (Q\u0110 3848/BYT 2026): Duy tr\xEC 1.5 ml/kg/h trong 12 gi\u1EDD. Xem x\xE9t NG\u01AFNG D\u1ECACH truy\u1EC1n sau 24 gi\u1EDD khi l\xE2m s\xE0ng v\xE0 Hct \u1ED5n \u0111\u1ECBnh."
        }
      ]
    },
    // 3. Sốc SXHD Nặng / Nguy kịch (Phụ lục 8 & 10 — QĐ 3848/QĐ-BYT 2026)
    severe_shock: {
      child: [
        {
          stageName: "C\u1EEF 1: Ki\u1EC3m tra m\u1EA1ch trung t\xE2m \u2192 B\u01A1m TM 20 ml/kg trong 15 ph\xFAt",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 80,
          rateOptions: [80],
          defaultDurationHours: 0.25,
          durationOptions: [0.25],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 8 & M\u1EE5c 3.4.1 (Q\u0110 3848/BYT 2026): \u0110\xE1nh gi\xE1 ngay \u0111\u01B0\u1EDDng th\u1EDF, nh\u1ECBp th\u1EDF, M\u1EA0CH TRUNG T\xC2M (c\u1EA3nh/b\u1EB9n; c\xE1nh tay \u1EDF nh\u0169 nhi) \u2014 n\u1EBFu kh\xF4ng c\xF3 m\u1EA1ch trung t\xE2m ph\u1EA3i CPR ngay! C\xF2n m\u1EA1ch: b\u01A1m tr\u1EF1c ti\u1EBFp TM RL/NaCl 0.9% 20 ml/kg/15 ph\xFAt."
        },
        {
          stageName: "C\u1EEF 2: Ti\u1EBFp n\u1ED1i Cao Ph\xE2n T\u1EED 10 ml/kg/h trong 1 gi\u1EDD",
          fluidKind: "colloid",
          defaultRateMlKgH: 10,
          rateOptions: [10, 15, 20],
          defaultDurationHours: 1,
          durationOptions: [1],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 8 (Q\u0110 3848/BYT 2026): M\u1EA1ch r\xF5, HA b\xECnh th\u01B0\u1EDDng h\u1EBFt k\u1EB9t \u2192 CPT 10 ml/kg/h x 1h. N\u1EBFu HA c\xF2n k\u1EB9t/h\u1EA1: CPT 15 - 20 ml/kg/h x 1h. N\u1EBFu M = 0, HA = 0: CPT 20 ml/kg/h (ho\u1EB7c b\u01A1m 20 ml/kg/15 ph\xFAt)."
        },
        {
          stageName: "C\u1EEF 3: Gi\u1EA3m Cao Ph\xE2n T\u1EED xu\u1ED1ng 7 ml/kg/h (C\u1EADp nh\u1EADt 2026)",
          fluidKind: "colloid",
          defaultRateMlKgH: 7,
          rateOptions: [7],
          defaultDurationHours: 2,
          durationOptions: [1, 2],
          hctCheckRequired: false,
          notes: "C\u1EADp nh\u1EADt m\u1EDBi Ph\u1EE5 l\u1EE5c 8 (Q\u0110 3848/BYT 2026): N\u1EBFu c\u1EA3i thi\u1EC7n l\xE2m s\xE0ng v\xE0 Hct gi\u1EA3m \u2264 10% \u2192 gi\u1EA3m CPT xu\u1ED1ng 7 ml/kg/h (thay cho 7.5 c\u0169) trong 1 - 2 gi\u1EDD."
        },
        {
          stageName: "C\u1EEF 4: Gi\u1EA3m Cao Ph\xE2n T\u1EED xu\u1ED1ng 5 ml/kg/h",
          fluidKind: "colloid",
          defaultRateMlKgH: 5,
          rateOptions: [5],
          defaultDurationHours: 2,
          durationOptions: [1, 2],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 8 (Q\u0110 3848/BYT 2026): Gi\u1EA3m CPT 5 ml/kg/h trong 1 - 2 gi\u1EDD. \u0110\xE1nh gi\xE1 ti\xEAu chu\u1EA9n ra s\u1ED1c (chi \u1EA5m, CRT < 2s, PI b\xECnh th\u01B0\u1EDDng, Hct b\xECnh th\u01B0\u1EDDng) tr\u01B0\u1EDBc khi chuy\u1EC3n \u0111i\u1EC7n gi\u1EA3i."
        },
        {
          stageName: "C\u1EEF 5: Chuy\u1EC3n \u0111i\u1EC7n gi\u1EA3i RL/NaCl 0.9% 5 ml/kg/h",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 5,
          rateOptions: [5],
          defaultDurationHours: 3,
          durationOptions: [2, 3, 4],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 8 (Q\u0110 3848/BYT 2026): Ra s\u1ED1c v\xE0 Hct b\xECnh th\u01B0\u1EDDng \u2192 chuy\u1EC3n RL/NaCl 0.9% 5 ml/kg/h trong 2 - 4 gi\u1EDD."
        },
        {
          stageName: "C\u1EEF 6: Gi\u1EA3m \u0111i\u1EC7n gi\u1EA3i 3 ml/kg/h trong 4 - 6 gi\u1EDD (C\u1EADp nh\u1EADt 2026)",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 3,
          rateOptions: [3],
          defaultDurationHours: 4,
          durationOptions: [4, 5, 6],
          hctCheckRequired: true,
          notes: "C\u1EADp nh\u1EADt m\u1EDBi Ph\u1EE5 l\u1EE5c 8 (Q\u0110 3848/BYT 2026): Ti\u1EBFp \u0111\u1EBFn 3 ml/kg/h trong 4 - 6 gi\u1EDD (thay cho b\u1EADc 2-3 ml/kg/h x 24-36h c\u0169)."
        },
        {
          stageName: "C\u1EEF 7: Duy tr\xEC \u0111i\u1EC7n gi\u1EA3i 1.5 ml/kg/h & Cai d\u1ECBch (M\u1EDBi 2026)",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 1.5,
          rateOptions: [1.5],
          defaultDurationHours: 8,
          durationOptions: [6, 8, 12],
          hctCheckRequired: true,
          notes: "C\u1EADp nh\u1EADt m\u1EDBi Ph\u1EE5 l\u1EE5c 8 (Q\u0110 3848/BYT 2026): Sau n\u1EA5c 3 ml/kg/h gi\u1EA3m c\xF2n 1.5 ml/kg/h. Xem x\xE9t NG\u01AFNG D\u1ECACH sau 24 - 48 gi\u1EDD n\u1EBFu m\u1EA1ch, HA, Hct b\xECnh th\u01B0\u1EDDng, n\u01B0\u1EDBc ti\u1EC3u \u2265 0.5 ml/kg/h."
        }
      ],
      adolescent: [
        {
          stageName: "C\u1EEF 1: Ki\u1EC3m tra m\u1EA1ch trung t\xE2m \u2192 B\u01A1m TM 20 ml/kg trong 15 ph\xFAt",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 80,
          rateOptions: [80],
          defaultDurationHours: 0.25,
          durationOptions: [0.25],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 7 & 8 (Q\u0110 3848/BYT 2026): Ki\u1EC3m tra \u0111\u01B0\u1EDDng th\u1EDF, m\u1EA1ch trung t\xE2m (CPR n\u1EBFu m\u1EA5t). C\xF2n m\u1EA1ch: b\u01A1m TM RL/NaCl 0.9% 20 ml/kg trong 15 ph\xFAt (d\xF9ng c\xE2n n\u1EB7ng hi\u1EC7u ch\u1EC9nh n\u1EBFu th\u1EEBa c\xE2n)."
        },
        {
          stageName: "C\u1EEF 2: Ti\u1EBFp n\u1ED1i Cao Ph\xE2n T\u1EED 10 ml/kg/h trong 1 gi\u1EDD",
          fluidKind: "colloid",
          defaultRateMlKgH: 10,
          rateOptions: [10, 15, 20],
          defaultDurationHours: 1,
          durationOptions: [1],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 7 & 8 (Q\u0110 3848/BYT 2026): Ti\u1EBFp n\u1ED1i CPT 10 ml/kg/h x 1 gi\u1EDD (15 - 20 ml/kg/h n\u1EBFu HA c\xF2n k\u1EB9t/h\u1EA1)."
        },
        {
          stageName: "C\u1EEF 3: Gi\u1EA3m Cao Ph\xE2n T\u1EED xu\u1ED1ng 7 ml/kg/h (C\u1EADp nh\u1EADt 2026)",
          fluidKind: "colloid",
          defaultRateMlKgH: 7,
          rateOptions: [7],
          defaultDurationHours: 1,
          durationOptions: [1],
          hctCheckRequired: false,
          notes: "Ph\u1EE5 l\u1EE5c 7 & 8 (Q\u0110 3848/BYT 2026): Th\u1EDDi gian m\u1ED7i m\u1EE9c gi\u1EA3m CPT \u1EDF thi\u1EBFu ni\xEAn b\u1EB1ng 1/2 tr\u1EBB nh\u1ECF (1 gi\u1EDD)."
        },
        {
          stageName: "C\u1EEF 4: Gi\u1EA3m Cao Ph\xE2n T\u1EED xu\u1ED1ng 5 ml/kg/h",
          fluidKind: "colloid",
          defaultRateMlKgH: 5,
          rateOptions: [5],
          defaultDurationHours: 1,
          durationOptions: [1],
          hctCheckRequired: true,
          notes: "Truy\u1EC1n CPT 5 ml/kg/h trong 1 gi\u1EDD. \u0110\xE1nh gi\xE1 ti\xEAu chu\u1EA9n ra s\u1ED1c v\xE0 chuy\u1EC3n \u0111i\u1EC7n gi\u1EA3i."
        },
        {
          stageName: "C\u1EEF 5: Chuy\u1EC3n \u0111i\u1EC7n gi\u1EA3i RL/NaCl 0.9% 5 ml/kg/h",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 5,
          rateOptions: [5],
          defaultDurationHours: 1,
          durationOptions: [1, 2],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 7 (Q\u0110 3848/BYT 2026): Chuy\u1EC3n sang \u0111i\u1EC7n gi\u1EA3i 5 ml/kg/h trong 1 - 2 gi\u1EDD."
        },
        {
          stageName: "C\u1EEF 6: Gi\u1EA3m \u0111i\u1EC7n gi\u1EA3i 3 ml/kg/h trong 4 - 6 gi\u1EDD",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 3,
          rateOptions: [3],
          defaultDurationHours: 4,
          durationOptions: [4, 5, 6],
          hctCheckRequired: false,
          notes: "Ph\u1EE5 l\u1EE5c 7 (Q\u0110 3848/BYT 2026): Duy tr\xEC \u0111i\u1EC7n gi\u1EA3i 3 ml/kg/h trong 4 - 6 gi\u1EDD."
        },
        {
          stageName: "C\u1EEF 7: Duy tr\xEC 1.5 ml/kg/h trong 12 - 18 gi\u1EDD & Cai d\u1ECBch",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 1.5,
          rateOptions: [1.5],
          defaultDurationHours: 12,
          durationOptions: [12, 14, 18],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 7 (Q\u0110 3848/BYT 2026): Duy tr\xEC 1.5 ml/kg/h trong 12 - 18 gi\u1EDD. NG\u01AFNG D\u1ECACH sau 24 - 48 gi\u1EDD."
        }
      ],
      adult: [
        {
          stageName: "C\u1EEF 1: Ki\u1EC3m tra m\u1EA1ch trung t\xE2m \u2192 B\u01A1m TM 15 ml/kg trong 15 ph\xFAt",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 60,
          rateOptions: [60],
          defaultDurationHours: 0.25,
          durationOptions: [0.25],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 10 & M\u1EE5c 3.4.2 (Q\u0110 3848/BYT 2026): Ki\u1EC3m tra ngay \u0111\u01B0\u1EDDng th\u1EDF, nh\u1ECBp th\u1EDF, M\u1EA0CH TRUNG T\xC2M (c\u1EA3nh/b\u1EB9n) \u2014 CPR n\u1EBFu m\u1EA5t! C\xF2n m\u1EA1ch: truy\u1EC1n nhanh RL/NaCl 0.9% 15 ml/kg trong 15 ph\xFAt, \u0111\xE1nh gi\xE1 NGAY sau bolus."
        },
        {
          stageName: "C\u1EEF 2: Ch\u01B0a ph\u1EE5c h\u1ED3i \u1ED5n \u0111\u1ECBnh \u2192 Cao Ph\xE2n T\u1EED 15 ml/kg/h x 1 gi\u1EDD",
          fluidKind: "colloid",
          defaultRateMlKgH: 15,
          rateOptions: [15],
          defaultDurationHours: 1,
          durationOptions: [1],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 10 (Q\u0110 3848/BYT 2026): N\u1EBFu m\u1EA1ch, HA ch\u01B0a ph\u1EE5c h\u1ED3i \u1ED5n \u0111\u1ECBnh sau bolus \u2192 CPT 15 ml/kg/h x 1 gi\u1EDD. (L\u01B0u \xFD m\u1EDBi 2026: N\u1EBFu sau bolus 15 ph\xFAt huy\u1EBFt \u0111\u1ED9ng ph\u1EE5c h\u1ED3i t\u1ED1t, c\xF3 th\u1EC3 \u0111i th\u1EB3ng sang \u0111i\u1EC7n gi\u1EA3i 15 ml/kg/h x 1 gi\u1EDD \u1EDF C\u1EEF 3!)."
        },
        {
          stageName: "C\u1EEF 3: C\u1EA3i thi\u1EC7n \u2192 Chuy\u1EC3n \u0111i\u1EC7n gi\u1EA3i 15 ml/kg/h trong 1 gi\u1EDD",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 15,
          rateOptions: [15],
          defaultDurationHours: 1,
          durationOptions: [1],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 10 (Q\u0110 3848/BYT 2026): Chi \u1EA5m, CRT \u2264 2s, PI b\xECnh th\u01B0\u1EDDng, HA b\xECnh th\u01B0\u1EDDng, hi\u1EC7u \xE1p > 20 mmHg \u2192 \u0111i\u1EC7n gi\u1EA3i RL/NaCl 0.9% 15 ml/kg/h x 1 gi\u1EDD."
        },
        {
          stageName: "C\u1EEF 4: Gi\u1EA3m \u0111i\u1EC7n gi\u1EA3i 10 ml/kg/h trong 1 - 2 gi\u1EDD",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 10,
          rateOptions: [10],
          defaultDurationHours: 2,
          durationOptions: [1, 2],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 10 (Q\u0110 3848/BYT 2026): Gi\u1EA3m c\xF2n 10 ml/kg/h trong 1 - 2 gi\u1EDD. Theo d\xF5i sinh hi\u1EC7u, CRT/PI, Hct v\xE0 n\u01B0\u1EDBc ti\u1EC3u."
        },
        {
          stageName: "C\u1EEF 5: Gi\u1EA3m \u0111i\u1EC7n gi\u1EA3i 6 ml/kg/h trong 2 gi\u1EDD",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 6,
          rateOptions: [6],
          defaultDurationHours: 2,
          durationOptions: [2],
          hctCheckRequired: false,
          notes: "Ph\u1EE5 l\u1EE5c 10 (Q\u0110 3848/BYT 2026): Truy\u1EC1n 6 ml/kg/h trong 2 gi\u1EDD. L\u1EAFng nghe ran ph\u1ED5i, \u0111\xE1nh gi\xE1 POCUS IVC."
        },
        {
          stageName: "C\u1EEF 6: Gi\u1EA3m \u0111i\u1EC7n gi\u1EA3i 3 ml/kg/h trong 5 - 7 gi\u1EDD",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 3,
          rateOptions: [3],
          defaultDurationHours: 5,
          durationOptions: [5, 6, 7],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 10 (Q\u0110 3848/BYT 2026): Truy\u1EC1n 3 ml/kg/h trong 5 - 7 gi\u1EDD."
        },
        {
          stageName: "C\u1EEF 7: Duy tr\xEC 1.5 ml/kg/h trong 12 gi\u1EDD & Ng\u01B0ng d\u1ECBch",
          fluidKind: "crystalloid",
          defaultRateMlKgH: 1.5,
          rateOptions: [1.5],
          defaultDurationHours: 12,
          durationOptions: [6, 12],
          hctCheckRequired: true,
          notes: "Ph\u1EE5 l\u1EE5c 10 (Q\u0110 3848/BYT 2026): Duy tr\xEC 1.5 ml/kg/h trong 12 gi\u1EDD r\u1ED3i xem x\xE9t ng\u01B0ng d\u1ECBch truy\u1EC1n."
        }
      ]
    }
  };
  var DENGUE_NURSING_CHECKLIST = [
    "\u0110\xE1nh gi\xE1 DHST, \u0111\u1ED9 \u1EA5m chi, CRT (< 2s) ho\u1EB7c ch\u1EC9 s\u1ED1 t\u01B0\u1EDBi m\xE1u ngo\u1EA1i bi\xEAn PI (> 1.4), SpO2 v\xE0 tri gi\xE1c AVPU m\u1ED7i 15\u201330 ph\xFAt trong gi\u1EDD \u0111\u1EA7u ch\u1ED1ng s\u1ED1c v\xE0 sau m\u1ED7i l\u1EA7n \u0111\u1ED5i t\u1ED1c \u0111\u1ED9 d\u1ECBch.",
    "\u0110o Hct t\u1EA1i gi\u01B0\u1EDDng m\u1ED7i 1 gi\u1EDD khi \u0111ang h\u1ED3i s\u1EE9c s\u1ED1c, m\u1ED7i 2\u20134 gi\u1EDD khi m\u1EDBi ra s\u1ED1c v\xE0 m\u1ED7i 4\u20136 gi\u1EDD khi \u0111\xE3 \u1ED5n \u0111\u1ECBnh; theo d\xF5i Lactat m\xE1u m\u1ED7i 2\u20134 gi\u1EDD khi s\u1ED1c n\u1EB7ng.",
    "Theo d\xF5i l\u01B0\u1EE3ng n\u01B0\u1EDBc ti\u1EC3u m\u1ED7i 1 gi\u1EDD khi \u0111ang s\u1ED1c (\u0111\u1EB7t sonde ti\u1EC3u khi c\u1EA7n, t\xEDnh theo c\xE2n n\u1EB7ng hi\u1EC7u ch\u1EC9nh \u1EDF ng\u01B0\u1EDDi b\xE9o ph\xEC); b\xE1o BS ngay n\u1EBFu n\u01B0\u1EDBc ti\u1EC3u < 0.5 ml/kg/h.",
    "C\u1EA5m ti\xEAm b\u1EAFp, c\u1EA5m d\xF9ng NSAIDs (Aspirin, Ibuprofen, Diclofenac), kh\xF4ng d\xF9ng corticoid \u1EDF SXHD kh\xF4ng bi\u1EBFn ch\u1EE9ng; tr\xE1nh l\u1EA5y m\xE1u t\u0129nh m\u1EA1ch \u0111\xF9i, t\u0129nh m\u1EA1ch c\u1EA3nh, t\u0129nh m\u1EA1ch d\u01B0\u1EDBi \u0111\xF2n.",
    "Khi c\xF3 y l\u1EC7nh \u0111\u1EB7t sonde d\u1EA1 d\xE0y trong xu\u1EA5t huy\u1EBFt ti\xEAu h\xF3a \u1ED3 \u1EA1t: ch\u1EC9 \u0111\u1EB7t qua \u0111\u01B0\u1EDDng MI\u1EC6NG, kh\xF4ng \u0111\u1EB7t qua \u0111\u01B0\u1EDDng m\u0169i. Kh\xF4ng cho ng\u01B0\u1EDDi b\u1EC7nh u\u1ED1ng th\u1EF1c ph\u1EA9m c\xF3 m\xE0u n\xE2u/\u0111\u1ECF.",
    "Theo d\xF5i s\xE1t d\u1EA5u hi\u1EC7u qu\xE1 t\u1EA3i / t\xE1i h\u1EA5p thu (ho \u0111\u1ED9t ng\u1ED9t, kh\xF3 th\u1EDF, SpO2 < 92%, ran \u1EA9m, TM c\u1ED5 n\u1ED5i, CVP > 12\u201315 cmH2O) \u0111\u1EC3 b\xE1o BS ng\u01B0ng d\u1ECBch k\u1ECBp th\u1EDDi.",
    "T\u1EA1i c\u01A1 s\u1EDF y t\u1EBF: cho ng\u01B0\u1EDDi b\u1EC7nh \u0111ang trong giai \u0111o\u1EA1n s\u1ED1t n\u1EB1m m\xE0n (k\u1EC3 c\u1EA3 ban ng\xE0y) \u0111\u1EC3 ph\xF2ng l\xE2y truy\u1EC1n qua mu\u1ED7i; t\u01B0 v\u1EA5n ti\xEAm v\u1EAFc xin ph\xF2ng SXHD sau h\u1ED3i ph\u1EE5c (M\u1EE5c 7)."
  ];
  var DENGUE_RETURN_WARNING_SIGNS = [
    "Ng\u01B0\u1EDDi b\u1EC7nh th\u1EA5y kh\xF3 ch\u1ECBu h\u01A1n m\u1EB7c d\xF9 s\u1ED1t gi\u1EA3m ho\u1EB7c h\u1EBFt s\u1ED1t.",
    "Kh\xF4ng \u0103n, u\u1ED1ng \u0111\u01B0\u1EE3c.",
    "N\xF4n \xF3i nhi\u1EC1u.",
    "\u0110au b\u1EE5ng nhi\u1EC1u.",
    "Tay ch\xE2n l\u1EA1nh, \u1EA9m.",
    "M\u1EC7t l\u1EA3, b\u1EE9t r\u1EE9t.",
    "Ch\u1EA3y m\xE1u m\u0169i, mi\u1EC7ng ho\u1EB7c xu\u1EA5t huy\u1EBFt \xE2m \u0111\u1EA1o.",
    "Kh\xF4ng ti\u1EC3u tr\xEAn 6 gi\u1EDD.",
    "Bi\u1EC3u hi\u1EC7n h\xE0nh vi thay \u0111\u1ED5i nh\u01B0 l\xFA l\u1EABn, t\u0103ng k\xEDch th\xEDch, v\u1EADt v\xE3 ho\u1EB7c li b\xEC."
  ];
  var DENGUE_ADMISSION_CRITERIA = [
    "S\u1ED1ng m\u1ED9t m\xECnh ho\u1EB7c nh\xE0 xa c\u01A1 s\u1EDF y t\u1EBF, kh\xF4ng th\u1EC3 nh\u1EADp vi\u1EC7n k\u1ECBp th\u1EDDi khi tr\u1EDF n\u1EB7ng.",
    "Gia \u0111\xECnh kh\xF4ng c\xF3 kh\u1EA3 n\u0103ng theo d\xF5i s\xE1t.",
    "Tr\u1EBB s\u01A1 sinh, nh\u0169 nhi (\u2264 12 th\xE1ng tu\u1ED5i).",
    "Ng\u01B0\u1EDDi th\u1EEBa c\xE2n, b\xE9o ph\xEC.",
    "Ph\u1EE5 n\u1EEF c\xF3 thai.",
    "Ng\u01B0\u1EDDi cao tu\u1ED5i (\u2265 60 tu\u1ED5i).",
    "B\u1EC7nh m\u1EA1n t\xEDnh \u0111i k\xE8m (th\u1EADn, tim, gan, hen/COPD k\xE9m ki\u1EC3m so\xE1t, \u0111\xE1i th\xE1o \u0111\u01B0\u1EDDng, thi\u1EBFu m\xE1u tan m\xE1u...).",
    "Kh\xF4ng u\u1ED1ng \u0111\u01B0\u1EE3c ho\u1EB7c u\u1ED1ng kh\xF4ng \u0111\u1EE7 l\u01B0\u1EE3ng d\u1ECBch theo h\u01B0\u1EDBng d\u1EABn."
  ];
  var DENGUE_DISCHARGE_CRITERIA = [
    "Sau ng\xE0y 6 \u2013 7 c\u1EE7a b\u1EC7nh v\xE0 \xEDt nh\u1EA5t 2 \u2013 3 ng\xE0y sau khi ra s\u1ED1c.",
    "M\u1EA1ch, huy\u1EBFt \xE1p, nh\u1ECBp th\u1EDF, nhi\u1EC7t \u0111\u1ED9 b\xECnh th\u01B0\u1EDDng.",
    "Kh\xF4ng s\u1ED1t trong \xEDt nh\u1EA5t 48 gi\u1EDD m\xE0 kh\xF4ng c\u1EA7n d\xF9ng thu\u1ED1c h\u1EA1 s\u1ED1t.",
    "T\u1ED5ng tr\u1EA1ng t\u1ED1t, \u0103n u\u1ED1ng kh\xE1.",
    "Hematocrit b\xECnh th\u01B0\u1EDDng ho\u1EB7c \u1ED5n \u0111\u1ECBnh.",
    "S\u1ED1 l\u01B0\u1EE3ng ti\u1EC3u c\u1EA7u c\xF3 xu h\u01B0\u1EDBng t\u0103ng, t\u1ED1t nh\u1EA5t l\xE0 > 50 G/L."
  ];
  var DENGUE_PI_REFERENCE = [
    { range: "PI > 1,4", status: "normal", label: "B\xECnh th\u01B0\u1EDDng", detail: "T\u01B0\u1EDBi m\xE1u ngo\u1EA1i bi\xEAn t\u1ED1t (b\xECnh th\u01B0\u1EDDng: tr\u1EBB em 1,5\u20134,5%; ng\u01B0\u1EDDi l\u1EDBn 2\u201310%). Ti\u1EBFp t\u1EE5c theo d\xF5i \u0111\u1ECBnh k\u1EF3." },
    { range: "PI \u2264 1,4", status: "warning", label: "Gi\u1EA3m t\u01B0\u1EDBi m\xE1u, c\u1EA3nh b\xE1o s\u1ED1c", detail: "T\u01B0\u1EDBi m\xE1u ngo\u1EA1i bi\xEAn b\u1EAFt \u0111\u1EA7u suy gi\u1EA3m. T\u0103ng t\u1EA7n su\u1EA5t theo d\xF5i m\u1EA1ch, HA, CRT, Hct v\xE0 l\u01B0\u1EE3ng d\u1ECBch v\xE0o/ra." },
    { range: "PI < 0,7", status: "shock", label: "S\u1ED1c SXHD", detail: "G\u1EE3i \xFD m\u1EA1nh t\xECnh tr\u1EA1ng s\u1ED1c. N\u1EBFu DHCB + chi l\u1EA1nh + hi\u1EC7u \xE1p \u2264 25 mmHg \u2192 x\u1EED tr\xED ngay nh\u01B0 S\u1ED1c SXHD." },
    { range: "PI < 0,5", status: "severe_shock", label: "S\u1ED1c SXHD n\u1EB7ng", detail: "Gi\u1EA3m t\u01B0\u1EDBi m\xE1u n\u1EB7ng / co m\u1EA1ch ngo\u1EA1i bi\xEAn c\u1EF1c m\u1EA1nh. Kh\u1EA9n tr\u01B0\u01A1ng h\u1ED3i s\u1EE9c s\u1ED1c n\u1EB7ng & \u0111\xE1nh gi\xE1 \u0111\xE1p \u1EE9ng (PI t\u0103ng \u2265 10% sau PLR/test d\u1ECBch = \u0111\xE1p \u1EE9ng b\xF9 d\u1ECBch)." }
  ];
  var DENGUE_POCUS_IVC_TABLE = [
    {
      status: "normal",
      volumeState: "1. B\xECnh th\u01B0\u1EDDng",
      adultDiameter: "1,5 \u2013 2,1 cm (IVC/Ao: 1 \u2013 1,5)",
      childRatio: "IVC/\u0110MC b\u1EE5ng: 0,8 \u2013 1,2",
      collapsibility: "20% \u2013 50%",
      action: "Truy\u1EC1n d\u1ECBch duy tr\xEC ho\u1EB7c xem x\xE9t ng\u01B0ng d\u1ECBch."
    },
    {
      status: "collapsed",
      volumeState: "2. Thi\u1EBFu d\u1ECBch",
      adultDiameter: "Nh\u1ECF < 1,5 cm (IVC/Ao < 1)",
      childRatio: "IVC/\u0110MC b\u1EE5ng < 0,8",
      collapsibility: "> 50% (IVC nh\u1ECF v\xE0 x\u1EB9p g\u1EA7n ho\xE0n to\xE0n c\u1EA3 2 th\xEC h\xF4 h\u1EA5p)",
      action: "B\xF9 d\u1ECBch nhanh RL/NaCl 0.9% ho\u1EB7c CPT theo ph\xE1c \u0111\u1ED3."
    },
    {
      status: "distended",
      volumeState: "3. D\u01B0 d\u1ECBch / Qu\xE1 t\u1EA3i",
      adultDiameter: "To > 2,1 cm (IVC/Ao > 1,5)",
      childRatio: "IVC/\u0110MC b\u1EE5ng > 1,2",
      collapsibility: "< 20% (IVC c\u0103ng ph\u1ED3ng c\u1EA3 2 th\xEC h\xF4 h\u1EA5p)",
      action: "Ng\u01B0ng d\u1ECBch ngay. Xem x\xE9t thu\u1ED1c t\u0103ng co b\xF3p c\u01A1 tim (Dobutamin), v\u1EADn m\u1EA1ch (Adrenalin/Noradrenalin) ho\u1EB7c l\u1EE3i ti\u1EC3u Furosemid."
    }
  ];
  var DENGUE_REFRACTORY_SCENARIOS = {
    // 1. Không đáp ứng + Hct cao ≥ 40%
    hct_high_cpt: {
      id: "hct_high_cpt",
      code: "CPT_ESCALATION",
      name: "Kh\xF4ng \u0110\xE1p \u1EE8ng + Hct C\xF2n Cao \u2265 40% (Th\u1EA5t Tho\xE1t Huy\u1EBFt T\u01B0\u01A1ng Ti\u1EBFn Tri\u1EC3n)",
      tag: "Chuy\u1EC3n Cao Ph\xE2n T\u1EED",
      badgeClass: "danger",
      triggerCriteria: "Sau b\xF9 d\u1ECBch tinh th\u1EC3 gi\u1EDD \u0111\u1EA7u nh\u01B0ng chi l\u1EA1nh, CRT > 3s ho\u1EB7c PI < 0.7, m\u1EA1ch nhanh nh\u1EB9, HA c\xF2n k\u1EB9t \u2264 20 mmHg ho\u1EB7c t\u1EE5t, Hct c\xF2n cao \u2265 40% (ho\u1EB7c \u1EDF ng\u01B0\u1EDDi l\u1EDBn gi\u1EA3m < 20% so v\u1EDBi l\xFAc v\xE0o s\u1ED1c).",
      mechanism: "Th\u1EA5t tho\xE1t huy\u1EBFt t\u01B0\u01A1ng n\u1EB7ng qua n\u1ED9i m\xF4 mao m\u1EA1ch; d\u1ECBch tinh th\u1EC3 tho\xE1t nhanh ra khoang th\u1EE9 ba g\xE2y tr\xE0n d\u1ECBch m\xE0ng ph\u1ED5i/m\xE0ng b\u1EE5ng m\xE0 kh\xF4ng duy tr\xEC \u0111\u01B0\u1EE3c th\u1EC3 t\xEDch l\xF2ng m\u1EA1ch.",
      primaryAction: "Chuy\u1EC3n sang Cao Ph\xE2n T\u1EED (\u01B0u ti\xEAn Dextran 40, Dextran 70 ho\u1EB7c Gelatin theo WHO 2025; h\u1EA1n ch\u1EBF HES). Tr\u1EBB em: 10\u201320 ml/kg/h x 1h; Ng\u01B0\u1EDDi l\u1EDBn: 10\u201315 ml/kg/h x 1h.",
      keyOrders: [
        "Tr\u1EBB em (PL 6): CPT 10\u201320 ml/kg/h x 1 gi\u1EDD. N\u1EBFu c\u1EA3i thi\u1EC7n gi\u1EA3m d\u1EA7n: 10 (1h) \u2192 7 (1\u20132h) \u2192 5 (1\u20132h) \u2192 ra s\u1ED1c chuy\u1EC3n \u0111i\u1EC7n gi\u1EA3i 5 (3\u20134h) \u2192 3 (4\u20136h) \u2192 1,5 ml/kg/h.",
        "Thi\u1EBFu ni\xEAn 13\u201315T (PL 7): CPT 10\u201320 ml/kg/h x 1h \u2192 c\u1EA3i thi\u1EC7n gi\u1EA3m 10 (1h) \u2192 7 (1h) \u2192 5 (1h) \u2192 \u0111i\u1EC7n gi\u1EA3i 5 (1h) \u2192 3 (4\u20136h) \u2192 1,5 ml/kg/h.",
        "Ng\u01B0\u1EDDi l\u1EDBn (PL 9): CPT 10\u201315 ml/kg/h x 1h. N\u1EBFu c\u1EA3i thi\u1EC7n chuy\u1EC3n \u0111i\u1EC7n gi\u1EA3i 10 (2h) \u2192 6 (2h) \u2192 3 (5\u20137h) \u2192 1,5 ml/kg/h (12h). N\u1EBFu ch\u01B0a c\u1EA3i thi\u1EC7n: l\u1EB7p l\u1EA1i CPT 10 ml/kg/h x 1h + \u0111i\u1EC1u tr\u1ECB ABCD.",
        "N\u1EBFu kh\xF4ng c\u1EA3i thi\u1EC7n sau CPT ho\u1EB7c t\u1ED5ng d\u1ECBch \u0111\xE3 b\xF9 \u2265 40\u201360 ml/kg c\xF2n s\u1ED1c \u2192 K\xEDch ho\u1EA1t L\u01B0u \u0111\u1ED3 S\u1ED1c th\u1EA5t b\u1EA1i b\xF9 d\u1ECBch (PL 8 / PL 10)."
      ],
      monitoringSteps: [
        "\u0110o l\u1EA1i Hct t\u1EA1i gi\u01B0\u1EDDng sau m\u1ED7i gi\u1EDD truy\u1EC1n CPT.",
        "Theo d\xF5i DHST, \u0111\u1ED9 \u1EA5m chi, CRT/PI v\xE0 SpO2 m\u1ED7i 15\u201330 ph\xFAt.",
        "Theo d\xF5i n\u01B0\u1EDBc ti\u1EC3u m\u1ED7i gi\u1EDD (\u2265 0,5\u20131 ml/kg/h) v\xE0 Lactat m\xE1u m\u1ED7i 2\u20134 gi\u1EDD.",
        "Theo d\xF5i ch\u1EE9c n\u0103ng th\u1EADn v\xE0 \u0111\xF4ng m\xE1u khi t\u1ED5ng li\u1EC1u CPT cao."
      ],
      precautions: [
        "Khuy\u1EBFn c\xE1o WHO (2025) trong Q\u0110 3848: \u01AFu ti\xEAn d\u1ECBch tinh th\u1EC3; khi d\xF9ng CPT \u01B0u ti\xEAn Dextran ho\u1EB7c Gelatin; H\u1EA0N CH\u1EBE HES (kh\xF4ng d\xF9ng \u1EDF AKI, RL\u0110M n\u1EB7ng, t\u1ED5n th\u01B0\u01A1ng gan n\u1EB7ng, nhi\u1EC5m khu\u1EA9n huy\u1EBFt).",
        "Khi t\u1ED5ng CPT \u2265 40\u201360 ml/kg (tr\u1EBB em) ho\u1EB7c \u2265 20\u201330 ml/kg (ng\u01B0\u1EDDi l\u1EDBn) k\xE8m Albumin \u2264 2,5 g/dL c\xF2n s\u1ED1c: chuy\u1EC3n sang Albumin 10% (tr\u1EBB em) ho\u1EB7c 10\u201320% 1 g/kg (ng\u01B0\u1EDDi l\u1EDBn), KH\xD4NG ph\u1ED1i h\u1EE3p Albumin 10% c\xF9ng CPT."
      ],
      appendixRef: "M\u1EE5c 3.3.1.2, 3.3.2 & Ph\u1EE5 l\u1EE5c 6, 7, 9 \u2014 Q\u0110 3848/Q\u0110-BYT (2026)"
    },
    // 2. Xuất huyết nặng & Xuất huyết tiêu hóa trên (Phụ lục 12)
    occult_bleeding: {
      id: "occult_bleeding",
      code: "OCCULT_BLEEDING",
      name: "Xu\u1EA5t Huy\u1EBFt N\u1EB7ng / Xu\u1EA5t Huy\u1EBFt Ti\xEAu H\xF3a Tr\xEAn & M\u1EA5t M\xE1u \u1EA8n (Ph\u1EE5 L\u1EE5c 12)",
      tag: "Truy\u1EC1n M\xE1u & N\u1ED9i Soi",
      badgeClass: "danger",
      triggerCriteria: "S\u1ED1c th\u1EA5t b\u1EA1i/\u0111\xE1p \u1EE9ng k\xE9m v\u1EDBi b\xF9 d\u1ECBch \u2265 40\u201360 ml/kg k\xE8m Hct \u2264 35% ho\u1EB7c gi\u1EA3m nhanh > 20%; HO\u1EB6C Hct \u2264 40% k\xE8m \u0111ang xu\u1EA5t huy\u1EBFt \u1ED3 \u1EA1t; toan chuy\u1EC3n h\xF3a k\xE9o d\xE0i d\xF9 HA t\xE2m thu b\xECnh th\u01B0\u1EDDng.",
      mechanism: "M\u1EA5t m\xE1u c\u1EA5p do xu\u1EA5t huy\u1EBFt ti\xEAu h\xF3a, n\u1ED9i t\u1EA1ng ho\u1EB7c xu\u1EA5t huy\u1EBFt \u1EA9n k\u1EBFt h\u1EE3p gi\u1EA3m ti\u1EC3u c\u1EA7u n\u1EB7ng, DIC do s\u1ED1c k\xE9o d\xE0i v\xE0 thi\u1EBFu Vitamin K.",
      primaryAction: "Ng\u01B0ng \u0103n u\u1ED1ng \u0111\u01B0\u1EDDng mi\u1EC7ng, thi\u1EBFt l\u1EADp 2 \u0111\u01B0\u1EDDng truy\u1EC1n TM, b\xF9 \u0111i\u1EC7n gi\u1EA3i/CPT 10 ml/kg/h trong l\xFAc ch\u1EDD m\xE1u, truy\u1EC1n H\u1ED3ng C\u1EA7u L\u1EAFng kh\u1EA9n c\u1EA5p v\xE0 \u0111i\u1EC1u ch\u1EC9nh \u0111\xF4ng m\xE1u.",
      keyOrders: [
        "H\u1ED3ng c\u1EA7u l\u1EAFng (\u01B0u ti\xEAn): 5\u201310 ml/kg (ng\u01B0\u1EDDi l\u1EDBn 250\u2013500 ml) ho\u1EB7c M\xE1u to\xE0n ph\u1EA7n m\u1EDBi (< 7 ng\xE0y) 10\u201320 ml/kg (ng\u01B0\u1EDDi l\u1EDBn 500\u20131000 ml) truy\u1EC1n trong 1\u20132 gi\u1EDD.",
        "Huy\u1EBFt t\u01B0\u01A1ng t\u01B0\u01A1i \u0111\xF4ng l\u1EA1nh (FFP): 10\u201320 ml/kg/2\u20134h (NL 300\u2013500 ml) khi PT > 2 l\u1EA7n b\xECnh th\u01B0\u1EDDng ho\u1EB7c INR > 1,5 k\xE8m XH n\u1EB7ng / th\u1EE7 thu\u1EADt / truy\u1EC1n m\xE1u \u2265 1/2 V m\xE1u.",
        "K\u1EBFt t\u1EE7a l\u1EA1nh: 1 t\xFAi/6 kg (NL 5\u201310 t\xFAi TTM 2\u20134h) khi XH n\u1EB7ng k\xE8m Fibrinogen < 1 g/L.",
        "Ti\u1EC3u c\u1EA7u: Ch\u1EC9 \u0111\u1ECBnh khi TC < 50 G/L k\xE8m XH n\u1EB7ng/ch\u1ECDc d\xF2, ho\u1EB7c TC < 5 G/L (c\xE2n nh\u1EAFc theo ca). NL: 1 \u0111v g\u1EA1n t\xE1ch 250\u2013300 ml ho\u1EB7c pool l\u1ECDc BC 250 ml; TE: 1 \u0111v t\u1EEB 250 ml MTP/5 kg (truy\u1EC1n 30\u201360 ph\xFAt).",
        "Omeprazol TTM: 1 mg/kg \xD7 2 l\u1EA7n/ng\xE0y (tr\u1EBB em); 40 mg \xD7 2 l\u1EA7n/ng\xE0y TTM (ng\u01B0\u1EDDi l\u1EDBn) ho\u1EB7c Pantoprazol / Esomeprazol.",
        "Vitamin K1 ti\xEAm TM ch\u1EADm: 1 mg/kg/ng\xE0y, T\u1ED0I \u0110A 10 mg/ng\xE0y (ng\u01B0\u1EDDi l\u1EDBn 10 mg/ng\xE0y) trong 3 ng\xE0y khi c\xF3 RL\u0110M.",
        "H\u1ED9i ch\u1EA9n n\u1ED9i soi ti\xEAu h\xF3a c\u1EA7m m\xE1u sau khi \u0111i\u1EC1u ch\u1EC9nh RL\u0110M; n\u1EBFu th\u1EA5t b\u1EA1i h\u1ED9i ch\u1EA9n vi\u1EC7n/li\xEAn vi\u1EC7n xem x\xE9t ch\u1EE5p m\u1EA1ch s\u1ED1 h\xF3a x\xF3a n\u1EC1n (DSA) n\xFAt m\u1EA1ch ho\u1EB7c ph\u1EABu thu\u1EADt."
      ],
      monitoringSteps: [
        "Tr\xE1nh \u0111\u1EB7t \u1ED1ng th\xF4ng d\u1EA1 d\xE0y (tr\u1EEB XHTH \u1ED3 \u1EA1t \u2192 ch\u1EC9 \u0111\u1EB7t qua \u0111\u01B0\u1EDDng MI\u1EC6NG).",
        "\u0110o l\u1EA1i Hct, \u0111\xF4ng m\xE1u, ti\u1EC3u c\u1EA7u sau 1 gi\u1EDD v\xE0/ho\u1EB7c 24 gi\u1EDD (t\xEDnh CCI n\u1EBFu truy\u1EC1n ti\u1EC3u c\u1EA7u).",
        "Theo d\xF5i sinh hi\u1EC7u, SpO2, si\xEAu \xE2m POCUS v\xE0 c\xE1c d\u1EA5u hi\u1EC7u xu\u1EA5t huy\u1EBFt li\xEAn t\u1EE5c."
      ],
      precautions: [
        "M\u1EE5c ti\xEAu truy\u1EC1n ti\u1EC3u c\u1EA7u l\xE0 ki\u1EC3m so\xE1t ch\u1EA3y m\xE1u, kh\xF4ng nh\u1EB1m \u0111\u01B0a s\u1ED1 l\u01B0\u1EE3ng ti\u1EC3u c\u1EA7u v\u1EC1 m\u1EE9c b\xECnh th\u01B0\u1EDDng.",
        "Ch\u1EA3y m\xE1u m\u0169i n\u1EB7ng: H\u1ED9i ch\u1EA9n Tai M\u0169i H\u1ECDng \u0111\u1EB7t b\u1EA5c m\u0169i tr\u01B0\u1EDBc/sau."
      ],
      appendixRef: "M\u1EE5c 4.1 & Ph\u1EE5 l\u1EE5c 12 \u2014 Q\u0110 3848/Q\u0110-BYT (2026)"
    },
    // 3. Sốc thất bại bù dịch (Phụ lục 8 & 10)
    refractory_shock: {
      id: "refractory_shock",
      code: "REFRACTORY_SHOCK",
      name: "S\u1ED1c Th\u1EA5t B\u1EA1i B\xF9 D\u1ECBch / S\u1ED1c K\xE9o D\xE0i / T\xE1i S\u1ED1c (Ph\u1EE5 L\u1EE5c 8 & 10)",
      tag: "POCUS \xB7 CVP \xB7 V\u1EADn M\u1EA1ch",
      badgeClass: "danger",
      triggerCriteria: "C\xF2n s\u1ED1c sau khi \u0111\xE3 b\xF9 t\u1ED5ng l\u01B0\u1EE3ng d\u1ECBch \u0111i\u1EC7n gi\u1EA3i + CPT \u2265 40\u201360 ml/kg, ho\u1EB7c t\xE1i s\u1ED1c (s\u1ED1c tr\u1EDF l\u1EA1i sau khi huy\u1EBFt \u0111\u1ED9ng \u1ED5n \u0111\u1ECBnh > 6 gi\u1EDD).",
      mechanism: "Ph\u1ED1i h\u1EE3p th\u1EA5t tho\xE1t huy\u1EBFt t\u01B0\u01A1ng k\xE9o d\xE0i, gi\u1EA3m Albumin m\xE1u, r\u1ED1i lo\u1EA1n toan-ki\u1EC1m/\u0111i\u1EC7n gi\u1EA3i (ABCD), gi\u1EA3m s\u1EE9c co b\xF3p c\u01A1 tim v\xE0 gi\xE3n m\u1EA1ch kh\xE1ng tr\u1ECB.",
      primaryAction: "H\u1ED9i ch\u1EA9n khoa/b\u1EC7nh vi\u1EC7n/tuy\u1EBFn tr\xEAn, x\u1EED tr\xED g\xF3i ABCD, xem x\xE9t \u0111\u1EB7t NKQ th\u1EDF m\xE1y, \u0111o CVP (TM n\u1EC1n khu\u1EF7u tay) ho\u1EB7c si\xEAu \xE2m POCUS IVC + ph\xE2n nh\xE1nh 3 m\u1EE9c CVP/POCUS.",
      keyOrders: [
        "Nh\xE1nh 1 \u2014 CVP < 10 cmH2O ho\u1EB7c POCUS thi\u1EBFu d\u1ECBch (IVC x\u1EB9p > 50%): Truy\u1EC1n CPT 10\u201320 ml/kg/h (NL 10\u201315 ml/kg/h) HO\u1EB6C Albumin 10% (tr\u1EBB em) / 10\u201320% li\u1EC1u 1 g/kg trong 4\u20136h (NL) khi Albumin \u2264 2,5 g/dL, ARDS, ho\u1EB7c t\u1ED5ng CPT cao. KH\xD4NG ph\u1ED1i h\u1EE3p Albumin 10% c\xF9ng CPT.",
        "Nh\xE1nh 2 \u2014 CVP 10\u201315 cmH2O ho\u1EB7c POCUS nghi thi\u1EBFu d\u1ECBch (kh\xF4ng qu\xE1 t\u1EA3i): L\xE0m nghi\u1EC7m ph\xE1p n\xE2ng ch\xE2n th\u1EE5 \u0111\u1ED9ng (PLR) ho\u1EB7c Test d\u1ECBch CPT 5 ml/kg/30 ph\xFAt. N\u1EBFu cung l\u01B0\u1EE3ng tim ho\u1EB7c PI t\u0103ng \u2265 10% \u2192 \u0111\xE1p \u1EE9ng b\xF9 d\u1ECBch, ti\u1EBFp t\u1EE5c b\xF9 d\u1ECBch.",
        "Nh\xE1nh 3 \u2014 CVP > 15 cmH2O ho\u1EB7c POCUS d\u01B0 d\u1ECBch (IVC c\u0103ng ph\u1ED3ng, x\u1EB9p < 20%):",
        "  \u2022 N\u1EBFu c\xF2n s\u1ED1c: Adrenalin 0,05\u20131 \xB5g/kg/ph\xFAt ho\u1EB7c Noradrenalin 0,05\u20131 \xB5g/kg/ph\xFAt (Ng\u01B0\u1EDDi l\u1EDBn Noradrenalin 0,05\u20132 \xB5g/kg/ph\xFAt).",
        "  \u2022 N\u1EBFu qu\xE1 t\u1EA3i / ph\xF9 ph\u1ED5i: Ng\u01B0ng d\u1ECBch ngay + Dobutamin 5\u201310 \xB5g/kg/ph\xFAt.",
        "\u0110i\u1EC1u tr\u1ECB \u0111\u1EA7y \u0111\u1EE7 g\xF3i ABCD theo \u0111\xFAng ph\xE1c \u0111\u1ED3 Tr\u1EBB em (M\u1EE5c 4.4.1) ho\u1EB7c Ng\u01B0\u1EDDi l\u1EDBn (M\u1EE5c 4.4.2)."
      ],
      monitoringSteps: [
        "\u0110o HA \u0111\u1ED9ng m\u1EA1ch x\xE2m l\u1EA5n (\u0111\u1ED9ng m\u1EA1ch c\u1ED5 tay), CVP (TM n\u1EC1n khu\u1EF7u tay Seldinger d\u01B0\u1EDBi si\xEAu \xE2m \u2014 c\u1EA5m TM c\u1EA3nh/d\u01B0\u1EDBi \u0111\xF2n) ho\u1EB7c POCUS IVC, si\xEAu \xE2m tim.",
        "Ki\u1EC3m tra ScvO2 (m\u1EE5c ti\xEAu \u2265 70%), Lactat m\xE1u m\u1ED7i 2\u20134 gi\u1EDD, kh\xED m\xE1u, \u0111i\u1EC7n gi\u1EA3i \u0111\u1ED3, \u0111\u01B0\u1EDDng huy\u1EBFt.",
        "\u0110\xE1nh gi\xE1 l\u1EA1i Albumin m\xE1u sau truy\u1EC1n m\u1ED7i 4\u20136 gi\u1EDD."
      ],
      precautions: [
        "C\xE1ch pha Albumin 10% (Tr\u1EBB em): 1 l\u1ECD Albumin 20% 50ml + 50ml NaCl 0,9% = 100ml Albumin 10%; t\u1ED1c \u0111\u1ED9 5\u201320 ml/kg/h.",
        "Ng\u01B0\u1EDDi l\u1EDBn d\xF9ng Albumin 20% ch\u1EC9 khi \u0111ang s\u1ED1c n\u1EB7ng v\xE0 ph\u1EA3i theo d\xF5i s\xE1t d\u1EA5u hi\u1EC7u qu\xE1 t\u1EA3i."
      ],
      appendixRef: "M\u1EE5c 3.3.1.4, 3.4.1, 3.4.2 & Ph\u1EE5 l\u1EE5c 8, 10, 13, 14 \u2014 Q\u0110 3848/Q\u0110-BYT (2026)"
    },
    // 4. Suy hô hấp & Quá tải dịch (Mục 4.2 & 4.3)
    fluid_overload: {
      id: "fluid_overload",
      code: "FLUID_OVERLOAD",
      name: "Suy H\xF4 H\u1EA5p, D\u01B0 D\u1ECBch, Qu\xE1 T\u1EA3i & Ph\xF9 Ph\u1ED5i C\u1EA5p (M\u1EE5c 4.2 & 4.3)",
      tag: "NCPAP \xB7 Ketamin \xB7 Gi\u1EA3i \xC1p",
      badgeClass: "warning",
      triggerCriteria: "Th\u1EDF nhanh, co k\xE9o, SpO2 < 92%, ran \u1EA9m n\u1ED5, b\u1ECDt h\u1ED3ng, TM c\u1ED5 n\u1ED5i, CVP > 15 cmH2O / IVC c\u0103ng ph\u1ED3ng, tr\xE0n d\u1ECBch \u0111a m\xE0ng l\u01B0\u1EE3ng l\u1EDBn ho\u1EB7c ARDS.",
      mechanism: "Qu\xE1 t\u1EA3i tu\u1EA7n ho\xE0n do truy\u1EC1n d\u1ECBch nhanh/k\xE9o d\xE0i, t\xE1i h\u1EA5p thu d\u1ECBch ng\xE0y 6\u20137, ho\u1EB7c ch\xE8n \xE9p c\u01A1 ho\xE0nh/ph\u1ED5i do tr\xE0n d\u1ECBch m\xE0ng b\u1EE5ng \u2013 m\xE0ng ph\u1ED5i l\u01B0\u1EE3ng l\u1EDBn.",
      primaryAction: "N\u1EBFu ph\xF9 ph\u1ED5i: NG\u01AFNG D\u1ECACH NGAY, n\u1EB1m \u0111\u1EA7u cao, th\u1EDF NCPAP/HFNC/th\u1EDF m\xE1y, Dobutamin 5\u201310 \xB5g/kg/ph\xFAt v\xE0 Furosemid 0,5\u20131 mg/kg TM ch\u1EADm.",
      keyOrders: [
        "Ph\xF9 ph\u1ED5i c\u1EA5p: Ng\u01B0ng d\u1ECBch + \u0110\u1EA7u cao + NCPAP (kh\u1EDFi \u0111\u1EA7u 4\u20136 cmH2O, FiO2 40\u201360%, t\u0103ng t\u1EDBi 8\u201310 cmH2O, FiO2 80\u2013100%) ho\u1EB7c HFNC (tr\u1EBB l\u1EDBn/NL) + Dobutamin 5\u201310 \xB5g/kg/ph\xFAt + Furosemid 0,5\u20131 mg/kg TM ch\u1EADm (l\u1EB7p l\u1EA1i sau 1h n\u1EBFu huy\u1EBFt \u0111\u1ED9ng cho ph\xE9p).",
        "Qu\xE1 t\u1EA3i ng\xE0y t\xE1i h\u1EA5p thu (N6\u2013N7), kh\xF4ng ph\xF9 ph\u1ED5i, huy\u1EBFt \u0111\u1ED9ng \u1ED5n \u0111\u1ECBnh: Gi\u1EA3m/ng\u01B0ng d\u1ECBch, n\u1EB1m \u0111\u1EA7u cao NCPAP, xem x\xE9t Furosemid li\u1EC1u th\u1EA5p 0,5 mg/kg TM ch\u1EADm v\xE0o N7.",
        "\u0110\u1EB7t NKQ th\u1EDF m\xE1y (M\u1EE5c 4.2.3.5): \u01AFU TI\xCAN KETAMIN ti\xEAm t\u0129nh m\u1EA1ch \u0111\u1EC3 an th\u1EA7n/gi\u1EA3m \u0111au (tr\xE1nh Midazolam, Diazepam, Morphin g\xE2y t\u1EE5t HA). Mode ki\u1EC3m so\xE1t \xE1p l\u1EF1c, Vt 6\u20138 ml/kg, PEEP 6\u20138 cmH2O (ARDS: Vt 6 ml/kg, PEEP 8\u201316 cmH2O).",
        "Ch\u1EC9 \u0111\u1ECBnh ch\u1ECDc h\xFAt - d\u1EABn l\u01B0u m\xE0ng b\u1EE5ng (sau khi ch\u1EC9nh RL\u0110M): Th\u1EA5t b\u1EA1i NCPAP + d\u1ECBch \u1ED5 b\u1EE5ng nhi\u1EC1u ch\xE8n \xE9p + \xE1p l\u1EF1c b\xE0ng quang > 27 cmH2O (\u2248 20 mmHg); ho\u1EB7c \u0111ang th\u1EDF m\xE1y c\xF3 IAP > 34 cmH2O (\u2248 25 mmHg) + APP < 60 mmHg (PEEP 14\u201316, IP 28\u201330, Vt < 6 ml/kg).",
        "Ch\u1ECDc h\xFAt m\xE0ng ph\u1ED5i (kh\xF4ng \u0111\u1EB7t d\u1EABn l\u01B0u): Tr\xE0n d\u1ECBch m\u1EDD > 1/2 ph\u1EBF tr\u01B0\u1EDDng g\xE2y ch\xE8n \xE9p ph\u1ED5i/suy h\xF4 h\u1EA5p sau khi \u0111\xE3 \u0111i\u1EC1u ch\u1EC9nh \u0111\xF4ng m\xE1u."
      ],
      monitoringSteps: [
        "SpO2 li\xEAn t\u1EE5c, kh\xED m\xE1u \u0111\u1ED9ng m\u1EA1ch, X-quang ng\u1EF1c, si\xEAu \xE2m POCUS ph\u1ED5i (\u2265 3 B-line) v\xE0 IVC.",
        "\u0110o \xE1p l\u1EF1c \u1ED5 b\u1EE5ng gi\xE1n ti\u1EBFp qua b\xE0ng quang \u1EDF t\u01B0 th\u1EBF n\u1EB1m ng\u1EEDa, cu\u1ED1i th\xEC th\u1EDF ra (1 mmHg \u2248 1,36 cmH2O).",
        "Theo d\xF5i ch\u1EA3y m\xE1u n\u01A1i ch\u1ECDc h\xFAt m\u1ED7i 15 ph\xFAt trong gi\u1EDD \u0111\u1EA7u."
      ],
      precautions: [
        "N\u1EBFu d\u01B0 d\u1ECBch kh\xF4ng ph\xF9 ph\u1ED5i nh\u01B0ng v\u1EABn \u0111ang s\u1ED1c ng\xE0y 4\u20135: Hct cao \u2192 CPT 10 ml/kg trong 1\u20132h ho\u1EB7c Albumin 10%; Hct b\xECnh th\u01B0\u1EDDng/th\u1EA5p \u2192 truy\u1EC1n HCL 5 ml/kg/1h.",
        "Kh\xF4ng d\xF9ng Furosemid khi c\xF2n s\u1ED1c gi\u1EA3m th\u1EC3 t\xEDch ch\u01B0a \u1ED5n \u0111\u1ECBnh."
      ],
      appendixRef: "M\u1EE5c 4.2 & 4.3 \u2014 Q\u0110 3848/Q\u0110-BYT (2026)"
    },
    // 5. Tổn thương gan nặng & Suy gan cấp (Mục 4.6)
    acute_liver_failure: {
      id: "acute_liver_failure",
      code: "ACUTE_LIVER_FAILURE",
      name: "T\u1ED5n Th\u01B0\u01A1ng Gan N\u1EB7ng & Suy Gan C\u1EA5p \u2014 Ph\xE1c \u0110\u1ED3 NAC 3 M\u1EE9c C\xE2n N\u1EB7ng (M\u1EE5c 4.6)",
      tag: "NAC 3 B\u1EADc \xB7 Tr\xE1nh RL",
      badgeClass: "danger",
      triggerCriteria: "Trung b\xECnh: AST/ALT 400\u2013<1000 U/L. N\u1EB7ng: AST/ALT \u2265 1000 U/L. Suy gan c\u1EA5p: v\xE0ng da, gan to, men gan cao, TC gi\u1EA3m k\xE9o d\xE0i, PT > 15s, INR \u2265 1,5.",
      mechanism: "Gi\u1EA3m t\u01B0\u1EDBi m\xE1u gan do s\u1ED1c, \u0111\u1ED9c l\u1EF1c tr\u1EF1c ti\u1EBFp vi r\xFAt Dengue, ph\u1EA3n \u1EE9ng vi\xEAm qu\xE1 m\u1EE9c ho\u1EB7c thu\u1ED1c \u0111\u1ED9c gan (Paracetamol).",
      primaryAction: "TR\xC1NH RINGER LACTAT & PARACETAMOL (t\u1EEB m\u1EE9c trung b\xECnh \u2265 400 U/L). Ch\u1ECDn NaCl 0,9% ho\u1EB7c Ringer acetat, Dextrosaline. Truy\u1EC1n NAC t\u0129nh m\u1EA1ch theo b\u1EA3ng 3 m\u1ED1c c\xE2n n\u1EB7ng (5\u201320 / 21\u201340 / \u2265 41 kg).",
      keyOrders: [
        "D\u1ECBch truy\u1EC1n: NaCl 0,9%, Ringer acetat ho\u1EB7c Dextrosaline. H\u1EA1n ch\u1EBF d\u1ECBch 2/3\u20133/4 nhu c\u1EA7u khi h\u1EBFt s\u1ED1c. N\u1EBFu c\u1EA7n CPT \u01B0u ti\xEAn Albumin 5% ho\u1EB7c 10%.",
        "N-Acetylcystein (NAC) TTM khi suy gan c\u1EA5p / b\u1EC7nh n\xE3o gan (pha b\u1EB1ng n\u01B0\u1EDBc c\u1EA5t, NaCl 0,45% ho\u1EB7c Dextrose 5%):",
        "  \u2022 5\u201320 kg: 150 mg/kg (3 ml/kg, 1h) \u2192 50 mg/kg (7 ml/kg, 4h) \u2192 100 mg/kg (14 ml/kg, 16h).",
        "  \u2022 21\u201340 kg: 150 mg/kg (100 ml, 1h) \u2192 50 mg/kg (250 ml, 4h) \u2192 100 mg/kg (500 ml, 16h).",
        "  \u2022 \u2265 41 kg: 150 mg/kg (200 ml, 1h) \u2192 50 mg/kg (500 ml, 4h) \u2192 100 mg/kg (1000 ml, 16h).",
        "  \u2022 Duy tr\xEC sau \u0111\xF3: 100 mg/kg/ng\xE0y TTM trong 48\u201372 gi\u1EDD (ho\u1EB7c d\xF9ng ph\xE1c \u0111\u1ED3 100 mg/kg/ng\xE0y tr\u1EF1c ti\u1EBFp n\u1EBFu kh\xF4ng do ng\u1ED9 \u0111\u1ED9c paracetamol).",
        "Vitamin K1 1 mg/kg/ng\xE0y TM ch\u1EADm (T\u1ED0I \u0110A 10 mg/ng\xE0y; NL 10 mg/ng\xE0y) \xD7 3 ng\xE0y; FFP n\u1EBFu RL\u0110M.",
        "B\u1EC7nh n\xE3o gan: Lactulose v\xE0/ho\u1EB7c th\u1EE5t th\xE1o + Kh\xE1ng sinh Rifaximin; Kh\xE1ng sinh ph\u1ED5 r\u1ED9ng n\u1EBFu nghi nhi\u1EC5m khu\u1EA9n.",
        "T\u0103ng \xE1p l\u1EF1c n\u1ED9i s\u1ECD: NaCl 3% 4 ml/kg TTM nhanh 30 ph\xFAt (c\xE1ch 6\u20138h, \u0111\xEDch Na+ 145\u2013155 mmol/L); tr\u1EBB em c\xF3 th\u1EC3 xen k\u1EBD Mannitol 20% 0,5 g/kg.",
        "CVVHDF khi suy \u0111a c\u01A1 quan / th\u1EA5t b\u1EA1i n\u1ED9i khoa; Thay huy\u1EBFt t\u01B0\u01A1ng (\u01B0u ti\xEAn th\u1EC3 t\xEDch cao) khi th\u1EA5t b\u1EA1i CVVHDF ho\u1EB7c di\u1EC5n ti\u1EBFn nhanh."
      ],
      monitoringSteps: [
        "Theo d\xF5i \u0111i\u1EC7n gi\u1EA3i \u0111\u1ED3, \u0111\u01B0\u1EDDng huy\u1EBFt nhanh, kh\xED m\xE1u \u0111\u1ED9ng m\u1EA1ch, Amoniac (NH3), Lactat m\xE1u, \u0111\xF4ng m\xE1u to\xE0n b\u1ED9 m\u1ED7i 4\u20136 gi\u1EDD.",
        "Ch\u1ED1ng s\u1ED1c t\xEDch c\u1EF1c n\u1EBFu c\xF3, xem x\xE9t th\u1EDF m\xE1y s\u1EDBm n\u1EBFu s\u1ED1c kh\xF4ng c\u1EA3i thi\u1EC7n."
      ],
      precautions: [
        "Ch\u1ED1ng ch\u1EC9 \u0111\u1ECBnh RL c\xF3 t\xEDnh t\u01B0\u01A1ng \u0111\u1ED1i \u1EDF ng\u01B0\u1EDDi l\u1EDBn nh\u01B0ng \u01B0u ti\xEAn tuy\u1EC7t \u0111\u1ED1i Ringer acetat khi AST/ALT \u2265 1000 U/L v\xE0 tr\xE1nh RL/Paracetamol ngay t\u1EEB ng\u01B0\u1EE1ng \u2265 400 U/L.",
        "Ph\xF2ng ph\u1EA3n \u1EE9ng ph\u1EA3n v\u1EC7 khi truy\u1EC1n NAC."
      ],
      appendixRef: "M\u1EE5c 4.6 \u2014 Q\u0110 3848/Q\u0110-BYT (2026)"
    },
    // 6. Tổn thương thần kinh (Mục 4.8)
    encephalopathy_icp: {
      id: "encephalopathy_icp",
      code: "ENCEPHALOPATHY_ICP",
      name: "T\u1ED5n Th\u01B0\u01A1ng Th\u1EA7n Kinh & T\u0103ng \xC1p L\u1EF1c N\u1ED9i S\u1ECD (M\u1EE5c 4.8)",
      tag: "PaCO2 35\u201340 \xB7 Ch\u1ED1ng Ph\xF9 N\xE3o",
      badgeClass: "danger",
      triggerCriteria: "R\u1ED1i lo\u1EA1n h\xE0nh vi, r\u1ED1i lo\u1EA1n tri gi\xE1c (GCS \u2264 8), co gi\u1EADt, d\u1EA5u th\u1EA7n kinh khu tr\xFA, ho\u1EB7c d\u1EA5u t\u0103ng \xE1p l\u1EF1c n\u1ED9i s\u1ECD (m\u1EA5t ph\u1EA3n x\u1EA1 m\u1EAFt b\xFAp b\xEA, m\u1EA5t v\u1ECF/m\u1EA5t n\xE3o, gi\xE3n \u0111\u1ED3ng t\u1EED, Cheyne-Stokes, tam ch\u1EE9ng Cushing).",
      mechanism: "Vi\xEAm n\xE3o do vi r\xFAt, h\u1EA1 \u0111\u01B0\u1EDDng huy\u1EBFt, r\u1ED1i lo\u1EA1n \u0111i\u1EC7n gi\u1EA3i (h\u1EA1 Na+), thi\u1EBFu oxy n\xE3o do s\u1ED1c k\xE9o d\xE0i, suy gan c\u1EA5p ho\u1EB7c xu\u1EA5t huy\u1EBFt n\xE3o \u2013 m\xE0ng n\xE3o.",
      primaryAction: "\u0110\u1EA7u cao 30\xB0, th\u1EDF oxy, c\u1EAFt c\u01A1n co gi\u1EADt (Diazepam \u2192 Phenobarbital), ch\u1ED1ng ph\xF9 n\xE3o (Mannitol 20% \xB1 NaCl 3%), \u0111\u1EB7t NKQ th\u1EDF m\xE1y khi GCS \u2264 8 duy tr\xEC PaCO2 35\u201340 mmHg.",
      keyOrders: [
        "\u0110\u1EA7u cao 30\xB0, th\u1EDF oxy; truy\u1EC1n d\u1ECBch b\u1EB1ng 3/4 nhu c\u1EA7u c\u01A1 b\u1EA3n.",
        "Ch\u1ED1ng co gi\u1EADt: Diazepam 0,2 mg/kg (NL 10 mg) TM ch\u1EADm; l\u1EB7p l\u1EA1i l\u1EA7n 2 sau 10 ph\xFAt (t\u1ED1i \u0111a 3 li\u1EC1u). Th\u1EA5t b\u1EA1i \u2192 Phenobarbital 10\u201320 mg/kg (NL 200\u2013400 mg) TTM 15\u201330 ph\xFAt.",
        "Ch\u1ED1ng ph\xF9 n\xE3o (khi c\xF3 d\u1EA5u t\u0103ng ALNS): Mannitol 20% 0,5 g/kg/l\u1EA7n TTM nhanh 30 ph\xFAt (c\xE1ch 6\u20138h), c\xF3 th\u1EC3 ph\u1ED1i h\u1EE3p xen k\u1EBD NaCl 3% 4 ml/kg/30 ph\xFAt.",
        "\u0110\u1EB7t NKQ th\u1EDF m\xE1y khi h\xF4n m\xEA (GCS \u2264 8) ho\u1EB7c kh\xF4ng b\u1EA3o v\u1EC7 \u0111\u01B0\u1EE3c \u0111\u01B0\u1EDDng th\u1EDF: C\u1EACP NH\u1EACT 2026 duy tr\xEC PaCO2 35\u201340 mmHg (ch\u1EC9 t\u0103ng th\xF4ng kh\xED t\u1EA1m th\u1EDDi ng\u1EAFn h\u1EA1n khi t\u1EE5t n\xE3o/t\u0103ng ALNS c\u1EA5p).",
        "H\u1EA1 \u0111\u01B0\u1EDDng huy\u1EBFt: Dextrose 30% 1\u20132 ml/kg (tr\u1EBB < 1 tu\u1ED5i: Dextrose 10% 2 ml/kg).",
        "Ph\u1EABu thu\u1EADt th\u1EA7n kinh l\u1EA5y m\xE1u t\u1EE5 (n\u1EBFu kh\u1ED1i m\xE1u t\u1EE5 l\u1EDBn cho\xE1n ch\u1ED7/nguy c\u01A1 tho\xE1t v\u1ECB n\xE3o): H\u1ED9i ch\u1EA9n ngo\u1EA1i th\u1EA7n kinh, truy\u1EC1n ti\u1EC3u c\u1EA7u/huy\u1EBFt t\u01B0\u01A1ng tr\u01B0\u1EDBc m\u1ED5 \u0111\u1EA1t Ti\u1EC3u c\u1EA7u \u2265 100 G/L v\xE0 INR \u2264 1,5\u20131,7."
      ],
      monitoringSteps: [
        "\u0110\xE1nh gi\xE1 GCS/AVPU, \u0111\u1ED3ng t\u1EED v\xE0 d\u1EA5u th\u1EA7n kinh khu tr\xFA m\u1ED7i 1\u20132 gi\u1EDD.",
        "Tr\u01B0\u1EDBc m\u1ED7i li\u1EC1u Mannitol/NaCl 3%: ki\u1EC3m tra \u0111\xE1p \u1EE9ng l\xE2m s\xE0ng, Na+ m\xE1u, \xE1p l\u1EF1c th\u1EA9m th\u1EA5u m\xE1u, ch\u1EE9c n\u0103ng th\u1EADn, huy\u1EBFt \u0111\u1ED9ng.",
        "Ch\u1EE5p CT ho\u1EB7c MRI n\xE3o khi nghi xu\u1EA5t huy\u1EBFt n\xE3o m\xE0ng n\xE3o."
      ],
      precautions: [
        "Kh\xF4ng \xE1p d\u1EE5ng NCPAP khi c\xF3 xu\u1EA5t huy\u1EBFt t\u1ED5n th\u01B0\u01A1ng th\u1EA7n kinh.",
        "C\u1EA9n tr\u1ECDng Paracetamol n\u1EBFu c\xF3 t\u1ED5n th\u01B0\u01A1ng gan k\xE8m theo."
      ],
      appendixRef: "M\u1EE5c 4.8 \u2014 Q\u0110 3848/Q\u0110-BYT (2026)"
    },
    // 7. Viêm cơ tim SXHD (Mục 4.5 — MỚI BỔ SUNG)
    myocarditis: {
      id: "myocarditis",
      code: "MYOCARDITIS",
      name: "Vi\xEAm C\u01A1 Tim & S\u1ED1c Tim S\u1ED1t Xu\u1EA5t Huy\u1EBFt Dengue (M\u1EE5c 4.5)",
      tag: "POCUS Tim \xB7 Inotrope \xB7 ECMO",
      badgeClass: "danger",
      triggerCriteria: "\u0110au ng\u1EF1c, kh\xF3 th\u1EDF t\u0103ng khi truy\u1EC1n d\u1ECBch, ph\xF9 ph\u1ED5i, nh\u1ECBp ng\u1EF1a phi (gallop), lo\u1EA1n nh\u1ECBp tim (ST-T, bl\u1ED1c nh\u0129 th\u1EA5t, rung nh\u0129, nhanh/rung th\u1EA5t), t\u0103ng Troponin I / CK-MB / NT-proBNP, t\u1EE5t HA/s\u1ED1c.",
      mechanism: "Vi r\xFAt x\xE2m nh\u1EADp tr\u1EF1c ti\u1EBFp c\u01A1 tim, b\xE3o cytokine g\xE2y vi\xEAm, thi\u1EBFu oxy m\xF4/toan chuy\u1EC3n h\xF3a ho\u1EB7c qu\xE1 t\u1EA3i d\u1ECBch.",
      primaryAction: "\u01AFu ti\xEAn POCUS tim/IVC/ph\u1ED5i \u0111\u1EC3 ph\xE2n bi\u1EC7t s\u1ED1c tim v\u1EDBi s\u1ED1c gi\u1EA3m th\u1EC3 t\xEDch; h\u1ED7 tr\u1EE3 h\xF4 h\u1EA5p s\u1EDBm, \u0111\u1EB7t NKQ \u01B0u ti\xEAn Ketamin, d\xF9ng Dobutamin/Noradrenalin/Adrenalin/Milrinon.",
      keyOrders: [
        "POCUS t\u1EA1i gi\u01B0\u1EDDng: \u0110\xE1nh gi\xE1 ti\u1EC1n t\u1EA3i (IVC), s\u1EE9c co b\xF3p th\u1EA5t tr\xE1i/ph\u1EA3i, d\u1ECBch m\xE0ng tim, ph\u1ED5i-m\xE0ng ph\u1ED5i \u0111\u1EC3 ph\xE2n bi\u1EC7t s\u1ED1c tim v\u1EDBi s\u1ED1c gi\u1EA3m th\u1EC3 t\xEDch/t\u1EAFc ngh\u1EBDn.",
        "H\u1ED7 tr\u1EE3 h\xF4 h\u1EA5p s\u1EDBm; n\u1EBFu \u0111\u1EB7t NKQ \u01B0u ti\xEAn Ketamin t\u0129nh m\u1EA1ch.",
        "V\u1EADn m\u1EA1ch & t\u0103ng co b\xF3p: Dobutamin, Noradrenalin, Adrenalin, Milrinon.",
        "Lo\u1EA1n nh\u1ECBp tim: Amiodaron, Lidocain ho\u1EB7c t\u1EA1o nh\u1ECBp tim t\u1EA1m th\u1EDDi (qua da/t\u0129nh m\u1EA1ch) n\u1EBFu c\xF3 ch\u1EC9 \u0111\u1ECBnh.",
        "S\u1ED1c kh\xE1ng tr\u1ECB / suy c\u01A1 quan ti\u1EBFn tri\u1EC3n: H\u1ED9i ch\u1EA9n chuy\xEAn gia xem x\xE9t CRRT, thay huy\u1EBFt t\u01B0\u01A1ng (TPE), corticoid, IVIG (kh\xF4ng d\xF9ng th\u01B0\u1EDDng quy).",
        "K\xE9m \u0111\xE1p \u1EE9ng \u0111i\u1EC1u tr\u1ECB n\u1ED9i khoa: Xem x\xE9t ch\u1EC9 \u0111\u1ECBnh ECMO."
      ],
      monitoringSteps: [
        "ECG li\xEAn t\u1EE5c, HA \u0111\u1ED9ng m\u1EA1ch x\xE2m l\u1EA5n, CVP, si\xEAu \xE2m POCUS IVC v\xE0 si\xEAu \xE2m tim theo d\xF5i h\u1ED3i ph\u1EE5c.",
        "Theo d\xF5i Lactat m\xE1u, Troponin I, CK-MB, NT-proBNP, \u0111i\u1EC7n gi\u1EA3i \u0111\u1ED3 v\xE0 d\u1ECBch xu\u1EA5t nh\u1EADp."
      ],
      precautions: [
        "Tr\xE1nh b\xF9 d\u1ECBch t\u1ED1c \u0111\u1ED9 cao khi POCUS cho th\u1EA5y IVC c\u0103ng to ho\u1EB7c gi\u1EA3m co b\xF3p th\u1EA5t n\u1EB7ng."
      ],
      appendixRef: "M\u1EE5c 4.5 \u2014 Q\u0110 3848/Q\u0110-BYT (2026)"
    },
    // 8. Tổn thương thận cấp AKI & CRRT (Mục 4.7 — MỚI BỔ SUNG)
    aki_crrt: {
      id: "aki_crrt",
      code: "AKI_CRRT",
      name: "T\u1ED5n Th\u01B0\u01A1ng Th\u1EADn C\u1EA5p (KDIGO 2012) & Ch\u1EC9 \u0110\u1ECBnh L\u1ECDc M\xE1u Li\xEAn T\u1EE5c (M\u1EE5c 4.7)",
      tag: "KDIGO \xB7 C\u1EA5m HES \xB7 CRRT",
      badgeClass: "warning",
      triggerCriteria: "C\xF3 \u2265 1 ti\xEAu chu\u1EA9n KDIGO 2012: Creatinin t\u0103ng \u2265 0,3 mg/dL (26,5 \xB5mol/L) trong 48h; HO\u1EB6C t\u0103ng \u2265 1,5 l\u1EA7n n\u1EC1n trong 7 ng\xE0y; HO\u1EB6C n\u01B0\u1EDBc ti\u1EC3u < 0,5 ml/kg/h trong 6 gi\u1EDD.",
      mechanism: "Gi\u1EA3m t\u01B0\u1EDBi m\xE1u th\u1EADn do s\u1ED1c k\xE9o d\xE0i, ti\xEAu c\u01A1 v\xE2n (myoglobin ni\u1EC7u), t\u0103ng \xE1p l\u1EF1c \u1ED5 b\u1EE5ng ho\u1EB7c \u0111\u1ED9c t\xEDnh d\u1ECBch cao ph\xE2n t\u1EED (HES)/thu\u1ED1c.",
      primaryAction: "Ch\u1ED1ng s\u1ED1c H\u1EA0N CH\u1EBE HES/Dextran (xem x\xE9t Albumin), c\xE2n b\u1EB1ng d\u1ECBch xu\u1EA5t-nh\u1EADp ch\u1EB7t ch\u1EBD, tr\xE1nh thu\u1ED1c \u0111\u1ED9c th\u1EADn, ch\u1ECDc d\u1EABn l\u01B0u \u1ED5 b\u1EE5ng n\u1EBFu IAP > 27 cmH2O, \u0111\xE1nh gi\xE1 ch\u1EC9 \u0111\u1ECBnh CRRT.",
      keyOrders: [
        "Ch\u1ED1ng s\u1ED1c: H\u1EA1n ch\u1EBF d\xF9ng HES v\xE0 Dextran; \u01B0u ti\xEAn xem x\xE9t dung d\u1ECBch Albumin khi c\xF3 ch\u1EC9 \u0111\u1ECBnh.",
        "Tr\xE1nh thu\u1ED1c \u0111\u1ED9c th\u1EADn: Aminoglycosid, Amphotericin B, thu\u1ED1c c\u1EA3n quang; ch\u1EC9nh li\u1EC1u m\u1ECDi thu\u1ED1c theo eGFR.",
        "Ch\u1ECDc d\u1EABn l\u01B0u \u1ED5 b\u1EE5ng khi t\u0103ng \xE1p l\u1EF1c \u1ED5 b\u1EE5ng n\u1EB7ng (\xE1p l\u1EF1c b\xE0ng quang > 27 cmH2O \u2248 20 mmHg).",
        "Ch\u1EC9 \u0111\u1ECBnh l\u1ECDc m\xE1u li\xEAn t\u1EE5c (CRRT) khi c\xF3 1 trong 3 t\xECnh hu\u1ED1ng:",
        "  1) AKI c\xF3 bi\u1EBFn ch\u1EE9ng kh\xF4ng \u0111\xE1p \u1EE9ng \u0111i\u1EC1u tr\u1ECB n\u1ED9i khoa (t\u0103ng K+ kh\xE1ng tr\u1ECB, h\u1ED9i ch\u1EE9ng ur\xEA m\xE1u cao, qu\xE1 t\u1EA3i kh\xE1ng l\u1EE3i ti\u1EC3u).",
        "  2) Toan chuy\u1EC3n h\xF3a m\u1EA5t b\xF9 (pH < 7,35 & HCO3\u207B < 17) k\xE8m Lactat \u0110M \u2265 4 mmol/L (ho\u1EB7c t\u0103ng th\xEAm), huy\u1EBFt \u0111\u1ED9ng kh\xF4ng \u1ED5n \u0111\u1ECBnh ho\u1EB7c suy t\u1EA1ng kh\xE1c.",
        "  3) C\u1EA7n truy\u1EC1n d\u1ECBch/m\xE1u nh\u01B0ng nguy c\u01A1 ph\xF9 ph\u1ED5i cao (tr\xE0n d\u1ECBch \u0111a m\xE0ng l\u1EDBn, PaO2/FiO2 \u2264 300 ho\u1EB7c SpO2/FiO2 \u2264 315, AaDO2 \u2265 250 ho\u1EB7c suy tim c\u1EA5p) th\u1EA5t b\u1EA1i l\u1EE3i ti\u1EC3u/gi\xE3n m\u1EA1ch."
      ],
      monitoringSteps: [
        "Theo d\xF5i Creatinin, Ur\xEA, \u0111i\u1EC7n gi\u1EA3i \u0111\u1ED3 h\xE0ng ng\xE0y, kh\xED m\xE1u \u0111\u1ED9ng m\u1EA1ch, Lactat v\xE0 c\xE2n b\u1EB1ng d\u1ECBch v\xE0o-ra ch\xEDnh x\xE1c.",
        "N\u1EBFu n\u01B0\u1EDBc ti\u1EC3u m\xE0u n\xE2u s\u1EABm: x\xE9t nghi\u1EC7m CK, myoglobin ni\u1EC7u; t\xEDnh FeNa (< 1% tr\u01B0\u1EDBc th\u1EADn, > 2% th\u1EF1c th\u1EC3)."
      ],
      precautions: [
        "N\u1EBFu b\u1EC7nh nh\xE2n \u0111ang ch\u1EA1y th\u1EADn nh\xE2n t\u1EA1o \u0111\u1ECBnh k\u1EF3: \u0111i\u1EC1u ch\u1EC9nh l\u1ECBch l\u1ECDc, theo d\xF5i HA li\xEAn t\u1EE5c, TR\xC1NH HEPARIN khi ti\u1EC3u c\u1EA7u < 50 G/L."
      ],
      appendixRef: "M\u1EE5c 4.7 & 5.7.3 \u2014 Q\u0110 3848/Q\u0110-BYT (2026)"
    },
    // 9. Hội chứng tăng viêm nặng (SHIS) & Thực bào máu (HLH) (Mục 4.9 — MỚI BỔ SUNG)
    hlh_shis: {
      id: "hlh_shis",
      code: "HLH_SHIS",
      name: "H\u1ED9i Ch\u1EE9ng T\u0103ng Vi\xEAm N\u1EB7ng (SHIS) & Th\u1EF1c B\xE0o M\xE1u (HLH-2004) (M\u1EE5c 4.9)",
      tag: "Dexamethason \xB7 IVIG",
      badgeClass: "danger",
      triggerCriteria: "SHIS: S\u1ED1t \u2265 38,5\xB0C k\xE9o d\xE0i \u2265 7 ng\xE0y + \u2265 4/6 ti\xEAu chu\u1EA9n (Ferritin \u2265 5000 \xB5g/L ho\u1EB7c LDH \u2265 1000 U/L; men gan \u2265 1000 U/L; gi\u1EA3m \u2265 2/3 d\xF2ng m\xE1u; Fibrinogen < 1,5 g/L; CRP \u2265 30 mg/L; Triglycerid \u2265 265 mg/dL). HLH: \u2265 5/8 ti\xEAu chu\u1EA9n HLH-2004.",
      mechanism: "Ho\u1EA1t h\xF3a mi\u1EC5n d\u1ECBch b\u1EA5t th\u01B0\u1EDDng v\xE0 c\u01A1n b\xE3o cytokine sau nhi\u1EC5m Dengue g\xE2y suy \u0111a c\u01A1 quan ti\u1EBFn tri\u1EC3n.",
      primaryAction: "H\u1ED3i s\u1EE9c t\u1EA1ng suy + Corticoid li\u1EC1u cao t\u0129nh m\u1EA1ch (Dexamethason 10 mg/m\xB2/ng\xE0y ho\u1EB7c Methylprednisolon 30 mg/kg/ng\xE0y) trong 2\u20133 ng\xE0y; \u0111\xE1nh gi\xE1 sau 3\u20135 ng\xE0y, n\u1EBFu kh\xF4ng \u0111\xE1p \u1EE9ng ph\u1ED1i h\u1EE3p IVIG.",
      keyOrders: [
        "T\u1EA5n c\xF4ng (2\u20133 ng\xE0y): Dexamethason TM 10 mg/m\xB2 da/ng\xE0y (\u01AFU TI\xCAN n\u1EBFu nghi HLH k\xE8m bi\u1EBFn ch\u1EE9ng th\u1EA7n kinh v\xEC qua h\xE0ng r\xE0o m\xE1u n\xE3o t\u1ED1t h\u01A1n) HO\u1EB6C Methylprednisolon TM 30 mg/kg/ng\xE0y (t\u1ED1i \u0111a 1 g/ng\xE0y).",
        "\u0110\xE1nh gi\xE1 sau 3\u20135 ng\xE0y \u2014 N\u1EBFu \u0111\xE1p \u1EE9ng t\u1ED1t:",
        "  \u2022 Dexamethason gi\u1EA3m b\u1EADc: 5 \u2192 2,5 \u2192 1,25 mg/m\xB2 da/ng\xE0y trong 1\u20132 tu\u1EA7n.",
        "  \u2022 Methylprednisolon/Prednisolon gi\u1EA3m b\u1EADc: 2 \u2192 1 \u2192 0,5 mg/kg/ng\xE0y trong 1\u20132 tu\u1EA7n.",
        "N\u1EBFu kh\xF4ng \u0111\xE1p \u1EE9ng sau 3\u20135 ng\xE0y: IVIG 0,5\u20131 g/kg/ng\xE0y TTM 1 l\u1EA7n trong 6\u20138 gi\u1EDD \xD7 1\u20132 ng\xE0y + ti\u1EBFp t\u1EE5c corticoid li\u1EC1u cao \u0111\u1EE7 3\u20135 ng\xE0y.",
        "L\u1ECDc m\xE1u li\xEAn t\u1EE5c (CRRT) / Thay huy\u1EBFt t\u01B0\u01A1ng (TPE) khi suy gan c\u1EA5p, AKI th\u1EA5t b\u1EA1i n\u1ED9i khoa ho\u1EB7c kh\xF4ng \u0111\xE1p \u1EE9ng \u0111i\u1EC1u h\xF2a mi\u1EC5n d\u1ECBch."
      ],
      monitoringSteps: [
        "Theo d\xF5i s\u1ED1t, k\xEDch th\u01B0\u1EDBc gan l\xE1ch, c\xF4ng th\u1EE9c m\xE1u 3 d\xF2ng, Ferritin, LDH, Triglycerid, Fibrinogen, CRP, men gan.",
        "Lo\u1EA1i tr\u1EEB b\u1ED9i nhi\u1EC5m vi khu\u1EA9n tr\u01B0\u1EDBc v\xE0 trong qu\xE1 tr\xECnh d\xF9ng corticoid li\u1EC1u cao."
      ],
      precautions: [
        "Kh\xF4ng s\u1EED d\u1EE5ng corticoid cho SXHD kh\xF4ng c\xF3 bi\u1EBFn ch\u1EE9ng (M\u1EE5c 3.1.2). Ch\u1EC9 ch\u1EC9 \u0111\u1ECBnh \u0111i\u1EC1u h\xF2a mi\u1EC5n d\u1ECBch khi th\u1ECFa ti\xEAu chu\u1EA9n SHIS/HLH sau h\u1ED9i ch\u1EA9n."
      ],
      appendixRef: "M\u1EE5c 4.9 \u2014 Q\u0110 3848/Q\u0110-BYT (2026)"
    }
  };
  var DENGUE_NON_RESPONSE_SCENARIOS = {
    ...DENGUE_REFRACTORY_SCENARIOS,
    cpt_escalation: DENGUE_REFRACTORY_SCENARIOS.hct_high_cpt
  };
  var DENGUE_COLLOID_METADATA = {
    dextran40: {
      name: "Dextran 40 10% trong NaCl 0.9%",
      shortName: "Dextran 40",
      oncoticPower: "R\u1EA5t cao (~40 mmHg, g\u1EA5p \u0111\xF4i \xE1p l\u1EF1c keo huy\u1EBFt t\u01B0\u01A1ng)",
      volumeExpansionRatio: "1 : 1.8 - 2.0 (K\xE9o d\u1ECBch k\u1EBD v\xE0o l\xF2ng m\u1EA1ch m\u1EA1nh nh\u1EA5t)",
      intravascularHalfLife: "3 - 6 gi\u1EDD (Th\u1EA3i tr\u1EEB ch\u1EE7 y\u1EBFu qua th\u1EADn)",
      contraindications: "D\u1ECB \u1EE9ng Dextran, suy th\u1EADn c\u1EA5p thi\u1EC3u/v\xF4 ni\u1EC7u, suy tim \u1EE9 huy\u1EBFt n\u1EB7ng",
      maxTotalDose: "40 - 60 ml/kg (Khuy\u1EBFn c\xE1o tr\u1EA7n Q\u0110 3848/BYT 2026)",
      bytrank: "priority",
      notes: "\u01AFu ti\xEAn h\xE0ng \u0111\u1EA7u theo Q\u0110 3848/BYT & WHO 2025 khi c\xF3 ch\u1EC9 \u0111\u1ECBnh CPT. Theo d\xF5i ph\u1EA3n \u1EE9ng qu\xE1 m\u1EABn m\u0169i \u0111\u1EA7u, ch\u1EE9c n\u0103ng th\u1EADn v\xE0 \u0111\xF4ng m\xE1u."
    },
    dextran70: {
      name: "Dextran 70 6% trong NaCl 0.9%",
      shortName: "Dextran 70",
      oncoticPower: "Cao (~25 - 30 mmHg)",
      volumeExpansionRatio: "1 : 1.2",
      intravascularHalfLife: "6 - 12 gi\u1EDD",
      contraindications: "Qu\xE1 m\u1EABn, suy tim n\u1EB7ng, r\u1ED1i lo\u1EA1n \u0111\xF4ng m\xE1u n\u1EB7ng, AKI",
      maxTotalDose: "40 - 60 ml/kg",
      bytrank: "priority",
      notes: "\u01AFu ti\xEAn theo Q\u0110 3848/BYT & WHO 2025; ph\xE2n t\u1EED l\u01B0\u1EE3ng l\u1EDBn h\u01A1n Dextran 40 n\xEAn gi\u1EEF th\u1EC3 t\xEDch n\u1ED9i m\u1EA1ch l\xE2u h\u01A1n."
    },
    gelatin: {
      name: "Dung d\u1ECBch Gelatin 4% (Gelafundin / Succinylated Gelatin)",
      shortName: "Gelatin 4%",
      oncoticPower: "Trung b\xECnh (~24 - 26 mmHg)",
      volumeExpansionRatio: "1 : 1.0",
      intravascularHalfLife: "1.5 - 3 gi\u1EDD (Ng\u1EAFn h\u01A1n Dextran)",
      contraindications: "D\u1ECB \u1EE9ng Gelatin, t\u0103ng calci m\xE1u, t\u0103ng kali m\xE1u",
      maxTotalDose: "Theo \u0111\xE1p \u1EE9ng l\xE2m s\xE0ng (\xEDt t\xEDch l\u0169y m\xF4, \xEDt \u0111\u1ED9c th\u1EADn h\u01A1n HES)",
      bytrank: "priority",
      notes: "WHO (2025) & Q\u0110 3848 \u01B0u ti\xEAn Dextran ho\u1EB7c Gelatin tr\u01B0\u1EDBc HES. \xCDt \u1EA3nh h\u01B0\u1EDFng \u0111\xF4ng m\xE1u v\xE0 th\u1EADn h\u01A1n HES nh\u01B0ng th\u1EDDi gian l\u01B0u ng\u1EAFn, c\u1EA7n theo d\xF5i s\xE1t Hct v\xE0 huy\u1EBFt \u0111\u1ED9ng."
    },
    hes200: {
      name: "6% Hydroxyethyl Starch 200/0.5 (HES 200.000 Dalton)",
      shortName: "6% HES 200",
      oncoticPower: "Cao (~30 - 36 mmHg)",
      volumeExpansionRatio: "1 : 1.0 - 1.3",
      intravascularHalfLife: "4 - 8 gi\u1EDD",
      contraindications: "KH\xD4NG D\xD9NG \u1EDF T\u1ED5n th\u01B0\u01A1ng th\u1EADn c\u1EA5p (AKI), R\u1ED1i lo\u1EA1n \u0111\xF4ng m\xE1u n\u1EB7ng, T\u1ED5n th\u01B0\u01A1ng gan n\u1EB7ng, Nhi\u1EC5m khu\u1EA9n huy\u1EBFt",
      maxTotalDose: "40 - 60 ml/kg (T\xE1c d\u1EE5ng ph\u1EE5 t\u0103ng m\u1EA1nh > 60 ml/kg)",
      bytrank: "alternative",
      whoCaution: "C\u1EA3nh b\xE1o WHO (2025) trong Q\u0110 3848: H\u1EA0N CH\u1EBE D\xD9NG HES do t\u0103ng nguy c\u01A1 AKI, r\u1ED1i lo\u1EA1n \u0111\xF4ng m\xE1u v\xE0 t\u1EED vong \u1EDF BN n\u1EB7ng \u2014 ch\u1EC9 d\xF9ng khi kh\xF4ng c\xF3 Dextran/Gelatin.",
      notes: "C\xF3 trong ph\xE1c \u0111\u1ED3 nh\u01B0ng WHO 2025 khuy\u1EBFn c\xE1o h\u1EA1n ch\u1EBF t\u1ED1i \u0111a; b\u1EAFt bu\u1ED9c gi\xE1m s\xE1t s\xE1t creatinin v\xE0 \u0111\xF4ng m\xE1u n\u1EBFu b\u1EA5t kh\u1EA3 kh\xE1ng ph\u1EA3i d\xF9ng."
    },
    hes130: {
      name: "6% Hydroxyethyl Starch 130/0.4 (HES 130.000 Dalton)",
      shortName: "6% HES 130",
      oncoticPower: "Trung b\xECnh (~25 - 28 mmHg)",
      volumeExpansionRatio: "1 : 1.0",
      intravascularHalfLife: "2 - 4 gi\u1EDD",
      contraindications: "KH\xD4NG D\xD9NG \u1EDF AKI, R\u1ED1i lo\u1EA1n \u0111\xF4ng m\xE1u n\u1EB7ng, T\u1ED5n th\u01B0\u01A1ng gan n\u1EB7ng, Nhi\u1EC5m khu\u1EA9n huy\u1EBFt",
      maxTotalDose: "50 ml/kg",
      bytrank: "alternative",
      whoCaution: "C\u1EA3nh b\xE1o WHO (2025) trong Q\u0110 3848: H\u1EA0N CH\u1EBE D\xD9NG HES \u2014 ch\u1EC9 thay th\u1EBF khi kh\xF4ng c\xF3 Dextran/Gelatin v\xE0 kh\xF4ng c\xF3 ch\u1ED1ng ch\u1EC9 \u0111\u1ECBnh th\u1EADn/gan/\u0111\xF4ng m\xE1u.",
      notes: "Kh\u1EA3 n\u0103ng t\u0103ng th\u1EC3 t\xEDch \xEDt v\xE0 th\u1EDDi gian l\u01B0u l\xF2ng m\u1EA1ch ng\u1EAFn; c\u1EA7n theo d\xF5i s\xE1t \u0111\xE1p \u1EE9ng l\xE2m s\xE0ng, Hct, th\u1EADn v\xE0 \u0111\xF4ng m\xE1u."
    }
  };
  var DENGUE_COLLOID_TEMPLATES = {
    child: [
      {
        stageName: "C\u1EEF 1: CPT T\u1EA3i li\u1EC1u n\u1EA5c 1 (10 - 20 ml/kg/h)",
        fluidKind: "colloid",
        defaultRateMlKgH: 15,
        rateOptions: [10, 15, 20],
        defaultDurationHours: 1,
        durationOptions: [1],
        hctCheckRequired: true,
        notes: "Ph\u1EE5 l\u1EE5c 6 (Q\u0110 3848/BYT 2026): Truy\u1EC1n CPT 10\u201320 ml/kg/h trong 1 gi\u1EDD. \u0110\xE1nh gi\xE1 l\u1EA1i m\u1EA1ch, HA, CRT/PI v\xE0 Hct ngay sau 1 gi\u1EDD."
      },
      {
        stageName: "C\u1EEF 2: C\u1EA3i thi\u1EC7n - Gi\u1EA3m CPT xu\u1ED1ng 10 ml/kg/h",
        fluidKind: "colloid",
        defaultRateMlKgH: 10,
        rateOptions: [10],
        defaultDurationHours: 1,
        durationOptions: [1],
        hctCheckRequired: true,
        notes: "Ph\u1EE5 l\u1EE5c 6 (Q\u0110 3848/BYT 2026): Gi\u1EA3m CPT 10 ml/kg/h trong 1 gi\u1EDD."
      },
      {
        stageName: "C\u1EEF 3: Gi\u1EA3m CPT xu\u1ED1ng 7 ml/kg/h (C\u1EADp nh\u1EADt 2026)",
        fluidKind: "colloid",
        defaultRateMlKgH: 7,
        rateOptions: [7],
        defaultDurationHours: 2,
        durationOptions: [1, 2],
        hctCheckRequired: false,
        notes: "C\u1EADp nh\u1EADt m\u1EDBi Ph\u1EE5 l\u1EE5c 6 (Q\u0110 3848/BYT 2026): Gi\u1EA3m CPT c\xF2n 7 ml/kg/h (thay cho 7.5 c\u0169) trong 1\u20132 gi\u1EDD."
      },
      {
        stageName: "C\u1EEF 4: Gi\u1EA3m CPT xu\u1ED1ng 5 ml/kg/h",
        fluidKind: "colloid",
        defaultRateMlKgH: 5,
        rateOptions: [5],
        defaultDurationHours: 2,
        durationOptions: [1, 2],
        hctCheckRequired: true,
        notes: "Ph\u1EE5 l\u1EE5c 6 (Q\u0110 3848/BYT 2026): Gi\u1EA3m CPT 5 ml/kg/h trong 1\u20132 gi\u1EDD. Ki\u1EC3m tra ti\xEAu chu\u1EA9n ra s\u1ED1c tr\u01B0\u1EDBc khi chuy\u1EC3n \u0111i\u1EC7n gi\u1EA3i."
      },
      {
        stageName: "C\u1EEF 5: Ra s\u1ED1c \u2192 Chuy\u1EC3n \u0111i\u1EC7n gi\u1EA3i RL/NaCl 0.9% 5 ml/kg/h",
        fluidKind: "crystalloid",
        defaultRateMlKgH: 5,
        rateOptions: [5],
        defaultDurationHours: 3,
        durationOptions: [3, 4],
        hctCheckRequired: true,
        notes: "Ph\u1EE5 l\u1EE5c 6 (Q\u0110 3848/BYT 2026): Khi ra s\u1ED1c (t\u1EC9nh, chi \u1EA5m, CRT < 2s, PI b\xECnh th\u01B0\u1EDDng, n\u01B0\u1EDBc ti\u1EC3u \u2265 0.5\u20131 ml/kg/h, Hct & Lactat b\xECnh th\u01B0\u1EDDng) chuy\u1EC3n RL/NaCl 0.9% 5 ml/kg/h x 3\u20134 gi\u1EDD."
      },
      {
        stageName: "C\u1EEF 6: Gi\u1EA3m \u0111i\u1EC7n gi\u1EA3i 3 ml/kg/h trong 4 - 6 gi\u1EDD",
        fluidKind: "crystalloid",
        defaultRateMlKgH: 3,
        rateOptions: [3],
        defaultDurationHours: 4,
        durationOptions: [4, 5, 6],
        hctCheckRequired: true,
        notes: "Ph\u1EE5 l\u1EE5c 6 (Q\u0110 3848/BYT 2026): Truy\u1EC1n 3 ml/kg/h trong 4\u20136 gi\u1EDD."
      },
      {
        stageName: "C\u1EEF 7: Duy tr\xEC \u0111i\u1EC7n gi\u1EA3i 1.5 ml/kg/h & Cai d\u1ECBch (M\u1EDBi 2026)",
        fluidKind: "crystalloid",
        defaultRateMlKgH: 1.5,
        rateOptions: [1.5],
        defaultDurationHours: 6,
        durationOptions: [4, 6, 8, 12],
        hctCheckRequired: true,
        notes: "C\u1EADp nh\u1EADt m\u1EDBi Ph\u1EE5 l\u1EE5c 6 (Q\u0110 3848/BYT 2026): Duy tr\xEC 1.5 ml/kg/h, xem x\xE9t ng\u01B0ng d\u1ECBch truy\u1EC1n sau 24\u201348 gi\u1EDD."
      }
    ],
    adolescent: [
      {
        stageName: "C\u1EEF 1: CPT T\u1EA3i li\u1EC1u n\u1EA5c 1 (10 - 20 ml/kg/h)",
        fluidKind: "colloid",
        defaultRateMlKgH: 15,
        rateOptions: [10, 15, 20],
        defaultDurationHours: 1,
        durationOptions: [1],
        hctCheckRequired: true,
        notes: "Ph\u1EE5 l\u1EE5c 7 (Q\u0110 3848/BYT 2026): Truy\u1EC1n CPT 10\u201320 ml/kg/h trong 1 gi\u1EDD. \u0110\xE1nh gi\xE1 l\u1EA1i l\xE2m s\xE0ng v\xE0 Hct."
      },
      {
        stageName: "C\u1EEF 2: C\u1EA3i thi\u1EC7n - Gi\u1EA3m CPT xu\u1ED1ng 10 ml/kg/h",
        fluidKind: "colloid",
        defaultRateMlKgH: 10,
        rateOptions: [10],
        defaultDurationHours: 1,
        durationOptions: [1],
        hctCheckRequired: true,
        notes: "Ph\u1EE5 l\u1EE5c 7 (Q\u0110 3848/BYT 2026): Th\u1EDDi gian m\u1ED7i b\u1EADc gi\u1EA3m CPT b\u1EB1ng 1/2 tr\u1EBB nh\u1ECF (1 gi\u1EDD)."
      },
      {
        stageName: "C\u1EEF 3: Gi\u1EA3m CPT xu\u1ED1ng 7 ml/kg/h (C\u1EADp nh\u1EADt 2026)",
        fluidKind: "colloid",
        defaultRateMlKgH: 7,
        rateOptions: [7],
        defaultDurationHours: 1,
        durationOptions: [1],
        hctCheckRequired: false,
        notes: "C\u1EADp nh\u1EADt m\u1EDBi Ph\u1EE5 l\u1EE5c 7 (Q\u0110 3848/BYT 2026): Truy\u1EC1n CPT 7 ml/kg/h trong 1 gi\u1EDD."
      },
      {
        stageName: "C\u1EEF 4: Gi\u1EA3m CPT xu\u1ED1ng 5 ml/kg/h",
        fluidKind: "colloid",
        defaultRateMlKgH: 5,
        rateOptions: [5],
        defaultDurationHours: 1,
        durationOptions: [1],
        hctCheckRequired: true,
        notes: "Ph\u1EE5 l\u1EE5c 7 (Q\u0110 3848/BYT 2026): Truy\u1EC1n CPT 5 ml/kg/h trong 1 gi\u1EDD, \u0111\xE1nh gi\xE1 ti\xEAu chu\u1EA9n ra s\u1ED1c."
      },
      {
        stageName: "C\u1EEF 5: Ra s\u1ED1c \u2192 Chuy\u1EC3n \u0111i\u1EC7n gi\u1EA3i RL/NaCl 0.9% 5 ml/kg/h",
        fluidKind: "crystalloid",
        defaultRateMlKgH: 5,
        rateOptions: [5],
        defaultDurationHours: 1,
        durationOptions: [1, 2],
        hctCheckRequired: true,
        notes: "Ph\u1EE5 l\u1EE5c 7 (Q\u0110 3848/BYT 2026): Chuy\u1EC3n sang \u0111i\u1EC7n gi\u1EA3i 5 ml/kg/h trong 1 gi\u1EDD."
      },
      {
        stageName: "C\u1EEF 6: Gi\u1EA3m \u0111i\u1EC7n gi\u1EA3i 3 ml/kg/h trong 4 - 6 gi\u1EDD",
        fluidKind: "crystalloid",
        defaultRateMlKgH: 3,
        rateOptions: [3],
        defaultDurationHours: 4,
        durationOptions: [4, 5, 6],
        hctCheckRequired: true,
        notes: "Ph\u1EE5 l\u1EE5c 7 (Q\u0110 3848/BYT 2026): Truy\u1EC1n \u0111i\u1EC7n gi\u1EA3i 3 ml/kg/h trong 4\u20136 gi\u1EDD."
      },
      {
        stageName: "C\u1EEF 7: Duy tr\xEC 1.5 ml/kg/h trong 12 - 18 gi\u1EDD & Cai d\u1ECBch",
        fluidKind: "crystalloid",
        defaultRateMlKgH: 1.5,
        rateOptions: [1.5],
        defaultDurationHours: 12,
        durationOptions: [12, 14, 18],
        hctCheckRequired: true,
        notes: "Ph\u1EE5 l\u1EE5c 7 (Q\u0110 3848/BYT 2026): Duy tr\xEC 1.5 ml/kg/h trong 12\u201318 gi\u1EDD. NG\u01AFNG D\u1ECACH sau 24\u201348 gi\u1EDD."
      }
    ],
    adult: [
      {
        stageName: "C\u1EEF 1: CPT T\u1EA3i li\u1EC1u ng\u01B0\u1EDDi l\u1EDBn (10 - 15 ml/kg/h)",
        fluidKind: "colloid",
        defaultRateMlKgH: 15,
        rateOptions: [10, 15],
        defaultDurationHours: 1,
        durationOptions: [1],
        hctCheckRequired: true,
        notes: "Ph\u1EE5 l\u1EE5c 9 (Q\u0110 3848/BYT 2026): B\xF9 CPT 10\u201315 ml/kg/h trong 1 gi\u1EDD. N\u1EBFu kh\xF4ng c\u1EA3i thi\u1EC7n: l\u1EB7p l\u1EA1i l\u1EA7n 2 CPT 10 ml/kg/h x 1h + \u0111i\u1EC1u tr\u1ECB ABCD."
      },
      {
        stageName: "C\u1EEF 2: C\u1EA3i thi\u1EC7n \u2192 Chuy\u1EC3n \u0111i\u1EC7n gi\u1EA3i RL/NaCl 10 ml/kg/h trong 2 gi\u1EDD",
        fluidKind: "crystalloid",
        defaultRateMlKgH: 10,
        rateOptions: [10],
        defaultDurationHours: 2,
        durationOptions: [1, 2],
        hctCheckRequired: true,
        notes: "Ph\u1EE5 l\u1EE5c 9 (Q\u0110 3848/BYT 2026): Khi c\u1EA3i thi\u1EC7n l\xE2m s\xE0ng v\xE0 Hct \u2192 chuy\u1EC3n \u0111i\u1EC7n gi\u1EA3i 10 ml/kg/h x 2 gi\u1EDD."
      },
      {
        stageName: "C\u1EEF 3: Gi\u1EA3m \u0111i\u1EC7n gi\u1EA3i 6 ml/kg/h trong 2 gi\u1EDD",
        fluidKind: "crystalloid",
        defaultRateMlKgH: 6,
        rateOptions: [6],
        defaultDurationHours: 2,
        durationOptions: [2],
        hctCheckRequired: false,
        notes: "Ph\u1EE5 l\u1EE5c 9 (Q\u0110 3848/BYT 2026): Nghe ran \u0111\xE1y ph\u1ED5i, \u0111\xE1nh gi\xE1 POCUS IVC."
      },
      {
        stageName: "C\u1EEF 4: Gi\u1EA3m \u0111i\u1EC7n gi\u1EA3i 3 ml/kg/h trong 5 - 7 gi\u1EDD",
        fluidKind: "crystalloid",
        defaultRateMlKgH: 3,
        rateOptions: [3],
        defaultDurationHours: 5,
        durationOptions: [5, 6, 7],
        hctCheckRequired: true,
        notes: "Ph\u1EE5 l\u1EE5c 9 (Q\u0110 3848/BYT 2026): Ki\u1EC3m tra Hct v\xE0 n\u01B0\u1EDBc ti\u1EC3u (\u2265 0.5 ml/kg/h)."
      },
      {
        stageName: "C\u1EEF 5: Duy tr\xEC 1.5 ml/kg/h trong 12 gi\u1EDD & Cai d\u1ECBch",
        fluidKind: "crystalloid",
        defaultRateMlKgH: 1.5,
        rateOptions: [1.5],
        defaultDurationHours: 12,
        durationOptions: [6, 12],
        hctCheckRequired: true,
        notes: "Ph\u1EE5 l\u1EE5c 9 (Q\u0110 3848/BYT 2026): Xem x\xE9t ng\u01B0ng d\u1ECBch truy\u1EC1n sau 24 gi\u1EDD."
      }
    ]
  };
  var DENGUE_DE_ESCALATION_CHECKLIST = [
    "Ng\u01B0\u1EDDi b\u1EC7nh t\u1EC9nh t\xE1o, ti\u1EBFp x\xFAc t\u1ED1t (AVPU = A).",
    "Tay ch\xE2n \u1EA5m, th\u1EDDi gian \u0111\u1ED5 \u0111\u1EA7y mao m\u1EA1ch CRT < 2 gi\xE2y.",
    "Ch\u1EC9 s\u1ED1 t\u01B0\u1EDBi m\xE1u ngo\u1EA1i bi\xEAn PI b\xECnh th\u01B0\u1EDDng (> 1,4%).",
    "M\u1EA1ch r\xF5 v\xE0 huy\u1EBFt \xE1p b\xECnh th\u01B0\u1EDDng theo tu\u1ED5i, hi\u1EC7u \xE1p > 20 mmHg.",
    "L\u01B0u l\u01B0\u1EE3ng n\u01B0\u1EDBc ti\u1EC3u \u2265 0,5 \u2013 1 ml/kg/gi\u1EDD.",
    "Hematocrit gi\u1EA3m v\u1EC1 b\xECnh th\u01B0\u1EDDng v\xE0 Lactat m\xE1u b\xECnh th\u01B0\u1EDDng (< 2,0 mmol/L).",
    "CVP 5\u201310 cmH2O (ho\u1EB7c 10\u201315 cmH2O khi \u0111ang h\u1ED3i s\u1EE9c) / POCUS IVC b\xECnh th\u01B0\u1EDDng (x\u1EB9p 20\u201350%)."
  ];
  var DENGUE_DISCONTINUATION_CHECKLIST = [
    "L\xE2m s\xE0ng \u1ED5n \u0111\u1ECBnh: t\u1EC9nh t\xE1o, chi \u1EA5m, CRT < 2 gi\xE2y, PI b\xECnh th\u01B0\u1EDDng (> 1,4), m\u1EA1ch r\xF5, HA \u1ED5n \u0111\u1ECBnh, ti\u1EC3u kh\xE1 (\u2265 0,5\u20131 ml/kg/h).",
    "Hematocrit (Hct) \u1ED5n \u0111\u1ECBnh v\xE0 gi\u1EA3m d\u1EA7n v\u1EC1 m\u1EE9c n\u1EC1n b\xECnh th\u01B0\u1EDDng.",
    "Th\u1EDDi \u0111i\u1EC3m ng\u01B0ng: th\u01B0\u1EDDng 24 gi\u1EDD sau khi h\u1EBFt s\u1ED1c v\xE0 ng\u01B0\u1EDDi b\u1EC7nh c\xF3 d\u1EA5u hi\u1EC7u giai \u0111o\u1EA1n h\u1ED3i ph\u1EE5c (th\u01B0\u1EDDng sau ng\xE0y 6\u20137). T\u1ED5ng d\u1ECBch truy\u1EC1n th\u01B0\u1EDDng 120\u2013150 ml/kg trong s\u1ED1c SXHD.",
    "N\u1EBFu sau h\u1ED3i ph\u1EE5c s\u1ED1c m\xE0 huy\u1EBFt \xE1p k\u1EB9t nh\u01B0ng chi \u1EA5m, m\u1EA1ch ch\u1EADm r\xF5, ti\u1EC3u nhi\u1EC1u \u2192 KH\xD4NG truy\u1EC1n d\u1ECBch, l\u01B0u kim t\u0129nh m\u1EA1ch theo d\xF5i t\u1EA1i ph\xF2ng c\u1EA5p c\u1EE9u.",
    "C\u1EA2NH B\xC1O B\u1EAET BU\u1ED8C: NG\u01AFNG D\u1ECACH TRUY\u1EC0N NGAY L\u1EACP T\u1EE8C khi c\xF3 d\u1EA5u hi\u1EC7u qu\xE1 t\u1EA3i tu\u1EA7n ho\xE0n ho\u1EB7c d\u1ECDa ph\xF9 ph\u1ED5i c\u1EA5p."
  ];
  var DENGUE_SPECIAL_POPULATIONS_REF = [
    {
      id: "infant",
      title: "S\u01A1 sinh & Nh\u0169 nhi (\u2264 12 th\xE1ng)",
      section: "M\u1EE5c 5.1",
      points: [
        "Tri\u1EC7u ch\u1EE9ng ban \u0111\u1EA7u kh\xF4ng \u0111\u1EB7c hi\u1EC7u, kh\xF3 \u0111o HA n\xEAn d\u1EC5 ph\xE1t hi\u1EC7n s\u1ED1c mu\u1ED9n.",
        "Hct b\xECnh th\u01B0\u1EDDng c\xF3 th\u1EC3 \u1EDF m\u1EE9c th\u1EA5p (30 \u2013 35%) do thi\u1EBFu m\xE1u sinh l\xFD.",
        "D\u1EC5 d\u01B0 d\u1ECBch/suy h\xF4 h\u1EA5p; kh\xF3 \u0111o CVP \u2192 \u01B0u ti\xEAn si\xEAu \xE2m POCUS IVC thay th\u1EBF CVP."
      ]
    },
    {
      id: "elderly",
      title: "Ng\u01B0\u1EDDi cao tu\u1ED5i (\u2265 60 tu\u1ED5i)",
      section: "M\u1EE5c 5.3",
      points: [
        "T\u1EF7 l\u1EC7 nh\u1EADp vi\u1EC7n v\xE0 t\u1EED vong cao g\u1EA5p 3 \u2013 5 l\u1EA7n ng\u01B0\u1EDDi tr\u1EBB; tri\u1EC7u ch\u1EE9ng th\u01B0\u1EDDng kh\xF4ng \u0111i\u1EC3n h\xECnh (s\u1ED1t nh\u1EB9/kh\xF4ng s\u1ED1t).",
        "Nh\u1ECBp tim kh\xF4ng t\u0103ng b\xF9 tr\u1EEB khi t\u1EE5t HA \u2192 d\u1EC5 b\u1ECF s\xF3t s\u1ED1c s\u1EDBm.",
        "Ng\u01B0ng to\xE0n b\u1ED9 NSAID, Aspirin, Clopidogrel ngay khi nghi SXHD; ch\u1EC9 d\xF9ng Paracetamol. Theo d\xF5i ph\xF9 ph\u1ED5i m\u1ED7i 2\u20134h v\xE0 ch\u1EC9nh li\u1EC1u thu\u1ED1c theo eGFR."
      ]
    },
    {
      id: "pregnant",
      title: "Ph\u1EE5 n\u1EEF mang thai (PNCT)",
      section: "M\u1EE5c 5.4",
      points: [
        "Hct sinh l\xFD thay \u0111\u1ED5i: 3 th\xE1ng \u0111\u1EA7u 31\u201341%, 3 th\xE1ng gi\u1EEFa 30\u201339%, 3 th\xE1ng cu\u1ED1i 28\u201340% (t\u0103ng khi > 38\u201340% n\u1EBFu kh\xF4ng c\xF3 Hct n\u1EC1n N1/N2).",
        "Ch\u1ED1ng s\u1ED1c 3 th\xE1ng cu\u1ED1i: d\xF9ng C\xE2n n\u1EB7ng hi\u1EC7u ch\u1EC9nh (CN th\u1EF1c l\xFAc nh\u1EADp vi\u1EC7n). Ph\xE2n bi\u1EC7t v\u1EDBi HELLP, gan nhi\u1EC5m m\u1EE1 c\u1EA5p thai k\u1EF3.",
        "Ch\u1EA5m d\u1EE9t thai k\u1EF3 b\u1EAFt bu\u1ED9c ch\u1EC9 c\xE2n nh\u1EAFc \u2264 N3 khi TC \u2265 130 G/L. N\u1EBFu chuy\u1EC3n d\u1EA1: truy\u1EC1n ti\u1EC3u c\u1EA7u trong v\xF2ng 6h tr\u01B0\u1EDBc sinh, duy tr\xEC TC > 50 G/L (sinh th\u01B0\u1EDDng) v\xE0 > 75 G/L (m\u1ED5 l\u1EA5y thai)."
      ]
    },
    {
      id: "thalassemia",
      title: "Thi\u1EBFu m\xE1u tan m\xE1u (Thalassemia, G6PD...)",
      section: "M\u1EE5c 5.5",
      points: [
        "Hct n\u1EC1n th\u1EA5p \u2192 c\xF4 \u0111\u1EB7c m\xE1u khi Hct t\u0103ng 20% so v\u1EDBi Hct n\u1EC1n; t\u1ED5n th\u01B0\u01A1ng tim/gan nhi\u1EC1u h\u01A1n.",
        "SXHD / DHCB: truy\u1EC1n m\xE1u s\u1EDBm duy tr\xEC Hct 25 \u2013 30%; ch\u1ECDn NaCl 0,9% ho\u1EB7c Ringer acetat do th\u01B0\u1EDDng c\xF3 t\u1ED5n th\u01B0\u01A1ng gan.",
        "S\u1ED1c SXHD: truy\u1EC1n m\xE1u s\u1EDBm khi Hct < 30% sau b\xF9 d\u1ECBch ch\u1ED1ng s\u1ED1c; s\u1ED1c n\u1EB7ng t\u1ED1c \u0111\u1ED9 \u0111\u1EA7u 15\u201320 ml/kg/15\u201330 ph\xFAt."
      ]
    },
    {
      id: "diabetes",
      title: "\u0110\xE1i th\xE1o \u0111\u01B0\u1EDDng (\u0110T\u0110)",
      section: "M\u1EE5c 5.7.1",
      points: [
        "Nguy c\u01A1 SXHD n\u1EB7ng t\u0103ng 2\u20134 l\u1EA7n; d\u1EC5 nhi\u1EC5m toan ceton (DKA) \u0111\u1ED3ng th\u1EDDi.",
        "Nh\u1EADp vi\u1EC7n: T\u1EA0M NG\u01AFNG Metformin (toan lactic) v\xE0 SGLT2i (toan ceton \u0111\u01B0\u1EDDng huy\u1EBFt b\xECnh th\u01B0\u1EDDng). Chuy\u1EC3n Insulin t\xE1c d\u1EE5ng nhanh; \u0111\xEDch \u0111\u01B0\u1EDDng huy\u1EBFt ICU 140\u2013180 mg/dL (ADA 2025), ngo\xE0i ICU 140\u2013200 mg/dL.",
        "B\xF9 d\u1ECBch: \u01AFu ti\xEAn Ringer lactat h\u01A1n NaCl 0,9%; tr\xE1nh Dextrose 5% tr\u1EEB khi h\u1EA1 \u0111\u01B0\u1EDDng huy\u1EBFt."
      ]
    },
    {
      id: "heart_disease",
      title: "B\u1EC7nh tim m\u1EA1ch m\u1EA1n t\xEDnh",
      section: "M\u1EE5c 5.7.2",
      points: [
        "Thu\u1ED1c ch\u1EB9n beta che l\u1EA5p nh\u1ECBp nhanh b\xF9 tr\u1EEB; Aspirin/Clopidogrel t\u0103ng xu\u1EA5t huy\u1EBFt; Spironolacton/ARNI t\u0103ng K+ n\u1EBFu c\xF3 AKI.",
        "B\xF9 d\u1ECBch th\u1EADn tr\u1ECDng b\u1EB1ng PLR ho\u1EB7c test d\u1ECBch ~5 ml/kg \u0111\xE1nh gi\xE1 l\u1EA1i m\u1ED7i 15\u201330 ph\xFAt d\u01B0\u1EDBi h\u01B0\u1EDBng d\u1EABn POCUS IVC.",
        "Xem x\xE9t Dobutamin n\u1EBFu s\u1ED1c k\xE8m EF gi\u1EA3m n\u1EB7ng (< 30%); tr\xE1nh Noradrenalin \u0111\u01A1n thu\u1EA7n."
      ]
    },
    {
      id: "ckd",
      title: "B\u1EC7nh th\u1EADn m\u1EA1n (CKD)",
      section: "M\u1EE5c 5.7.3",
      points: [
        "CKD giai \u0111o\u1EA1n 3\u20135 t\u0103ng nguy c\u01A1 AKI g\u1EA5p 3\u20135 l\u1EA7n; l\u01B0u \xFD Creatinin n\u1EC1n \u0111\u1EC3 \u0111\xE1nh gi\xE1 KDIGO 2012.",
        "B\xF9 d\u1ECBch th\u1EADn tr\u1ECDng T\u1ED0I \u0110A 5 \u2013 7 ml/kg/gi\u1EDD (gi\u1EA3m h\u01A1n n\u1EEFa n\u1EBFu CKD giai \u0111o\u1EA1n 4\u20135); m\u1EE5c ti\xEAu n\u01B0\u1EDBc ti\u1EC3u 0,5\u20131 ml/kg/h.",
        "Tr\xE1nh thu\u1ED1c \u0111\u1ED9c th\u1EADn (Aminoglycosid, Amphotericin B, c\u1EA3n quang), ch\u1EC9nh li\u1EC1u thu\u1ED1c theo eGFR. BN ch\u1EA1y th\u1EADn: tr\xE1nh Heparin khi TC < 50 G/L."
      ]
    }
  ];

  // dengue/dengue-engine.ts
  function classifyAgeGroup(ageYears) {
    if (ageYears >= 16) return "adult";
    if (ageYears >= 13) return "adolescent";
    return "child";
  }
  function interpretPerfusionIndex(pi) {
    if (pi === void 0 || pi === null || isNaN(pi) || pi < 0) return void 0;
    if (pi < 0.5) {
      return {
        value: pi,
        category: "severe_shock",
        label: "S\u1ED1c n\u1EB7ng (PI < 0,5)",
        action: "Gi\u1EA3m t\u01B0\u1EDBi m\xE1u ngo\u1EA1i bi\xEAn c\u1EF1c n\u1EB7ng. Kh\u1EA9n tr\u01B0\u01A1ng \u0111\xE1nh gi\xE1 m\u1EA1ch trung t\xE2m, x\u1EED tr\xED theo ph\xE1c \u0111\u1ED3 S\u1ED1c SXHD n\u1EB7ng v\xE0 ki\u1EC3m tra d\u1EA1ng s\xF3ng m\u1EA1ch SpO2."
      };
    }
    if (pi < 0.7) {
      return {
        value: pi,
        category: "shock",
        label: "S\u1ED1c SXHD (PI < 0,7)",
        action: "T\u01B0\u1EDBi m\xE1u ngo\u1EA1i bi\xEAn gi\u1EA3m m\u1EE9c s\u1ED1c. N\u1EBFu \u0111ang \u1EDF nh\xF3m DHCB k\xE8m chi l\u1EA1nh/hi\u1EC7u \xE1p \u2264 25 mmHg \u2192 x\u1EED tr\xED ngay nh\u01B0 S\u1ED1c SXHD."
      };
    }
    if (pi <= 1.4) {
      return {
        value: pi,
        category: "warning",
        label: "Gi\u1EA3m t\u01B0\u1EDBi m\xE1u, c\u1EA3nh b\xE1o s\u1ED1c (PI \u2264 1,4)",
        action: "C\u1EA3nh b\xE1o ti\u1EC1n s\u1ED1c. Theo d\xF5i s\xE1t \u0111\u1ED9 \u1EA5m chi, CRT, m\u1EA1ch, HA v\xE0 Hct m\u1ED7i 1\u20132 gi\u1EDD; \u0111\xE1nh gi\xE1 \u0111\xE1p \u1EE9ng b\xF9 d\u1ECBch (PI t\u0103ng \u2265 10% sau test d\u1ECBch/PLR)."
      };
    }
    return {
      value: pi,
      category: "normal",
      label: "B\xECnh th\u01B0\u1EDDng (PI > 1,4)",
      action: "T\u01B0\u1EDBi m\xE1u ngo\u1EA1i bi\xEAn t\u1ED1t (b\xECnh th\u01B0\u1EDDng tr\u1EBB em 1,5\u20134,5%; ng\u01B0\u1EDDi l\u1EDBn 2\u201310%). Ti\u1EBFp t\u1EE5c theo d\xF5i \u0111\u1ECBnh k\u1EF3 k\u1EBFt h\u1EE3p l\xE2m s\xE0ng."
    };
  }
  function interpretPocusIvc(status = "unknown") {
    switch (status) {
      case "collapsed":
        return {
          status: "collapsed",
          label: "POCUS IVC: Thi\u1EBFu d\u1ECBch n\u1ED9i m\u1EA1ch",
          criteriaAdult: "\u0110\u01B0\u1EDDng k\xEDnh IVC < 1,5 cm (IVC/\u0110MC b\u1EE5ng < 1)",
          criteriaChild: "T\u1EF7 l\u1EC7 IVC/\u0110MC b\u1EE5ng < 0,8",
          collapsibility: "Ch\u1EC9 s\u1ED1 x\u1EB9p > 50% (IVC nh\u1ECF, x\u1EB9p g\u1EA7n ho\xE0n to\xE0n c\u1EA3 2 th\xEC h\xF4 h\u1EA5p)",
          action: "B\xF9 d\u1ECBch nhanh RL/NaCl 0,9% ho\u1EB7c Cao ph\xE2n t\u1EED theo ph\xE1c \u0111\u1ED3; n\u1EBFu th\u1EA5t b\u1EA1i b\xF9 d\u1ECBch xem x\xE9t Albumin 10%."
        };
      case "normal":
        return {
          status: "normal",
          label: "POCUS IVC: Th\u1EC3 t\xEDch tu\u1EA7n ho\xE0n b\xECnh th\u01B0\u1EDDng",
          criteriaAdult: "\u0110\u01B0\u1EDDng k\xEDnh IVC 1,5 \u2013 2,1 cm (IVC/\u0110MC b\u1EE5ng 1 \u2013 1,5)",
          criteriaChild: "T\u1EF7 l\u1EC7 IVC/\u0110MC b\u1EE5ng 0,8 \u2013 1,2",
          collapsibility: "Ch\u1EC9 s\u1ED1 x\u1EB9p 20% \u2013 50%",
          action: "Truy\u1EC1n d\u1ECBch duy tr\xEC theo b\u1EADc gi\u1EA3m ho\u1EB7c xem x\xE9t ng\u01B0ng d\u1ECBch n\u1EBFu l\xE2m s\xE0ng \u1ED5n \u0111\u1ECBnh. N\u1EBFu c\xF2n nghi thi\u1EBFu d\u1ECBch l\xE0m PLR / Test CPT 5 ml/kg/30ph."
        };
      case "distended":
        return {
          status: "distended",
          label: "POCUS IVC: D\u01B0 d\u1ECBch / Qu\xE1 t\u1EA3i tu\u1EA7n ho\xE0n",
          criteriaAdult: "\u0110\u01B0\u1EDDng k\xEDnh IVC > 2,1 cm (IVC/\u0110MC b\u1EE5ng > 1,5)",
          criteriaChild: "T\u1EF7 l\u1EC7 IVC/\u0110MC b\u1EE5ng > 1,2",
          collapsibility: "Ch\u1EC9 s\u1ED1 x\u1EB9p < 20% (IVC c\u0103ng ph\u1ED3ng c\u1EA3 2 th\xEC h\xF4 h\u1EA5p)",
          action: "NG\u01AFNG D\u1ECACH ngay l\u1EADp t\u1EE9c. N\u1EBFu c\xF2n s\u1ED1c d\xF9ng Adrenalin/Noradrenalin; n\u1EBFu ph\xF9 ph\u1ED5i d\xF9ng Dobutamin 5\u201310 \xB5g/kg/ph\xFAt v\xE0 Furosemid 0,5\u20131 mg/kg TM ch\u1EADm."
        };
      default:
        return {
          status: "unknown",
          label: "Ch\u01B0a kh\u1EA3o s\xE1t POCUS IVC",
          criteriaAdult: "B\xECnh th\u01B0\u1EDDng: 1,5\u20132,1 cm (IVC/Ao 1\u20131,5)",
          criteriaChild: "B\xECnh th\u01B0\u1EDDng: IVC/Ao 0,8\u20131,2",
          collapsibility: "B\xECnh th\u01B0\u1EDDng: x\u1EB9p 20%\u201350%",
          action: "Khuy\u1EBFn c\xE1o th\u1EF1c hi\u1EC7n si\xEAu \xE2m POCUS IVC, ph\u1ED5i (B-line), tim v\xE0 d\u1ECBch \u1ED5 b\u1EE5ng (Ph\u1EE5 l\u1EE5c 13) \u0111\u1EB7c bi\u1EC7t \u1EDF tr\u1EBB nh\u0169 nhi, b\xE9o ph\xEC, ng\u01B0\u1EDDi cao tu\u1ED5i ho\u1EB7c s\u1ED1c k\xE9o d\xE0i."
        };
    }
  }
  function calculateWeightAdjustment(ageYears, gender, actualWeightKg, heightCm, isPregnant3rdTrimester) {
    const isAdult = ageYears >= 16;
    const stdWeight = getCDCStandardWeight(Math.min(16, ageYears), gender);
    if (isPregnant3rdTrimester && gender === "female") {
      const effectiveHeight = heightCm && heightCm >= 100 ? heightCm : 155;
      const ibwRaw = 45.5 + 0.91 * (effectiveHeight - 152.4);
      const ibw = Math.round(ibwRaw * 10) / 10;
      const adjBwRaw = ibwRaw + 0.4 * (actualWeightKg - ibwRaw);
      const adjBw = Math.round(adjBwRaw * 10) / 10;
      const adjustedWeightKg2 = Math.max(ibw, Math.min(actualWeightKg, adjBw));
      const tableRounded = Math.round(adjustedWeightKg2);
      return {
        actualWeightKg,
        standardWeightKg: ibw,
        isObese: true,
        ratioToStandard: Math.round(actualWeightKg / ibw * 100) / 100,
        adjustedWeightKg: adjustedWeightKg2,
        idealWeightKg: ibw,
        isAdultMethod: true,
        tableRoundedWeightKg: tableRounded,
        formulaNote: `PNCT 3 th\xE1ng cu\u1ED1i (M\u1EE5c 5.4.2 Q\u0110 3848/BYT 2026): D\xF9ng CN hi\u1EC7u ch\u1EC9nh t\u1EEB CN th\u1EF1c l\xFAc nh\u1EADp vi\u1EC7n (${actualWeightKg} kg) \u279C CN hi\u1EC7u ch\u1EC9nh = ${adjustedWeightKg2} kg (IBW = ${ibw} kg).`,
        warningText: `Ph\u1EE5 n\u1EEF mang thai 3 th\xE1ng cu\u1ED1i: B\u1EAFt bu\u1ED9c d\xF9ng C\xE2n n\u1EB7ng hi\u1EC7u ch\u1EC9nh ${adjustedWeightKg2} kg (t\xEDnh t\u1EEB CN th\u1EF1c l\xFAc nh\u1EADp vi\u1EC7n) \u0111\u1EC3 ch\u1ED1ng s\u1ED1c, theo d\xF5i s\xE1t tim thai v\xE0 h\u1ED9i ch\u1EA9n S\u1EA3n khoa.`
      };
    }
    if (isAdult) {
      if (heightCm && heightCm >= 100) {
        const heightM = heightCm / 100;
        const bmi = Math.round(actualWeightKg / (heightM * heightM) * 10) / 10;
        const isBmiOverweight = bmi >= 25;
        const ibwRaw = gender === "male" ? 50 + 0.91 * (heightCm - 152.4) : 45.5 + 0.91 * (heightCm - 152.4);
        const ibw = Math.round(ibwRaw * 10) / 10;
        if (!isBmiOverweight) {
          return {
            actualWeightKg,
            standardWeightKg: ibw,
            isObese: false,
            ratioToStandard: Math.round(actualWeightKg / ibw * 100) / 100,
            adjustedWeightKg: actualWeightKg,
            bmi,
            idealWeightKg: ibw,
            isAdultMethod: true,
            tableRoundedWeightKg: actualWeightKg,
            formulaNote: `Ng\u01B0\u1EDDi l\u1EDBn BMI = ${bmi} kg/m\xB2 (< 25): S\u1EED d\u1EE5ng c\xE2n n\u1EB7ng th\u1EF1c t\u1EBF ${actualWeightKg} kg theo Ph\u1EE5 l\u1EE5c 11 Q\u0110 3848/BYT (2026).`
          };
        } else {
          const adjBwRaw = ibwRaw + 0.4 * (actualWeightKg - ibwRaw);
          const adjBw = Math.round(adjBwRaw * 10) / 10;
          const tableRounded = Math.round(Math.round(adjBwRaw * 10) / 10);
          const adjustedWeightKg2 = Math.max(ibw, Math.min(actualWeightKg, adjBw));
          return {
            actualWeightKg,
            standardWeightKg: ibw,
            isObese: true,
            ratioToStandard: Math.round(actualWeightKg / ibw * 100) / 100,
            adjustedWeightKg: adjustedWeightKg2,
            bmi,
            idealWeightKg: ibw,
            isAdultMethod: true,
            tableRoundedWeightKg: tableRounded,
            formulaNote: `Ng\u01B0\u1EDDi l\u1EDBn BMI = ${bmi} kg/m\xB2 (\u2265 25: Th\u1EEBa c\xE2n/B\xE9o ph\xEC) \u279C CN hi\u1EC7u ch\u1EC9nh Ph\u1EE5 l\u1EE5c 11 Q\u0110 3848/BYT: IBW = ${ibw} kg; CN hi\u1EC7u ch\u1EC9nh = ${adjustedWeightKg2} kg (B\u1EA3ng tra l\xE0m tr\xF2n: ${tableRounded} kg).`,
            warningText: `Ng\u01B0\u1EDDi th\u1EEBa c\xE2n/b\xE9o ph\xEC (BMI ${bmi} kg/m\xB2 \u2265 25): D\xF9ng CN hi\u1EC7u ch\u1EC9nh ${adjustedWeightKg2} kg cho d\u1ECBch truy\u1EC1n, thu\u1ED1c, ch\u1EBF ph\u1EA9m m\xE1u v\xE0 t\xEDnh n\u01B0\u1EDBc ti\u1EC3u. \u0110\xE1nh gi\xE1 l\u1EA1i sau gi\u1EDD \u0111\u1EA7u b\u1EB1ng POCUS IVC ho\u1EB7c CVP (M\u1EE5c 5.6 & Ph\u1EE5 l\u1EE5c 11).`
          };
        }
      } else {
        return {
          actualWeightKg,
          standardWeightKg: stdWeight,
          isObese: false,
          ratioToStandard: Math.round(actualWeightKg / stdWeight * 100) / 100,
          adjustedWeightKg: actualWeightKg,
          formulaNote: `Ng\u01B0\u1EDDi l\u1EDBn (\u2265 16T): Ch\u01B0a nh\u1EADp chi\u1EC1u cao \u0111\u1EC3 t\xEDnh BMI. T\u1EA1m d\xF9ng c\xE2n n\u1EB7ng th\u1EF1c ${actualWeightKg} kg (nh\u1EADp chi\u1EC1u cao \u0111\u1EC3 t\xEDnh CN hi\u1EC7u ch\u1EC9nh theo Ph\u1EE5 l\u1EE5c 11).`,
          warningText: "Khuy\u1EBFn c\xE1o nh\u1EADp Chi\u1EC1u cao (cm) cho ng\u01B0\u1EDDi l\u1EDBn \u0111\u1EC3 x\xE1c \u0111\u1ECBnh BMI v\xE0 c\xE2n n\u1EB7ng hi\u1EC7u ch\u1EC9nh theo Ph\u1EE5 l\u1EE5c 11 Q\u0110 3848/BYT.",
          isAdultMethod: true,
          tableRoundedWeightKg: actualWeightKg
        };
      }
    }
    const ratio = actualWeightKg / stdWeight;
    const isObese = ratio > 1.2;
    let adjustedWeightKg = actualWeightKg;
    let formulaNote = `Tr\u1EBB em: C\xE2n n\u1EB7ng th\u1EF1c ${actualWeightKg} kg (${Math.round(ratio * 100)}% so v\u1EDBi chu\u1EA9n tu\u1ED5i CDC 2014: ${stdWeight} kg).`;
    let warningText = void 0;
    if (isObese) {
      adjustedWeightKg = stdWeight;
      formulaNote = `Tr\u1EBB th\u1EEBa c\xE2n/b\xE9o ph\xEC (${Math.round(ratio * 100)}% chu\u1EA9n tu\u1ED5i): D\xF9ng C\xE2n n\u1EB7ng hi\u1EC7u ch\u1EC9nh CDC 2014 = ${stdWeight} kg (Ph\u1EE5 l\u1EE5c 11 Q\u0110 3848/BYT 2026).`;
      warningText = `Tr\u1EBB th\u1EEBa c\xE2n/b\xE9o ph\xEC (${actualWeightKg} kg = ${Math.round(ratio * 100)}% chu\u1EA9n CDC 2014 ${stdWeight} kg): D\xF9ng CN hi\u1EC7u ch\u1EC9nh ${stdWeight} kg cho d\u1ECBch truy\u1EC1n, thu\u1ED1c, ch\u1EBF ph\u1EA9m m\xE1u v\xE0 t\xEDnh n\u01B0\u1EDBc ti\u1EC3u. \u0110\xE1nh gi\xE1 l\u1EA1i sau gi\u1EDD \u0111\u1EA7u b\u1EB1ng POCUS IVC ho\u1EB7c CVP (Ph\u1EE5 l\u1EE5c 11).`;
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
  function addHoursToTime(startTimeStr, hoursToAdd) {
    const [hStr, mStr] = startTimeStr.split(":");
    let totalMinutes = parseInt(hStr || "8", 10) * 60 + parseInt(mStr || "0", 10) + Math.round(hoursToAdd * 60);
    totalMinutes = (totalMinutes % (24 * 60) + 24 * 60) % (24 * 60);
    const newH = Math.floor(totalMinutes / 60);
    const newM = totalMinutes % 60;
    return `${newH.toString().padStart(2, "0")}:${newM.toString().padStart(2, "0")}`;
  }
  function calculateOutpatientOralPlan(patient, effectiveWeightKg) {
    const isAdult = patient.ageYears >= 16;
    const w = effectiveWeightKg;
    let basicNeedMlDay = 2500;
    if (!isAdult) {
      if (w < 10) {
        basicNeedMlDay = Math.round(100 * w);
      } else if (w <= 20) {
        basicNeedMlDay = Math.round(1e3 + 50 * (w - 10));
      } else {
        basicNeedMlDay = Math.round(1500 + 20 * (w - 20));
      }
    } else {
      basicNeedMlDay = 2500;
    }
    const warningSignOralMlDay = Math.round(basicNeedMlDay * 1.5);
    const paracetamolSingleMinMg = isAdult ? 500 : Math.round(10 * w);
    const paracetamolSingleMaxMg = isAdult ? 1e3 : Math.min(1e3, Math.round(15 * w));
    const paracetamolMaxDailyMg = isAdult ? 4e3 : Math.min(4e3, Math.round(60 * w));
    const isLiverImpaired = !!(patient.liverEnzymesAST_ALT && patient.liverEnzymesAST_ALT >= 400);
    const admissionTriggers = [];
    if (patient.ageYears <= 1) admissionTriggers.push("Tr\u1EBB s\u01A1 sinh / nh\u0169 nhi (\u2264 12 th\xE1ng)");
    if (patient.ageYears >= 60) admissionTriggers.push("Ng\u01B0\u1EDDi cao tu\u1ED5i (\u2265 60 tu\u1ED5i)");
    if (patient.isPregnant3rdTrimester) admissionTriggers.push("Ph\u1EE5 n\u1EEF c\xF3 thai");
    if (patient.comorbidities?.diabetes) admissionTriggers.push("B\u1EC7nh n\u1EC1n \u0110\xE1i th\xE1o \u0111\u01B0\u1EDDng");
    if (patient.comorbidities?.heartDisease) admissionTriggers.push("B\u1EC7nh tim m\u1EA1ch m\u1EA1n t\xEDnh");
    if (patient.comorbidities?.ckd) admissionTriggers.push("B\u1EC7nh th\u1EADn m\u1EA1n (CKD)");
    if (patient.comorbidities?.thalassemia) admissionTriggers.push("B\u1EC7nh thi\u1EBFu m\xE1u tan m\xE1u");
    return {
      basicNeedMlDay,
      warningSignOralMlDay,
      paracetamolSingleMinMg,
      paracetamolSingleMaxMg,
      paracetamolMaxDailyMg,
      oralSummary: isAdult ? `Ng\u01B0\u1EDDi l\u1EDBn ngo\u1EA1i tr\xFA: t\u1ED1i thi\u1EC3u 2.000 \u2013 2.500 ml/24 gi\u1EDD (DHCB \u0111\u01B0\u1EDDng u\u1ED1ng ~1,5 \xD7 NCCB \u2248 ${warningSignOralMlDay.toLocaleString("vi-VN")} ml/24h). Khuy\u1EBFn kh\xEDch Oresol \xE1p l\u1EF1c th\u1EA9m th\u1EA5u th\u1EA5p, n\u01B0\u1EDBc d\u1EEBa, cam, chanh; tr\xE1nh \u0111\u1ED3 u\u1ED1ng m\xE0u \u0111\u1ECF/n\xE2u.` : `Tr\u1EBB em (${w} kg): Nhu c\u1EA7u c\u01A1 b\u1EA3n (NCCB) = ${basicNeedMlDay.toLocaleString("vi-VN")} ml/24 gi\u1EDD; DHCB \u0111\u01B0\u1EDDng u\u1ED1ng (~1,5 \xD7 NCCB) \u2248 ${warningSignOralMlDay.toLocaleString("vi-VN")} ml/24 gi\u1EDD. Chia nhi\u1EC1u l\u1EA7n, u\u1ED1ng Oresol \xE1p l\u1EF1c th\u1EA9m th\u1EA5u th\u1EA5p; tr\xE1nh th\u1EF1c ph\u1EA9m m\xE0u n\xE2u/\u0111\u1ECF.`,
      paracetamolNote: isLiverImpaired ? `CH\xDA \xDD: Men gan AST/ALT ${patient.liverEnzymesAST_ALT} U/L (\u2265 400 U/L) \u2192 TR\xC1NH D\xD9NG Paracetamol (M\u1EE5c 4.6.3); h\u1EA1 s\u1ED1t b\u1EB1ng lau m\xE1t n\u01B0\u1EDBc \u1EA5m v\xE0 n\u1EDBi l\u1ECFng qu\u1EA7n \xE1o.` : `Ch\u1EC9 d\xF9ng Paracetamol \u0111\u01A1n ch\u1EA5t khi s\u1ED1t \u2265 38,5\xB0C: ${paracetamolSingleMinMg} \u2013 ${paracetamolSingleMaxMg} mg/l\u1EA7n m\u1ED7i 4\u20136 gi\u1EDD (t\u1ED1i \u0111a ${paracetamolMaxDailyMg} mg/24 gi\u1EDD). Tuy\u1EC7t \u0111\u1ED1i KH\xD4NG d\xF9ng Aspirin, Ibuprofen, Diclofenac, NSAIDs hay Corticoid.`,
      admissionTriggers
    };
  }
  function evaluateSpecialPopulations(patient, weightResult) {
    const directives = [];
    if (patient.ageYears <= 1) {
      directives.push({
        id: "sp_infant",
        title: "S\u01A1 sinh & Nh\u0169 nhi (\u2264 12 th\xE1ng tu\u1ED5i)",
        badge: "M\u1EE5c 5.1",
        level: "danger",
        summary: "Nguy c\u01A1 ph\xE1t hi\u1EC7n s\u1ED1c mu\u1ED9n, Hct n\u1EC1n th\u1EA5p sinh l\xFD (30\u201335%), d\u1EC5 d\u01B0 d\u1ECBch v\xE0 kh\xF3 \u0111o CVP.",
        keyActions: [
          "B\u1EAFt bu\u1ED9c nh\u1EADp vi\u1EC7n theo d\xF5i s\xE1t; \u0111\xE1nh gi\xE1 m\u1EA1ch c\xE1nh tay khi ki\u1EC3m tra m\u1EA1ch trung t\xE2m.",
          "L\u01B0u \xFD Hct b\xECnh th\u01B0\u1EDDng ch\u1EC9 30\u201335% do thi\u1EBFu m\xE1u sinh l\xFD (kh\xF4ng \u0111\u1EE3i Hct > 40% m\u1EDBi ngh\u0129 c\xF4 \u0111\u1EB7c m\xE1u).",
          "\u01AFu ti\xEAn si\xEAu \xE2m POCUS IVC thay th\u1EBF \u0111o CVP; ki\u1EC3m so\xE1t ch\u1EB7t t\u1ED1c \u0111\u1ED9 d\u1ECBch \u0111\u1EC3 ph\xF2ng suy h\xF4 h\u1EA5p."
        ],
        sectionRef: "M\u1EE5c 5.1 \u2014 Q\u0110 3848/Q\u0110-BYT (2026)"
      });
    }
    if (patient.ageYears >= 60) {
      directives.push({
        id: "sp_elderly",
        title: "Ng\u01B0\u1EDDi cao tu\u1ED5i (\u2265 60 tu\u1ED5i)",
        badge: "M\u1EE5c 5.3",
        level: "danger",
        summary: "T\u1EF7 l\u1EC7 nh\u1EADp vi\u1EC7n v\xE0 t\u1EED vong cao g\u1EA5p 3\u20135 l\u1EA7n; tri\u1EC7u ch\u1EE9ng kh\xF4ng \u0111i\u1EC3n h\xECnh v\xE0 nh\u1ECBp tim kh\xF4ng t\u0103ng b\xF9 tr\u1EEB khi t\u1EE5t HA.",
        keyActions: [
          "Ch\u1EC9 \u0111\u1ECBnh nh\u1EADp vi\u1EC7n s\u1EDBm k\u1EC3 c\u1EA3 khi ch\u01B0a c\xF3 DHCB; h\u1ED9i ch\u1EA9n \u0111a chuy\xEAn khoa s\u1EDBm.",
          "NG\u01AFNG ngay to\xE0n b\u1ED9 NSAID, Aspirin, Clopidogrel khi nghi SXHD; ch\u1EC9 d\xF9ng Paracetamol h\u1EA1 s\u1ED1t.",
          "D\u1EC5 qu\xE1 t\u1EA3i d\u1ECBch: theo d\xF5i SpO2, ran ph\u1ED5i, t\u0129nh m\u1EA1ch c\u1ED5 m\u1ED7i 2\u20134 gi\u1EDD; x\xE9t nghi\u1EC7m \u0111i\u1EC7n gi\u1EA3i, ur\xEA, creatinin h\xE0ng ng\xE0y v\xE0 ch\u1EC9nh li\u1EC1u thu\u1ED1c theo eGFR."
        ],
        sectionRef: "M\u1EE5c 5.3 \u2014 Q\u0110 3848/Q\u0110-BYT (2026)"
      });
    }
    if (patient.isPregnant3rdTrimester && patient.gender === "female") {
      directives.push({
        id: "sp_pregnant",
        title: "Ph\u1EE5 n\u1EEF mang thai (3 th\xE1ng cu\u1ED1i)",
        badge: "M\u1EE5c 5.4",
        level: "danger",
        summary: "Hct sinh l\xFD th\u1EA5p (28\u201340%); d\xF9ng CN hi\u1EC7u ch\u1EC9nh t\u1EEB CN th\u1EF1c l\xFAc nh\u1EADp vi\u1EC7n; nguy c\u01A1 xu\u1EA5t huy\u1EBFt n\u1EB7ng khi chuy\u1EC3n d\u1EA1 N3\u2013N6.",
        keyActions: [
          "Nh\u1EADp BV S\u1EA3n / S\u1EA3n Nhi / \u0110a khoa v\xE0 h\u1ED9i ch\u1EA9n S\u1EA3n khoa; theo d\xF5i s\xE1t tim thai, ph\xE2n bi\u1EC7t v\u1EDBi h\u1ED9i ch\u1EE9ng HELLP v\xE0 gan tho\xE1i h\xF3a m\u1EE1 c\u1EA5p.",
          "SXHD kh\xF4ng ph\u1EA3i l\xFD do ch\u1EA5m d\u1EE9t thai k\u1EF3; tr\xE1nh kh\u1EDFi ph\xE1t chuy\u1EC3n d\u1EA1/m\u1ED5 l\u1EA5y thai trong N3\u2013N6 (ch\u1EC9 ch\u1EA5m d\u1EE9t b\u1EAFt bu\u1ED9c \u2264 N3 khi TC \u2265 130 G/L).",
          "N\u1EBFu chuy\u1EC3n d\u1EA1: truy\u1EC1n ti\u1EC3u c\u1EA7u trong v\xF2ng 6 gi\u1EDD tr\u01B0\u1EDBc sinh, duy tr\xEC TC > 50 G/L (sinh th\u01B0\u1EDDng) v\xE0 > 75 G/L (m\u1ED5 l\u1EA5y thai); m\u1EE5c ti\xEAu Hct \u2265 35% khi XH n\u1EB7ng."
        ],
        sectionRef: "M\u1EE5c 5.4 \u2014 Q\u0110 3848/Q\u0110-BYT (2026)"
      });
    }
    if (patient.comorbidities?.thalassemia) {
      directives.push({
        id: "sp_thalassemia",
        title: "B\u1EC7nh thi\u1EBFu m\xE1u tan m\xE1u (Thalassemia / G6PD)",
        badge: "M\u1EE5c 5.5",
        level: "danger",
        summary: "Hct n\u1EC1n th\u1EA5p (c\xF4 \u0111\u1EB7c m\xE1u khi t\u0103ng 20% so v\u1EDBi n\u1EC1n), t\u1ED5n th\u01B0\u01A1ng gan/c\u01A1 tim nhi\u1EC1u h\u01A1n v\xE0 s\u1ED1c th\u01B0\u1EDDng n\u1EB7ng.",
        keyActions: [
          "Ch\u1ECDn d\u1ECBch ban \u0111\u1EA7u l\xE0 NaCl 0,9% ho\u1EB7c Ringer acetat (th\u01B0\u1EDDng c\xF3 t\u1ED5n th\u01B0\u01A1ng gan k\xE8m theo).",
          "Truy\u1EC1n m\xE1u s\u1EDBm: duy tr\xEC Hct 25\u201330% (SXHD/DHCB) v\xE0 truy\u1EC1n m\xE1u s\u1EDBm khi Hct < 30% sau ch\u1ED1ng s\u1ED1c.",
          "Tr\u01B0\u1EDDng h\u1EE3p s\u1ED1c n\u1EB7ng: t\u1ED1c \u0111\u1ED9 \u0111\u1EA7u 15\u201320 ml/kg/15\u201330 ph\xFAt k\xE8m theo d\xF5i s\xE1t qu\xE1 t\u1EA3i, suy h\xF4 h\u1EA5p, POCUS IVC v\xE0 men tim."
        ],
        sectionRef: "M\u1EE5c 5.5 \u2014 Q\u0110 3848/Q\u0110-BYT (2026)"
      });
    }
    if (weightResult.isObese && !patient.isPregnant3rdTrimester) {
      directives.push({
        id: "sp_obese",
        title: "Th\u1EEBa c\xE2n / B\xE9o ph\xEC (Ph\u1EE5 l\u1EE5c 11)",
        badge: "M\u1EE5c 5.6",
        level: "warning",
        summary: `\u0110ang \xE1p d\u1EE5ng C\xE2n n\u1EB7ng hi\u1EC7u ch\u1EC9nh ${weightResult.adjustedWeightKg} kg (thay v\xEC ${weightResult.actualWeightKg} kg) cho d\u1ECBch truy\u1EC1n, thu\u1ED1c, ch\u1EBF ph\u1EA9m m\xE1u v\xE0 t\xEDnh n\u01B0\u1EDBc ti\u1EC3u.`,
        keyActions: [
          "\u0110\u1EB7t sonde ti\u1EC3u s\u1EDBm v\xE0 t\xEDnh l\u01B0u l\u01B0\u1EE3ng n\u01B0\u1EDBc ti\u1EC3u theo c\xE2n n\u1EB7ng hi\u1EC7u ch\u1EC9nh.",
          "S\u1EED d\u1EE5ng POCUS \u0111\xE1nh gi\xE1 d\u1ECBch \u1ED5 b\u1EE5ng/m\xE0ng ph\u1ED5i, ch\u1EE9c n\u0103ng tim v\xE0 bi\u1EBFn thi\xEAn IVC ngay sau gi\u1EDD \u0111\u1EA7u; c\xE2n nh\u1EAFc \u0111\u1EB7t CVP.",
          "Xem x\xE9t CPT ho\u1EB7c Albumin s\u1EDBm n\u1EBFu ph\u1EA3i truy\u1EC1n \u0111i\u1EC7n gi\u1EA3i t\u1ED1c \u0111\u1ED9 cao ho\u1EB7c k\xE9m \u0111\xE1p \u1EE9ng; h\u1ED7 tr\u1EE3 h\xF4 h\u1EA5p s\u1EDBm."
        ],
        sectionRef: "M\u1EE5c 5.6 & Ph\u1EE5 l\u1EE5c 11 \u2014 Q\u0110 3848/Q\u0110-BYT (2026)"
      });
    }
    if (patient.comorbidities?.diabetes) {
      directives.push({
        id: "sp_diabetes",
        title: "B\u1EC7nh n\u1EC1n \u0110\xE1i th\xE1o \u0111\u01B0\u1EDDng (\u0110T\u0110)",
        badge: "M\u1EE5c 5.7.1",
        level: "warning",
        summary: "Nguy c\u01A1 SXHD n\u1EB7ng t\u0103ng 2\u20134 l\u1EA7n; d\u1EC5 r\u1ED1i lo\u1EA1n \u0111\u01B0\u1EDDng huy\u1EBFt n\u1EB7ng v\xE0 nhi\u1EC5m toan ceton (DKA) \u0111\u1ED3ng th\u1EDDi.",
        keyActions: [
          "T\u1EA0M NG\u01AFNG Metformin (nguy c\u01A1 toan lactic) v\xE0 thu\u1ED1c \u1EE9c ch\u1EBF SGLT2 (nguy c\u01A1 DKA \u0111\u01B0\u1EDDng huy\u1EBFt b\xECnh th\u01B0\u1EDDng) ngay khi nh\u1EADp vi\u1EC7n.",
          "Chuy\u1EC3n Insulin \u0111i\u1EC1u ch\u1EC9nh theo \u0111\u01B0\u1EDDng huy\u1EBFt th\u1EF1c t\u1EBF; m\u1EE5c ti\xEAu ICU 140\u2013180 mg/dL (7,8\u201310 mmol/L; ADA 2025), ngo\xE0i ICU 140\u2013200 mg/dL.",
          "B\xF9 d\u1ECBch: \u01AFu ti\xEAn Ringer lactat h\u01A1n NaCl 0,9% (tr\u1EEB khi t\u1ED5n th\u01B0\u01A1ng gan); TR\xC1NH Dextrose 5% tr\u1EEB khi h\u1EA1 \u0111\u01B0\u1EDDng huy\u1EBFt; theo d\xF5i \u0111\u01B0\u1EDDng huy\u1EBFt m\u1ED7i 1\u20132h n\u1EBFu DKA."
        ],
        sectionRef: "M\u1EE5c 5.7.1 \u2014 Q\u0110 3848/Q\u0110-BYT (2026)"
      });
    }
    if (patient.comorbidities?.heartDisease) {
      directives.push({
        id: "sp_heart",
        title: "B\u1EC7nh tim m\u1EA1ch m\u1EA1n t\xEDnh / Suy tim",
        badge: "M\u1EE5c 5.7.2",
        level: "danger",
        summary: "Ch\u1EB9n beta che l\u1EA5p m\u1EA1ch nhanh b\xF9 tr\u1EEB; d\u1EC5 ph\xF9 ph\u1ED5i c\u1EA5p khi b\xF9 d\u1ECBch v\xE0 giai \u0111o\u1EA1n t\xE1i h\u1EA5p thu.",
        keyActions: [
          "B\xF9 d\u1ECBch m\u1EE5c ti\xEAu ch\u1EB7t ch\u1EBD: d\xF9ng nghi\u1EC7m ph\xE1p n\xE2ng ch\xE2n th\u1EE5 \u0111\u1ED9ng (PLR) ho\u1EB7c test d\u1ECBch ~5 ml/kg, \u0111\xE1nh gi\xE1 l\u1EA1i m\u1ED7i 15\u201330 ph\xFAt d\u01B0\u1EDBi h\u01B0\u1EDBng d\u1EABn POCUS IVC.",
          "Xem x\xE9t Dobutamin n\u1EBFu s\u1ED1c k\xE8m EF gi\u1EA3m n\u1EB7ng (< 30%); tr\xE1nh d\xF9ng Noradrenalin \u0111\u01A1n thu\u1EA7n.",
          "L\u01B0u \xFD Aspirin/Clopidogrel t\u0103ng xu\u1EA5t huy\u1EBFt; Spironolacton/ARNI g\xE2y t\u0103ng K+ n\u1EBFu k\xE8m AKI; BNP/NT-proBNP t\u0103ng n\u1EC1n n\xEAn kh\xF3 \u0111\xE1nh gi\xE1 qu\xE1 t\u1EA3i c\u1EA5p."
        ],
        sectionRef: "M\u1EE5c 5.7.2 \u2014 Q\u0110 3848/Q\u0110-BYT (2026)"
      });
    }
    if (patient.comorbidities?.ckd) {
      directives.push({
        id: "sp_ckd",
        title: "B\u1EC7nh th\u1EADn m\u1EA1n (CKD)",
        badge: "M\u1EE5c 5.7.3",
        level: "danger",
        summary: "CKD 3\u20135 t\u0103ng nguy c\u01A1 AKI g\u1EA5p 3\u20135 l\u1EA7n; b\u1EAFt bu\u1ED9c gi\u1EDBi h\u1EA1n t\u1ED1c \u0111\u1ED9 b\xF9 d\u1ECBch t\u1ED1i \u0111a 5\u20137 ml/kg/gi\u1EDD.",
        keyActions: [
          "B\xF9 d\u1ECBch th\u1EADn tr\u1ECDng: T\u1ED0I \u0110A 5\u20137 ml/kg/gi\u1EDD (gi\u1EA3m h\u01A1n n\u1EEFa n\u1EBFu CKD giai \u0111o\u1EA1n 4\u20135); c\xE2n b\u1EB1ng d\u1ECBch v\xE0o-ra ch\xEDnh x\xE1c; m\u1EE5c ti\xEAu n\u01B0\u1EDBc ti\u1EC3u 0,5\u20131 ml/kg/h.",
          "Ch\u1EC9nh li\u1EC1u m\u1ECDi thu\u1ED1c theo eGFR; tr\xE1nh thu\u1ED1c \u0111\u1ED9c th\u1EADn (Aminoglycosid, Amphotericin B, thu\u1ED1c c\u1EA3n quang) v\xE0 tr\xE1nh HES.",
          "L\u1ECDc m\xE1u c\u1EA5p khi t\u0103ng K+ kh\xE1ng tr\u1ECB, qu\xE1 t\u1EA3i kh\xE1ng l\u1EE3i ti\u1EC3u ho\u1EB7c h\u1ED9i ch\u1EE9ng ur\xEA m\xE1u n\u1EB7ng. BN l\u1ECDc m\xE1u \u0111\u1ECBnh k\u1EF3: tr\xE1nh Heparin khi ti\u1EC3u c\u1EA7u < 50 G/L."
        ],
        sectionRef: "M\u1EE5c 5.7.3 \u2014 Q\u0110 3848/Q\u0110-BYT (2026)"
      });
    }
    return directives;
  }
  function resolveCrystalloidFluid(patient) {
    const isLiverImpaired = !!(patient.liverEnzymesAST_ALT && patient.liverEnzymesAST_ALT >= 400 || patient.clinicalResponse === "liver_failure");
    const isThalassemia = !!patient.comorbidities?.thalassemia;
    if (isLiverImpaired) {
      const isNaCl = patient.preferredFluid === "nacl_09";
      return {
        id: isNaCl ? "nacl_09" : "ringer_acetate",
        name: isNaCl ? "Natri Clorid 0.9%" : "Ringer Acetate",
        isContraindicatedRL: true,
        reason: `T\u1ED5n th\u01B0\u01A1ng gan m\u1EE9c \u0111\u1ED9 trung b\xECnh/n\u1EB7ng (AST/ALT ${patient.liverEnzymesAST_ALT || "\u2265 400"} U/L): Tr\xE1nh d\xF9ng Ringer Lactat v\xE0 Paracetamol theo M\u1EE5c 4.6.3 Q\u0110 3848/BYT (2026). \u01AFu ti\xEAn Ringer Acetate ho\u1EB7c NaCl 0.9%.`
      };
    }
    if (isThalassemia && patient.preferredFluid === "auto") {
      return {
        id: "nacl_09",
        name: "Natri Clorid 0.9% (ho\u1EB7c Ringer Acetate)",
        isContraindicatedRL: true,
        reason: "Ng\u01B0\u1EDDi b\u1EC7nh thi\u1EBFu m\xE1u tan m\xE1u / Thalassemia (M\u1EE5c 5.5 Q\u0110 3848/BYT 2026): L\u1EF1a ch\u1ECDn ban \u0111\u1EA7u l\xE0 NaCl 0.9% ho\u1EB7c Ringer Acetate do th\u01B0\u1EDDng k\xE8m t\u1ED5n th\u01B0\u01A1ng gan."
      };
    }
    if (patient.preferredFluid === "ringer_acetate") {
      return { id: "ringer_acetate", name: "Ringer Acetate", isContraindicatedRL: false };
    }
    if (patient.preferredFluid === "nacl_09") {
      return { id: "nacl_09", name: "Natri Clorid 0.9%", isContraindicatedRL: false };
    }
    if (patient.comorbidities?.diabetes) {
      return {
        id: "ringer_lactate",
        name: "Ringer Lactate (\u01AFu ti\xEAn cho \u0110T\u0110)",
        isContraindicatedRL: false,
        reason: "M\u1EE5c 5.7.1 Q\u0110 3848/BYT (2026): \u1EDE ng\u01B0\u1EDDi b\u1EC7nh \u0110\xE1i th\xE1o \u0111\u01B0\u1EDDng, \u01B0u ti\xEAn Ringer Lactat h\u01A1n NaCl 0.9% v\xE0 tr\xE1nh Dextrose 5% tr\u1EEB khi h\u1EA1 \u0111\u01B0\u1EDDng huy\u1EBFt."
      };
    }
    return { id: "ringer_lactate", name: "Ringer Lactate", isContraindicatedRL: false };
  }
  function calculateFluidSchedule(patient, effectiveWeightKg, customDurations, customRates) {
    const ageGroup = classifyAgeGroup(patient.ageYears);
    const templates = DENGUE_FLUID_TEMPLATES[patient.severity][ageGroup];
    const fluidInfo = resolveCrystalloidFluid(patient);
    let currentClock = patient.startTime || "08:00";
    let carryingFluidMl = 0;
    let totalVolumeMl = 0;
    let totalDurationHours = 0;
    let currentBottleIdx = 0;
    let prevRemainingMl = 0;
    let prevBottleIdx = 0;
    const rows = [];
    templates.forEach((tpl, idx) => {
      const duration = customDurations?.[idx] !== void 0 ? customDurations[idx] : tpl.defaultDurationHours;
      const rate = customRates?.[idx] !== void 0 ? customRates[idx] : tpl.defaultRateMlKgH;
      const neededMl = Math.round(rate * effectiveWeightKg * duration);
      totalVolumeMl += neededMl;
      totalDurationHours += duration;
      const pumpRateMlH = Math.round(rate * effectiveWeightKg * 10) / 10;
      const vtbiMl = neededMl;
      const kvoRateMlH = pumpRateMlH > 10 ? 3 : 1;
      const isPediatric = ageGroup === "child";
      const dropsPerMin = isPediatric ? Math.round(pumpRateMlH) : Math.round(pumpRateMlH / 3);
      const endClock = addHoursToTime(currentClock, duration);
      const timeWindow = `${currentClock} - ${endClock} (${duration}h)`;
      const existingFluidMl = carryingFluidMl;
      const deficitMl = Math.max(0, neededMl - existingFluidMl);
      const bottlesToHang = Math.ceil(deficitMl / 500);
      const addedFluidMl = bottlesToHang * 500;
      const totalAtPoleMl = existingFluidMl + addedFluidMl;
      const remainingAfterStep = Math.max(0, totalAtPoleMl - neededMl);
      carryingFluidMl = remainingAfterStep;
      const newBottles = [];
      for (let b = 1; b <= bottlesToHang; b++) {
        newBottles.push(currentBottleIdx + b);
      }
      currentBottleIdx += bottlesToHang;
      let bottlePrefix = "";
      if (prevRemainingMl > 0 && bottlesToHang > 0) {
        bottlePrefix = `Chai ${prevBottleIdx} d\u01B0: ${prevRemainingMl} mL + Chai ${newBottles.join(", ")}`;
      } else if (prevRemainingMl > 0 && bottlesToHang === 0) {
        bottlePrefix = `Chai ${prevBottleIdx} d\u01B0: ${prevRemainingMl} mL`;
      } else if (bottlesToHang > 0) {
        bottlePrefix = `Chai ${newBottles.join(", ")}`;
      } else {
        bottlePrefix = "Duy tr\xEC \u0111\u01B0\u1EDDng truy\u1EC1n";
      }
      const isColloidStage = tpl.fluidKind === "colloid" || tpl.stageName.includes("Cao Ph\xE2n T\u1EED") || tpl.stageName.includes("CPT");
      const stageFluidName = isColloidStage ? "Cao Ph\xE2n T\u1EED (\u01AFu ti\xEAn Dextran 40 / 70 / Gelatin)" : fluidInfo.name;
      const contraNote = !isColloidStage && fluidInfo.isContraindicatedRL ? " - Tr\xE1nh RL" : "";
      const emrOrderText = isColloidStage ? `${bottlePrefix} Cao Ph\xE2n T\u1EED Dextran 40/70 (TTM) t\u1ED1c \u0111\u1ED9 ${pumpRateMlH} ml/h (VTBI ${neededMl} ml ~ ${rate} ml/kg/h x ${duration}h)` : `${bottlePrefix} ${fluidInfo.name} (TTM) t\u1ED1c \u0111\u1ED9 ${pumpRateMlH} ml/h (VTBI ${neededMl} ml ~ ${rate} ml/kg/h x ${duration}h${contraNote})`;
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
        bottleType: "500ml",
        totalAtPoleMl,
        monitoringNotes: tpl.notes,
        hctCheckRequired: tpl.hctCheckRequired,
        emrOrderText
      });
      currentClock = endClock;
    });
    return { rows, totalVolumeMl, totalDurationHours, fluidInfo };
  }
  function calculateColloidSchedule(patient, effectiveWeightKg, selectedColloid = "dextran40", customDurations, customRates) {
    const ageGroup = classifyAgeGroup(patient.ageYears);
    const isAdult = ageGroup === "adult";
    const templates = DENGUE_COLLOID_TEMPLATES[ageGroup];
    const meta = DENGUE_COLLOID_METADATA[selectedColloid] || DENGUE_COLLOID_METADATA.dextran40;
    let currentClock = patient.startTime || "08:00";
    let carryingFluidMl = 0;
    let cumulativeColloidMl = 0;
    let currentBottleIdx = 0;
    let prevRemainingMl = 0;
    let prevBottleIdx = 0;
    const safeLimitPerKg = isAdult ? 30 : 60;
    const safeLimitVolumeMl = Math.round(safeLimitPerKg * effectiveWeightKg);
    const rows = [];
    const fluidInfo = resolveCrystalloidFluid(patient);
    templates.forEach((tpl, idx) => {
      const duration = customDurations?.[idx] !== void 0 ? customDurations[idx] : tpl.defaultDurationHours;
      const rate = customRates?.[idx] !== void 0 ? customRates[idx] : tpl.defaultRateMlKgH;
      const stepVolumeMl = Math.round(rate * effectiveWeightKg * duration);
      if (tpl.fluidKind === "colloid") {
        cumulativeColloidMl += stepVolumeMl;
      }
      const cumulativeColloidMlPerKg = Math.round(cumulativeColloidMl / effectiveWeightKg * 10) / 10;
      const exceedsThreshold = cumulativeColloidMlPerKg >= safeLimitPerKg;
      const pumpRateMlH = Math.round(rate * effectiveWeightKg * 10) / 10;
      const vtbiMl = stepVolumeMl;
      const kvoRateMlH = pumpRateMlH > 10 ? 3 : 1;
      const isPediatric = ageGroup === "child";
      const dropsPerMin = isPediatric ? Math.round(pumpRateMlH) : Math.round(pumpRateMlH / 3);
      const endClock = addHoursToTime(currentClock, duration);
      const timeWindow = `${currentClock} - ${endClock} (${duration}h)`;
      const existingFluidMl = carryingFluidMl;
      const deficitMl = Math.max(0, stepVolumeMl - existingFluidMl);
      const bottlesToHang = Math.ceil(deficitMl / 500);
      const addedFluidMl = bottlesToHang * 500;
      const totalAtPoleMl = existingFluidMl + addedFluidMl;
      const remainingAfterStep = Math.max(0, totalAtPoleMl - stepVolumeMl);
      carryingFluidMl = remainingAfterStep;
      const newBottles = [];
      for (let b = 1; b <= bottlesToHang; b++) {
        newBottles.push(currentBottleIdx + b);
      }
      currentBottleIdx += bottlesToHang;
      let bottlePrefix = "";
      if (prevRemainingMl > 0 && bottlesToHang > 0) {
        bottlePrefix = `Chai ${prevBottleIdx} d\u01B0: ${prevRemainingMl} mL + Chai ${newBottles.join(", ")}`;
      } else if (prevRemainingMl > 0 && bottlesToHang === 0) {
        bottlePrefix = `Chai ${prevBottleIdx} d\u01B0: ${prevRemainingMl} mL`;
      } else if (bottlesToHang > 0) {
        bottlePrefix = `Chai ${newBottles.join(", ")}`;
      } else {
        bottlePrefix = "Duy tr\xEC \u0111\u01B0\u1EDDng truy\u1EC1n";
      }
      const crystalloidName = fluidInfo.isContraindicatedRL ? "Ringer Acetate / NaCl 0.9%" : "Ringer Lactate / NaCl 0.9%";
      const fluidLabel = tpl.fluidKind === "colloid" ? meta.shortName : fluidInfo.isContraindicatedRL ? "Ringer Acetate (\u0110i\u1EC7n gi\u1EA3i)" : "\u0110i\u1EC7n gi\u1EA3i";
      const emrOrderText = `${bottlePrefix} (TTM) t\u1ED1c \u0111\u1ED9 ${pumpRateMlH} ml/h (VTBI ${stepVolumeMl} ml ~ ${rate} ml/kg/h x ${duration}h - ${fluidLabel})`;
      prevRemainingMl = remainingAfterStep;
      prevBottleIdx = bottlesToHang > 0 ? currentBottleIdx : prevBottleIdx;
      rows.push({
        stepIndex: idx + 1,
        stageName: tpl.stageName,
        fluidKind: tpl.fluidKind,
        fluidName: tpl.fluidKind === "colloid" ? meta.shortName : crystalloidName,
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
    const totalColloidMlPerKg = Math.round(cumulativeColloidMl / effectiveWeightKg * 10) / 10;
    const isOverLimit = totalColloidMlPerKg >= safeLimitPerKg;
    const lowAlbumin = patient.serumAlbuminGDl !== void 0 && patient.serumAlbuminGDl <= 2.5;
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
  function evaluateVasopressorAlgorithm(profile, effectiveWeightKg, ageYears) {
    const isAdult = ageYears >= 16;
    const fluidTestMl = Math.round(5 * effectiveWeightKg);
    const tier = profile.cvpTier || (profile.cvpLevel === "high" ? "high" : "mid");
    if (tier === "low") {
      const cptMaxRate = isAdult ? 15 : 20;
      const albText = isAdult ? `Albumin 10\u201320% li\u1EC1u 1 g/kg (${Math.round(effectiveWeightKg)} g) truy\u1EC1n TM 4\u20136 gi\u1EDD` : `Albumin 10% (5\u201320 ml/kg/h; KH\xD4NG ph\u1ED1i h\u1EE3p c\xF9ng CPT)`;
      return {
        primaryDrug: "B\xF9 d\u1ECBch n\u1ED9i m\u1EA1ch (CPT ho\u1EB7c Albumin \u2014 Ch\u01B0a d\xF9ng v\u1EADn m\u1EA1ch \u0111\u01A1n thu\u1EA7n)",
        primaryDose: isAdult ? "CPT 10\u201315 ml/kg/h ho\u1EB7c Albumin 10\u201320% (1 g/kg)" : "CPT 10\u201320 ml/kg/h ho\u1EB7c Albumin 10%",
        primaryPumpRateMlH: `${Math.round(10 * effectiveWeightKg)} \u2013 ${Math.round(cptMaxRate * effectiveWeightKg)} ml/gi\u1EDD`,
        secondaryDrug: albText,
        fluidAction: `Ti\u1EBFp t\u1EE5c b\xF9 CPT 10\u2013${cptMaxRate} ml/kg/h HO\u1EB6C chuy\u1EC3n ${albText} n\u1EBFu Albumin \u2264 2,5 g/dL, ARDS ho\u1EB7c t\u1ED5ng CPT \u0111\xE3 cao (${isAdult ? "\u2265 20\u201330" : "\u2265 40\u201360"} ml/kg).`,
        clinicalRationale: "CVP < 10 cmH2O ho\u1EB7c si\xEAu \xE2m POCUS IVC nh\u1ECF v\xE0 x\u1EB9p > 50% c\u1EA3 2 th\xEC h\xF4 h\u1EA5p cho th\u1EA5y thi\u1EBFu h\u1EE5t th\u1EC3 t\xEDch tu\u1EA7n ho\xE0n th\u1EF1c s\u1EF1. C\u1EA7n ph\u1EE5c h\u1ED3i ti\u1EC1n t\u1EA3i tr\u01B0\u1EDBc b\u1EB1ng CPT ho\u1EB7c Albumin (Ph\u1EE5 l\u1EE5c 8 & 10 Q\u0110 3848/BYT 2026).",
        fluidTestMl,
        monitoringDirectives: [
          "Kh\xF4ng ph\u1ED1i h\u1EE3p Albumin 10% c\xF9ng l\xFAc v\u1EDBi dung d\u1ECBch Cao ph\xE2n t\u1EED (M\u1EE5c 3.4.1.3).",
          "\u0110\xE1nh gi\xE1 l\u1EA1i l\xE2m s\xE0ng, CRT/PI, Hct v\xE0 Albumin m\xE1u m\u1ED7i 4\u20136 gi\u1EDD.",
          "\u0110\u1EA3m b\u1EA3o \u0111\xE3 x\u1EED tr\xED \u0111\u1EA7y \u0111\u1EE7 g\xF3i ABCD (toan m\xE1u, xu\u1EA5t huy\u1EBFt, h\u1EA1 Ca++, h\u1EA1 \u0111\u01B0\u1EDDng huy\u1EBFt, h\u1EA1 Na+)."
        ]
      };
    }
    if (tier === "mid") {
      return {
        primaryDrug: "L\xE0m Nghi\u1EC7m ph\xE1p PLR ho\u1EB7c Test CPT 5 ml/kg/30 ph\xFAt",
        primaryDose: `Test CPT ${fluidTestMl} ml trong 30 ph\xFAt (ho\u1EB7c n\xE2ng ch\xE2n th\u1EE5 \u0111\u1ED9ng PLR)`,
        primaryPumpRateMlH: `${Math.round(10 * effectiveWeightKg)} ml/gi\u1EDD trong 30 ph\xFAt`,
        secondaryDrug: isAdult ? "N\u1EBFu \u0111\xE1p \u1EE9ng: CPT 10\u201315 ml/kg/h ho\u1EB7c Albumin 10\u201320%" : "N\u1EBFu \u0111\xE1p \u1EE9ng: ti\u1EBFp t\u1EE5c b\xF9 d\u1ECBch theo ph\xE1c \u0111\u1ED3",
        fluidAction: `Th\u1EF1c hi\u1EC7n PLR ho\u1EB7c b\u01A1m Test CPT ${fluidTestMl} ml (5 ml/kg) trong 30 ph\xFAt. \u0110\xE1nh gi\xE1 \u0111\xE1p \u1EE9ng b\xF9 d\u1ECBch: Cung l\u01B0\u1EE3ng tim ho\u1EB7c Ch\u1EC9 s\u1ED1 t\u01B0\u1EDBi m\xE1u ngo\u1EA1i bi\xEAn PI T\u0102NG \u2265 10%.`,
        clinicalRationale: "CVP 10\u201315 cmH2O n\u1EB1m v\xF9ng ranh gi\u1EDBi. Theo Q\u0110 3848/Q\u0110-BYT (2026), c\u1EA7n \u0111\xE1nh gi\xE1 \u0111\xE1p \u1EE9ng b\xF9 d\u1ECBch \u0111\u1ED9ng (PLR, Test CPT 5 ml/kg/30ph, PPV, SVV, VTI ho\u1EB7c PI t\u0103ng \u2265 10%) tr\u01B0\u1EDBc khi n\u1EA1p th\xEAm d\u1ECBch hay chuy\u1EC3n v\u1EADn m\u1EA1ch.",
        fluidTestMl,
        monitoringDirectives: [
          "\u0110\xE1p \u1EE9ng (+): L\xE2m s\xE0ng c\u1EA3i thi\u1EC7n, si\xEAu \xE2m cung l\u01B0\u1EE3ng tim t\u0103ng \u2265 10% HO\u1EB6C ch\u1EC9 s\u1ED1 PI t\u0103ng \u2265 10% \u2192 Ti\u1EBFp t\u1EE5c b\xF9 d\u1ECBch.",
          "Kh\xF4ng \u0111\xE1p \u1EE9ng / xu\u1EA5t hi\u1EC7n qu\xE1 t\u1EA3i \u2192 Ng\u01B0ng b\xF9 d\u1ECBch, chuy\u1EC3n sang nh\xE1nh CVP > 15 cmH2O (V\u1EADn m\u1EA1ch / Dobutamin).",
          "Theo d\xF5i li\xEAn t\u1EE5c SpO2, ran \u0111\xE1y ph\u1ED5i v\xE0 POCUS ph\u1ED5i (t\xECm B-line m\u1EDBi xu\u1EA5t hi\u1EC7n)."
        ]
      };
    }
    if (profile.isOverloaded) {
      return {
        primaryDrug: "Dobutamin (T\u0103ng co b\xF3p c\u01A1 tim)",
        primaryDose: "5 \u2013 10 \xB5g/kg/ph\xFAt",
        primaryPumpRateMlH: "5 \u2013 10 ml/gi\u1EDD tr\xEAn b\u01A1m ti\xEAm \u0111i\u1EC7n 50ml",
        secondaryDrug: `Furosemid 0,5 \u2013 1 mg/kg TM ch\u1EADm (${Math.round(0.5 * effectiveWeightKg)} \u2013 ${Math.round(effectiveWeightKg)} mg)`,
        fluidAction: "NG\u01AFNG D\u1ECACH TRUY\u1EC0N T\u0128NH M\u1EA0CH NGAY L\u1EACP T\u1EE8C. N\u1EB1m \u0111\u1EA7u cao, th\u1EDF NCPAP / th\u1EDF m\xE1y.",
        clinicalRationale: "CVP > 15 cmH2O ho\u1EB7c POCUS IVC c\u0103ng ph\u1ED3ng (< 20% x\u1EB9p) k\xE8m d\u1EA5u hi\u1EC7u qu\xE1 t\u1EA3i / ph\xF9 ph\u1ED5i c\u1EA5p (Ph\u1EE5 l\u1EE5c 8 & 10 Q\u0110 3848/BYT 2026). Ng\u01B0ng d\u1ECBch ngay, d\xF9ng Dobutamin 5\u201310 \xB5g/kg/ph\xFAt v\xE0 l\u1EE3i ti\u1EC3u khi huy\u1EBFt \xE1p cho ph\xE9p.",
        fluidTestMl: 0,
        monitoringDirectives: [
          "Ng\u01B0ng d\u1ECBch truy\u1EC1n ho\xE0n to\xE0n; n\u1EB1m \u0111\u1EA7u cao 30\u201345\xB0, kh\u1EDFi \u0111\u1ED9ng NCPAP 4\u20136 cmH2O (t\u0103ng t\u1EDBi 8\u201310 cmH2O).",
          "N\u1EBFu th\u1EA5t b\u1EA1i NCPAP + \u0111\u1EB7t NKQ: \u01B0u ti\xEAn an th\u1EA7n b\u1EB1ng Ketamin t\u0129nh m\u1EA1ch (tr\xE1nh Midazolam/Diazepam/Morphin).",
          "\u0110o \xE1p l\u1EF1c b\xE0ng quang n\u1EBFu b\u1EE5ng c\u0103ng ch\u01B0\u1EDBng (> 27 cmH2O th\u1EA5t b\u1EA1i NCPAP \u2192 xem x\xE9t ch\u1ECDc d\u1EABn l\u01B0u m\xE0ng b\u1EE5ng)."
        ]
      };
    }
    if (profile.vascularTone === "low_warm_shock") {
      const noraMaxDose = isAdult ? "2,0" : "1,0";
      const noraMaxMlH = isAdult ? 20 : 10;
      return {
        primaryDrug: "Noradrenalin",
        primaryDose: `0,05 \u2013 ${noraMaxDose} \xB5g/kg/ph\xFAt`,
        primaryPumpRateMlH: `0,5 \u2013 ${noraMaxMlH} ml/gi\u1EDD tr\xEAn b\u01A1m ti\xEAm \u0111i\u1EC7n 50ml`,
        secondaryDrug: profile.cardiacContractility === "reduced" ? "Dobutamin 5 \u2013 10 \xB5g/kg/ph\xFAt (5\u201310 ml/gi\u1EDD)" : void 0,
        rescueDrug: "Adrenalin 0,05 \u2013 1 \xB5g/kg/ph\xFAt (0,5 \u2013 10 ml/gi\u1EDD)",
        fluidAction: "Ng\u01B0ng n\u1EA1p d\u1ECBch nhanh khi CVP > 15 cmH2O / IVC c\u0103ng ph\u1ED3ng; \u0111\xE1nh gi\xE1 l\u1EA1i huy\u1EBFt \u0111\u1ED9ng v\xE0 cung l\u01B0\u1EE3ng tim.",
        clinicalRationale: "CVP > 15 cmH2O k\xE8m s\u1ED1c gi\u1EA3m kh\xE1ng l\u1EF1c m\u1EA1ch m\xE1u h\u1EC7 th\u1ED1ng (Ph\u1EE5 l\u1EE5c 8 & 10 Q\u0110 3848/BYT 2026). Noradrenalin l\xE0 v\u1EADn m\u1EA1ch co m\u1EA1ch \u01B0u ti\xEAn \u0111\u1EC3 n\xE2ng MAP (ng\u01B0\u1EDDi l\u1EDBn t\u1EDBi 2 \xB5g/kg/ph\xFAt, tr\u1EBB em t\u1EDBi 1 \xB5g/kg/ph\xFAt).",
        fluidTestMl: 0,
        monitoringDirectives: [
          "Truy\u1EC1n qua t\u0129nh m\u1EA1ch l\u1EDBn ho\u1EB7c catheter t\u0129nh m\u1EA1ch trung t\xE2m (\u0111\u1EB7t qua TM n\u1EC1n khu\u1EF7u tay d\u01B0\u1EDBi si\xEAu \xE2m).",
          "Ch\u1EC9nh li\u1EC1u m\u1ED7i 5\u201310 ph\xFAt theo HA\u0110MXL, \u0111\u1ED9 \u1EA5m chi, PI v\xE0 n\u01B0\u1EDBc ti\u1EC3u.",
          "N\u1EBFu EF gi\u1EA3m n\u1EB7ng (< 30%) \u1EDF b\u1EC7nh nh\xE2n tim m\u1EA1ch: ph\u1ED1i h\u1EE3p Dobutamin, tr\xE1nh Noradrenalin \u0111\u01A1n thu\u1EA7n (M\u1EE5c 5.7.2)."
        ]
      };
    }
    if (profile.cardiacContractility === "reduced") {
      return {
        primaryDrug: "Adrenalin (ho\u1EB7c ph\u1ED1i h\u1EE3p Dobutamin)",
        primaryDose: "Adrenalin 0,05 \u2013 1 \xB5g/kg/ph\xFAt",
        primaryPumpRateMlH: "0,5 \u2013 10 ml/gi\u1EDD tr\xEAn b\u01A1m ti\xEAm \u0111i\u1EC7n 50ml",
        secondaryDrug: "Dobutamin 5 \u2013 10 \xB5g/kg/ph\xFAt",
        secondaryDose: "5 \u2013 10 \xB5g/kg/ph\xFAt (n\u1EBFu EF gi\u1EA3m / ph\xF9 ph\u1ED5i)",
        secondaryPumpRateMlH: "5 \u2013 10 ml/gi\u1EDD",
        rescueDrug: "Milrinon / H\u1ED9i ch\u1EA9n ECMO n\u1EBFu vi\xEAm c\u01A1 tim kh\xE1ng tr\u1ECB (M\u1EE5c 4.5)",
        fluidAction: "NG\u01AFNG bolus d\u1ECBch nhanh khi CVP > 15 cmH2O / IVC c\u0103ng ph\u1ED3ng.",
        clinicalRationale: "S\u1ED1c k\xE8m gi\u1EA3m co b\xF3p c\u01A1 tim / vi\xEAm c\u01A1 tim Dengue v\u1EDBi ti\u1EC1n t\u1EA3i \u0111\u1EA7y (M\u1EE5c 3.4 & 4.5 Q\u0110 3848/BYT 2026). Adrenalin (0,05\u20131 \xB5g/kg/ph\xFAt) v\xE0/ho\u1EB7c Dobutamin (5\u201310 \xB5g/kg/ph\xFAt) gi\xFAp ph\u1EE5c h\u1ED3i cung l\u01B0\u1EE3ng tim v\xE0 huy\u1EBFt \xE1p.",
        fluidTestMl: 0,
        monitoringDirectives: [
          "Si\xEAu \xE2m tim POCUS \u0111\xE1nh gi\xE1 s\u1EE9c co b\xF3p th\u1EA5t tr\xE1i/ph\u1EA3i v\xE0 tr\xE0n d\u1ECBch m\xE0ng tim.",
          "Theo d\xF5i ECG li\xEAn t\u1EE5c, men tim (Troponin I, CK-MB, NT-proBNP), Lactat m\xE1u m\u1ED7i 2\u20134 gi\u1EDD.",
          "X\u1EED tr\xED \u0111\u1ED3ng th\u1EDDi g\xF3i ABCD v\xE0 xem x\xE9t h\u1ED7 tr\u1EE3 h\xF4 h\u1EA5p s\u1EDBm (\u0111\u1EB7t NKQ \u01B0u ti\xEAn Ketamin)."
        ]
      };
    }
    return {
      primaryDrug: isAdult ? "Noradrenalin ho\u1EB7c Adrenalin" : "Adrenalin ho\u1EB7c Noradrenalin",
      primaryDose: isAdult ? "Noradrenalin 0,05\u20132 \xB5g/kg/ph\xFAt ho\u1EB7c Adrenalin 0,05\u20131 \xB5g/kg/ph\xFAt" : "Adrenalin 0,05\u20131 \xB5g/kg/ph\xFAt ho\u1EB7c Noradrenalin 0,05\u20131 \xB5g/kg/ph\xFAt",
      primaryPumpRateMlH: isAdult ? "0,5 \u2013 20 ml/gi\u1EDD (Nora) ho\u1EB7c 0,5 \u2013 10 ml/gi\u1EDD (Adre)" : "0,5 \u2013 10 ml/gi\u1EDD tr\xEAn b\u01A1m ti\xEAm \u0111i\u1EC7n 50ml",
      secondaryDrug: "Dobutamin 5 \u2013 10 \xB5g/kg/ph\xFAt (n\u1EBFu c\xF3 d\u1EA5u hi\u1EC7u qu\xE1 t\u1EA3i/ph\xF9 ph\u1ED5i ho\u1EB7c gi\u1EA3m co b\xF3p)",
      fluidAction: "NG\u01AFNG d\u1ECBch truy\u1EC1n (CVP > 15 cmH2O / POCUS IVC d\u01B0 d\u1ECBch). Kh\u1EDFi \u0111\u1ED9ng v\u1EADn m\u1EA1ch ngay, h\u1ED9i ch\u1EA9n chuy\xEAn gia v\xE0 t\xECm nguy\xEAn nh\xE2n s\u1ED1c kh\xE1c.",
      clinicalRationale: "Chu\u1EA9n Ph\u1EE5 l\u1EE5c 8 & 10 Q\u0110 3848/Q\u0110-BYT (2026): Khi CVP > 15 cmH2O ho\u1EB7c POCUS d\u01B0 d\u1ECBch m\xE0 v\u1EABn c\xF2n s\u1ED1c, ng\u01B0ng n\u1EA1p th\xEAm d\u1ECBch v\xE0 d\xF9ng ngay Adrenalin (0,05\u20131 \xB5g/kg/ph\xFAt) ho\u1EB7c Noradrenalin (TE 0,05\u20131; NL 0,05\u20132 \xB5g/kg/ph\xFAt).",
      fluidTestMl: 0,
      monitoringDirectives: [
        "H\u1ED9i ch\u1EA9n chuy\xEAn gia, x\u1EED tr\xED g\xF3i ABCD, \u0111o cung l\u01B0\u1EE3ng tim v\xE0 t\u1EA7m so\xE1t nguy\xEAn nh\xE2n s\u1ED1c kh\xE1c (vi\xEAm c\u01A1 tim, s\u1ED1c nhi\u1EC5m khu\u1EA9n, xu\u1EA5t huy\u1EBFt \u1EA9n).",
        "Theo d\xF5i HA\u0110MXL, ScvO2 (\u2265 70%), Lactat m\xE1u v\xE0 n\u01B0\u1EDBc ti\u1EC3u m\u1ED7i gi\u1EDD."
      ]
    };
  }
  function calculatePumpRateFromDose(drugName, doseMcgKgMin) {
    const drug = drugName.toLowerCase();
    if (drug.includes("noradrenalin") || drug.includes("adrenalin")) {
      return Math.round(doseMcgKgMin / 0.1 * 10) / 10;
    }
    return Math.round(doseMcgKgMin * 10) / 10;
  }
  function calculateDoseFromPumpRate(drugName, rateMlH) {
    const drug = drugName.toLowerCase();
    if (drug.includes("noradrenalin") || drug.includes("adrenalin")) {
      return Math.round(rateMlH * 0.1 * 100) / 100;
    }
    return Math.round(rateMlH * 10) / 10;
  }
  function calculateVasopressorDoses(effectiveWeightKg, ageYears = 16) {
    const isAdult = ageYears >= 16;
    const adrenalinTotalMg = Math.round(0.3 * effectiveWeightKg * 100) / 100;
    const adrenalin = {
      drugName: "Adrenalin",
      patientWeightKg: effectiveWeightKg,
      calculationFormula: "T\u1ED5ng li\u1EC1u Adrenalin (mg) = 0,3 \xD7 C\xE2n n\u1EB7ng (kg) pha \u0111\u1EE7 50ml G5%",
      totalMg: adrenalinTotalMg,
      diluentSolution: "Glucose 5% v\u1EEBa \u0111\u1EE7 50ml",
      syringeVolumeMl: 50,
      infusionEquivalent: "T\u1ED1c \u0111\u1ED9 1 ml/gi\u1EDD = Li\u1EC1u 0,1 \xB5g/kg/ph\xFAt",
      standardDoseRange: "0,05 \u2013 1,0 \xB5g/kg/ph\xFAt (Q\u0110 3848/BYT 2026)",
      recommendedPumpRateMlH: "0,5 \u2013 10 ml/gi\u1EDD tr\xEAn b\u01A1m ti\xEAm \u0111i\u1EC7n 50ml",
      clinicalIndications: "Thu\u1ED1c v\u1EADn m\u1EA1ch \u01B0u ti\xEAn h\xE0ng \u0111\u1EA7u trong Q\u0110 3848/BYT 2026 khi CVP > 15 cmH2O ho\u1EB7c POCUS d\u01B0 d\u1ECBch m\xE0 v\u1EABn c\xF2n s\u1ED1c (\u0111\u1EB7c bi\u1EC7t \u1EDF tr\u1EBB em ho\u1EB7c k\xE8m gi\u1EA3m co b\xF3p c\u01A1 tim).",
      precautions: "Theo d\xF5i ECG li\xEAn t\u1EE5c, \u0111\u01B0\u1EDDng huy\u1EBFt v\xE0 Lactat m\xE1u (Adrenalin c\xF3 th\u1EC3 l\xE0m t\u0103ng nh\u1EB9 Lactat v\xE0 \u0111\u01B0\u1EDDng huy\u1EBFt)."
    };
    const noradrenalinTotalMg = Math.round(0.3 * effectiveWeightKg * 100) / 100;
    const noradrenalin = {
      drugName: "Noradrenalin",
      patientWeightKg: effectiveWeightKg,
      calculationFormula: "T\u1ED5ng li\u1EC1u Noradrenalin (mg) = 0,3 \xD7 C\xE2n n\u1EB7ng (kg) pha \u0111\u1EE7 50ml G5%",
      totalMg: noradrenalinTotalMg,
      diluentSolution: "Glucose 5% v\u1EEBa \u0111\u1EE7 50ml",
      syringeVolumeMl: 50,
      infusionEquivalent: "T\u1ED1c \u0111\u1ED9 1 ml/gi\u1EDD = Li\u1EC1u 0,1 \xB5g/kg/ph\xFAt",
      standardDoseRange: isAdult ? "0,05 \u2013 2,0 \xB5g/kg/ph\xFAt (Ng\u01B0\u1EDDi l\u1EDBn \u2014 Q\u0110 3848/2026)" : "0,05 \u2013 1,0 \xB5g/kg/ph\xFAt (Tr\u1EBB em \u2014 Q\u0110 3848/2026)",
      recommendedPumpRateMlH: isAdult ? "0,5 \u2013 20 ml/gi\u1EDD tr\xEAn b\u01A1m ti\xEAm \u0111i\u1EC7n 50ml" : "0,5 \u2013 10 ml/gi\u1EDD tr\xEAn b\u01A1m ti\xEAm \u0111i\u1EC7n 50ml",
      clinicalIndications: "Thu\u1ED1c co m\u1EA1ch \u01B0u ti\xEAn theo Q\u0110 3848/BYT 2026 khi s\u1ED1c k\xE8m gi\u1EA3m kh\xE1ng l\u1EF1c m\u1EA1ch m\xE1u h\u1EC7 th\u1ED1ng (CVP > 15 cmH2O / POCUS d\u01B0 d\u1ECBch).",
      precautions: "Truy\u1EC1n qua t\u0129nh m\u1EA1ch l\u1EDBn ho\u1EB7c catheter t\u0129nh m\u1EA1ch trung t\xE2m (tr\xE1nh tho\xE1t m\u1EA1ch g\xE2y ho\u1EA1i t\u1EED). Tr\xE1nh d\xF9ng \u0111\u01A1n thu\u1EA7n khi suy tim EF < 30%."
    };
    const dobutaminTotalMg = Math.round(3 * effectiveWeightKg * 10) / 10;
    const dobutamin = {
      drugName: "Dobutamin",
      patientWeightKg: effectiveWeightKg,
      calculationFormula: "T\u1ED5ng li\u1EC1u Dobutamin (mg) = 3 \xD7 C\xE2n n\u1EB7ng (kg) pha \u0111\u1EE7 50ml G5%",
      totalMg: dobutaminTotalMg,
      diluentSolution: "Glucose 5% ho\u1EB7c NaCl 0,9%",
      syringeVolumeMl: 50,
      infusionEquivalent: "T\u1ED1c \u0111\u1ED9 1 ml/gi\u1EDD = Li\u1EC1u 1 \xB5g/kg/ph\xFAt",
      standardDoseRange: "5 \u2013 10 \xB5g/kg/ph\xFAt (Q\u0110 3848/BYT 2026)",
      recommendedPumpRateMlH: "5 \u2013 10 ml/gi\u1EDD tr\xEAn b\u01A1m ti\xEAm \u0111i\u1EC7n 50ml",
      clinicalIndications: "Ch\u1EC9 \u0111\u1ECBnh h\xE0ng \u0111\u1EA7u khi qu\xE1 t\u1EA3i d\u1ECBch, ph\xF9 ph\u1ED5i c\u1EA5p (k\xE8m ng\u01B0ng d\u1ECBch), vi\xEAm c\u01A1 tim ho\u1EB7c suy tim gi\u1EA3m EF (< 30%) v\u1EDBi CVP > 15 cmH2O.",
      precautions: "C\xF3 th\u1EC3 g\xE2y gi\xE3n m\u1EA1ch h\u1EA1 HA n\u1EBFu thi\u1EBFu d\u1ECBch n\u1ED9i m\u1EA1ch. Lu\xF4n \u0111\xE1nh gi\xE1 POCUS IVC / CVP tr\u01B0\u1EDBc v\xE0 trong khi truy\u1EC1n."
    };
    const dopaminTotalMg = Math.round(3 * effectiveWeightKg * 10) / 10;
    const dopamin = {
      drugName: "Dopamin (Tham kh\u1EA3o / Ph\xE1c \u0111\u1ED3 b\u1ED5 sung)",
      patientWeightKg: effectiveWeightKg,
      calculationFormula: "T\u1ED5ng li\u1EC1u Dopamin (mg) = 3 \xD7 C\xE2n n\u1EB7ng (kg) pha \u0111\u1EE7 50ml G5%",
      totalMg: dopaminTotalMg,
      diluentSolution: "Glucose 5% ho\u1EB7c NaCl 0,9%",
      syringeVolumeMl: 50,
      infusionEquivalent: "T\u1ED1c \u0111\u1ED9 1 ml/gi\u1EDD = Li\u1EC1u 1 \xB5g/kg/ph\xFAt",
      standardDoseRange: "5 \u2013 10 \xB5g/kg/ph\xFAt",
      recommendedPumpRateMlH: "5 \u2013 10 ml/gi\u1EDD tr\xEAn b\u01A1m ti\xEAm \u0111i\u1EC7n 50ml",
      clinicalIndications: "L\u01B0u \xFD Q\u0110 3848/Q\u0110-BYT (2026): Ph\xE1c \u0111\u1ED3 s\u1ED1c n\u1EB7ng m\u1EDBi \u01B0u ti\xEAn Adrenalin / Noradrenalin (khi s\u1ED1c) v\xE0 Dobutamin (khi ph\xF9 ph\u1ED5i/qu\xE1 t\u1EA3i) thay cho Dopamin.",
      precautions: "Kh\xF4ng pha chung v\u1EDBi dung d\u1ECBch ki\u1EC1m (Natri Bicarbonat). D\u1EC5 g\xE2y nh\u1ECBp nhanh xoang v\xE0 lo\u1EA1n nh\u1ECBp."
    };
    return { dopamin, noradrenalin, dobutamin, adrenalin };
  }
  function calculateBloodProducts(patient, effectiveWeightKg) {
    const isAdult = patient.ageYears >= 16;
    const hclMinMl = Math.round(5 * effectiveWeightKg);
    const hclMaxMl = Math.round(10 * effectiveWeightKg);
    const wbMinMl = Math.round(10 * effectiveWeightKg);
    const wbMaxMl = Math.round(20 * effectiveWeightKg);
    const ffpMinMl = Math.round(10 * effectiveWeightKg);
    const ffpMaxMl = Math.round(20 * effectiveWeightKg);
    const cryoBags = Math.max(1, Math.ceil(effectiveWeightKg / 6));
    const pltPacks = Math.max(1, Math.ceil(effectiveWeightKg / 5));
    const items = [
      {
        id: "hcl",
        productName: "Kh\u1ED1i H\u1ED3ng C\u1EA7u L\u1EAFng (HCL \u2014 \u01AFu ti\xEAn)",
        indication: "Hct \u2264 35% k\xE8m s\u1ED1c th\u1EA5t b\u1EA1i/\u0111\xE1p \u1EE9ng k\xE9m v\u1EDBi b\xF9 d\u1ECBch \u2265 40 ml/kg; HO\u1EB6C Hct gi\u1EA3m nhanh > 20%; HO\u1EB6C Hct \u2264 40% k\xE8m \u0111ang xu\u1EA5t huy\u1EBFt \u1ED3 \u1EA1t (C\u1EADp nh\u1EADt 2026).",
        doseFormula: isAdult ? "5 \u2013 10 ml/kg (Ng\u01B0\u1EDDi l\u1EDBn: 250 \u2013 500 ml) trong 1\u20132 gi\u1EDD" : "5 \u2013 10 ml/kg truy\u1EC1n trong 1\u20132 gi\u1EDD",
        calculatedDose: isAdult ? `250 \u2013 500 ml (theo CN: ${hclMinMl} \u2013 ${hclMaxMl} ml)` : `${hclMinMl} \u2013 ${hclMaxMl} ml trong 1\u20132 gi\u1EDD`,
        thresholdMet: !!(patient.currentHctPercent && patient.currentHctPercent <= 35) || !!patient.massiveBleeding || !!(patient.massiveBleeding && patient.currentHctPercent && patient.currentHctPercent <= 40),
        targetClinical: "C\u1EA3i thi\u1EC7n huy\u1EBFt \u0111\u1ED9ng, n\xE2ng Hct \u1ED5n \u0111\u1ECBnh (PNCT \u2265 35%; Thalassemia duy tr\xEC 25\u201330%).",
        precautions: "Song song truy\u1EC1n \u0111i\u1EC7n gi\u1EA3i / CPT 10 ml/kg/h trong l\xFAc ch\u1EDD m\xE1u. X\xE1c \u0111\u1ECBnh nh\xF3m m\xE1u v\xE0 \u0111\u1ECBnh ch\xE9o t\u1EA1i gi\u01B0\u1EDDng."
      },
      {
        id: "whole_blood",
        productName: "M\xE1u To\xE0n Ph\u1EA7n M\u1EDBi (< 7 ng\xE0y)",
        indication: "D\xF9ng khi m\u1EA5t m\xE1u \u1ED3 \u1EA1t ho\u1EB7c kh\xF4ng c\xF3 s\u1EB5n kh\u1ED1i h\u1ED3ng c\u1EA7u l\u1EAFng.",
        doseFormula: isAdult ? "10 \u2013 20 ml/kg (Ng\u01B0\u1EDDi l\u1EDBn: 500 \u2013 1000 ml) trong 1\u20132 gi\u1EDD" : "10 \u2013 20 ml/kg trong 1\u20132 gi\u1EDD",
        calculatedDose: isAdult ? `500 \u2013 1.000 ml (theo CN: ${wbMinMl} \u2013 ${wbMaxMl} ml)` : `${wbMinMl} \u2013 ${wbMaxMl} ml`,
        thresholdMet: !!patient.massiveBleeding,
        targetClinical: "B\xF9 \u0111\u1ED3ng th\u1EDDi h\u1ED3ng c\u1EA7u v\xE0 th\u1EC3 t\xEDch tu\u1EA7n ho\xE0n.",
        precautions: "\u01AFu ti\xEAn H\u1ED3ng c\u1EA7u l\u1EAFng h\u01A1n M\xE1u to\xE0n ph\u1EA7n \u0111\u1EC3 gi\u1EA3m nguy c\u01A1 qu\xE1 t\u1EA3i tu\u1EA7n ho\xE0n."
      },
      {
        id: "ffp",
        productName: "Huy\u1EBFt T\u01B0\u01A1ng T\u01B0\u01A1i \u0110\xF4ng L\u1EA1nh (FFP)",
        indication: "R\u1ED1i lo\u1EA1n \u0111\xF4ng m\xE1u n\u1EB7ng (PT > 2 l\u1EA7n b\xECnh th\u01B0\u1EDDng ho\u1EB7c INR > 1,5) k\xE8m \u2265 1 ti\xEAu chu\u1EA9n: \u0110ang xu\u1EA5t huy\u1EBFt n\u1EB7ng | Ch\u1EC9 \u0111\u1ECBnh ch\u1ECDc m\xE0ng ph\u1ED5i/m\xE0ng b\u1EE5ng | Truy\u1EC1n m\xE1u \u2265 1/2 th\u1EC3 t\xEDch m\xE1u.",
        doseFormula: isAdult ? "10 \u2013 20 ml/kg/2\u20134h (Ng\u01B0\u1EDDi l\u1EDBn: 300 \u2013 500 ml TTM 2\u20134 gi\u1EDD)" : "10 \u2013 20 ml/kg TTM trong 2\u20134 gi\u1EDD",
        calculatedDose: isAdult ? `300 \u2013 500 ml TTM 2\u20134h (theo CN: ${ffpMinMl} \u2013 ${ffpMaxMl} ml)` : `${ffpMinMl} \u2013 ${ffpMaxMl} ml TTM 2\u20134 gi\u1EDD`,
        thresholdMet: !!(patient.inrValue && patient.inrValue > 1.5),
        targetClinical: "\u0110i\u1EC1u ch\u1EC9nh r\u1ED1i lo\u1EA1n \u0111\xF4ng m\xE1u n\u1EB7ng tr\u01B0\u1EDBc n\u1ED9i soi c\u1EA7m m\xE1u / th\u1EE7 thu\u1EADt.",
        precautions: "Truy\u1EC1n ngay sau r\xE3 \u0111\xF4ng; theo d\xF5i d\u1EA5u hi\u1EC7u qu\xE1 t\u1EA3i th\u1EC3 t\xEDch."
      },
      {
        id: "cryo",
        productName: "K\u1EBFt T\u1EE7a L\u1EA1nh (Cryoprecipitate)",
        indication: "\u0110ang xu\u1EA5t huy\u1EBFt n\u1EB7ng k\xE8m Fibrinogen m\xE1u < 1,0 g/L.",
        doseFormula: isAdult ? "Ng\u01B0\u1EDDi l\u1EDBn: 5 \u2013 10 t\xFAi TTM 2\u20134 gi\u1EDD (1 t\xFAi ch\u1EE9a 150 mg Fibrinogen)" : "1 t\xFAi / 6 kg (1 t\xFAi ch\u1EE9a 150 mg Fibrinogen)",
        calculatedDose: isAdult ? `5 \u2013 10 t\xFAi TTM 2\u20134 gi\u1EDD (theo CN: ${cryoBags} t\xFAi)` : `${cryoBags} t\xFAi k\u1EBFt t\u1EE7a l\u1EA1nh`,
        thresholdMet: !!(patient.fibrinogenGL && patient.fibrinogenGL < 1),
        targetClinical: "N\xE2ng Fibrinogen m\xE1u \u2265 1,0 g/L.",
        precautions: "Truy\u1EC1n nhanh b\u1EB1ng b\u1ED9 d\xE2y truy\u1EC1n m\xE1u m\u1EDBi."
      },
      {
        id: "platelets",
        productName: "Kh\u1ED1i Ti\u1EC3u C\u1EA7u (G\u1EA1n T\xE1ch / Pool L\u1ECDc B\u1EA1ch C\u1EA7u)",
        indication: "TC < 50 G/L k\xE8m \u0111ang xu\u1EA5t huy\u1EBFt n\u1EB7ng ho\u1EB7c ch\u1ECDc m\xE0ng ph\u1ED5i/b\u1EE5ng; HO\u1EB6C TC < 5 G/L (xem x\xE9t theo ca: tr\u01B0\u1EDBc ph\u1EABu thu\u1EADt, th\u1EE7 thu\u1EADt x\xE2m l\u1EA5n, \u0111ang d\xF9ng ch\u1ED1ng \u0111\xF4ng).",
        doseFormula: isAdult ? "1 \u0111\u01A1n v\u1ECB g\u1EA1n t\xE1ch 250\u2013300 ml (\u2265 3,0\xD710\xB9\xB9) ho\u1EB7c 1 \u0111\u01A1n v\u1ECB pool l\u1ECDc BC 250 ml (c\xF3 th\u1EC3 d\xF9ng pool 150 ml \u2265 1,4\xD710\xB9\xB9)" : "1 \u0111\u01A1n v\u1ECB \u0111i\u1EC1u ch\u1EBF t\u1EEB 250 ml MTP (\u2265 0,35\xD710\xB9\xB9)/5 kg (kh\xF4ng v\u01B0\u1EE3t qu\xE1 li\u1EC1u ng\u01B0\u1EDDi l\u1EDBn; \u01B0u ti\xEAn pool 40/80/120 ml)",
        calculatedDose: isAdult ? "1 \u0111\u01A1n v\u1ECB KTC g\u1EA1n t\xE1ch 250\u2013300 ml ho\u1EB7c 1 \u0111v pool l\u1ECDc BC 250 ml" : `${pltPacks} \u0111v t\u1EEB 250 ml MTP (kh\xF4ng v\u01B0\u1EE3t li\u1EC1u ng\u01B0\u1EDDi l\u1EDBn)`,
        thresholdMet: !!(patient.plateletsCount && (patient.plateletsCount < 5e3 || patient.massiveBleeding && patient.plateletsCount < 5e4)),
        targetClinical: "M\u1EE5c ti\xEAu l\xE0 KI\u1EC2M SO\xC1T CH\u1EA2Y M\xC1U (\u0111\xE1nh gi\xE1 sau 1h v\xE0/ho\u1EB7c 24h, t\xEDnh CCI), kh\xF4ng nh\u1EB1m \u0111\u01B0a TC v\u1EC1 b\xECnh th\u01B0\u1EDDng.",
        precautions: "Truy\u1EC1n ngay khi nh\u1EADn ch\u1EBF ph\u1EA9m qua b\u1ED9 d\xE2y truy\u1EC1n m\xE1u m\u1EDBi, KH\xD4NG l\xE0m \u1EA5m; truy\u1EC1n trong 30\u201360 ph\xFAt (kh\xF4ng qu\xE1 4 gi\u1EDD/\u0111\u01A1n v\u1ECB)."
      },
      {
        id: "ppi_omeprazole",
        productName: "Thu\u1ED1c \u1EE8c Ch\u1EBF B\u01A1m Proton (Omeprazol / Pantoprazol / Esomeprazol)",
        indication: "Xu\u1EA5t huy\u1EBFt ti\xEAu h\xF3a tr\xEAn n\u1EB7ng ho\u1EB7c nghi ng\u1EDD vi\xEAm lo\xE9t d\u1EA1 d\xE0y \u2013 t\xE1 tr\xE0ng (M\u1EE5c 4.1.3 & Ph\u1EE5 l\u1EE5c 12).",
        doseFormula: isAdult ? "Omeprazol 40 mg \xD7 2 l\u1EA7n/ng\xE0y TTM (ho\u1EB7c Pantoprazol, Esomeprazol)" : "Omeprazol 1 mg/kg \xD7 2 l\u1EA7n/ng\xE0y TTM",
        calculatedDose: isAdult ? "40 mg \xD7 2 l\u1EA7n/ng\xE0y truy\u1EC1n t\u0129nh m\u1EA1ch" : `${Math.round(effectiveWeightKg)} mg \xD7 2 l\u1EA7n/ng\xE0y truy\u1EC1n t\u0129nh m\u1EA1ch`,
        thresholdMet: !!patient.massiveBleeding,
        targetClinical: "\u1ED4n \u0111\u1ECBnh c\u1EE5c m\xE1u \u0111\xF4ng ni\xEAm m\u1EA1c d\u1EA1 d\xE0y \u2013 t\xE1 tr\xE0ng.",
        precautions: "Ng\u01B0ng \u0103n u\u1ED1ng \u0111\u01B0\u1EDDng mi\u1EC7ng; tr\xE1nh \u0111\u1EB7t \u1ED1ng th\xF4ng d\u1EA1 d\xE0y (n\u1EBFu XHTH \u1ED3 \u1EA1t ch\u1EC9 \u0111\u1EB7t qua \u0111\u01B0\u1EDDng MI\u1EC6NG). H\u1ED9i ch\u1EA9n n\u1ED9i soi c\u1EA7m m\xE1u \u2192 th\u1EA5t b\u1EA1i xem x\xE9t DSA n\xFAt m\u1EA1ch ho\u1EB7c ph\u1EABu thu\u1EADt."
      },
      {
        id: "vitamin_k1",
        productName: "Vitamin K1 (Phytomenadione) \u2014 C\u1EADp Nh\u1EADt Li\u1EC1u T\u1ED1i \u0110a 2026",
        indication: "Xu\u1EA5t huy\u1EBFt n\u1EB7ng c\xF3 r\u1ED1i lo\u1EA1n \u0111\xF4ng m\xE1u ho\u1EB7c t\u1ED5n th\u01B0\u01A1ng gan n\u1EB7ng / suy gan c\u1EA5p (M\u1EE5c 4.1.3 & 4.6.3).",
        doseFormula: "1 mg/kg/ng\xE0y ti\xEAm TM ch\u1EADm (T\u1ED0I \u0110A 10 mg/ng\xE0y; Ng\u01B0\u1EDDi l\u1EDBn 10 mg/ng\xE0y) \xD7 3 ng\xE0y",
        calculatedDose: isAdult ? "10 mg/ng\xE0y ti\xEAm TM ch\u1EADm \xD7 3 ng\xE0y" : `${Math.min(10, Math.round(effectiveWeightKg))} mg/ng\xE0y ti\xEAm TM ch\u1EADm \xD7 3 ng\xE0y`,
        thresholdMet: !!(patient.liverEnzymesAST_ALT && patient.liverEnzymesAST_ALT >= 400) || !!(patient.inrValue && patient.inrValue > 1.5),
        targetClinical: "Ph\u1EE5c h\u1ED3i t\u1ED5ng h\u1EE3p c\xE1c y\u1EBFu t\u1ED1 \u0111\xF4ng m\xE1u ph\u1EE5 thu\u1ED9c Vitamin K t\u1EA1i gan.",
        precautions: "Ti\xEAm t\u0129nh m\u1EA1ch ch\u1EADm; tuy\u1EC7t \u0111\u1ED1i kh\xF4ng ti\xEAm b\u1EAFp. (Q\u0110 3848/2026 gi\u1EDBi h\u1EA1n t\u1ED1i \u0111a 10 mg/ng\xE0y)."
      }
    ];
    return items;
  }
  function calculateAlbuminDose(effectiveWeightKg, currentAlbuminGDl = 2, targetAlbuminGDl = 3.5, ageYears = 10) {
    const isAdult = ageYears >= 16;
    const diff = Math.max(0, targetAlbuminGDl - currentAlbuminGDl);
    const childGrams = diff > 0 ? Math.round(diff * 0.8 * effectiveWeightKg * 10) / 10 : 0;
    const adultGrams = Math.round(1 * effectiveWeightKg * 10) / 10;
    const albuminGrams = isAdult ? adultGrams : childGrams;
    const vials20Percent50ml = albuminGrams > 0 ? Math.max(1, Math.ceil(albuminGrams / 10)) : 0;
    const minRateMlH = Math.round(5 * effectiveWeightKg);
    const maxRateMlH = Math.round(20 * effectiveWeightKg);
    return {
      albuminGrams,
      vials20Percent50ml,
      preparation5Percent: `Pha Albumin 5%: 1 l\u1ECD Albumin 20% 50ml + 150ml NaCl 0,9% = 200ml (C\u1EA7n ${vials20Percent50ml} l\u1ECD 20% 50ml)`,
      preparation10Percent: `Pha Albumin 10% (chu\u1EA9n TE Q\u0110 3848): 1 l\u1ECD Albumin 20% 50ml + 50ml NaCl 0,9% = 100ml (C\u1EA7n ${vials20Percent50ml} l\u1ECD 20% 50ml)`,
      infusionRateMlH: isAdult ? `Ng\u01B0\u1EDDi l\u1EDBn: Truy\u1EC1n ${adultGrams} g (1 g/kg) Albumin 10\u201320% t\u0129nh m\u1EA1ch trong 4 \u2013 6 gi\u1EDD` : `Tr\u1EBB em: ${minRateMlH} \u2013 ${maxRateMlH} ml/gi\u1EDD (5 \u2013 20 ml/kg/h t\xF9y huy\u1EBFt \u0111\u1ED9ng; KH\xD4NG ph\u1ED1i h\u1EE3p c\xF9ng CPT)`,
      indicationNotes: isAdult ? "M\u1EE5c 3.4.2 Q\u0110 3848/BYT (2026): Xem x\xE9t Albumin 10\u201320% (1 g/kg trong 4\u20136h) khi Albumin m\xE1u \u2264 2,5 g/dL k\xE8m suy gan n\u1EB7ng/suy th\u1EADn/ARDS HO\u1EB6C t\u1ED5ng CPT \u2265 20\u201330 ml/kg m\xE0 huy\u1EBFt \u0111\u1ED9ng ch\u01B0a \u1ED5n \u0111\u1ECBnh. Albumin 20% ch\u1EC9 d\xF9ng khi \u0111ang s\u1ED1c n\u1EB7ng v\xE0 theo d\xF5i s\xE1t qu\xE1 t\u1EA3i." : "M\u1EE5c 3.4.1.3 Q\u0110 3848/BYT (2026): Ch\u1EC9 \u0111\u1ECBnh Albumin 10% khi Albumin < 2,5 g/dL, ARDS, ho\u1EB7c t\u1ED5ng CPT \u2265 40\u201360 ml/kg c\xF2n s\u1ED1c. L\u01AFU \xDD B\u1EAET BU\u1ED8C: D\xF9ng Albumin 10% KH\xD4NG ph\u1ED1i h\u1EE3p c\xF9ng CPT; ki\u1EC3m tra l\u1EA1i Albumin m\xE1u sau 4\u20136 gi\u1EDD."
    };
  }
  function calculateNACProtocol(patient, effectiveWeightKg) {
    const astAlt = patient.liverEnzymesAST_ALT || 0;
    const isSevere = astAlt >= 1e3;
    const isModerate = astAlt >= 400 && astAlt < 1e3;
    const p1Mg = Math.round(150 * effectiveWeightKg);
    const p2Mg = Math.round(50 * effectiveWeightKg);
    const p3Mg = Math.round(100 * effectiveWeightKg);
    const p4DailyMg = Math.round(100 * effectiveWeightKg);
    let weightTierLabel = "";
    let vol1 = 200;
    let vol2 = 500;
    let vol3 = 1e3;
    if (effectiveWeightKg <= 20) {
      weightTierLabel = "Nh\xF3m c\xE2n n\u1EB7ng 5 \u2013 20 kg (Pha theo ml/kg)";
      vol1 = Math.round(3 * effectiveWeightKg);
      vol2 = Math.round(7 * effectiveWeightKg);
      vol3 = Math.round(14 * effectiveWeightKg);
    } else if (effectiveWeightKg <= 40) {
      weightTierLabel = "Nh\xF3m c\xE2n n\u1EB7ng 21 \u2013 40 kg (100 / 250 / 500 ml)";
      vol1 = 100;
      vol2 = 250;
      vol3 = 500;
    } else {
      weightTierLabel = "Nh\xF3m c\xE2n n\u1EB7ng \u2265 41 kg (200 / 500 / 1000 ml)";
      vol1 = 200;
      vol2 = 500;
      vol3 = 1e3;
    }
    const diluentChoice = "N\u01B0\u1EDBc c\u1EA5t, NaCl 0,45% ho\u1EB7c Dextrose 5%";
    const phases = [
      {
        phase: 1,
        phaseName: "Li\u1EC1u b\u1EAFt \u0111\u1EA7u (Trong 1 gi\u1EDD)",
        doseMgKg: 150,
        infusionTimeHours: 1,
        diluent: `${vol1} ml (${diluentChoice})`,
        totalMg: p1Mg,
        pumpRateMlH: `${vol1} ml/gi\u1EDD trong 1 gi\u1EDD`
      },
      {
        phase: 2,
        phaseName: "Li\u1EC1u th\u1EE9 hai (Trong 4 gi\u1EDD)",
        doseMgKg: 50,
        infusionTimeHours: 4,
        diluent: `${vol2} ml (${diluentChoice})`,
        totalMg: p2Mg,
        pumpRateMlH: `${Math.round(vol2 / 4 * 10) / 10} ml/gi\u1EDD trong 4 gi\u1EDD`
      },
      {
        phase: 3,
        phaseName: "Li\u1EC1u th\u1EE9 ba (Trong 16 gi\u1EDD)",
        doseMgKg: 100,
        infusionTimeHours: 16,
        diluent: `${vol3} ml (${diluentChoice})`,
        totalMg: p3Mg,
        pumpRateMlH: `${Math.round(vol3 / 16 * 10) / 10} ml/gi\u1EDD trong 16 gi\u1EDD`
      },
      {
        phase: 4,
        phaseName: "Duy tr\xEC ti\u1EBFp theo (48 \u2013 72 gi\u1EDD)",
        doseMgKg: 100,
        // 100 mg/kg/ngày theo Mục 4.6.3 QĐ 3848
        infusionTimeHours: 48,
        diluent: "Truy\u1EC1n t\u0129nh m\u1EA1ch li\xEAn t\u1EE5c (100 mg/kg/ng\xE0y)",
        totalMg: p4DailyMg,
        pumpRateMlH: `${p4DailyMg} mg/ng\xE0y (~${Math.round(p4DailyMg / 24 * 10) / 10} mg/gi\u1EDD) trong 48\u201372 gi\u1EDD`
      }
    ];
    return {
      indicated: isSevere || isModerate,
      severityLevel: isSevere ? "acute_liver_failure" : isModerate ? "severe_hepatitis" : "normal",
      astAltVal: astAlt,
      weightTierLabel,
      summary: isSevere ? `AST/ALT ${astAlt} U/L: T\u1ED5n th\u01B0\u01A1ng gan n\u1EB7ng / Suy gan c\u1EA5p (M\u1EE5c 4.6.3 Q\u0110 3848/2026). TR\xC1NH Ringer Lactat & Paracetamol; d\xF9ng NaCl 0,9% ho\u1EB7c Ringer acetat; c\xE2n nh\u1EAFc NAC t\u0129nh m\u1EA1ch (${weightTierLabel}).` : isModerate ? `AST/ALT ${astAlt} U/L: T\u1ED5n th\u01B0\u01A1ng gan m\u1EE9c trung b\xECnh (400 \u2013 <1000 U/L). Nh\u1EADp vi\u1EC7n, TR\xC1NH Ringer Lactat & Paracetamol; \u01B0u ti\xEAn NaCl 0,9% ho\u1EB7c Ringer acetat.` : `Men gan trong gi\u1EDBi h\u1EA1n theo d\xF5i (${weightTierLabel} n\u1EBFu c\u1EA7n NAC).`,
      phases,
      precautions: [
        "Dung m\xF4i pha lo\xE3ng NAC chu\u1EA9n Q\u0110 3848/2026: N\u01B0\u1EDBc c\u1EA5t, NaCl 0,45% ho\u1EB7c Dextrose 5% (kh\xF4ng d\xF9ng NaCl 0,9% \u0111\u1EC3 pha b\u1EA3ng 3 m\u1EE9c).",
        "Khi suy gan c\u1EA5p kh\xF4ng do ng\u1ED9 \u0111\u1ED9c paracetamol c\xF3 th\u1EC3 d\xF9ng li\u1EC1u 100 mg/kg/ng\xE0y TTM tr\u1EF1c ti\u1EBFp.",
        "Ph\u1ED1i h\u1EE3p Vitamin K1 t\u1ED1i \u0111a 10 mg/ng\xE0y \xD7 3 ng\xE0y, Lactulose + Rifaximin n\u1EBFu c\xF3 b\u1EC7nh n\xE3o gan; theo d\xF5i NH3, Lactat, \u0111\u01B0\u1EDDng huy\u1EBFt, \u0111\xF4ng m\xE1u m\u1ED7i 4\u20136 gi\u1EDD.",
        "Xem x\xE9t CVVHDF khi suy \u0111a c\u01A1 quan / th\u1EA5t b\u1EA1i n\u1ED9i khoa; Thay huy\u1EBFt t\u01B0\u01A1ng th\u1EC3 t\xEDch cao n\u1EBFu th\u1EA5t b\u1EA1i CVVHDF ho\u1EB7c di\u1EC5n ti\u1EBFn nhanh."
      ]
    };
  }
  function calculateABCSChecklist(patient, effectiveWeightKg) {
    const isAdult = patient.ageYears >= 16;
    const hclDose = isAdult ? `250 \u2013 500 ml (theo CN: ${Math.round(5 * effectiveWeightKg)} \u2013 ${Math.round(10 * effectiveWeightKg)} ml)` : `${Math.round(5 * effectiveWeightKg)} \u2013 ${Math.round(10 * effectiveWeightKg)} ml`;
    if (isAdult) {
      return {
        protocolLabel: "Ph\xE1c \u0111\u1ED3 ABCD Ng\u01B0\u1EDDi L\u1EDBn (\u2265 16T \u2014 M\u1EE5c 4.4.2 Q\u0110 3848/BYT 2026)",
        acidosis: {
          title: "A \u2014 Toan Chuy\u1EC3n H\xF3a N\u1EB7ng (BICAR-ICU)",
          criteria: "pH < 7,2 v\xE0 HCO3\u207B < 10 mmol/L k\xE8m T\u1ED5n th\u01B0\u01A1ng th\u1EADn c\u1EA5p (AKI)",
          action: "Natri Bicarbonat 4,2% li\u1EC1u 125 \u2013 250 ml (62,5 \u2013 125 mmol) truy\u1EC1n TM trong 30 ph\xFAt. Ki\u1EC3m tra l\u1EA1i kh\xED m\xE1u sau truy\u1EC1n, m\u1EE5c ti\xEAu pH \u2265 7,3; t\u1ED5ng li\u1EC1u KH\xD4NG qu\xE1 1.000 ml (500 mmol)/24 gi\u1EDD. \u0110\u1ED3ng th\u1EDDi \u0111\u1EA3m b\u1EA3o th\xF4ng kh\xED v\xE0 \u0111i\u1EC1u tr\u1ECB s\u1ED1c."
        },
        bleeding: {
          title: "B \u2014 Xu\u1EA5t Huy\u1EBFt N\u1EB7ng & \u1EA8n (Ph\u1EE5 l\u1EE5c 12)",
          criteria: "Hct \u2264 35% ho\u1EB7c gi\u1EA3m > 20% k\xE8m s\u1ED1c, HO\u1EB6C Hct \u2264 40% \u0111ang xu\u1EA5t huy\u1EBFt \u1ED3 \u1EA1t",
          action: `Truy\u1EC1n H\u1ED3ng c\u1EA7u l\u1EAFng ${hclDose} trong 1\u20132 gi\u1EDD song song \u0111i\u1EC7n gi\u1EA3i/CPT. FFP 300\u2013500 ml n\u1EBFu PT > 2 l\u1EA7n ho\u1EB7c INR > 1,5; K\u1EBFt t\u1EE7a l\u1EA1nh 5\u201310 t\xFAi n\u1EBFu Fibrinogen < 1 g/L; Vitamin K1 10 mg/ng\xE0y \xD7 3 ng\xE0y; Omeprazol 40 mg \xD7 2 l\u1EA7n/ng\xE0y TTM.`
        },
        calcium: {
          title: "C \u2014 H\u1EA1 Calci M\xE1u (Ng\u01B0\u1EDDi L\u1EDBn)",
          criteria: "Calci ion h\xF3a < 1,0 mmol/L ho\u1EB7c c\xF3 tri\u1EC7u ch\u1EE9ng h\u1EA1 calci",
          action: "Calci Clorid 10% li\u1EC1u 10 \u2013 20 ml (1 \u2013 2 g) pha lo\xE3ng trong Glucose 5% ho\u1EB7c NaCl 0,9% 10\u201320 ml, ti\xEAm TM ch\u1EADm tr\xEAn 10 ph\xFAt, theo d\xF5i tho\xE1t m\u1EA1ch (c\xF3 th\u1EC3 thay b\u1EB1ng Calci Gluconat 10% 20 \u2013 30 ml)."
        },
        sugar: {
          title: "D \u2014 H\u1EA1 \u0110\u01B0\u1EDDng Huy\u1EBFt (ADA 2025)",
          criteria: "\u0110\u01B0\u1EDDng huy\u1EBFt < 70 mg/dL (< 3,9 mmol/L)",
          action: "Truy\u1EC1n nhanh Glucose 10% ho\u1EB7c 30% li\u1EC1u 15 \u2013 25 g glucose, ki\u1EC3m tra l\u1EA1i \u0111\u01B0\u1EDDng huy\u1EBFt sau 15 ph\xFAt, sau \u0111\xF3 truy\u1EC1n duy tr\xEC glucose; m\u1EE5c ti\xEAu \u0111\u01B0\u1EDDng huy\u1EBFt 140 \u2013 180 mg/dL (7,8 \u2013 10 mmol/L)."
        },
        hyponatremia: {
          title: "Na\u207A \u2014 H\u1EA1 Natri M\xE1u N\u1EB7ng (M\u1EE5c 4.4.2)",
          criteria: "Natri m\xE1u < 125 mmol/L k\xE8m r\u1ED1i lo\u1EA1n tri gi\xE1c",
          action: "NaCl 3% TTM t\u1ED1c \u0111\u1ED9 t\u0103ng Natri m\xE1u 1 \u2013 2 mmol/L/gi\u1EDD trong 1\u20132 gi\u1EDD \u0111\u1EA7u ho\u1EB7c t\u1EDBi khi c\u1EA3i thi\u1EC7n tri\u1EC7u ch\u1EE9ng th\u1EA7n kinh. KH\xD4NG t\u0103ng qu\xE1 10 \u2013 12 mmol/L/24 gi\u1EDD (\u2264 8 mmol/L/24h n\u1EBFu nguy c\u01A1 cao h\u1EE7y myelin do th\u1EA9m th\u1EA5u)."
        }
      };
    }
    const bicarbMl = Math.round(2 * effectiveWeightKg);
    const calciumMin = Math.min(5, Math.max(0.5, Math.round(0.1 * effectiveWeightKg * 10) / 10));
    const calciumMax = Math.min(5, Math.max(1, Math.round(0.2 * effectiveWeightKg * 10) / 10));
    const dexMin = Math.round(1 * effectiveWeightKg);
    const dexMax = Math.round(2 * effectiveWeightKg);
    const nacl3Ml = Math.round(4 * effectiveWeightKg);
    return {
      protocolLabel: "Ph\xE1c \u0111\u1ED3 ABCD Tr\u1EBB Em (< 16T \u2014 M\u1EE5c 4.4.1 Q\u0110 3848/BYT 2026)",
      acidosis: {
        title: "A \u2014 Toan Chuy\u1EC3n H\xF3a (Tr\u1EBB Em)",
        criteria: "pH < 7,35 v\xE0/ho\u1EB7c HCO3\u207B < 17 mmol/L",
        action: `Natri Bicarbonat 4,2% li\u1EC1u 2 ml/kg (${bicarbMl} ml) ti\xEAm t\u0129nh m\u1EA1ch ch\u1EADm. Kh\xF4ng truy\u1EC1n chung \u0111\u01B0\u1EDDng d\xE2y v\u1EDBi Calci hay thu\u1ED1c v\u1EADn m\u1EA1ch.`
      },
      bleeding: {
        title: "B \u2014 Xu\u1EA5t Huy\u1EBFt N\u1EB7ng & \u1EA8n (Ph\u1EE5 l\u1EE5c 12)",
        criteria: "Hct \u2264 35% ho\u1EB7c gi\u1EA3m > 20% k\xE8m s\u1ED1c, HO\u1EB6C Hct \u2264 40% \u0111ang xu\u1EA5t huy\u1EBFt \u1ED3 \u1EA1t",
        action: `Truy\u1EC1n H\u1ED3ng c\u1EA7u l\u1EAFng 5 \u2013 10 ml/kg (${hclDose}) trong 1\u20132 gi\u1EDD song song CPT 10 ml/kg/h. FFP 10\u201320 ml/kg n\u1EBFu PT > 2 l\u1EA7n ho\u1EB7c INR > 1,5; Vitamin K1 ${Math.min(10, Math.round(effectiveWeightKg))} mg/ng\xE0y (t\u1ED1i \u0111a 10 mg) \xD7 3 ng\xE0y; Omeprazol ${Math.round(effectiveWeightKg)} mg \xD7 2 l\u1EA7n/ng\xE0y TTM.`
      },
      calcium: {
        title: "C \u2014 H\u1EA1 Calci M\xE1u (Tr\u1EBB Em)",
        criteria: "Calci ion h\xF3a < 1,0 mmol/L",
        action: `Calci Clorid 10% li\u1EC1u 0,1 \u2013 0,2 ml/kg (t\u1ED1i \u0111a 2 \u2013 5 ml/li\u1EC1u): L\u1EA5y ${calciumMin} \u2013 ${calciumMax} ml pha lo\xE3ng trong 10 \u2013 20 ml Dextrose 5%, ti\xEAm TM ch\u1EADm 5 \u2013 10 ph\xFAt tr\xEAn monitor.`
      },
      sugar: {
        title: "D \u2014 H\u1EA1 \u0110\u01B0\u1EDDng Huy\u1EBFt (Tr\u1EBB Em)",
        criteria: "\u0110\u01B0\u1EDDng huy\u1EBFt < 40 mg/dL (< 2,2 mmol/L)",
        action: patient.ageYears < 1 ? `Tr\u1EBB < 1 tu\u1ED5i: Dextrose 10% li\u1EC1u 2 ml/kg (${dexMax} ml) ti\xEAm t\u0129nh m\u1EA1ch ch\u1EADm.` : `Dextrose 30% li\u1EC1u 1 \u2013 2 ml/kg (${dexMin} \u2013 ${dexMax} ml) ti\xEAm t\u0129nh m\u1EA1ch ch\u1EADm, ki\u1EC3m tra l\u1EA1i \u0111\u01B0\u1EDDng huy\u1EBFt v\xE0 duy tr\xEC.`
      },
      hyponatremia: {
        title: "Na\u207A \u2014 H\u1EA1 Natri M\xE1u N\u1EB7ng (M\u1EE5c 4.4.1)",
        criteria: "Natri m\xE1u < 125 mmol/L k\xE8m r\u1ED1i lo\u1EA1n tri gi\xE1c",
        action: `Natri Clorid 3% li\u1EC1u 4 ml/kg (${nacl3Ml} ml) truy\u1EC1n t\u0129nh m\u1EA1ch trong 30 ph\xFAt, l\u1EB7p l\u1EA1i khi c\u1EA7n v\xE0 theo d\xF5i \u0111i\u1EC7n gi\u1EA3i \u0111\u1ED3.`
      }
    };
  }
  function calculateBranchDecision(patient, effectiveWeightKg) {
    const isAdult = patient.ageYears >= 16;
    const currentHct = patient.currentHctPercent;
    const baselineHct = patient.baselineHctPercent || (isAdult ? patient.gender === "male" ? 43 : 38 : 38);
    const response = patient.clinicalResponse || "good";
    const lowPI = patient.perfusionIndex !== void 0 && patient.perfusionIndex < 0.7;
    const highCRT = patient.crtSeconds !== void 0 && patient.crtSeconds >= 3;
    const narrowPP25 = patient.pulsePressureMmHg !== void 0 && patient.pulsePressureMmHg <= 25;
    const isBleedingSuspicion = patient.massiveBleeding || currentHct !== void 0 && (currentHct <= 35 || (baselineHct - currentHct) / baselineHct > 0.2);
    if (isBleedingSuspicion && (patient.severity === "shock" || patient.severity === "severe_shock" || response === "refractory" || response === "worsened")) {
      return {
        branchType: "blood",
        title: "NH\xC1NH X\u1EEC TR\xCD XU\u1EA4T HUY\u1EBET N\u1EB6NG & M\u1EA4T M\xC1U C\u1EA4P (Ph\u1EE5 L\u1EE5c 12 \u2014 Q\u0110 3848/2026)",
        recommendedFluid: "H\u1ED3ng C\u1EA7u L\u1EAFng 5\u201310 ml/kg (\u01B0u ti\xEAn) + Song song \u0111i\u1EC7n gi\u1EA3i / CPT 10 ml/kg/h",
        rateMlKgH: 10,
        durationHours: 2,
        reasoning: `Ng\u01B0\u1EDDi b\u1EC7nh s\u1ED1c kh\xF4ng c\u1EA3i thi\u1EC7n k\xE8m Hct th\u1EA5p (${currentHct ?? "< 35"}%) ho\u1EB7c xu\u1EA5t huy\u1EBFt \u1ED3 \u1EA1t. C\u1EA7n ng\u01B0ng \u0103n u\u1ED1ng, l\u1EADp 2 \u0111\u01B0\u1EDDng truy\u1EC1n, truy\u1EC1n HCL kh\u1EA9n v\xE0 h\u1ED9i ch\u1EA9n n\u1ED9i soi c\u1EA7m m\xE1u (DSA/ph\u1EABu thu\u1EADt n\u1EBFu th\u1EA5t b\u1EA1i).`,
        warnings: [
          "Tr\xE1nh \u0111\u1EB7t \u1ED1ng th\xF4ng d\u1EA1 d\xE0y (n\u1EBFu XHTH \u1ED3 \u1EA1t ch\u1EC9 \u0111\u1EB7t qua \u0111\u01B0\u1EDDng MI\u1EC6NG).",
          "Omeprazol TTM (TE 1 mg/kg \xD7 2/ng\xE0y; NL 40 mg \xD7 2/ng\xE0y) + Vitamin K1 t\u1ED1i \u0111a 10 mg/ng\xE0y \xD7 3 ng\xE0y.",
          "\u0110i\u1EC1u ch\u1EC9nh r\u1ED1i lo\u1EA1n \u0111\xF4ng m\xE1u (FFP khi PT > 2 l\u1EA7n / INR > 1,5; K\u1EBFt t\u1EE7a l\u1EA1nh khi Fibrinogen < 1 g/L)."
        ]
      };
    }
    if (patient.severity === "warning_signs" && (narrowPP25 || lowPI && highCRT)) {
      return {
        branchType: "cpt",
        title: "C\u1EA2NH B\xC1O TI\u1EC0N S\u1ED0C / N\xC2NG B\u1EACC X\u1EEC TR\xCD NH\u01AF S\u1ED0C SXHD (M\u1EE5c 3.2.1.4 \u2014 Q\u0110 3848/2026)",
        recommendedFluid: isAdult ? "Ch\u1ED1ng s\u1ED1c theo Ph\u1EE5 l\u1EE5c 9 v\u1EDBi li\u1EC1u \u0111\u1EA7u CPT 10\u201315 ml/kg/h x 1 gi\u1EDD" : "\u0110\xE1nh gi\xE1 ngay S\u1ED1c SXHD: RL/NaCl 0,9% 10\u201320 ml/kg/h (xem Ph\u1EE5 l\u1EE5c 3 & 6)",
        rateMlKgH: isAdult ? 15 : 20,
        durationHours: 1,
        reasoning: `Theo M\u1EE5c 3.2.1.4 Q\u0110 3848/BYT (2026): SXHD c\u1EA3nh b\xE1o k\xE8m gi\u1EA3m t\u01B0\u1EDBi m\xE1u (PI ${patient.perfusionIndex ?? "< 0,7"} / CRT ${patient.crtSeconds ?? "\u2265 3"}s) v\xE0/ho\u1EB7c hi\u1EC7u \xE1p \u2264 25 mmHg (${patient.pulsePressureMmHg ?? "\u2264 25"} mmHg) ph\u1EA3i \u0111i\u1EC1u tr\u1ECB ngay nh\u01B0 S\u1ED1c SXHD!`,
        warnings: [
          'Chuy\u1EC3n ngay ph\xE2n \u0111\u1ED9 tr\xEAn CDSS sang "S\u1ED1c SXHD" \u0111\u1EC3 t\xEDnh ch\xEDnh x\xE1c b\u1EA3ng c\u1ECDc d\u1ECBch ch\u1ED1ng s\u1ED1c.',
          "Theo d\xF5i DHST, CRT/PI m\u1ED7i 15\u201330 ph\xFAt v\xE0 Hct m\u1ED7i 1 gi\u1EDD."
        ]
      };
    }
    if (patient.severity === "warning_signs" && (response === "refractory" || response === "worsened")) {
      if (isAdult) {
        return {
          branchType: "cpt",
          title: "NG\u01AF\u1EDCI L\u1EDAN DHCB V\xC0O S\u1ED0C: LI\u1EC0U \u0110\u1EA6U L\xC0 CAO PH\xC2N T\u1EEC 10\u201315 ML/KG/H (Ph\u1EE5 L\u1EE5c 5 & 9)",
          recommendedFluid: "Cao Ph\xE2n T\u1EED (\u01B0u ti\xEAn Dextran 40/70 ho\u1EB7c Gelatin): 10 \u2013 15 ml/kg/h \xD7 1 gi\u1EDD",
          rateMlKgH: 15,
          durationHours: 1,
          reasoning: "M\u1EE5c 3.2.2.2 & Ph\u1EE5 l\u1EE5c 5 (Q\u0110 3848/BYT 2026): Ng\u01B0\u1EDDi l\u1EDBn DHCB \u0111ang truy\u1EC1n d\u1ECBch m\xE0 xu\u1EA5t hi\u1EC7n s\u1ED1c (chi l\u1EA1nh, CRT > 3s ho\u1EB7c PI < 0,7, m\u1EA1ch nhanh nh\u1EB9, HA k\u1EB9t/t\u1EE5t, Hct t\u0103ng) \u2192 ch\u1ED1ng s\u1ED1c theo Ph\u1EE5 l\u1EE5c 9 v\u1EDBi li\u1EC1u \u0111\u1EA7u l\xE0 CPT 10\u201315 ml/kg/h.",
          warnings: [
            "\u0110i\u1EC1u tr\u1ECB \u0111\u1ED3ng th\u1EDDi g\xF3i ABCD (toan m\xE1u, xu\u1EA5t huy\u1EBFt, h\u1EA1 Ca++, h\u1EA1 \u0111\u01B0\u1EDDng huy\u1EBFt).",
            "\u0110o l\u1EA1i Hct v\xE0 \u0111\xE1nh gi\xE1 l\xE2m s\xE0ng/PI sau 1 gi\u1EDD."
          ]
        };
      } else {
        const hasSevereLiver = !!(patient.liverEnzymesAST_ALT && patient.liverEnzymesAST_ALT >= 1e3);
        return {
          branchType: "cpt",
          title: "TR\u1EBA EM / THI\u1EBEU NI\xCAN DHCB V\xC0O S\u1ED0C & HCT T\u0102NG (Ph\u1EE5 L\u1EE5c 3 & 4)",
          recommendedFluid: hasSevereLiver ? "T\u1ED5ng d\u1ECBch \u2264 60 ml/kg: \u0110i\u1EC7n gi\u1EA3i 10\u201320 ml/kg/h | T\u1ED5ng d\u1ECBch > 60 ml/kg + T\u1ED5n th\u01B0\u01A1ng gan n\u1EB7ng: ALBUMIN 10% (10\u201320 ml/kg/h \xD7 1h)" : "T\u1ED5ng d\u1ECBch \u2264 60 ml/kg: \u0110i\u1EC7n gi\u1EA3i 10\u201320 ml/kg/h \xD7 1h | T\u1ED5ng d\u1ECBch > 60 ml/kg: CPT 10\u201320 ml/kg/h \xD7 1h",
          rateMlKgH: 15,
          durationHours: 1,
          reasoning: "M\u1EE5c 3.2.1.4 & Ph\u1EE5 l\u1EE5c 3\u20134 (Q\u0110 3848/BYT 2026): N\u1EBFu s\u1ED1c + Hct t\u0103ng khi \u0111ang truy\u1EC1n DHCB: T\u1ED5ng d\u1ECBch \u2264 60 ml/kg \u2192 t\u0103ng \u0111i\u1EC7n gi\u1EA3i 10\u201320 ml/kg/h \xD7 1h; T\u1ED5ng d\u1ECBch > 60 ml/kg \u2192 d\xF9ng Albumin 10% n\u1EBFu c\xF3 t\u1ED5n th\u01B0\u01A1ng gan n\u1EB7ng, ho\u1EB7c CPT 10\u201320 ml/kg/h \xD7 1h n\u1EBFu kh\xF4ng t\u1ED5n th\u01B0\u01A1ng gan n\u1EB7ng.",
          warnings: [
            "X\u1EED tr\xED \u0111\u1ED3ng th\u1EDDi g\xF3i ABCD v\xE0 chuy\u1EC3n sang l\u01B0u \u0111\u1ED3 S\u1ED1c SXHD (Ph\u1EE5 l\u1EE5c 6 / 7).",
            "Theo d\xF5i DHST, CRT/PI m\u1ED7i 15\u201330 ph\xFAt."
          ]
        };
      }
    }
    const isHctHigh = currentHct !== void 0 && currentHct >= 40;
    if ((isHctHigh || response === "refractory") && patient.severity !== "warning_signs") {
      const cptRate = isAdult ? 15 : 20;
      return {
        branchType: "cpt",
        title: "NH\xC1NH CAO PH\xC2N T\u1EEC N\u1EA4C THANG (CPT ESCALATION \u2014 Ph\u1EE5 L\u1EE5c 6, 7, 9)",
        recommendedFluid: isAdult ? "Cao Ph\xE2n T\u1EED (\u01B0u ti\xEAn Dextran 40/70 ho\u1EB7c Gelatin): 10 \u2013 15 ml/kg/h \xD7 1 gi\u1EDD" : "Cao Ph\xE2n T\u1EED (\u01B0u ti\xEAn Dextran 40/70 ho\u1EB7c Gelatin): 10 \u2013 20 ml/kg/h \xD7 1 gi\u1EDD",
        rateMlKgH: cptRate,
        durationHours: 1,
        reasoning: `Kh\xF4ng c\u1EA3i thi\u1EC7n l\xE2m s\xE0ng v\u1EDBi Hct c\xF2n cao (${currentHct ?? "\u2265 40"}%). Chuy\u1EC3n Cao ph\xE2n t\u1EED \u0111\u1EC3 k\xE9o d\u1ECBch v\xE0o l\xF2ng m\u1EA1ch. Theo WHO (2025) & Q\u0110 3848/BYT: \u01B0u ti\xEAn Dextran ho\u1EB7c Gelatin, h\u1EA1n ch\u1EBF HES.`,
        warnings: [
          "\u0110o l\u1EA1i Hct t\u1EA1i gi\u01B0\u1EDDng v\xE0 PI/CRT sau 1 gi\u1EDD truy\u1EC1n CPT.",
          "N\u1EBFu t\u1ED5ng d\u1ECBch \u0111\xE3 b\xF9 \u2265 40\u201360 ml/kg c\xF2n s\u1ED1c \u2192 k\xEDch ho\u1EA1t S\u1ED1c th\u1EA5t b\u1EA1i b\xF9 d\u1ECBch (POCUS IVC / CVP / Albumin / V\u1EADn m\u1EA1ch)."
        ]
      };
    }
    if (response === "refractory" || response === "worsened" || patient.ivcStatus === "distended") {
      return {
        branchType: "refractory_shock",
        title: "L\u01AFU \u0110\u1ED2 S\u1ED0C TH\u1EA4T B\u1EA0I B\xD9 D\u1ECACH (Ph\u1EE5 L\u1EE5c 8 & 10 \u2014 Q\u0110 3848/2026)",
        recommendedFluid: "H\u1ED9i ch\u1EA9n + G\xF3i ABCD + \u0110o CVP / POCUS IVC + PLR/Test CPT 5 ml/kg/30ph + Albumin/V\u1EADn m\u1EA1ch",
        rateMlKgH: 5,
        durationHours: 0.5,
        reasoning: `S\u1ED1c k\xE9o d\xE0i ho\u1EB7c kh\xF4ng \u0111\xE1p \u1EE9ng b\xF9 d\u1ECBch. S\u1EED d\u1EE5ng ph\xE2n nh\xE1nh 3 m\u1EE9c CVP/POCUS (< 10: b\xF9 CPT/Albumin; 10\u201315: PLR/Test CPT xem PI t\u0103ng \u2265 10%; > 15: Adrenalin/Noradrenalin ho\u1EB7c Dobutamin n\u1EBFu ph\xF9 ph\u1ED5i).`,
        warnings: [
          "H\u1ED9i ch\u1EA9n khoa / b\u1EC7nh vi\u1EC7n / tuy\u1EBFn tr\xEAn v\xE0 c\xE2n nh\u1EAFc \u0111\u1EB7t NKQ th\u1EDF m\xE1y (\u01B0u ti\xEAn Ketamin).",
          "Ki\u1EC3m tra \u0111\u1EA7y \u0111\u1EE7 g\xF3i ABCD theo tu\u1ED5i (M\u1EE5c 4.4.1 / 4.4.2)."
        ]
      };
    }
    const fluidInfo = resolveCrystalloidFluid(patient);
    return {
      branchType: "standard",
      title: "PH\xC1C \u0110\u1ED2 B\xD9 D\u1ECACH CHU\u1EA8N THEO Q\u0110 3848/Q\u0110-BYT (08/12/2026)",
      recommendedFluid: fluidInfo.isContraindicatedRL ? `${fluidInfo.name} (Tr\xE1nh Ringer Lactat)` : `${fluidInfo.name} ho\u1EB7c NaCl 0.9%`,
      rateMlKgH: patient.severity === "warning_signs" ? 6 : isAdult ? 15 : 20,
      durationHours: patient.severity === "warning_signs" ? 2 : 1,
      reasoning: fluidInfo.reason || `B\xF9 d\u1ECBch tinh th\u1EC3 gi\u1EA3m b\u1EADc theo \u0111\xFAng s\u01A1 \u0111\u1ED3 ${patient.severity === "warning_signs" ? isAdult ? "Ph\u1EE5 l\u1EE5c 5" : "Ph\u1EE5 l\u1EE5c 3\u20134" : isAdult ? "Ph\u1EE5 l\u1EE5c 9\u201310" : "Ph\u1EE5 l\u1EE5c 6\u20138"} Q\u0110 3848/Q\u0110-BYT (2026), k\u1EBFt h\u1EE3p theo d\xF5i \u0111\u1ED9 \u1EA5m chi, CRT/PI, Hct v\xE0 n\u01B0\u1EDBc ti\u1EC3u.`,
      warnings: [
        "\u0110o l\u1EA1i Hct, \u0111\u1ED9 \u1EA5m chi, CRT/PI v\xE0 sinh hi\u1EC7u tr\u01B0\u1EDBc m\u1ED7i l\u1EA7n \u0111\u1ED5i t\u1ED1c \u0111\u1ED9 d\u1ECBch.",
        "Duy tr\xEC n\u01B0\u1EDBc ti\u1EC3u \u2265 0,5 \u2013 1 ml/kg/gi\u1EDD (t\xEDnh theo CN hi\u1EC7u ch\u1EC9nh n\u1EBFu th\u1EEBa c\xE2n/b\xE9o ph\xEC)."
      ]
    };
  }
  function generateDengueCDSSPlan(patient, customDurations, customRates) {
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
    const colloidPlan = calculateColloidSchedule(patient, effectiveWeight, "dextran40", customDurations, customRates);
    const piInterpretation = interpretPerfusionIndex(patient.perfusionIndex);
    const pocusInterpretation = interpretPocusIvc(patient.ivcStatus);
    const outpatientOralPlan = calculateOutpatientOralPlan(patient, effectiveWeight);
    const specialPopulationDirectives = evaluateSpecialPopulations(patient, weightResult);
    let defaultCvpTier = "mid";
    if (patient.ivcStatus === "collapsed" || patient.cvpValue !== void 0 && patient.cvpValue < 10) {
      defaultCvpTier = "low";
    } else if (patient.ivcStatus === "distended" || patient.cvpValue !== void 0 && patient.cvpValue > 15) {
      defaultCvpTier = "high";
    }
    const defaultHemodynamic = {
      cvpLevel: defaultCvpTier === "high" ? "high" : "low_normal",
      cvpTier: defaultCvpTier,
      cardiacContractility: "normal",
      vascularTone: "normal",
      isOverloaded: patient.ivcStatus === "distended"
    };
    const vasopressorDecision = evaluateVasopressorAlgorithm(defaultHemodynamic, effectiveWeight, patient.ageYears);
    const { dopamin, noradrenalin, dobutamin, adrenalin } = calculateVasopressorDoses(effectiveWeight, patient.ageYears);
    const bloodProducts = calculateBloodProducts(patient, effectiveWeight);
    const nacProtocol = calculateNACProtocol(patient, effectiveWeight);
    const abcsChecklist = calculateABCSChecklist(patient, effectiveWeight);
    const branchDecision = calculateBranchDecision(patient, effectiveWeight);
    const alerts = [];
    if (patient.severity === "severe_shock") {
      alerts.push({
        id: "alert_severe_shock_cpr",
        level: "danger",
        title: "S\u1ED0C SXHD N\u1EB6NG \u2014 KI\u1EC2M TRA NGAY M\u1EA0CH TRUNG T\xC2M TR\u01AF\u1EDAC B\xD9 D\u1ECACH (M\u1EE5c 3.4)",
        message: "\u0110\xE1nh gi\xE1 ngay \u0111\u01B0\u1EDDng th\u1EDF, nh\u1ECBp th\u1EDF v\xE0 m\u1EA1ch trung t\xE2m (c\u1EA3nh/b\u1EB9n; c\xE1nh tay \u1EDF nh\u0169 nhi). N\u1EBFu KH\xD4NG c\xF3 m\u1EA1ch trung t\xE2m \u2192 ti\u1EBFn h\xE0nh H\u1ED3i sinh tim ph\u1ED5i (CPR) ngay! N\u1EBFu c\xF2n m\u1EA1ch: b\u01A1m TM nhanh 15\u201320 ml/kg trong 15 ph\xFAt.",
        ruleCode: "SEVERE_SHOCK_CPR_CHECK_2026"
      });
    } else if (patient.severity === "shock") {
      alerts.push({
        id: "alert_shock",
        level: "warning",
        title: "S\u1ED0C SXHD \u2014 THEO D\xD5I DHST, CRT/PI M\u1ED6I 15\u201330 PH\xDAT & HCT SAU 1 GI\u1EDC",
        message: `T\u1EA3i nhanh ${ageGroup === "adult" ? "15" : "20"} ml/kg/h trong gi\u1EDD \u0111\u1EA7u (tr\u1EBB em t\u1EE5t HA n\u1EB7ng: 20 ml/kg/30 ph\xFAt). \u0110\xE1nh gi\xE1 l\u1EA1i l\xE2m s\xE0ng, PI/CRT v\xE0 Hct t\u1EA1i gi\u01B0\u1EDDng ngay sau 1 gi\u1EDD.`,
        ruleCode: "SHOCK_RESUS_1H"
      });
    }
    if (patient.severity === "warning_signs" && (patient.pulsePressureMmHg !== void 0 && patient.pulsePressureMmHg <= 25 || patient.perfusionIndex !== void 0 && patient.perfusionIndex < 0.7)) {
      alerts.push({
        id: "alert_dhcb_escalate_shock",
        level: "danger",
        title: "DHCB K\xC8M GI\u1EA2M T\u01AF\u1EDAI M\xC1U (PI < 0,7) HO\u1EB6C HI\u1EC6U \xC1P \u2264 25 mmHg \u2014 X\u1EEC TR\xCD NH\u01AF S\u1ED0C SXHD",
        message: "Theo M\u1EE5c 3.2.1.4 Q\u0110 3848/BYT (2026): SXHD c\u1EA3nh b\xE1o c\xF3 chi l\u1EA1nh, CRT \u2265 3s ho\u1EB7c PI < 0,7, l\u1EEB \u0111\u1EEB/v\u1EADt v\xE3, HA c\xF2n b\xECnh th\u01B0\u1EDDng nh\u01B0ng hi\u1EC7u \xE1p \u2264 25 mmHg ph\u1EA3i x\u1EED tr\xED ngay theo ph\xE1c \u0111\u1ED3 S\u1ED1c SXHD.",
        ruleCode: "DHCB_PP25_ESCALATION_2026"
      });
    }
    if (piInterpretation && (piInterpretation.category === "shock" || piInterpretation.category === "severe_shock")) {
      alerts.push({
        id: "alert_pi_critical",
        level: "danger",
        title: `CH\u1EC8 S\u1ED0 T\u01AF\u1EDAI M\xC1U NGO\u1EA0I BI\xCAN PI = ${piInterpretation.value}% \u2014 ${piInterpretation.label.toUpperCase()}`,
        message: `${piInterpretation.action} (Ph\u1EE5 l\u1EE5c 14 Q\u0110 3848/BYT 2026).`,
        ruleCode: "PI_LOW_2026"
      });
    }
    if (patient.ivcStatus === "distended") {
      alerts.push({
        id: "alert_pocus_overload",
        level: "danger",
        title: "SI\xCAU \xC2M POCUS IVC C\u0102NG PH\u1ED2NG (X\u1EB8P < 20%) \u2014 C\u1EA2NH B\xC1O D\u01AF D\u1ECACH / QU\xC1 T\u1EA2I",
        message: "M\u1EE5c 3.3.1.4 & Ph\u1EE5 l\u1EE5c 13 Q\u0110 3848/BYT (2026): IVC gi\xE3n to c\u0103ng ph\u1ED3ng c\u1EA3 2 th\xEC h\xF4 h\u1EA5p. NG\u01AFNG D\u1ECACH ngay, xem x\xE9t Dobutamin 5\u201310 \xB5g/kg/ph\xFAt (n\u1EBFu ph\xF9 ph\u1ED5i) ho\u1EB7c Adrenalin/Noradrenalin (n\u1EBFu c\xF2n s\u1ED1c).",
        ruleCode: "POCUS_IVC_DISTENDED_2026"
      });
    }
    if (weightResult.isObese) {
      alerts.push({
        id: "alert_obese",
        level: "danger",
        title: patient.isPregnant3rdTrimester ? "PH\u1EE4 N\u1EEE MANG THAI 3 TH\xC1NG CU\u1ED0I \u2014 D\xD9NG C\xC2N N\u1EB6NG HI\u1EC6U CH\u1EC8NH" : patient.ageYears >= 16 ? "NG\u01AF\u1EDCI L\u1EDAN TH\u1EEAA C\xC2N / B\xC9O PH\xCC (BMI \u2265 25) \u2014 PH\u1EE4 L\u1EE4C 11" : "TR\u1EBA EM TH\u1EEAA C\xC2N / B\xC9O PH\xCC \u2014 C\xC2N N\u1EB6NG HI\u1EC6U CH\u1EC8NH CDC 2014",
        message: weightResult.warningText || `\xC1p d\u1EE5ng C\xE2n n\u1EB7ng hi\u1EC7u ch\u1EC9nh ${effectiveWeight} kg \u0111\u1EC3 ph\xF2ng qu\xE1 t\u1EA3i d\u1ECBch v\xE0 \u0111\xE1nh gi\xE1 l\u1EA1i b\u1EB1ng POCUS IVC / CVP sau gi\u1EDD \u0111\u1EA7u.`,
        ruleCode: "OBESE_ADJUSTED_WEIGHT_PL11"
      });
    }
    if (patient.comorbidities?.ckd) {
      alerts.push({
        id: "alert_ckd_cap",
        level: "danger",
        title: "B\u1EC6NH TH\u1EACN M\u1EA0N (CKD): GI\u1EDAI H\u1EA0N T\u1ED0C \u0110\u1ED8 B\xD9 D\u1ECACH T\u1ED0I \u0110A 5 \u2013 7 ML/KG/GI\u1EDC (M\u1EE5c 5.7.3)",
        message: "Ng\u01B0\u1EDDi b\u1EC7nh CKD c\xF3 nguy c\u01A1 AKI t\u0103ng 3\u20135 l\u1EA7n v\xE0 r\u1EA5t d\u1EC5 ph\xF9 ph\u1ED5i c\u1EA5p. B\xF9 d\u1ECBch t\u1ED1i \u0111a 5\u20137 ml/kg/gi\u1EDD (gi\u1EA3m h\u01A1n n\u1EBFu CKD 4\u20135), tr\xE1nh HES v\xE0 thu\u1ED1c \u0111\u1ED9c th\u1EADn, ch\u1EC9nh li\u1EC1u m\u1ECDi thu\u1ED1c theo eGFR.",
        ruleCode: "CKD_FLUID_CAP_2026"
      });
    }
    if (patient.comorbidities?.diabetes) {
      alerts.push({
        id: "alert_diabetes_meds",
        level: "warning",
        title: "\u0110\xC1I TH\xC1O \u0110\u01AF\u1EDCNG: NG\u01AFNG METFORMIN & SGLT2i NGAY KHI NH\u1EACP VI\u1EC6N (M\u1EE5c 5.7.1)",
        message: "T\u1EA1m ng\u01B0ng Metformin (toan lactic) v\xE0 SGLT2i (DKA \u0111\u01B0\u1EDDng huy\u1EBFt b\xECnh th\u01B0\u1EDDng). Chuy\u1EC3n Insulin \u0111\xEDch ICU 140\u2013180 mg/dL (ADA 2025), ngo\xE0i ICU 140\u2013200 mg/dL; \u01B0u ti\xEAn Ringer lactat, tr\xE1nh Dextrose 5% tr\u1EEB khi h\u1EA1 \u0111\u01B0\u1EDDng huy\u1EBFt.",
        ruleCode: "DIABETES_MANAGEMENT_2026"
      });
    }
    if (patient.comorbidities?.heartDisease) {
      alerts.push({
        id: "alert_heart_disease",
        level: "danger",
        title: "B\u1EC6NH TIM M\u1EA0CH M\u1EA0N: D\xD9NG PLR / TEST D\u1ECACH 5 ML/KG + POCUS IVC (M\u1EE5c 5.7.2)",
        message: "Ch\u1EB9n beta l\xE0m che l\u1EA5p m\u1EA1ch nhanh b\xF9 tr\u1EEB; d\u1EC5 ph\xF9 ph\u1ED5i c\u1EA5p khi b\xF9 d\u1ECBch v\xE0 khi t\xE1i h\u1EA5p thu. D\xF9ng Dobutamin n\u1EBFu EF < 30%, tr\xE1nh Noradrenalin \u0111\u01A1n thu\u1EA7n.",
        ruleCode: "HEART_DISEASE_2026"
      });
    }
    if (patient.comorbidities?.thalassemia) {
      alerts.push({
        id: "alert_thalassemia",
        level: "warning",
        title: "THI\u1EBEU M\xC1U TAN M\xC1U / THALASSEMIA: TRUY\u1EC0N M\xC1U S\u1EDAM DUY TR\xCC HCT 25\u201330% (M\u1EE5c 5.5)",
        message: "Hct n\u1EC1n th\u1EA5p; ch\u1ECDn NaCl 0,9% ho\u1EB7c Ringer acetat; truy\u1EC1n m\xE1u s\u1EDBm khi Hct < 30% sau b\xF9 d\u1ECBch ch\u1ED1ng s\u1ED1c v\xE0 theo d\xF5i s\xE1t men tim, ch\u1EE9c n\u0103ng gan.",
        ruleCode: "THALASSEMIA_2026"
      });
    }
    if (patient.ageYears >= 60) {
      alerts.push({
        id: "alert_elderly",
        level: "warning",
        title: "NG\u01AF\u1EDCI CAO TU\u1ED4I (\u2265 60 TU\u1ED4I): T\u1EEC VONG CAO 3\u20135\xD7, NG\u01AFNG ASPIRIN/NSAID/CLOPIDOGREL (M\u1EE5c 5.3)",
        message: "Tri\u1EC7u ch\u1EE9ng th\u01B0\u1EDDng kh\xF4ng \u0111i\u1EC3n h\xECnh, nh\u1ECBp tim kh\xF4ng t\u0103ng b\xF9 tr\u1EEB khi t\u1EE5t HA. Theo d\xF5i ph\xF9 ph\u1ED5i m\u1ED7i 2\u20134 gi\u1EDD v\xE0 ch\u1EC9nh li\u1EC1u thu\u1ED1c theo eGFR.",
        ruleCode: "ELDERLY_2026"
      });
    }
    if (patient.serumAlbuminGDl !== void 0 && patient.serumAlbuminGDl <= 2.5) {
      alerts.push({
        id: "alert_low_albumin",
        level: "danger",
        title: `ALBUMIN M\xC1U TH\u1EA4P (${patient.serumAlbuminGDl} g/dL \u2264 2,5 g/dL) \u2014 C\xC2N NH\u1EAEC B\xD9 ALBUMIN`,
        message: ageGroup === "adult" ? "Ng\u01B0\u1EDDi l\u1EDBn c\xF3 Albumin \u2264 2,5 g/dL: xem x\xE9t Albumin 10\u201320% li\u1EC1u 1 g/kg trong 4\u20136h khi s\u1ED1c n\u1EB7ng, suy gan/th\u1EADn, ARDS ho\u1EB7c t\u1ED5ng CPT \u2265 20\u201330 ml/kg." : "Tr\u1EBB em c\xF3 Albumin < 2,5 g/dL: ch\u1EC9 \u0111\u1ECBnh truy\u1EC1n Albumin 10% (5\u201320 ml/kg/h; KH\xD4NG ph\u1ED1i h\u1EE3p c\xF9ng CPT) n\u1EBFu s\u1ED1c k\xE9o d\xE0i/ARDS.",
        ruleCode: "LOW_ALBUMIN_2026"
      });
    }
    if (colloidPlan.isOverLimit) {
      alerts.push({
        id: "alert_colloid_limit",
        level: "danger",
        title: `C\u1EA2NH B\xC1O T\u1ED4NG LI\u1EC0U CAO PH\xC2N T\u1EEC \u0110\u1EA0T ${colloidPlan.totalColloidMlPerKg} ML/KG`,
        message: `T\u1ED5ng l\u01B0\u1EE3ng CPT d\u1EF1 ki\u1EBFn v\u01B0\u1EE3t ng\u01B0\u1EE1ng ${ageGroup === "adult" ? "30" : "60"} ml/kg. WHO (2025) & Q\u0110 3848 c\u1EA3nh b\xE1o nguy c\u01A1 AKI v\xE0 RL\u0110M; c\xE2n nh\u1EAFc \u0111o CVP/POCUS v\xE0 chuy\u1EC3n Albumin (kh\xF4ng ph\u1ED1i h\u1EE3p Albumin 10% c\xF9ng CPT).`,
        ruleCode: "COLLOID_SAFETY_LIMIT"
      });
    }
    if (branchDecision.branchType === "blood") {
      alerts.push({
        id: "alert_bleeding",
        level: "danger",
        title: "B\xC1O \u0110\u1ED8NG \u0110\u1ECE: XU\u1EA4T HUY\u1EBET N\u1EB6NG / M\u1EA4T M\xC1U C\u1EA4P (Ph\u1EE5 l\u1EE5c 12)",
        message: "Hct gi\u1EA3m th\u1EA5p/nhanh ho\u1EB7c \u0111ang xu\u1EA5t huy\u1EBFt \u1ED3 \u1EA1t k\xE8m s\u1ED1c. Kh\u1EA9n tr\u01B0\u01A1ng truy\u1EC1n H\u1ED3ng c\u1EA7u l\u1EAFng 5\u201310 ml/kg song song CPT 10 ml/kg/h v\xE0 h\u1ED9i ch\u1EA9n n\u1ED9i soi c\u1EA7m m\xE1u.",
        ruleCode: "OCCULT_BLEEDING_ALERT"
      });
    } else if (branchDecision.branchType === "cpt") {
      alerts.push({
        id: "alert_cpt_escalation",
        level: "danger",
        title: "B\xC1O \u0110\u1ED8NG: C\u1EA6N N\xC2NG B\u1EACC CAO PH\xC2N T\u1EEC / X\u1EEC TR\xCD S\u1ED0C",
        message: branchDecision.recommendedFluid,
        ruleCode: "CPT_ESCALATION_ALERT"
      });
    }
    if (patient.liverEnzymesAST_ALT && patient.liverEnzymesAST_ALT >= 400 && patient.liverEnzymesAST_ALT < 1e3) {
      alerts.push({
        id: "alert_liver_moderate",
        level: "warning",
        title: "T\u1ED4N TH\u01AF\u01A0NG GAN TRUNG B\xCCNH (AST/ALT 400 \u2013 <1000 U/L): TR\xC1NH RINGER LACTAT & PARACETAMOL",
        message: `Men gan ${patient.liverEnzymesAST_ALT} U/L (M\u1EE5c 4.6.3 Q\u0110 3848/2026). Chuy\u1EC3n sang NaCl 0,9% ho\u1EB7c Ringer acetat; tr\xE1nh thu\u1ED1c \u0111\u1ED9c gan; n\u1EBFu c\u1EA7n CPT xem x\xE9t Albumin 5\u201310%.`,
        ruleCode: "LIVER_INJURY_MODERATE"
      });
    }
    if (nacProtocol.indicated && nacProtocol.severityLevel === "acute_liver_failure") {
      alerts.push({
        id: "alert_liver_failure",
        level: "danger",
        title: "T\u1ED4N TH\u01AF\u01A0NG GAN N\u1EB6NG / SUY GAN C\u1EA4P (AST/ALT \u2265 1000 U/L) \u2014 PH\xC1C \u0110\u1ED2 NAC 3 B\u1EACC",
        message: `M\u1EE5c 4.6.3 Q\u0110 3848/2026: TR\xC1NH Ringer Lactat & Paracetamol; \u01B0u ti\xEAn Ringer acetat / NaCl 0,9%, Albumin 5\u201310%, Vitamin K1 (max 10 mg/ng\xE0y) v\xE0 c\xE2n nh\u1EAFc truy\u1EC1n t\u0129nh m\u1EA1ch NAC (${nacProtocol.weightTierLabel}).`,
        ruleCode: "ACUTE_LIVER_FAILURE_ALERT"
      });
    }
    if (totalDurationHours > 48) {
      alerts.push({
        id: "alert_prolonged_fluid_48h",
        level: "danger",
        title: "T\u1ED4NG TH\u1EDCI GIAN TRUY\u1EC0N D\u1ECACH V\u01AF\u1EE2T QU\xC1 48 GI\u1EDC (NGUY C\u01A0 QU\xC1 T\u1EA2I C\u1EA4P)",
        message: "Theo Q\u0110 3848/BYT (2026): Th\u1EDDi gian truy\u1EC1n d\u1ECBch th\xF4ng th\u01B0\u1EDDng kh\xF4ng qu\xE1 24 \u2013 48 gi\u1EDD (v\xE0 kh\xF4ng c\u1EA7n b\xF9 d\u1ECBch sau h\u1EBFt s\u1ED1c 24 gi\u1EDD). R\xE0 so\xE1t ngay POCUS IVC, ran ph\u1ED5i v\xE0 ti\xEAu chu\u1EA9n ng\u01B0ng d\u1ECBch.",
        ruleCode: "FLUID_OVERLOAD_RISK_48H"
      });
    } else if (totalDurationHours > 24 && patient.severity !== "severe_shock") {
      alerts.push({
        id: "alert_monitor_fluid_24h",
        level: "info",
        title: "TH\u1EDCI GIAN TRUY\u1EC0N D\u1ECACH > 24 GI\u1EDC \u2014 R\xC0 SO\xC1T TI\xCAU CHU\u1EA8N NG\u01AFNG D\u1ECACH",
        message: "Q\u0110 3848/BYT (2026): Th\u01B0\u1EDDng xem x\xE9t ng\u01B0ng d\u1ECBch sau 24 \u2013 48 gi\u1EDD (\u0111\u1EB7c bi\u1EC7t sau h\u1EBFt s\u1ED1c 24 gi\u1EDD khi chi \u1EA5m, CRT < 2s, PI b\xECnh th\u01B0\u1EDDng, Hct \u1ED5n \u0111\u1ECBnh v\xE0 ti\u1EC3u \u2265 0,5 ml/kg/h).",
        ruleCode: "FLUID_MONITOR_24H"
      });
    }
    if (patient.dayOfIllness && patient.dayOfIllness >= 6) {
      alerts.push({
        id: "alert_reabsorption_phase",
        level: "warning",
        title: `NG\xC0Y TH\u1EE8 ${patient.dayOfIllness} C\u1EE6A B\u1EC6NH \u2014 GIAI \u0110O\u1EA0N H\u1ED2I PH\u1EE4C & T\xC1I H\u1EA4P THU D\u1ECACH`,
        message: "D\u1ECBch t\u1EEB khoang k\u1EBD \u0111ang t\xE1i h\u1EA5p thu m\u1EA1nh v\u1EC1 l\xF2ng m\u1EA1ch (Hct gi\u1EA3m pha lo\xE3ng sinh l\xFD). Gi\u1EA3m/ng\u01B0ng truy\u1EC1n d\u1ECBch k\u1ECBp th\u1EDDi khi huy\u1EBFt \u0111\u1ED9ng \u1ED5n \u0111\u1ECBnh \u0111\u1EC3 ng\u0103n ph\xF9 ph\u1ED5i c\u1EA5p; c\xE2n nh\u1EAFc Furosemid li\u1EC1u th\u1EA5p 0,5 mg/kg v\xE0o N7 n\u1EBFu qu\xE1 t\u1EA3i kh\xF4ng s\u1ED1c.",
        ruleCode: "REABSORPTION_PHASE_DAY6_7"
      });
    }
    const dateStr = (/* @__PURE__ */ new Date()).toLocaleDateString("vi-VN");
    const timeNowStr = (/* @__PURE__ */ new Date()).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
    const severityLabel = patient.severity === "warning_signs" ? "SXHD c\xF3 D\u1EA5u hi\u1EC7u c\u1EA3nh b\xE1o" : patient.severity === "shock" ? "S\u1ED1c SXHD" : "S\u1ED1c SXHD n\u1EB7ng";
    const soapLines = [
      `--- K\u1EBE HO\u1EA0CH \u0110I\u1EC0U TR\u1ECA SXHD DENGUE (Q\u0110 3848/Q\u0110-BYT ng\xE0y 08/12/2026) [${dateStr} ${timeNowStr}] ---`,
      `B\u1EC7nh nh\xE2n: ${patient.ageYears} tu\u1ED5i | Gi\u1EDBi: ${patient.gender === "male" ? "Nam" : "N\u1EEF"}${patient.dayOfIllness ? ` | Ng\xE0y b\u1EC7nh: N${patient.dayOfIllness}` : ""} | Ph\xE2n \u0111\u1ED9: ${severityLabel}`,
      `C\xE2n n\u1EB7ng th\u1EF1c: ${patient.actualWeightKg} kg | Chu\u1EA9n/IBW: ${weightResult.standardWeightKg} kg | C\xE2n n\u1EB7ng t\xEDnh d\u1ECBch: ${effectiveWeight} kg${weightResult.isObese ? " (\u0110\xC3 HI\u1EC6U CH\u1EC8NH \u2014 Ph\u1EE5 l\u1EE5c 11)" : ""}`,
      ...patient.currentHctPercent !== void 0 || piInterpretation || patient.ivcStatus !== "unknown" ? [`Th\xF4ng s\u1ED1 theo d\xF5i: ${[
        patient.currentHctPercent !== void 0 ? `Hct ${patient.currentHctPercent}%` : "",
        piInterpretation ? `PI ${piInterpretation.value}% (${piInterpretation.label})` : "",
        patient.crtSeconds !== void 0 ? `CRT ${patient.crtSeconds}s` : "",
        patient.pulsePressureMmHg !== void 0 ? `Hi\u1EC7u \xE1p ${patient.pulsePressureMmHg} mmHg` : "",
        patient.ivcStatus && patient.ivcStatus !== "unknown" ? pocusInterpretation.label : ""
      ].filter(Boolean).join(" | ")}`] : [],
      ...specialPopulationDirectives.length > 0 ? [`\u0110\u1ED1i t\u01B0\u1EE3ng \u0111\u1EB7c bi\u1EC7t / B\u1EC7nh n\u1EC1n: ${specialPopulationDirectives.map((d) => `${d.title} (${d.badge})`).join("; ")}`] : [],
      `
1. NH\xC1NH X\u1EEC TR\xCD L\xC2M S\xC0NG: ${branchDecision.title}`,
      `  \u2022 H\u01B0\u1EDBng x\u1EED tr\xED: ${branchDecision.recommendedFluid}`,
      `  \u2022 L\xFD lu\u1EADn: ${branchDecision.reasoning}`,
      `
2. B\u1EA2NG C\u1ECCC D\u1ECACH \u0110I\u1EC0U TR\u1ECA (${fluidInfo.name} \u2014 T\u1ED5ng ${totalVolumeMl} ml / ${totalDurationHours}h):`,
      ...rows.map((r) => `  \u2022 C\u1EEF ${r.stepIndex}: ${r.timeWindow} | M\xE1y: ${r.pumpRateMlH} ml/h (VTBI ${r.totalMl} ml, KVO ${r.kvoRateMlH} ml/h) | ${r.rateMlKgH} ml/kg/h (${r.dropsPerMin} gi\u1ECDt/ph) | Treo th\xEAm ${r.bottlesToHang} chai 500ml`),
      `
3. PH\xC1C \u0110\u1ED2 CAO PH\xC2N T\u1EEC (CPT \u2014 WHO 2025: \u01B0u ti\xEAn Dextran/Gelatin, h\u1EA1n ch\u1EBF HES):`,
      `  \u2022 Lo\u1EA1i d\u1ECBch: ${colloidPlan.colloidName} | Ng\u01B0\u1EE1ng c\xE2n nh\u1EAFc Albumin: ${colloidPlan.safeLimitVolumeMl} ml`,
      ...colloidPlan.rows.map((r) => `    - C\u1EEF ${r.stepIndex} (${r.fluidName}): ${r.timeWindow} | ${r.pumpRateMlH} ml/h (${r.rateMlKgH} ml/kg/h) | VTBI ${r.stepVolumeMl} ml | T\xEDch l\u0169y CPT: ${r.cumulativeColloidMlPerKg} ml/kg`),
      `
4. H\u1ED2I S\u1EE8C HUY\u1EBET \u0110\u1ED8NG 3 NH\xC1NH CVP/POCUS & B\u01A0M TI\xCAM \u0110I\u1EC6N 50ML (Ph\u1EE5 l\u1EE5c 8 & 10):`,
      `  \u2022 CVP < 10 / POCUS thi\u1EBFu d\u1ECBch: CPT ho\u1EB7c Albumin (TE: Albumin 10% kh\xF4ng ph\u1ED1i h\u1EE3p CPT; NL: Albumin 10\u201320% 1 g/kg trong 4\u20136h).`,
      `  \u2022 CVP 10\u201315: PLR ho\u1EB7c Test CPT 5 ml/kg/30ph (${vasopressorDecision.fluidTestMl} ml) \u2014 \u0111\xE1p \u1EE9ng n\u1EBFu CO ho\u1EB7c PI t\u0103ng \u2265 10%.`,
      `  \u2022 CVP > 15 / POCUS d\u01B0 d\u1ECBch: S\u1ED1c \u2192 Adrenalin (pha ${adrenalin.totalMg} mg/50ml, 0,05\u20131 \xB5g/kg/ph) ho\u1EB7c Noradrenalin (pha ${noradrenalin.totalMg} mg/50ml, ${ageGroup === "adult" ? "0,05\u20132" : "0,05\u20131"} \xB5g/kg/ph); Ph\xF9 ph\u1ED5i \u2192 Ng\u01B0ng d\u1ECBch + Dobutamin (pha ${dobutamin.totalMg} mg/50ml, 5\u201310 \xB5g/kg/ph).`,
      `
5. G\xD3I ABCD (${abcsChecklist.protocolLabel}) & CH\u1EBE PH\u1EA8M M\xC1U (Ph\u1EE5 l\u1EE5c 12):`,
      `  \u2022 A (Toan m\xE1u): ${abcsChecklist.acidosis.action}`,
      `  \u2022 B (Xu\u1EA5t huy\u1EBFt): ${abcsChecklist.bleeding.action}`,
      `  \u2022 C (Calci): ${abcsChecklist.calcium.action}`,
      `  \u2022 D (\u0110\u01B0\u1EDDng huy\u1EBFt): ${abcsChecklist.sugar.action}`,
      ...abcsChecklist.hyponatremia ? [`  \u2022 Na+ (H\u1EA1 Natri n\u1EB7ng): ${abcsChecklist.hyponatremia.action}`] : [],
      ...nacProtocol.indicated ? [`  \u2022 Suy gan c\u1EA5p / NAC (${nacProtocol.weightTierLabel}): 150 mg/kg (1h) \u2192 50 mg/kg (4h) \u2192 100 mg/kg (16h) \u2192 duy tr\xEC 100 mg/kg/ng\xE0y (48\u201372h). Tr\xE1nh RL & Paracetamol.`] : [],
      `
6. TI\xCAU CHU\u1EA8N NG\u01AFNG D\u1ECACH (M\u1EE5c 3.4.1.4) & XU\u1EA4T VI\u1EC6N (M\u1EE5c 3.5):`,
      ...DENGUE_DISCONTINUATION_CHECKLIST.map((c) => `  \u2022 ${c}`),
      `  \u2022 Xu\u1EA5t vi\u1EC7n \u0111\u1EE7 6 ti\xEAu ch\xED: ${DENGUE_DISCHARGE_CRITERIA.join(" | ")}`
    ];
    const firstStep = rows[0];
    const referralLines = [
      `================================================================`,
      `GI\u1EA4Y T\xD3M T\u1EAET \u0110I\u1EC0U TR\u1ECA S\u1ED0T XU\u1EA4T HUY\u1EBET DENGUE K\xC8M GI\u1EA4Y CHUY\u1EC2N TUY\u1EBEN`,
      `(Ph\u1EE5 l\u1EE5c 15 \u2014 Ban h\xE0nh k\xE8m theo Q\u0110 3848/Q\u0110-BYT ng\xE0y 08/12/2026)`,
      `================================================================`,
      `Ng\xE0y gi\u1EDD t\xF3m t\u1EAFt : ${timeNowStr}, ${dateStr}`,
      `H\u1ECD t\xEAn ng\u01B0\u1EDDi b\u1EC7nh: ..............................................`,
      `Tu\u1ED5i / Gi\u1EDBi      : ${patient.ageYears} tu\u1ED5i / ${patient.gender === "male" ? "Nam" : "N\u1EEF"} | Ng\xE0y b\u1EC7nh: ${patient.dayOfIllness ? `Ng\xE0y ${patient.dayOfIllness}` : "-"}`,
      `C\xE2n n\u1EB7ng th\u1EF1c    : ${patient.actualWeightKg} kg | Chi\u1EC1u cao: ${patient.heightCm ? `${patient.heightCm} cm` : "-"} | CN t\xEDnh d\u1ECBch: ${effectiveWeight} kg${weightResult.isObese ? " (Hi\u1EC7u ch\u1EC9nh PL 11)" : ""}`,
      `Ch\u1EA9n \u0111o\xE1n ph\xE2n \u0111\u1ED9: ${severityLabel}`,
      `----------------------------------------------------------------`,
      `[I. L\xC2M S\xC0NG T\u1EA0I TH\u1EDCI \u0110I\u1EC2M CHUY\u1EC2N]`,
      `  - \u0110\u1ED9 \u1EA5m chi, CRT / PI : ${[
        patient.crtSeconds !== void 0 ? `CRT ${patient.crtSeconds} gi\xE2y` : "CRT: -",
        piInterpretation ? `PI ${piInterpretation.value}% (${piInterpretation.label})` : "PI: -"
      ].join(" | ")}`,
      `  - M\u1EA1ch (l/ph)         : ...... l/ph   | HA (mmHg): ...... / ......${patient.pulsePressureMmHg !== void 0 ? ` (Hi\u1EC7u \xE1p ${patient.pulsePressureMmHg} mmHg)` : ""}`,
      `  - Nh\u1ECBp th\u1EDF (l/ph)     : ...... l/ph   | SpO2 (%): ...... %`,
      `  - N\u01B0\u1EDBc ti\u1EC3u (ml)      : ...... ml/h`,
      `  - CVP / Si\xEAu \xE2m POCUS : ${patient.cvpValue !== void 0 ? `CVP ${patient.cvpValue} cmH2O` : "CVP: -"} | ${pocusInterpretation.label}`,
      `----------------------------------------------------------------`,
      `[II. X\xC9T NGHI\u1EC6M]`,
      `  - Hct (%)             : ${patient.currentHctPercent !== void 0 ? `${patient.currentHctPercent}%` : "-"} (N\u1EC1n: ${patient.baselineHctPercent ?? "-"}%)`,
      `  - Lactat (mmol/L)     : -`,
      `  - Kh\xE1c                : ${[
        patient.plateletsCount !== void 0 ? `Ti\u1EC3u c\u1EA7u ${patient.plateletsCount.toLocaleString("vi-VN")}/mm\xB3` : "",
        patient.liverEnzymesAST_ALT !== void 0 ? `AST/ALT ${patient.liverEnzymesAST_ALT} U/L` : "",
        patient.inrValue !== void 0 ? `INR ${patient.inrValue}` : "",
        patient.fibrinogenGL !== void 0 ? `Fibrinogen ${patient.fibrinogenGL} g/L` : "",
        patient.serumAlbuminGDl !== void 0 ? `Albumin ${patient.serumAlbuminGDl} g/dL` : ""
      ].filter(Boolean).join(" | ") || "-"}`,
      `----------------------------------------------------------------`,
      `[III. X\u1EEC TR\xCD \u0110\xC3 & \u0110ANG TH\u1EF0C HI\u1EC6N]`,
      `  - H\u1ED7 tr\u1EE3 h\xF4 h\u1EA5p       : Th\u1EDF oxy g\u1ECDng m\u0169i 2\u20136 L/ph\xFAt (ho\u1EB7c NCPAP / NKQ n\u1EBFu suy h\xF4 h\u1EA5p)`,
      `  - D\u1ECBch truy\u1EC1n         : ${fluidInfo.name} \u2014 C\u1EEF hi\u1EC7n t\u1EA1i: ${firstStep ? `${firstStep.rateMlKgH} ml/kg/h (${firstStep.pumpRateMlH} ml/h, VTBI ${firstStep.totalMl} ml)` : "-"} | T\u1ED5ng k\u1EBF ho\u1EA1ch: ${totalVolumeMl} ml/${totalDurationHours}h`,
      `  - M\xE1u / Ch\u1EBF ph\u1EA9m m\xE1u  : ${patient.massiveBleeding ? `Ch\u1EC9 \u0111\u1ECBnh HCL ${Math.round(5 * effectiveWeight)}\u2013${Math.round(10 * effectiveWeight)} ml` : "-"}`,
      `  - Kh\xE1c (V\u1EADn m\u1EA1ch/Thu\u1ED1c): ${specialPopulationDirectives.length > 0 ? specialPopulationDirectives.map((d) => d.title).join(", ") : "-"}`,
      `----------------------------------------------------------------`,
      `L\u01AFU \xDD AN TO\xC0N CHUY\u1EC2N VI\u1EC6N (PH\u1EE4 L\u1EE4C 15 Q\u0110 3848/BYT):`,
      `  \u2022 H\u1EA1n ch\u1EBF chuy\u1EC3n tuy\u1EBFn khi ng\u01B0\u1EDDi b\u1EC7nh \u0111\xE3 v\xE0o s\u1ED1c n\u1EB7ng; t\u0103ng c\u01B0\u1EDDng h\u1ED9i ch\u1EA9n tuy\u1EBFn tr\xEAn.`,
      `  \u2022 Tr\u01B0\u1EDBc khi chuy\u1EC3n b\u1EAFt bu\u1ED9c \u1ED5n \u0111\u1ECBnh huy\u1EBFt \u0111\u1ED9ng, duy tr\xEC \u0111\u01B0\u1EDDng truy\u1EC1n t\u0129nh m\u1EA1ch ch\u1EAFc ch\u1EAFn, chu\u1EA9n b\u1ECB \u0111\u1EE7 ph\u01B0\u01A1ng ti\u1EC7n c\u1EA5p c\u1EE9u c\u01A1 b\u1EA3n v\xE0 ti\u1EBFp t\u1EE5c c\u1EA5p c\u1EE9u tr\xEAn \u0111\u01B0\u1EDDng v\u1EADn chuy\u1EC3n.`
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
      soapExportText: soapLines.join("\n"),
      referralSummaryText: referralLines.join("\n"),
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
  }

  // dengue/dengue-ui.ts
  var TIMELINE_STORAGE_KEY = "cdss_dengue_bedside_timeline_v1";
  var CLINICAL_SAMPLE_CASES = [
    // =========================================================================
    // NHÓM 1: PHÁC ĐỒ CHUẨN THEO PHÂN ĐỘ & NHÓM TUỔI (MỤC 3.2 – 3.4 · PL 3–10)
    // =========================================================================
    {
      id: "pl3-child-dhcb",
      category: "protocol",
      icon: "fa-solid fa-child",
      label: "PL 3 \xB7 Tr\u1EBB em DHCB (8T \xB7 26kg)",
      tag: "M\u1EE5c 3.2.1 \xB7 PL 3",
      input: {
        ageYears: 8,
        gender: "male",
        actualWeightKg: 26,
        dayOfIllness: 4,
        severity: "warning_signs",
        clinicalResponse: "good",
        currentHctPercent: 42,
        baselineHctPercent: 36,
        perfusionIndex: 1.8,
        crtSeconds: 2,
        ivcStatus: "normal"
      },
      clinicalHighlight: "Ph\u1EE5 l\u1EE5c 3 (Tr\u1EBB em < 13T DHCB): Truy\u1EC1n RL/RA/NaCl 0,9% n\u1EA5c 6\u20137 (1\u20133h) \u2192 5 (2\u20134h) \u2192 3 (2\u20134h) \u2192 1,5 ml/kg/h; theo d\xF5i Hct, n\u01B0\u1EDBc ti\u1EC3u m\u1ED7i 4\u20136h."
    },
    {
      id: "pl3-child-early-shock",
      category: "protocol",
      icon: "fa-solid fa-heart-circle-exclamation",
      label: "M\u1EE5c 3.2.1 \xB7 Tr\u1EBB DHCB ti\u1EC1n s\u1ED1c (Hi\u1EC7u \xE1p 25 \xB7 PI 0,6)",
      tag: "M\u1EDBi 2026 \xB7 PL 3",
      isDanger: true,
      input: {
        ageYears: 6,
        gender: "female",
        actualWeightKg: 20,
        dayOfIllness: 4,
        severity: "warning_signs",
        clinicalResponse: "good",
        currentHctPercent: 44,
        baselineHctPercent: 36,
        perfusionIndex: 0.6,
        crtSeconds: 3.5,
        pulsePressureMmHg: 25,
        ivcStatus: "collapsed"
      },
      clinicalHighlight: "Quy t\u1EAFc m\u1EDBi Q\u0110 3848 (M\u1EE5c 3.2.1): DHCB k\xE8m chi l\u1EA1nh, CRT \u2265 3s ho\u1EB7c PI < 0,7 v\xE0 hi\u1EC7u \xE1p \u2264 25 mmHg ph\u1EA3i x\u1EED tr\xED NGAY nh\u01B0 S\u1ED1c SXHD."
    },
    {
      id: "pl4-teen-dhcb",
      category: "protocol",
      icon: "fa-solid fa-user",
      label: "PL 4 \xB7 Thi\u1EBFu ni\xEAn 13\u201315T DHCB (14T \xB7 48kg)",
      tag: "M\u1EE5c 5.2.1 \xB7 PL 4",
      input: {
        ageYears: 14,
        gender: "male",
        actualWeightKg: 48,
        heightCm: 162,
        dayOfIllness: 4,
        severity: "warning_signs",
        clinicalResponse: "good",
        currentHctPercent: 45,
        baselineHctPercent: 39,
        perfusionIndex: 1.6,
        crtSeconds: 2,
        ivcStatus: "normal"
      },
      clinicalHighlight: "Ph\u1EE5 l\u1EE5c 4 (Thi\u1EBFu ni\xEAn 13\u201315T DHCB): B\u1EAFt \u0111\u1EA7u 6\u20137 (1\u20133h) \u2192 5 (2\u20134h) \u2192 3 (2\u20134h) \u2192 1,5 ml/kg/h (4\u201312h); theo d\xF5i Hct m\u1ED7i 1\u20132h giai \u0111o\u1EA1n \u0111\u1EA7u."
    },
    {
      id: "pl5-adult-dhcb",
      category: "protocol",
      icon: "fa-solid fa-user-check",
      label: "PL 5 \xB7 Ng\u01B0\u1EDDi l\u1EDBn \u2265 16T DHCB (28T \xB7 58kg)",
      tag: "M\u1EE5c 3.2.2 \xB7 PL 5",
      input: {
        ageYears: 28,
        gender: "male",
        actualWeightKg: 58,
        heightCm: 168,
        dayOfIllness: 4,
        severity: "warning_signs",
        clinicalResponse: "good",
        currentHctPercent: 48,
        baselineHctPercent: 43,
        perfusionIndex: 1.7,
        crtSeconds: 2,
        ivcStatus: "normal"
      },
      clinicalHighlight: "Ph\u1EE5 l\u1EE5c 5 (Ng\u01B0\u1EDDi l\u1EDBn DHCB): Truy\u1EC1n RL/RA/NaCl 0,9% 6 ml/kg/h (1\u20132h) \u2192 3 ml/kg/h (2\u20134h) \u2192 1,5 ml/kg/h (6\u201318h); ng\u01B0ng d\u1ECBch sau 24\u201348h."
    },
    {
      id: "pl6-child-shock",
      category: "protocol",
      icon: "fa-solid fa-bolt-lightning",
      label: "PL 6 \xB7 S\u1ED1c SXHD Tr\u1EBB em (8T \xB7 26kg)",
      tag: "M\u1EE5c 3.3.1 \xB7 PL 6",
      isDanger: true,
      input: {
        ageYears: 8,
        gender: "male",
        actualWeightKg: 26,
        dayOfIllness: 5,
        severity: "shock",
        clinicalResponse: "good",
        currentHctPercent: 46,
        baselineHctPercent: 36,
        perfusionIndex: 0.65,
        crtSeconds: 3.5,
        pulsePressureMmHg: 20,
        ivcStatus: "collapsed"
      },
      clinicalHighlight: "Ph\u1EE5 l\u1EE5c 6 (S\u1ED1c SXHD tr\u1EBB em): Gi\u1EDD \u0111\u1EA7u RL/NaCl 0,9% 20 ml/kg/h (ho\u1EB7c 20 ml/kg/30p n\u1EBFu t\u1EE5t HA n\u1EB7ng) \u2192 c\u1EA3i thi\u1EC7n gi\u1EA3m 10 \u2192 7 \u2192 5 \u2192 3 \u2192 1,5 ml/kg/h."
    },
    {
      id: "pl7-teen-shock",
      category: "protocol",
      icon: "fa-solid fa-person-running",
      label: "PL 7 \xB7 S\u1ED1c SXHD Thi\u1EBFu ni\xEAn (14T \xB7 50kg)",
      tag: "M\u1EE5c 5.2.2 \xB7 PL 7",
      isDanger: true,
      input: {
        ageYears: 14,
        gender: "male",
        actualWeightKg: 50,
        heightCm: 163,
        dayOfIllness: 5,
        severity: "shock",
        clinicalResponse: "good",
        currentHctPercent: 47,
        baselineHctPercent: 39,
        perfusionIndex: 0.6,
        crtSeconds: 3.5,
        pulsePressureMmHg: 20,
        ivcStatus: "collapsed"
      },
      clinicalHighlight: "Ph\u1EE5 l\u1EE5c 7 (S\u1ED1c thi\u1EBFu ni\xEAn 13\u201315T): Gi\u1EDD \u0111\u1EA7u 20 ml/kg/h, sau \u0111\xF3 gi\u1EA3m t\u1ED1c nh\u01B0 tr\u1EBB em nh\u01B0ng th\u1EDDi gian duy tr\xEC m\u1ED7i b\u1EADc GI\u1EA2M 1/2 \u0111\u1EC3 tr\xE1nh qu\xE1 t\u1EA3i."
    },
    {
      id: "pl8-child-severe-shock",
      category: "protocol",
      icon: "fa-solid fa-kit-medical",
      label: "PL 8 \xB7 S\u1ED1c n\u1EB7ng Tr\u1EBB em M=0 HA=0 (6T \xB7 20kg)",
      tag: "M\u1EE5c 3.4.1 \xB7 PL 8",
      isDanger: true,
      input: {
        ageYears: 6,
        gender: "female",
        actualWeightKg: 20,
        dayOfIllness: 5,
        severity: "severe_shock",
        clinicalResponse: "good",
        currentHctPercent: 48,
        baselineHctPercent: 36,
        perfusionIndex: 0.35,
        crtSeconds: 4.5,
        pulsePressureMmHg: 10,
        ivcStatus: "collapsed"
      },
      clinicalHighlight: "Ph\u1EE5 l\u1EE5c 8 (S\u1ED1c n\u1EB7ng tr\u1EBB em): \u0110\xE1nh gi\xE1 m\u1EA1ch trung t\xE2m (CPR n\u1EBFu m\u1EA5t) \u2192 B\u01A1m tr\u1EF1c ti\u1EBFp RL/NaCl 0,9% 20 ml/kg trong 15 ph\xFAt, \u0111\xE1nh gi\xE1 l\u1EA1i ngay sau bolus."
    },
    {
      id: "pl9-adult-shock",
      category: "protocol",
      icon: "fa-solid fa-heart-pulse",
      label: "PL 9 \xB7 S\u1ED1c SXHD Ng\u01B0\u1EDDi l\u1EDBn (32T \xB7 62kg)",
      tag: "M\u1EE5c 3.3.2 \xB7 PL 9",
      isDanger: true,
      input: {
        ageYears: 32,
        gender: "male",
        actualWeightKg: 62,
        heightCm: 170,
        dayOfIllness: 5,
        severity: "shock",
        clinicalResponse: "good",
        currentHctPercent: 51,
        baselineHctPercent: 43,
        perfusionIndex: 0.65,
        crtSeconds: 3.5,
        pulsePressureMmHg: 20,
        ivcStatus: "collapsed"
      },
      clinicalHighlight: "Ph\u1EE5 l\u1EE5c 9 (S\u1ED1c SXHD ng\u01B0\u1EDDi l\u1EDBn): Gi\u1EDD \u0111\u1EA7u RL/NaCl 0,9% 15 ml/kg/h \u2192 c\u1EA3i thi\u1EC7n gi\u1EA3m 10 (2h) \u2192 6 (2h) \u2192 3 (5\u20137h) \u2192 1,5 ml/kg/h (12h), ng\u01B0ng sau 24h."
    },
    {
      id: "pl10-adult-severe-shock",
      category: "protocol",
      icon: "fa-solid fa-bolt",
      label: "PL 10 \xB7 S\u1ED1c n\u1EB7ng Ng\u01B0\u1EDDi l\u1EDBn M=0 HA=0 (35T \xB7 62kg)",
      tag: "M\u1EE5c 3.4.2 \xB7 PL 10",
      isDanger: true,
      input: {
        ageYears: 35,
        gender: "female",
        actualWeightKg: 62,
        heightCm: 155,
        dayOfIllness: 5,
        severity: "severe_shock",
        clinicalResponse: "good",
        currentHctPercent: 49,
        baselineHctPercent: 38,
        perfusionIndex: 0.35,
        crtSeconds: 4.5,
        pulsePressureMmHg: 10,
        ivcStatus: "collapsed"
      },
      clinicalHighlight: "Ph\u1EE5 l\u1EE5c 10 (S\u1ED1c n\u1EB7ng ng\u01B0\u1EDDi l\u1EDBn): Ki\u1EC3m tra m\u1EA1ch trung t\xE2m \u2192 Bolus RL/NaCl 0,9% 15 ml/kg trong 15 ph\xFAt (CN hi\u1EC7u ch\u1EC9nh 54 kg); ch\u01B0a \u1ED5n chuy\u1EC3n CPT 15 ml/kg/h."
    },
    // =========================================================================
    // NHÓM 2: SỐC TRƠ & BIẾN CHỨNG NẶNG (MỤC 3.3–3.4, MỤC 4 · PL 12)
    // =========================================================================
    {
      id: "child-refractory-cpt",
      category: "refractory",
      icon: "fa-solid fa-arrow-trend-up",
      label: "M\u1EE5c 3.3 \xB7 Tr\u01A1 tinh th\u1EC3 Hct \u2265 40% \u2192 Chuy\u1EC3n CPT (7T)",
      tag: "WHO 2025 \xB7 PL 6",
      isDanger: true,
      input: {
        ageYears: 7,
        gender: "male",
        actualWeightKg: 23,
        dayOfIllness: 5,
        severity: "shock",
        clinicalResponse: "refractory_hct_high",
        currentHctPercent: 48,
        baselineHctPercent: 37,
        perfusionIndex: 0.55,
        crtSeconds: 4,
        ivcStatus: "collapsed"
      },
      clinicalHighlight: "S\u1ED1c tr\u01A1 tinh th\u1EC3, Hct \u2265 40%: Chuy\u1EC3n CPT 10\u201320 ml/kg/h (WHO 2025 \u01B0u ti\xEAn Dextran 40/70 ho\u1EB7c Gelatin, h\u1EA1n ch\u1EBF HES), sau \u0111\xF3 gi\u1EA3m n\u1EA5c 10 \u2192 7 \u2192 5 ml/kg/h."
    },
    {
      id: "adult-bleeding",
      category: "refractory",
      icon: "fa-solid fa-droplet",
      label: "PL 12 \xB7 Xu\u1EA5t huy\u1EBFt ti\xEAu h\xF3a n\u1EB7ng / Hct t\u1EE5t 26% (32T)",
      tag: "M\u1EE5c 4.1 \xB7 PL 12",
      isDanger: true,
      input: {
        ageYears: 32,
        gender: "male",
        actualWeightKg: 58,
        heightCm: 170,
        dayOfIllness: 5,
        severity: "shock",
        clinicalResponse: "refractory_bleeding",
        currentHctPercent: 26,
        baselineHctPercent: 43,
        plateletsCount: 22e3,
        massiveBleeding: true,
        perfusionIndex: 0.6,
        crtSeconds: 3.5,
        ivcStatus: "collapsed"
      },
      clinicalHighlight: "Xu\u1EA5t huy\u1EBFt ti\xEAu h\xF3a n\u1EB7ng / Hct \u2264 35% ho\u1EB7c gi\u1EA3m > 20% (M\u1EE5c 4.1 & PL 12): Truy\u1EC1n HCL 5\u201310 ml/kg + FFP/KT l\u1EA1nh/TC n\u1EBFu ch\u1EC9 \u0111\u1ECBnh + PPI TTM + Vit K1 10 mg/ng\xE0y."
    },
    {
      id: "refractory-cvp",
      category: "refractory",
      icon: "fa-solid fa-gauge-high",
      label: "PL 10 \xB7 S\u1ED1c th\u1EA5t b\u1EA1i b\xF9 d\u1ECBch \xB7 CVP 17 & V\u1EADn m\u1EA1ch (26T)",
      tag: "M\u1EE5c 3.4 \xB7 CVP > 15",
      isDanger: true,
      input: {
        ageYears: 26,
        gender: "female",
        actualWeightKg: 48,
        heightCm: 158,
        dayOfIllness: 5,
        severity: "severe_shock",
        clinicalResponse: "refractory_shock_cvp",
        currentHctPercent: 39,
        baselineHctPercent: 38,
        cvpValue: 17,
        serumAlbuminGDl: 2.3,
        perfusionIndex: 0.45,
        crtSeconds: 4,
        ivcStatus: "distended"
      },
      clinicalHighlight: "S\u1ED1c th\u1EA5t b\u1EA1i b\xF9 d\u1ECBch (\u2265 40\u201360 ml/kg) + CVP > 15 cmH\u2082O / IVC c\u0103ng: Ng\u01B0ng n\u1EA1p d\u1ECBch nhanh, d\xF9ng Adrenalin / Noradrenalin / Dobutamin, x\u1EED tr\xED g\xF3i ABCD."
    },
    {
      id: "reabsorption-overload",
      category: "refractory",
      icon: "fa-solid fa-lungs",
      label: "M\u1EE5c 4.3 \xB7 D\u01B0 d\u1ECBch, Qu\xE1 t\u1EA3i tu\u1EA7n ho\xE0n Ng\xE0y 6 (22T)",
      tag: "M\u1EE5c 4.2\u20134.3 \xB7 N6",
      isDanger: true,
      input: {
        ageYears: 22,
        gender: "male",
        actualWeightKg: 60,
        heightCm: 168,
        dayOfIllness: 6,
        severity: "warning_signs",
        clinicalResponse: "fluid_overload",
        currentHctPercent: 37,
        baselineHctPercent: 42,
        cvpValue: 16,
        perfusionIndex: 2.8,
        crtSeconds: 1.5,
        ivcStatus: "distended"
      },
      clinicalHighlight: "D\u01B0 d\u1ECBch / Qu\xE1 t\u1EA3i giai \u0111o\u1EA1n t\xE1i h\u1EA5p thu N6\u20137 (M\u1EE5c 4.3): Gi\u1EA3m ho\u1EB7c ng\u01B0ng truy\u1EC1n d\u1ECBch, n\u1EB1m \u0111\u1EA7u cao th\u1EDF NCPAP, c\xE2n nh\u1EAFc Dobutamin & Furosemid 0,5\u20131 mg/kg."
    },
    {
      id: "acute-liver",
      category: "refractory",
      icon: "fa-solid fa-triangle-exclamation",
      label: "M\u1EE5c 4.6 \xB7 T\u1ED5n th\u01B0\u01A1ng gan n\u1EB7ng / Suy gan c\u1EA5p AST 1650",
      tag: "M\u1EE5c 4.6 \xB7 NAC 3 m\u1ED1c",
      isDanger: true,
      input: {
        ageYears: 42,
        gender: "male",
        actualWeightKg: 64,
        heightCm: 170,
        dayOfIllness: 5,
        severity: "warning_signs",
        clinicalResponse: "liver_failure",
        liverEnzymesAST_ALT: 1650,
        currentHctPercent: 40,
        baselineHctPercent: 42,
        serumAlbuminGDl: 2.4,
        preferredFluid: "ringer_acetate"
      },
      clinicalHighlight: "Suy gan c\u1EA5p AST/ALT \u2265 1000 U/L (M\u1EE5c 4.6): Tr\xE1nh RL & Paracetamol; d\xF9ng Ringer Acetat / NaCl 0,9%, Albumin khi c\u1EA7n v\xE0 truy\u1EC1n NAC ph\xE1c \u0111\u1ED3 3 m\u1ED1c (\u2265 41 kg)."
    },
    // =========================================================================
    // NHÓM 3: ĐỐI TƯỢNG ĐẶC BIỆT & BỆNH NỀN (MỤC 5.1 – 5.7 · PL 11)
    // =========================================================================
    {
      id: "infant-under-1y",
      category: "special",
      icon: "fa-solid fa-baby",
      label: "M\u1EE5c 5.1 \xB7 Tr\u1EBB nh\u0169 nhi \u2264 12 th\xE1ng (8 th\xE1ng \xB7 8,5kg)",
      tag: "M\u1EE5c 5.1 \xB7 Hct n\u1EC1n th\u1EA5p",
      input: {
        ageYears: 0.7,
        gender: "male",
        actualWeightKg: 8.5,
        dayOfIllness: 4,
        severity: "warning_signs",
        clinicalResponse: "good",
        currentHctPercent: 39,
        baselineHctPercent: 32,
        perfusionIndex: 1.3,
        crtSeconds: 2.5,
        ivcStatus: "normal"
      },
      clinicalHighlight: "S\u01A1 sinh, nh\u0169 nhi \u2264 12 th\xE1ng (M\u1EE5c 5.1): Hct b\xECnh th\u01B0\u1EDDng sinh l\xFD th\u1EA5p (30\u201335%), d\u1EC5 d\u01B0 d\u1ECBch v\xE0 kh\xF3 \u0111o CVP \u2192 \u01B0u ti\xEAn si\xEAu \xE2m POCUS IVC thay CVP."
    },
    {
      id: "pregnant-3rd-trimester",
      category: "special",
      icon: "fa-solid fa-person-breastfeeding",
      label: "M\u1EE5c 5.4 \xB7 Ph\u1EE5 n\u1EEF mang thai 3 th\xE1ng cu\u1ED1i (28T \xB7 58kg)",
      tag: "M\u1EE5c 5.4.2 \xB7 PNCT",
      input: {
        ageYears: 28,
        gender: "female",
        actualWeightKg: 58,
        heightCm: 158,
        dayOfIllness: 4,
        isPregnant3rdTrimester: true,
        severity: "shock",
        clinicalResponse: "good",
        currentHctPercent: 41,
        baselineHctPercent: 33,
        perfusionIndex: 1.1,
        crtSeconds: 2.5,
        ivcStatus: "collapsed"
      },
      clinicalHighlight: "PNCT 3 th\xE1ng cu\u1ED1i (M\u1EE5c 5.4.2): Ch\u1ED1ng s\u1ED1c b\u1EB1ng CN hi\u1EC7u ch\u1EC9nh (t\u1EEB CN l\xFAc nh\u1EADp vi\u1EC7n), Hct t\u0103ng khi > 38\u201340%, duy tr\xEC TC > 50 G/L (sinh th\u01B0\u1EDDng) / > 75 G/L (m\u1ED5)."
    },
    {
      id: "thalassemia-special",
      category: "special",
      icon: "fa-solid fa-vial-circle-check",
      label: "M\u1EE5c 5.5 \xB7 Thi\u1EBFu m\xE1u tan m\xE1u / Thalassemia (14T \xB7 46kg)",
      tag: "M\u1EE5c 5.5 \xB7 Hct < 30%",
      input: {
        ageYears: 14,
        gender: "male",
        actualWeightKg: 46,
        heightCm: 160,
        dayOfIllness: 4,
        severity: "shock",
        clinicalResponse: "good",
        currentHctPercent: 33,
        baselineHctPercent: 26,
        perfusionIndex: 0.8,
        crtSeconds: 3,
        ivcStatus: "collapsed",
        comorbidities: { thalassemia: true },
        preferredFluid: "ringer_acetate"
      },
      clinicalHighlight: "Thi\u1EBFu m\xE1u tan m\xE1u (M\u1EE5c 5.5): Hct n\u1EC1n th\u1EA5p (t\u0103ng \u2265 20% = c\xF4 \u0111\u1EB7c m\xE1u), d\xF9ng NaCl 0,9% ho\u1EB7c Ringer Acetat, truy\u1EC1n m\xE1u s\u1EDBm khi Hct < 30% sau b\xF9 d\u1ECBch ch\u1ED1ng s\u1ED1c."
    },
    {
      id: "child-obese-pl11",
      category: "special",
      icon: "fa-solid fa-weight-scale",
      label: "M\u1EE5c 5.6 \xB7 Tr\u1EBB th\u1EEBa c\xE2n, b\xE9o ph\xEC (8T \xB7 38kg \u2192 26kg)",
      tag: "PL 11 \xB7 CDC 2014",
      input: {
        ageYears: 8,
        gender: "male",
        actualWeightKg: 38,
        dayOfIllness: 4,
        severity: "warning_signs",
        clinicalResponse: "good",
        currentHctPercent: 43,
        baselineHctPercent: 36,
        perfusionIndex: 1.6,
        crtSeconds: 2,
        ivcStatus: "normal"
      },
      clinicalHighlight: "Tr\u1EBB b\xE9o ph\xEC (M\u1EE5c 5.6 & PL 11): \xC1p d\u1EE5ng C\xE2n n\u1EB7ng hi\u1EC7u ch\u1EC9nh CDC 2014 (26 kg) cho d\u1ECBch, thu\u1ED1c v\xE0 n\u01B0\u1EDBc ti\u1EC3u; \u0111\xE1nh gi\xE1 l\u1EA1i sau gi\u1EDD \u0111\u1EA7u b\u1EB1ng POCUS IVC / CVP."
    },
    {
      id: "adult-obese-pl11",
      category: "special",
      icon: "fa-solid fa-weight-scale",
      label: "M\u1EE5c 5.6 \xB7 Ng\u01B0\u1EDDi l\u1EDBn b\xE9o ph\xEC s\u1ED1c (BMI 27,5 \xB7 75\u219267kg)",
      tag: "PL 11 \xB7 BMI \u2265 25",
      input: {
        ageYears: 35,
        gender: "male",
        actualWeightKg: 75,
        heightCm: 165,
        dayOfIllness: 5,
        severity: "shock",
        clinicalResponse: "good",
        currentHctPercent: 48,
        baselineHctPercent: 40,
        perfusionIndex: 0.65,
        crtSeconds: 3.5,
        ivcStatus: "collapsed"
      },
      clinicalHighlight: "Ng\u01B0\u1EDDi l\u1EDBn b\xE9o ph\xEC BMI \u2265 25 (M\u1EE5c 5.6 & PL 11): B\u1EAFt bu\u1ED9c d\xF9ng CN hi\u1EC7u ch\u1EC9nh = IBW + 0,4 \xD7 (CN th\u1EF1c \u2212 IBW) = 67 kg; \u0111\u1EB7t th\xF4ng ti\u1EC3u s\u1EDBm v\xE0 \u0111\xE1nh gi\xE1 POCUS IVC."
    },
    {
      id: "elderly-dm-ckd",
      category: "special",
      icon: "fa-solid fa-person-cane",
      label: "M\u1EE5c 5.3 & 5.7 \xB7 Cao tu\u1ED5i + \u0110T\u0110 + Th\u1EADn m\u1EA1n CKD (68T)",
      tag: "M\u1EE5c 5.3, 5.7.1, 5.7.3",
      input: {
        ageYears: 68,
        gender: "male",
        actualWeightKg: 62,
        heightCm: 166,
        dayOfIllness: 4,
        severity: "warning_signs",
        clinicalResponse: "good",
        currentHctPercent: 45,
        baselineHctPercent: 38,
        perfusionIndex: 1.3,
        crtSeconds: 2.5,
        ivcStatus: "normal",
        comorbidities: { diabetes: true, ckd: true }
      },
      clinicalHighlight: "Cao tu\u1ED5i + \u0110T\u0110 + CKD (M\u1EE5c 5.3 & 5.7): Ng\u01B0ng Metformin, SGLT2i, NSAID/Aspirin; b\xF9 d\u1ECBch th\u1EADn tr\u1ECDng t\u1ED1i \u0111a 5\u20137 ml/kg/h, \u01B0u ti\xEAn RL, \u0111\xEDch \u0111\u01B0\u1EDDng huy\u1EBFt 140\u2013180 mg/dL."
    },
    {
      id: "chronic-heart-disease",
      category: "special",
      icon: "fa-solid fa-heart-crack",
      label: "M\u1EE5c 5.7.2 \xB7 B\u1EC7nh tim m\u1EA1ch m\u1EA1n / Suy tim EF th\u1EA5p (62T)",
      tag: "M\u1EE5c 5.7.2 \xB7 POCUS",
      input: {
        ageYears: 62,
        gender: "male",
        actualWeightKg: 64,
        heightCm: 166,
        dayOfIllness: 5,
        severity: "shock",
        clinicalResponse: "good",
        currentHctPercent: 46,
        baselineHctPercent: 41,
        perfusionIndex: 0.75,
        crtSeconds: 3,
        ivcStatus: "normal",
        comorbidities: { heartDisease: true }
      },
      clinicalHighlight: "Tim m\u1EA1ch m\u1EA1n / Suy tim (M\u1EE5c 5.7.2): Ch\u1EB9n beta che l\u1EA5p m\u1EA1ch nhanh b\xF9 tr\u1EEB; l\xE0m nghi\u1EC7m ph\xE1p PLR ho\u1EB7c bolus 5 ml/kg d\u01B0\u1EDBi POCUS IVC, x\xE9t Dobutamin n\u1EBFu EF < 30%."
    }
  ];
  var DengueCDSSController = class {
    container;
    currentPlan = null;
    customDurations = {};
    customRates = {};
    activeCaseId = "pl3-child-dhcb";
    activeWorkspaceMode = "stage_fluids";
    activeFluidSubMode = "crystalloid";
    activeIcuSubTab = "hemodynamics";
    activeMonitoringSubTab = "flowsheet";
    alertsExpanded = false;
    accordionState = {
      perfusion: false,
      labs: false,
      special: false
    };
    timelineEntries = [];
    includeVasopressorInPrint = false;
    printProtocolType = "crystalloid";
    printFluidChoice = "auto";
    selectedColloidType = "dextran40";
    currentHemodynamic = {
      cvpLevel: "low_normal",
      cvpTier: "mid",
      cardiacContractility: "normal",
      vascularTone: "normal",
      isOverloaded: false
    };
    interactiveDrugName = "Adrenalin";
    interactiveDose = 0.1;
    interactivePumpRate = 1;
    deEscalationChecked = {};
    dischargeChecked = {};
    showFluidCompareTable = false;
    constructor(containerId) {
      const el = document.getElementById(containerId);
      if (!el) {
        throw new Error(`Container #${containerId} not found`);
      }
      this.container = el;
      this.timelineEntries = this.loadTimelineFromStorage();
      this.init();
    }
    loadTimelineFromStorage() {
      try {
        const raw = localStorage.getItem(TIMELINE_STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    saveTimelineToStorage() {
      try {
        localStorage.setItem(TIMELINE_STORAGE_KEY, JSON.stringify(this.timelineEntries));
      } catch {
      }
    }
    init() {
      this.renderInitialLayout();
      this.attachEventListeners();
      this.recalculate();
    }
    renderInitialLayout() {
      const now = /* @__PURE__ */ new Date();
      const curTime = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;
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
              <h1 class="cdss-brand-title">CDSS S\u1ED1t Xu\u1EA5t Huy\u1EBFt Dengue</h1>
              <div class="cdss-brand-subtitle">
                <span>Q\u0110 3848/Q\u0110-BYT (08/12/2026)</span>
                <span aria-hidden="true">\xB7</span>
                <span>17 Ph\u1EE5 l\u1EE5c</span>
                <span aria-hidden="true">\xB7</span>
                <span>POCUS \xB7 PI \xB7 WHO 2025</span>
              </div>
            </div>
          </div>

          <div class="cdss-toolbar-actions">
            <button id="btn-copy-soap" class="cdss-action-btn cdss-action-btn--primary" title="Sao ch\xE9p K\u1EBF ho\u1EA1ch SOAP chu\u1EA9n Q\u0110 3848 v\xE0o B\u1EC7nh \xE1n" aria-label="Sao ch\xE9p SOAP">
              <i class="fa-solid fa-notes-medical" aria-hidden="true"></i>
              <span class="cdss-action-btn-text">Sao ch\xE9p SOAP</span>
            </button>
            <button id="btn-print" class="cdss-action-btn" title="In phi\u1EBFu y l\u1EC7nh c\u1ECDc d\u1ECBch ho\u1EB7c gi\u1EA5y chuy\u1EC3n tuy\u1EBFn chu\u1EA9n A4" aria-label="In A4">
              <i class="fa-solid fa-print" aria-hidden="true"></i>
              <span class="cdss-action-btn-text">In A4</span>
            </button>

            <!-- Compact Overflow Menu for Secondary Actions -->
            <div class="cdss-more-menu-wrap" id="cdss-more-menu-wrap">
              <button type="button" id="btn-more-actions" class="cdss-action-btn" aria-haspopup="true" aria-expanded="false" title="Th\xEAm thao t\xE1c xu\u1EA5t d\u1EEF li\u1EC7u v\xE0 t\xF9y ch\u1ECDn in">
                <i class="fa-solid fa-ellipsis" aria-hidden="true"></i>
                <span class="cdss-action-btn-text">Kh\xE1c</span>
              </button>
              <div class="cdss-more-dropdown" id="cdss-more-dropdown" role="menu">
                <button type="button" id="btn-copy-referral" class="cdss-more-item" role="menuitem">
                  <i class="fa-solid fa-ambulance" aria-hidden="true"></i>
                  <span>Sao ch\xE9p Chuy\u1EC3n tuy\u1EBFn (PL 15)</span>
                </button>
                <button type="button" id="btn-copy-handover" class="cdss-more-item" role="menuitem">
                  <i class="fa-solid fa-clipboard-check" aria-hidden="true"></i>
                  <span>Sao ch\xE9p B\xE0n giao c\u1ECDc d\u1ECBch</span>
                </button>
                <button type="button" id="btn-reset-durations" class="cdss-more-item" role="menuitem">
                  <i class="fa-solid fa-clock-rotate-left" aria-hidden="true"></i>
                  <span>Kh\xF4i ph\u1EE5c gi\u1EDD &amp; t\u1ED1c \u0111\u1ED9 chu\u1EA9n</span>
                </button>
                <div class="cdss-more-divider"></div>
                <label class="cdss-more-checkbox" title="T\xF9y ch\u1ECDn in k\xE8m ph\xE1c \u0111\u1ED3 thu\u1ED1c v\u1EADn m\u1EA1ch b\u01A1m ti\xEAm \u0111i\u1EC7n 50ml">
                  <input type="checkbox" id="chk-include-vaso" />
                  <span>In k\xE8m ph\xE1c \u0111\u1ED3 V\u1EADn m\u1EA1ch 50ml</span>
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
                    <select id="cdss-preset-select" class="cdss-preset-select" aria-label="Tra c\u1EE9u nhanh ca m\u1EABu theo ph\xE1c \u0111\u1ED3 Q\u0110 3848/Q\u0110-BYT">
                      <optgroup label="1. Ph\xE1c \u0111\u1ED3 chu\u1EA9n theo Ph\u1EE5 l\u1EE5c (PL 3 \u2013 PL 10)">
                        ${CLINICAL_SAMPLE_CASES.filter((c) => c.category === "protocol").map((c) => `
                          <option value="${c.id}" ${c.id === this.activeCaseId ? "selected" : ""}>
                            ${c.label}
                          </option>
                        `).join("")}
                      </optgroup>
                      <optgroup label="2. S\u1ED1c tr\u01A1 &amp; Bi\u1EBFn ch\u1EE9ng n\u1EB7ng (M\u1EE5c 4 \xB7 PL 12)">
                        ${CLINICAL_SAMPLE_CASES.filter((c) => c.category === "refractory").map((c) => `
                          <option value="${c.id}" ${c.id === this.activeCaseId ? "selected" : ""}>
                            ${c.label}
                          </option>
                        `).join("")}
                      </optgroup>
                      <optgroup label="3. \u0110\u1ED1i t\u01B0\u1EE3ng \u0111\u1EB7c bi\u1EC7t &amp; B\u1EC7nh n\u1EC1n (M\u1EE5c 5 \xB7 PL 11)">
                        ${CLINICAL_SAMPLE_CASES.filter((c) => c.category === "special").map((c) => `
                          <option value="${c.id}" ${c.id === this.activeCaseId ? "selected" : ""}>
                            ${c.label}
                          </option>
                        `).join("")}
                      </optgroup>
                    </select>
                    <i class="fa-solid fa-chevron-down cdss-select-chevron" aria-hidden="true"></i>
                  </div>
                  <button type="button" id="btn-open-cases-modal" class="cdss-icon-square-btn" title="M\u1EDF danh m\u1EE5c 21 ca tra c\u1EE9u nhanh Q\u0110 3848/Q\u0110-BYT" aria-label="M\u1EDF danh m\u1EE5c ca m\u1EABu Q\u0110 3848">
                    <i class="fa-solid fa-table-cells-large" aria-hidden="true"></i>
                  </button>
                </div>
                <div class="cdss-preset-caption" id="cdss-preset-caption">
                  <span id="cdss-highlight-text">${CLINICAL_SAMPLE_CASES[0].clinicalHighlight}</span>
                </div>
              </div>

              <!-- T\u1EA6NG 1: TH\xD4NG S\u1ED0 C\u1ED0T L\xD5I (LU\xD4N HI\u1EC2N TH\u1ECA) -->
              <div class="cdss-station-section">
                <div class="cdss-station-title">
                  <span>T\u1EA7ng 1 \xB7 Th\xF4ng s\u1ED1 c\u1ED1t l\xF5i</span>
                  <span class="cdss-station-meta">B\u1EAFt bu\u1ED9c</span>
                </div>

                <form id="dengue-input-form" class="cdss-form-stack">
                  <div class="cdss-form-row">
                    <div class="cdss-form-group">
                      <label class="cdss-form-label" for="input-age">Tu\u1ED5i</label>
                      <div class="cdss-input-group">
                        <input type="number" id="input-age" min="0.1" max="110" value="8" step="0.5" required class="cdss-input" />
                        <span class="cdss-input-suffix">tu\u1ED5i</span>
                      </div>
                    </div>

                    <div class="cdss-form-group">
                      <label class="cdss-form-label">Gi\u1EDBi t\xEDnh</label>
                      <div class="cdss-segmented" id="gender-segmented">
                        <button type="button" class="cdss-segmented-btn active" data-gender="male">
                          <i class="fa-solid fa-mars" aria-hidden="true"></i> Nam
                        </button>
                        <button type="button" class="cdss-segmented-btn" data-gender="female">
                          <i class="fa-solid fa-venus" aria-hidden="true"></i> N\u1EEF
                        </button>
                      </div>
                      <input type="hidden" id="input-gender" value="male" />
                    </div>
                  </div>

                  <div class="cdss-form-row">
                    <div class="cdss-form-group">
                      <label class="cdss-form-label" for="input-weight">C\xE2n n\u1EB7ng th\u1EF1c</label>
                      <div class="cdss-input-group">
                        <input type="number" id="input-weight" min="2" max="180" value="26" step="0.5" required class="cdss-input" />
                        <span class="cdss-input-suffix">kg</span>
                      </div>
                    </div>

                    <div class="cdss-form-group">
                      <label class="cdss-form-label" for="input-height">
                        <span>Chi\u1EC1u cao</span>
                        <span class="cdss-label-hint">\u2265 16T</span>
                      </label>
                      <div class="cdss-input-group">
                        <input type="number" id="input-height" min="45" max="220" placeholder="165" step="1" class="cdss-input" />
                        <span class="cdss-input-suffix">cm</span>
                      </div>
                    </div>
                  </div>

                  <div class="cdss-form-group">
                    <label class="cdss-form-label" for="input-severity">Ph\xE2n \u0111\u1ED9 l\xE2m s\xE0ng</label>
                    <select id="input-severity" class="cdss-select">
                      <option value="warning_signs" selected>1. SXHD c\xF3 D\u1EA5u hi\u1EC7u c\u1EA3nh b\xE1o (DHCB)</option>
                      <option value="shock">2. S\u1ED1c SXHD (C\xF2n b\xF9 \xB7 Hi\u1EC7u \xE1p \u2264 20 mmHg)</option>
                      <option value="severe_shock">3. S\u1ED1c SXHD N\u1EB7ng (M\u1EA1ch 0, HA 0 / Hi\u1EC7u \xE1p \u2264 10)</option>
                    </select>
                  </div>

                  <div class="cdss-form-group">
                    <label class="cdss-form-label" for="input-response">Di\u1EC5n ti\u1EBFn &amp; \u0110\xE1p \u1EE9ng</label>
                    <select id="input-response" class="cdss-select cdss-select--emphasis">
                      <option value="good">1. \u0110\xE1p \u1EE9ng t\u1ED1t \u2014 B\xF9 d\u1ECBch n\u1EA5c thang chu\u1EA9n</option>
                      <option value="refractory_hct_high">2. Kh\xF4ng c\u1EA3i thi\u1EC7n + Hct \u2265 40% (Chuy\u1EC3n CPT)</option>
                      <option value="refractory_bleeding">3. Kh\xF4ng c\u1EA3i thi\u1EC7n + Hct t\u1EE5t / Xu\u1EA5t huy\u1EBFt (PL 12)</option>
                      <option value="refractory_shock_cvp">4. S\u1ED1c th\u1EA5t b\u1EA1i b\xF9 d\u1ECBch (CVP/POCUS &amp; V\u1EADn m\u1EA1ch)</option>
                      <option value="fluid_overload">5. D\u01B0 d\u1ECBch / Qu\xE1 t\u1EA3i tu\u1EA7n ho\xE0n / Ph\xF9 ph\u1ED5i</option>
                      <option value="liver_failure">6. T\u1ED5n th\u01B0\u01A1ng gan n\u1EB7ng / Suy gan c\u1EA5p (NAC)</option>
                    </select>
                  </div>

                  <div class="cdss-form-row">
                    <div class="cdss-form-group">
                      <label class="cdss-form-label" for="input-day-of-illness">Ng\xE0y b\u1EC7nh</label>
                      <div class="cdss-input-group">
                        <input type="number" id="input-day-of-illness" min="1" max="14" value="4" step="1" class="cdss-input" />
                        <span class="cdss-input-suffix">ng\xE0y</span>
                      </div>
                    </div>

                    <div class="cdss-form-group">
                      <label class="cdss-form-label" for="input-starttime">Gi\u1EDD b\u1EAFt \u0111\u1EA7u</label>
                      <input type="time" id="input-starttime" value="${curTime}" class="cdss-input" />
                    </div>
                  </div>
                </form>

                <!-- COMPACT WEIGHT RESULT STRIP (PL 11) -->
                <div id="weight-analysis-box" class="cdss-weight-compact-host"></div>
              </div>

              <!-- T\u1EA6NG 2: CH\u1EC8 S\u1ED0 N\xC2NG CAO T\u1EA0I GI\u01AF\u1EDCNG (THU G\u1ECCN B\u1EB0NG 3 ACCORDION) -->
              <div class="cdss-tier2-wrap">
                <div class="cdss-tier2-heading">
                  <span>T\u1EA7ng 2 \xB7 Ch\u1EC9 s\u1ED1 n\xE2ng cao t\u1EA1i gi\u01B0\u1EDDng</span>
                  <button type="button" id="btn-toggle-all-tier2" class="cdss-text-btn">M\u1EDF t\u1EA5t c\u1EA3</button>
                </div>

                <!-- Accordion 1: T\u01B0\u1EDBi m\xE1u & Huy\u1EBFt \u0111\u1ED9ng -->
                <div class="cdss-acc-item" data-acc="perfusion">
                  <button type="button" class="cdss-acc-trigger" data-acc-toggle="perfusion" aria-expanded="false">
                    <div class="cdss-acc-left">
                      <i class="fa-solid fa-heart-pulse" aria-hidden="true"></i>
                      <span>T\u01B0\u1EDBi m\xE1u &amp; POCUS / CVP</span>
                    </div>
                    <div class="cdss-acc-right">
                      <span class="cdss-acc-summary" id="acc-summary-perfusion">PI 1.8% \xB7 CRT 2s</span>
                      <i class="fa-solid fa-chevron-down cdss-acc-chevron" aria-hidden="true"></i>
                    </div>
                  </button>
                  <div class="cdss-acc-body" id="acc-body-perfusion">
                    <div class="cdss-form-stack">
                      <div class="cdss-form-row">
                        <div class="cdss-form-group">
                          <label class="cdss-form-label" for="input-pi">Ch\u1EC9 s\u1ED1 PI (PL 14)</label>
                          <div class="cdss-input-group">
                            <input type="number" id="input-pi" min="0.1" max="20" step="0.1" value="1.8" placeholder="1.8" class="cdss-input" />
                            <span class="cdss-input-suffix">%</span>
                          </div>
                        </div>
                        <div class="cdss-form-group">
                          <label class="cdss-form-label" for="input-crt">CRT mao m\u1EA1ch</label>
                          <div class="cdss-input-group">
                            <input type="number" id="input-crt" min="0.5" max="10" step="0.5" value="2" placeholder="\u2264 2" class="cdss-input" />
                            <span class="cdss-input-suffix">gi\xE2y</span>
                          </div>
                        </div>
                      </div>

                      <div class="cdss-form-row">
                        <div class="cdss-form-group">
                          <label class="cdss-form-label" for="input-pulse-pressure">Hi\u1EC7u \xE1p</label>
                          <div class="cdss-input-group">
                            <input type="number" id="input-pulse-pressure" min="5" max="90" step="5" placeholder="> 25" class="cdss-input" />
                            <span class="cdss-input-suffix">mmHg</span>
                          </div>
                        </div>
                        <div class="cdss-form-group">
                          <label class="cdss-form-label" for="input-cvp">CVP (TM n\u1EC1n)</label>
                          <div class="cdss-input-group">
                            <input type="number" id="input-cvp" min="0" max="30" placeholder="\u2014" step="1" class="cdss-input" />
                            <span class="cdss-input-suffix">cmH\u2082O</span>
                          </div>
                        </div>
                      </div>

                      <div class="cdss-form-group">
                        <label class="cdss-form-label" for="input-ivc-status">Si\xEAu \xE2m POCUS IVC (PL 13)</label>
                        <select id="input-ivc-status" class="cdss-select">
                          <option value="unknown">Ch\u01B0a th\u1EF1c hi\u1EC7n</option>
                          <option value="collapsed">Thi\u1EBFu d\u1ECBch (IVC x\u1EB9p &gt; 50%)</option>
                          <option value="normal" selected>B\xECnh th\u01B0\u1EDDng (x\u1EB9p 20\u201350%)</option>
                          <option value="distended">D\u01B0 d\u1ECBch / Qu\xE1 t\u1EA3i (IVC c\u0103ng &lt; 20%)</option>
                        </select>
                      </div>

                      <div id="bedside-perfusion-strip"></div>
                    </div>
                  </div>
                </div>

                <!-- Accordion 2: C\u1EADn l\xE2m s\xE0ng, D\u1ECBch kh\u1EDFi \u0111\u1EA7u & Xu\u1EA5t huy\u1EBFt -->
                <div class="cdss-acc-item" data-acc="labs">
                  <button type="button" class="cdss-acc-trigger" data-acc-toggle="labs" aria-expanded="false">
                    <div class="cdss-acc-left">
                      <i class="fa-solid fa-vials" aria-hidden="true"></i>
                      <span>Hct, X\xE9t nghi\u1EC7m &amp; Xu\u1EA5t huy\u1EBFt</span>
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
                          <label class="cdss-form-label" for="input-current-hct">Hct hi\u1EC7n t\u1EA1i</label>
                          <div class="cdss-input-group">
                            <input type="number" id="input-current-hct" min="15" max="65" value="42" step="0.5" class="cdss-input" />
                            <span class="cdss-input-suffix">%</span>
                          </div>
                        </div>
                        <div class="cdss-form-group">
                          <label class="cdss-form-label" for="input-baseline-hct">Hct n\u1EC1n</label>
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
                          <label class="cdss-form-label" for="input-platelets">Ti\u1EC3u c\u1EA7u</label>
                          <div class="cdss-input-group">
                            <input type="number" id="input-platelets" min="1000" max="500000" placeholder="/mm\xB3" step="1000" class="cdss-input" />
                            <span class="cdss-input-suffix">/mm\xB3</span>
                          </div>
                        </div>
                      </div>

                      <div class="cdss-form-row">
                        <div class="cdss-form-group">
                          <label class="cdss-form-label" for="input-albumin">Albumin m\xE1u</label>
                          <div class="cdss-input-group">
                            <input type="number" id="input-albumin" min="1.0" max="5.5" step="0.1" placeholder="g/dL" class="cdss-input" />
                            <span class="cdss-input-suffix">g/dL</span>
                          </div>
                        </div>
                        <div class="cdss-form-group">
                          <label class="cdss-form-label" for="input-preferred-fluid">D\u1ECBch tinh th\u1EC3</label>
                          <select id="input-preferred-fluid" class="cdss-select">
                            <option value="auto">T\u1EF1 \u0111\u1ED9ng (Q\u0110 3848)</option>
                            <option value="ringer_lactate">Ringer Lactat</option>
                            <option value="ringer_acetate">Ringer Acetat</option>
                            <option value="nacl_09">NaCl 0,9%</option>
                          </select>
                        </div>
                      </div>

                      <label class="cdss-danger-check">
                        <input type="checkbox" id="input-bleeding" />
                        <span>\u0110ang c\xF3 Xu\u1EA5t huy\u1EBFt n\u1EB7ng / Xu\u1EA5t huy\u1EBFt ti\xEAu h\xF3a \u1EA9n (PL 12)</span>
                      </label>
                    </div>
                  </div>
                </div>

                <!-- Accordion 3: \u0110\u1ED1i t\u01B0\u1EE3ng \u0111\u1EB7c bi\u1EC7t & B\u1EC7nh n\u1EC1n (M\u1EE5c 5) -->
                <div class="cdss-acc-item" data-acc="special">
                  <button type="button" class="cdss-acc-trigger" data-acc-toggle="special" aria-expanded="false">
                    <div class="cdss-acc-left">
                      <i class="fa-solid fa-user-shield" aria-hidden="true"></i>
                      <span>\u0110\u1ED1i t\u01B0\u1EE3ng \u0111\u1EB7c bi\u1EC7t &amp; B\u1EC7nh n\u1EC1n</span>
                    </div>
                    <div class="cdss-acc-right">
                      <span class="cdss-acc-summary" id="acc-summary-special">Kh\xF4ng</span>
                      <i class="fa-solid fa-chevron-down cdss-acc-chevron" aria-hidden="true"></i>
                    </div>
                  </button>
                  <div class="cdss-acc-body" id="acc-body-special">
                    <div class="cdss-comorb-grid">
                      <label class="cdss-comorb-check">
                        <input type="checkbox" id="input-pregnant-3rd" />
                        <span>PNCT 3 th\xE1ng cu\u1ED1i</span>
                      </label>
                      <label class="cdss-comorb-check">
                        <input type="checkbox" id="input-comorb-diabetes" />
                        <span>\u0110\xE1i th\xE1o \u0111\u01B0\u1EDDng</span>
                      </label>
                      <label class="cdss-comorb-check">
                        <input type="checkbox" id="input-comorb-heart" />
                        <span>Tim m\u1EA1ch m\u1EA1n</span>
                      </label>
                      <label class="cdss-comorb-check">
                        <input type="checkbox" id="input-comorb-ckd" />
                        <span>B\u1EC7nh th\u1EADn m\u1EA1n (CKD)</span>
                      </label>
                      <label class="cdss-comorb-check cdss-comorb-check--wide">
                        <input type="checkbox" id="input-comorb-thalassemia" />
                        <span>Thi\u1EBFu m\xE1u tan m\xE1u (Thalassemia / G6PD)</span>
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
            <section id="cdss-sticky-summary" class="cdss-sticky-summary" aria-label="T\xF3m t\u1EAFt th\xF4ng s\u1ED1 l\xE2m s\xE0ng ch\xEDnh"></section>

            <!-- COLLAPSIBLE ALERTS, DIRECTIVE & SPECIAL POPULATIONS DRAWER -->
            <div id="cdss-alerts-drawer" class="cdss-alerts-drawer">
              <div id="cdss-alerts-wrap" class="cdss-alerts-container"></div>
              <div id="cdss-directive-wrap"></div>
              <div id="cdss-special-pop-wrap"></div>
            </div>

            <!-- 4-STAGE CLINICAL WORKFLOW NAVIGATION -->
            <nav class="cdss-stage-nav-wrap" aria-label="Quy tr\xECnh l\xE2m s\xE0ng 4 giai \u0111o\u1EA1n">
              <div class="cdss-stage-tabs" id="cdss-mode-tabs">
                <button type="button" class="cdss-stage-btn" data-mode="stage_triage">
                  <span class="cdss-stage-num">01</span>
                  <span class="cdss-stage-label">\u0110\xE1nh gi\xE1 &amp; Ngo\u1EA1i tr\xFA</span>
                </button>
                <button type="button" class="cdss-stage-btn active" data-mode="stage_fluids" id="btn-mode-fluids">
                  <span class="cdss-stage-num">02</span>
                  <span class="cdss-stage-label">Truy\u1EC1n d\u1ECBch H\u1ED3i s\u1EE9c</span>
                  <span id="colloid-alert-dot" class="cdss-stage-dot" style="display:none;" title="C\u1EA3nh b\xE1o Cao ph\xE2n t\u1EED">!</span>
                </button>
                <button type="button" class="cdss-stage-btn" data-mode="stage_icu" id="btn-mode-icu">
                  <span class="cdss-stage-num">03</span>
                  <span class="cdss-stage-label">S\u1ED1c tr\u01A1, V\u1EADn m\u1EA1ch &amp; ICU</span>
                  <span id="refractory-alert-dot" class="cdss-stage-dot" style="display:none;" title="\u0110ang \u1EDF nh\xE1nh S\u1ED1c tr\u01A1 / Bi\u1EBFn ch\u1EE9ng">!</span>
                </button>
                <button type="button" class="cdss-stage-btn" data-mode="stage_monitoring" id="btn-mode-monitoring">
                  <span class="cdss-stage-num">04</span>
                  <span class="cdss-stage-label">Di\u1EC5n ti\u1EBFn, \u0110i\u1EC1u d\u01B0\u1EE1ng &amp; PL 15</span>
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
                <span class="cdss-mbar-sep" aria-hidden="true">\xB7</span>
                <span id="mbar-severity-badge">DHCB</span>
              </div>
              <div class="cdss-mbar-sub" id="mbar-volume-sub">T\u1ED5ng: 2.340 ml / 24h</div>
            </div>
            <div class="cdss-mbar-actions">
              <button type="button" id="btn-open-drawer" class="cdss-action-btn cdss-action-btn--primary" title="Ch\u1EC9nh th\xF4ng s\u1ED1 ca b\u1EC7nh" aria-label="Nh\u1EADp th\xF4ng s\u1ED1">
                <i class="fa-solid fa-sliders" aria-hidden="true"></i>
                <span>Th\xF4ng s\u1ED1</span>
              </button>
              <button type="button" id="btn-mbar-soap" class="cdss-action-btn cdss-action-btn--icon-only" title="Sao ch\xE9p SOAP" aria-label="Sao ch\xE9p SOAP">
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
              <i class="fa-solid fa-sliders" aria-hidden="true"></i> Th\xF4ng S\u1ED1 Ng\u01B0\u1EDDi B\u1EC7nh
            </h3>
            <button type="button" class="cdss-action-btn cdss-action-btn--icon-only" id="btn-close-drawer" aria-label="\u0110\xF3ng">
              <i class="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
          </div>
          <div id="drawer-form-container"></div>
        </div>

        <!-- TOAST NOTIFICATION -->
        <div id="cdss-toast" class="cdss-toast" role="status" aria-live="polite">
          <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
          <span id="cdss-toast-text">Th\xF4ng b\xE1o</span>
        </div>
      </div>
    `;
    }
    setAccordionOpen(key, open) {
      this.accordionState[key] = open;
      const item = document.querySelector(`.cdss-acc-item[data-acc="${key}"]`);
      const trigger = document.querySelector(`[data-acc-toggle="${key}"]`);
      if (item) item.classList.toggle("is-open", open);
      if (trigger) trigger.setAttribute("aria-expanded", open ? "true" : "false");
      this.syncToggleAllTier2Label();
    }
    syncToggleAllTier2Label() {
      const btn = document.getElementById("btn-toggle-all-tier2");
      if (!btn) return;
      const allOpen = this.accordionState.perfusion && this.accordionState.labs && this.accordionState.special;
      btn.textContent = allOpen ? "Thu g\u1ECDn h\u1EBFt" : "M\u1EDF t\u1EA5t c\u1EA3";
    }
    routeForClinicalResponse(response) {
      if (response === "good") {
        this.activeWorkspaceMode = "stage_fluids";
        this.activeFluidSubMode = "crystalloid";
        return;
      }
      if (response === "refractory_hct_high") {
        this.activeWorkspaceMode = "stage_fluids";
        this.activeFluidSubMode = "colloid";
        return;
      }
      this.activeWorkspaceMode = "stage_icu";
      if (response === "refractory_shock_cvp") {
        this.activeIcuSubTab = "hemodynamics";
      } else if (response === "refractory_bleeding") {
        this.activeIcuSubTab = "bleeding";
      } else if (response === "liver_failure") {
        this.activeIcuSubTab = "metabolic_liver";
      } else if (response === "fluid_overload") {
        this.activeIcuSubTab = "resp_organs";
      }
    }
    attachEventListeners() {
      const form = document.getElementById("dengue-input-form");
      if (form) {
        form.addEventListener("input", (e) => {
          const target = e.target;
          if (target?.id === "input-response") return;
          this.clearActivePreset();
          this.recalculate();
        });
        form.addEventListener("change", (e) => {
          const target = e.target;
          if (target?.id === "input-response") return;
          this.clearActivePreset();
          this.recalculate();
        });
      }
      const responseSelect = document.getElementById("input-response");
      if (responseSelect) {
        responseSelect.addEventListener("change", () => {
          this.clearActivePreset();
          const val = responseSelect.value;
          this.routeForClinicalResponse(val);
          const chkVaso2 = document.getElementById("chk-include-vaso");
          if (val === "refractory_shock_cvp") {
            this.includeVasopressorInPrint = true;
            if (chkVaso2) chkVaso2.checked = true;
          } else {
            this.includeVasopressorInPrint = false;
            if (chkVaso2) chkVaso2.checked = false;
          }
          this.recalculate();
        });
      }
      const accTriggers = document.querySelectorAll("[data-acc-toggle]");
      accTriggers.forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const key = e.currentTarget.getAttribute("data-acc-toggle");
          if (key) {
            this.setAccordionOpen(key, !this.accordionState[key]);
          }
        });
      });
      const btnToggleAllTier2 = document.getElementById("btn-toggle-all-tier2");
      if (btnToggleAllTier2) {
        btnToggleAllTier2.addEventListener("click", () => {
          const allOpen = this.accordionState.perfusion && this.accordionState.labs && this.accordionState.special;
          this.setAccordionOpen("perfusion", !allOpen);
          this.setAccordionOpen("labs", !allOpen);
          this.setAccordionOpen("special", !allOpen);
        });
      }
      const syncHemodynamicFromBedside = () => {
        const cvpVal = parseFloat(document.getElementById("input-cvp")?.value);
        const ivcVal = document.getElementById("input-ivc-status")?.value || "unknown";
        if (!isNaN(cvpVal) && cvpVal > 15 || ivcVal === "distended") {
          this.currentHemodynamic.cvpTier = "high";
          this.currentHemodynamic.cvpLevel = "high";
        } else if (!isNaN(cvpVal) && cvpVal < 10 || ivcVal === "collapsed") {
          this.currentHemodynamic.cvpTier = "low";
          this.currentHemodynamic.cvpLevel = "low_normal";
        } else if (!isNaN(cvpVal) && cvpVal >= 10 && cvpVal <= 15) {
          this.currentHemodynamic.cvpTier = "mid";
          this.currentHemodynamic.cvpLevel = "low_normal";
        }
      };
      const labInputs = [
        "input-preferred-fluid",
        "input-current-hct",
        "input-baseline-hct",
        "input-cvp",
        "input-ast-alt",
        "input-platelets",
        "input-bleeding",
        "input-pi",
        "input-crt",
        "input-pulse-pressure",
        "input-ivc-status",
        "input-albumin",
        "input-pregnant-3rd",
        "input-comorb-diabetes",
        "input-comorb-heart",
        "input-comorb-ckd",
        "input-comorb-thalassemia"
      ];
      labInputs.forEach((id) => {
        const el = document.getElementById(id);
        if (el) {
          el.addEventListener("input", () => {
            this.clearActivePreset();
            if (id === "input-cvp" || id === "input-ivc-status") syncHemodynamicFromBedside();
            this.recalculate();
          });
          el.addEventListener("change", () => {
            this.clearActivePreset();
            if (id === "input-cvp" || id === "input-ivc-status") syncHemodynamicFromBedside();
            this.recalculate();
          });
        }
      });
      const genderBtns = document.querySelectorAll("#gender-segmented .cdss-segmented-btn");
      genderBtns.forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const target = e.currentTarget;
          const gender = target.getAttribute("data-gender");
          genderBtns.forEach((b) => b.classList.remove("active"));
          target.classList.add("active");
          const inputGender = document.getElementById("input-gender");
          if (inputGender) inputGender.value = gender;
          this.clearActivePreset();
          this.recalculate();
        });
      });
      const presetSelect = document.getElementById("cdss-preset-select");
      if (presetSelect) {
        presetSelect.addEventListener("change", (e) => {
          const val = e.target.value;
          if (val) this.applySampleCase(val);
        });
      }
      const btnOpenCasesModal = document.getElementById("btn-open-cases-modal");
      if (btnOpenCasesModal) {
        btnOpenCasesModal.addEventListener("click", () => this.openPresetCasesModal());
      }
      const stageBtns = document.querySelectorAll(".cdss-stage-btn");
      stageBtns.forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const target = e.currentTarget;
          const mode = target.getAttribute("data-mode");
          if (mode) {
            this.activeWorkspaceMode = mode;
            if (this.currentPlan) this.updateWorkspaceModeSwitcher(this.currentPlan);
            this.renderWorkspaceContent();
          }
        });
      });
      const moreWrap = document.getElementById("cdss-more-menu-wrap");
      const btnMore = document.getElementById("btn-more-actions");
      if (btnMore && moreWrap) {
        btnMore.addEventListener("click", (e) => {
          e.stopPropagation();
          const isOpen = moreWrap.classList.toggle("is-open");
          btnMore.setAttribute("aria-expanded", isOpen ? "true" : "false");
        });
        document.addEventListener("click", (e) => {
          if (!moreWrap.contains(e.target)) {
            moreWrap.classList.remove("is-open");
            btnMore.setAttribute("aria-expanded", "false");
          }
        });
      }
      const btnReset1 = document.getElementById("btn-reset-durations");
      if (btnReset1) {
        btnReset1.addEventListener("click", () => {
          this.customDurations = {};
          this.customRates = {};
          moreWrap?.classList.remove("is-open");
          this.recalculate();
          this.showToast("\u0110\xE3 kh\xF4i ph\u1EE5c th\u1EDDi l\u01B0\u1EE3ng v\xE0 t\u1ED1c \u0111\u1ED9 chu\u1EA9n theo Q\u0110 3848/Q\u0110-BYT (2026)!");
        });
      }
      const btnSoap = document.getElementById("btn-copy-soap");
      const btnMbarSoap = document.getElementById("btn-mbar-soap");
      if (btnSoap) btnSoap.addEventListener("click", () => this.copySoapPlan());
      if (btnMbarSoap) btnMbarSoap.addEventListener("click", () => this.copySoapPlan());
      const btnReferral = document.getElementById("btn-copy-referral");
      if (btnReferral) {
        btnReferral.addEventListener("click", () => {
          moreWrap?.classList.remove("is-open");
          this.copyReferralSummary();
        });
      }
      const btnHandover = document.getElementById("btn-copy-handover");
      if (btnHandover) {
        btnHandover.addEventListener("click", () => {
          moreWrap?.classList.remove("is-open");
          this.copyHandoverReport();
        });
      }
      const chkVaso = document.getElementById("chk-include-vaso");
      if (chkVaso) {
        chkVaso.addEventListener("change", () => {
          this.includeVasopressorInPrint = chkVaso.checked;
          if (this.currentPlan) this.renderPrintSheet(this.currentPlan);
        });
      }
      const btnPrint = document.getElementById("btn-print");
      if (btnPrint) btnPrint.addEventListener("click", () => this.openPrintModal());
      const btnOpenDrawer = document.getElementById("btn-open-drawer");
      const btnCloseDrawer = document.getElementById("btn-close-drawer");
      const drawerOverlay = document.getElementById("cdss-drawer-overlay");
      const drawer = document.getElementById("cdss-mobile-drawer");
      const drawerHost = document.getElementById("drawer-form-container");
      const leftHost = document.getElementById("cdss-left-col-host");
      const sidebarCard = document.getElementById("cdss-sidebar-card");
      const openDrawer = () => {
        if (drawer && drawerOverlay && drawerHost && sidebarCard) {
          drawerHost.appendChild(sidebarCard);
          drawer.classList.add("active");
          drawerOverlay.classList.add("active");
        }
      };
      const closeDrawer = () => {
        if (drawer && drawerOverlay && leftHost && sidebarCard) {
          drawer.classList.remove("active");
          drawerOverlay.classList.remove("active");
          leftHost.appendChild(sidebarCard);
        }
      };
      if (btnOpenDrawer) btnOpenDrawer.addEventListener("click", openDrawer);
      if (btnCloseDrawer) btnCloseDrawer.addEventListener("click", closeDrawer);
      if (drawerOverlay) drawerOverlay.addEventListener("click", closeDrawer);
    }
    openPresetCasesModal() {
      let modal = document.getElementById("cdss-cases-modal-overlay");
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "cdss-cases-modal-overlay";
        modal.className = "cdss-weight-modal-overlay";
        document.body.appendChild(modal);
      }
      const protocolCases = CLINICAL_SAMPLE_CASES.filter((c) => c.category === "protocol");
      const refractoryCases = CLINICAL_SAMPLE_CASES.filter((c) => c.category === "refractory");
      const specialCases = CLINICAL_SAMPLE_CASES.filter((c) => c.category === "special");
      modal.innerHTML = `
      <div class="cdss-weight-modal-dialog" style="max-width:900px;">
        <div class="cdss-weight-modal-header">
          <div>
            <h3 style="margin:0; font-size:1rem; font-weight:800; color:var(--cdss-text);">
              Danh M\u1EE5c Tra C\u1EE9u Nhanh Ca L\xE2m S\xE0ng \u2014 Q\u0110 3848/Q\u0110-BYT (08/12/2026)
            </h3>
            <div style="font-size:0.76rem; color:var(--cdss-text-muted); margin-top:2px;">
              Ph\xE2n nh\xF3m chu\u1EA9n theo t\u1EEBng Ph\u1EE5 l\u1EE5c (PL 3\u201312) v\xE0 M\u1EE5c l\xE2m s\xE0ng (M\u1EE5c 3, 4, 5) \u0111\u1EC3 m\u1EDF ph\xE1c \u0111\u1ED3 t\u01B0\u01A1ng \u1EE9ng ch\u1EC9 v\u1EDBi 1 ch\u1EA1m.
            </div>
          </div>
          <button type="button" class="cdss-action-btn cdss-action-btn--icon-only" id="btn-close-cases-modal" aria-label="\u0110\xF3ng">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div class="cdss-weight-modal-body" style="padding:1rem; max-height:76vh; overflow-y:auto;">
          <div class="cdss-cases-modal-section">
            <div class="cdss-cases-modal-heading">1. Ph\xE1c \u0111\u1ED3 chu\u1EA9n theo Ph\xE2n \u0111\u1ED9 &amp; Nh\xF3m tu\u1ED5i (Ph\u1EE5 l\u1EE5c 3 \u2013 10)</div>
            <div class="cdss-cases-modal-grid">
              ${protocolCases.map((c) => `
                <button type="button" class="cdss-case-card ${c.id === this.activeCaseId ? "active" : ""} ${c.isDanger ? "is-danger" : ""}" data-modal-case="${c.id}">
                  <div class="cdss-case-card-head">
                    <strong>${c.label}</strong>
                    <span class="cdss-case-card-tag">${c.tag}</span>
                  </div>
                  <div class="cdss-case-card-desc">${c.clinicalHighlight}</div>
                </button>
              `).join("")}
            </div>
          </div>

          <div class="cdss-cases-modal-section" style="margin-top:1rem;">
            <div class="cdss-cases-modal-heading is-danger">2. S\u1ED1c tr\u01A1 &amp; Bi\u1EBFn ch\u1EE9ng n\u1EB7ng (M\u1EE5c 4 \xB7 Ph\u1EE5 l\u1EE5c 12)</div>
            <div class="cdss-cases-modal-grid">
              ${refractoryCases.map((c) => `
                <button type="button" class="cdss-case-card is-danger ${c.id === this.activeCaseId ? "active" : ""}" data-modal-case="${c.id}">
                  <div class="cdss-case-card-head">
                    <strong>${c.label}</strong>
                    <span class="cdss-case-card-tag">${c.tag}</span>
                  </div>
                  <div class="cdss-case-card-desc">${c.clinicalHighlight}</div>
                </button>
              `).join("")}
            </div>
          </div>

          <div class="cdss-cases-modal-section" style="margin-top:1rem;">
            <div class="cdss-cases-modal-heading">3. \u0110\u1ED1i t\u01B0\u1EE3ng \u0111\u1EB7c bi\u1EC7t &amp; B\u1EC7nh n\u1EC1n (M\u1EE5c 5.1 \u2013 5.7 \xB7 Ph\u1EE5 l\u1EE5c 11)</div>
            <div class="cdss-cases-modal-grid">
              ${specialCases.map((c) => `
                <button type="button" class="cdss-case-card ${c.id === this.activeCaseId ? "active" : ""}" data-modal-case="${c.id}">
                  <div class="cdss-case-card-head">
                    <strong>${c.label}</strong>
                    <span class="cdss-case-card-tag">${c.tag}</span>
                  </div>
                  <div class="cdss-case-card-desc">${c.clinicalHighlight}</div>
                </button>
              `).join("")}
            </div>
          </div>
        </div>
      </div>
    `;
      modal.classList.add("active");
      const close = () => modal?.classList.remove("active");
      modal.querySelector("#btn-close-cases-modal")?.addEventListener("click", close);
      modal.addEventListener("click", (e) => {
        if (e.target === modal) close();
      });
      modal.querySelectorAll("[data-modal-case]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const id = e.currentTarget.getAttribute("data-modal-case");
          if (id) {
            this.applySampleCase(id);
            close();
          }
        });
      });
    }
    clearActivePreset() {
      this.activeCaseId = "";
      const caption = document.getElementById("cdss-preset-caption");
      if (caption) caption.style.display = "none";
    }
    applySampleCase(caseId) {
      const sample = CLINICAL_SAMPLE_CASES.find((c) => c.id === caseId);
      if (!sample) return;
      this.activeCaseId = caseId;
      this.customDurations = {};
      this.customRates = {};
      this.setInputValue("input-age", sample.input.ageYears.toString());
      this.setInputValue("input-weight", sample.input.actualWeightKg.toString());
      this.setInputValue("input-height", sample.input.heightCm !== void 0 ? sample.input.heightCm.toString() : "");
      this.setInputValue("input-severity", sample.input.severity);
      this.setGender(sample.input.gender);
      this.setInputValue("input-response", sample.input.clinicalResponse || "good");
      this.setInputValue("input-current-hct", sample.input.currentHctPercent !== void 0 ? sample.input.currentHctPercent.toString() : "");
      this.setInputValue("input-baseline-hct", sample.input.baselineHctPercent !== void 0 ? sample.input.baselineHctPercent.toString() : "");
      this.setInputValue("input-ast-alt", sample.input.liverEnzymesAST_ALT !== void 0 ? sample.input.liverEnzymesAST_ALT.toString() : "");
      this.setInputValue("input-platelets", sample.input.plateletsCount !== void 0 ? sample.input.plateletsCount.toString() : "");
      this.setInputValue("input-cvp", sample.input.cvpValue !== void 0 ? sample.input.cvpValue.toString() : "");
      this.setInputValue("input-preferred-fluid", sample.input.preferredFluid || "auto");
      this.setInputValue("input-day-of-illness", sample.input.dayOfIllness !== void 0 ? sample.input.dayOfIllness.toString() : "4");
      this.setInputValue("input-pi", sample.input.perfusionIndex !== void 0 ? sample.input.perfusionIndex.toString() : "");
      this.setInputValue("input-crt", sample.input.crtSeconds !== void 0 ? sample.input.crtSeconds.toString() : "");
      this.setInputValue("input-pulse-pressure", sample.input.pulsePressureMmHg !== void 0 ? sample.input.pulsePressureMmHg.toString() : "");
      this.setInputValue("input-albumin", sample.input.serumAlbuminGDl !== void 0 ? sample.input.serumAlbuminGDl.toString() : "");
      this.setInputValue("input-ivc-status", sample.input.ivcStatus || "unknown");
      const setChecked = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.checked = val;
      };
      setChecked("input-bleeding", !!sample.input.massiveBleeding);
      setChecked("input-pregnant-3rd", !!sample.input.isPregnant3rdTrimester);
      setChecked("input-comorb-diabetes", !!sample.input.comorbidities?.diabetes);
      setChecked("input-comorb-heart", !!sample.input.comorbidities?.heartDisease);
      setChecked("input-comorb-ckd", !!sample.input.comorbidities?.ckd);
      setChecked("input-comorb-thalassemia", !!sample.input.comorbidities?.thalassemia);
      const cvp = sample.input.cvpValue;
      const ivc = sample.input.ivcStatus;
      if (cvp !== void 0 && cvp > 15 || ivc === "distended") {
        this.currentHemodynamic.cvpTier = "high";
        this.currentHemodynamic.cvpLevel = "high";
      } else if (cvp !== void 0 && cvp < 10 || ivc === "collapsed") {
        this.currentHemodynamic.cvpTier = "low";
        this.currentHemodynamic.cvpLevel = "low_normal";
      } else {
        this.currentHemodynamic.cvpTier = "mid";
        this.currentHemodynamic.cvpLevel = "low_normal";
      }
      const resp = sample.input.clinicalResponse || "good";
      this.routeForClinicalResponse(resp);
      const chkVaso = document.getElementById("chk-include-vaso");
      if (resp === "refractory_shock_cvp") {
        this.includeVasopressorInPrint = true;
        if (chkVaso) chkVaso.checked = true;
      } else {
        this.includeVasopressorInPrint = false;
        if (chkVaso) chkVaso.checked = false;
      }
      const presetSelect = document.getElementById("cdss-preset-select");
      if (presetSelect && presetSelect.value !== caseId) {
        presetSelect.value = caseId;
      }
      const caption = document.getElementById("cdss-preset-caption");
      if (caption) caption.style.display = "block";
      const hlText = document.getElementById("cdss-highlight-text");
      if (hlText) hlText.textContent = sample.clinicalHighlight;
      this.recalculate();
      this.showToast(`\u0110\xE3 \xE1p d\u1EE5ng ca l\xE2m s\xE0ng: ${sample.label}`);
    }
    setInputValue(id, val) {
      const el = document.getElementById(id);
      if (el) el.value = val;
    }
    setGender(val) {
      const hidden = document.getElementById("input-gender");
      if (hidden) hidden.value = val;
      const btns = document.querySelectorAll("#gender-segmented .cdss-segmented-btn");
      btns.forEach((btn) => {
        if (btn.getAttribute("data-gender") === val) {
          btn.classList.add("active");
        } else {
          btn.classList.remove("active");
        }
      });
    }
    getFormData() {
      const parseOptNum = (id) => {
        const raw = document.getElementById(id)?.value;
        if (raw === void 0 || raw === null || raw.trim() === "") return void 0;
        const n = parseFloat(raw);
        return isNaN(n) ? void 0 : n;
      };
      const age = parseOptNum("input-age") ?? 8;
      const gender = document.getElementById("input-gender")?.value || "male";
      const weight = parseOptNum("input-weight") ?? 30;
      const height = parseOptNum("input-height");
      const severity = document.getElementById("input-severity")?.value || "warning_signs";
      const startTime = document.getElementById("input-starttime")?.value || "08:00";
      const response = document.getElementById("input-response")?.value || "good";
      const preferredFluid = document.getElementById("input-preferred-fluid")?.value || "auto";
      const currentHct = parseOptNum("input-current-hct");
      const baselineHct = parseOptNum("input-baseline-hct");
      const cvpValue = parseOptNum("input-cvp");
      const massiveBleeding = document.getElementById("input-bleeding")?.checked || false;
      const liverEnzymesAST_ALT = parseOptNum("input-ast-alt");
      const plateletsCount = parseOptNum("input-platelets");
      const dayOfIllness = parseOptNum("input-day-of-illness");
      const isPregnant3rdTrimester = document.getElementById("input-pregnant-3rd")?.checked || false;
      const perfusionIndex = parseOptNum("input-pi");
      const crtSeconds = parseOptNum("input-crt");
      const pulsePressureMmHg = parseOptNum("input-pulse-pressure");
      const serumAlbuminGDl = parseOptNum("input-albumin");
      const ivcStatus = document.getElementById("input-ivc-status")?.value || "unknown";
      const comorbidities = {
        diabetes: document.getElementById("input-comorb-diabetes")?.checked || false,
        heartDisease: document.getElementById("input-comorb-heart")?.checked || false,
        ckd: document.getElementById("input-comorb-ckd")?.checked || false,
        thalassemia: document.getElementById("input-comorb-thalassemia")?.checked || false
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
    recalculate() {
      const input = this.getFormData();
      this.currentPlan = generateDengueCDSSPlan(input, this.customDurations, this.customRates);
      this.renderPlan(this.currentPlan);
    }
    setFluidPreference(fluid) {
      const input = this.getFormData();
      const isLiverImpaired = !!(input.liverEnzymesAST_ALT && input.liverEnzymesAST_ALT >= 400 || input.clinicalResponse === "liver_failure" || input.comorbidities?.thalassemia);
      if (fluid === "ringer_lactate" && isLiverImpaired) {
        this.showToast("C\u1EA3nh b\xE1o Q\u0110 3848: T\u1ED5n th\u01B0\u01A1ng gan (AST/ALT \u2265 400 U/L) ho\u1EB7c Thalassemia \u2014 Tr\xE1nh Ringer Lactat! \u0110\xE3 t\u1EF1 \u0111\u1ED9ng gi\u1EEF Ringer Acetat.");
        fluid = "ringer_acetate";
      }
      this.printFluidChoice = fluid;
      const sidebarSelect = document.getElementById("input-preferred-fluid");
      if (sidebarSelect) {
        sidebarSelect.value = fluid;
      }
      this.clearActivePreset();
      this.recalculate();
      const fluidNameMap = {
        auto: "T\u1EF1 \u0111\u1ED9ng (Q\u0110 3848 & Men Gan)",
        ringer_lactate: "Ringer Lactat",
        ringer_acetate: "Ringer Acetat",
        nacl_09: "Natri Clorid 0,9%"
      };
      this.showToast(`\u0110\xE3 ch\u1ECDn d\u1ECBch truy\u1EC1n: ${fluidNameMap[fluid] || fluid}`);
    }
    renderPlan(plan) {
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
    updateTier2AccordionSummaries(plan) {
      const p = plan.patient;
      const elPerf = document.getElementById("acc-summary-perfusion");
      if (elPerf) {
        const parts = [];
        let isAlert = false;
        if (p.perfusionIndex !== void 0) {
          parts.push(`PI ${p.perfusionIndex}%`);
          if (p.perfusionIndex <= 1.4) isAlert = true;
        }
        if (p.crtSeconds !== void 0) {
          parts.push(`CRT ${p.crtSeconds}s`);
          if (p.crtSeconds >= 3) isAlert = true;
        }
        if (p.pulsePressureMmHg !== void 0 && p.pulsePressureMmHg <= 25) {
          parts.push(`HA k\u1EB9t ${p.pulsePressureMmHg}`);
          isAlert = true;
        }
        if (plan.pocusInterpretation.status !== "unknown") {
          const ivcShort = plan.pocusInterpretation.status === "collapsed" ? "IVC x\u1EB9p" : plan.pocusInterpretation.status === "distended" ? "IVC c\u0103ng" : "IVC chu\u1EA9n";
          parts.push(ivcShort);
          if (plan.pocusInterpretation.status !== "normal") isAlert = true;
        }
        if (p.cvpValue !== void 0) {
          parts.push(`CVP ${p.cvpValue}`);
          if (p.cvpValue > 15 || p.cvpValue < 5) isAlert = true;
        }
        elPerf.textContent = parts.length > 0 ? parts.slice(0, 2).join(" \xB7 ") : "Ch\u01B0a nh\u1EADp";
        elPerf.classList.toggle("is-alert", isAlert);
      }
      const elLabs = document.getElementById("acc-summary-labs");
      if (elLabs) {
        const parts = [];
        let isAlert = false;
        if (p.currentHctPercent !== void 0) {
          parts.push(`Hct ${p.currentHctPercent}%`);
          if (p.currentHctPercent >= 40 || p.currentHctPercent <= 35) isAlert = true;
        }
        if (p.liverEnzymesAST_ALT !== void 0 && p.liverEnzymesAST_ALT >= 400) {
          parts.push(`Gan ${p.liverEnzymesAST_ALT}`);
          isAlert = true;
        }
        if (p.massiveBleeding) {
          parts.push("XH n\u1EB7ng");
          isAlert = true;
        }
        if (p.serumAlbuminGDl !== void 0 && p.serumAlbuminGDl <= 2.5) {
          parts.push(`Alb ${p.serumAlbuminGDl}`);
          isAlert = true;
        }
        elLabs.textContent = parts.length > 0 ? parts.slice(0, 2).join(" \xB7 ") : "M\u1EB7c \u0111\u1ECBnh";
        elLabs.classList.toggle("is-alert", isAlert);
      }
      const elSpec = document.getElementById("acc-summary-special");
      if (elSpec) {
        const flags = [];
        if (p.isPregnant3rdTrimester) flags.push("Thai 3T cu\u1ED1i");
        if (p.comorbidities?.diabetes) flags.push("\u0110T\u0110");
        if (p.comorbidities?.heartDisease) flags.push("Tim m\u1EA1ch");
        if (p.comorbidities?.ckd) flags.push("CKD");
        if (p.comorbidities?.thalassemia) flags.push("Tan m\xE1u");
        if (p.ageYears <= 1) flags.push("Nh\u0169 nhi");
        else if (p.ageYears >= 60) flags.push("Cao tu\u1ED5i");
        elSpec.textContent = flags.length === 0 ? "Kh\xF4ng" : flags.length <= 2 ? flags.join(", ") : `${flags.length} y\u1EBFu t\u1ED1`;
        elSpec.classList.toggle("is-warn", flags.length > 0);
      }
    }
    renderStickySummaryBar(plan) {
      const bar = document.getElementById("cdss-sticky-summary");
      if (!bar) return;
      const { patient, weightResult, branchDecision, fluidRows } = plan;
      const isDanger = branchDecision.branchType === "blood" || branchDecision.branchType === "refractory_shock" || patient.severity === "severe_shock";
      const isWarn = !isDanger && (branchDecision.branchType === "cpt" || patient.severity === "shock" || plan.alerts.some((a) => a.level === "danger" || a.level === "warning"));
      const sevLabel = patient.severity === "warning_signs" ? "DHCB" : patient.severity === "shock" ? "S\u1ED1c SXHD" : "S\u1ED1c n\u1EB7ng";
      const perfParts = [];
      if (patient.perfusionIndex !== void 0) perfParts.push(`PI ${patient.perfusionIndex}%`);
      if (patient.crtSeconds !== void 0) perfParts.push(`CRT ${patient.crtSeconds}s`);
      if (plan.pocusInterpretation.status !== "unknown") {
        perfParts.push(plan.pocusInterpretation.status === "collapsed" ? "IVC x\u1EB9p" : plan.pocusInterpretation.status === "distended" ? "IVC c\u0103ng" : "IVC \u1ED5n");
      }
      const perfText = perfParts.length > 0 ? perfParts.join(" \xB7 ") : "Ch\u01B0a nh\u1EADp PI/IVC";
      const firstRow = fluidRows[0];
      const orderPrimary = branchDecision.branchType === "standard" && firstRow ? `${plan.fluidInfo?.name || "RL/NaCl 0,9%"} ${firstRow.rateMlKgH} ml/kg/h \xB7 ${firstRow.pumpRateMlH} ml/h` : branchDecision.recommendedFluid;
      const hctCur = patient.currentHctPercent;
      const hctBase = patient.baselineHctPercent;
      let hctDeltaText = "Ch\u01B0a nh\u1EADp";
      let hctTone = "";
      if (hctCur !== void 0) {
        if (hctBase && hctBase > 0) {
          const pctChange = Math.round((hctCur - hctBase) / hctBase * 100);
          const sign = pctChange > 0 ? "+" : "";
          hctDeltaText = `${hctCur}% (${sign}${pctChange}%)`;
          if (pctChange <= -20 || hctCur <= 35) hctTone = "is-danger";
          else if (pctChange >= 20 || hctCur >= 40) hctTone = "is-warn";
        } else {
          hctDeltaText = `${hctCur}%`;
          if (hctCur <= 35) hctTone = "is-danger";
          else if (hctCur >= 40) hctTone = "is-warn";
        }
      }
      const dangerCount = plan.alerts.filter((a) => a.level === "danger").length;
      const totalAlerts = plan.alerts.length + (plan.specialPopulationDirectives?.length || 0);
      const alertBtnTone = dangerCount > 0 ? "is-danger" : totalAlerts > 0 ? "is-warn" : "is-ok";
      bar.className = `cdss-sticky-summary ${isDanger ? "is-danger" : isWarn ? "is-warn" : ""}`;
      bar.innerHTML = `
      <div class="cdss-summary-cells">
        <div class="cdss-summary-cell">
          <div class="cdss-summary-k">C\xE2n t\xEDnh d\u1ECBch (PL 11)</div>
          <div class="cdss-summary-v">
            <span class="cdss-mono-val">${weightResult.adjustedWeightKg} kg</span>
            ${weightResult.isObese ? `<span class="cdss-summary-sub is-warn">Th\u1EF1c ${weightResult.actualWeightKg} kg</span>` : `<span class="cdss-summary-sub">${patient.ageYears}T \xB7 ${patient.gender === "male" ? "Nam" : "N\u1EEF"} \xB7 N${patient.dayOfIllness || 4}</span>`}
          </div>
        </div>

        <div class="cdss-summary-cell">
          <div class="cdss-summary-k">Ph\xE2n \u0111\u1ED9 &amp; T\u01B0\u1EDBi m\xE1u</div>
          <div class="cdss-summary-v">
            <span class="cdss-status-text ${isDanger ? "is-danger" : isWarn ? "is-warn" : "is-ok"}">${sevLabel}</span>
            <span class="cdss-summary-sub">${perfText}</span>
          </div>
        </div>

        <div class="cdss-summary-cell cdss-summary-cell--order">
          <div class="cdss-summary-k">Y l\u1EC7nh \u01B0u ti\xEAn (${plan.totalDurationHours}h \xB7 ${plan.totalVolumeMl.toLocaleString("vi-VN")} ml)</div>
          <div class="cdss-summary-v cdss-summary-order-text" title="${orderPrimary}">${orderPrimary}</div>
        </div>

        <div class="cdss-summary-cell cdss-summary-cell--actions">
          <div class="cdss-summary-k">Hct &amp; An to\xE0n</div>
          <div class="cdss-summary-v cdss-summary-hct-row">
            <span class="cdss-mono-val ${hctTone}">${hctDeltaText}</span>
            <button type="button" id="btn-toggle-alerts-drawer" class="cdss-alerts-toggle-btn ${alertBtnTone}" aria-expanded="${this.alertsExpanded ? "true" : "false"}">
              <i class="fa-solid ${dangerCount > 0 ? "fa-triangle-exclamation" : totalAlerts > 0 ? "fa-circle-exclamation" : "fa-circle-check"}" aria-hidden="true"></i>
              <span>${totalAlerts > 0 ? `${totalAlerts} l\u01B0u \xFD` : "Chi ti\u1EBFt"}</span>
              <i class="fa-solid fa-chevron-${this.alertsExpanded ? "up" : "down"}" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </div>
    `;
      const toggleBtn = bar.querySelector("#btn-toggle-alerts-drawer");
      if (toggleBtn) {
        toggleBtn.addEventListener("click", () => {
          this.alertsExpanded = !this.alertsExpanded;
          this.syncAlertsDrawerVisibility();
          this.renderStickySummaryBar(plan);
        });
      }
    }
    syncAlertsDrawerVisibility() {
      const drawer = document.getElementById("cdss-alerts-drawer");
      if (drawer) {
        drawer.classList.toggle("is-open", this.alertsExpanded);
      }
    }
    renderBedsidePerfusionStrip(plan) {
      const strip = document.getElementById("bedside-perfusion-strip");
      if (!strip) return;
      const pi = plan.piInterpretation;
      const pocus = plan.pocusInterpretation;
      const hasPi = !!pi;
      const hasPocus = pocus.status !== "unknown";
      if (!hasPi && !hasPocus) {
        strip.innerHTML = "";
        return;
      }
      const piTone = pi?.category === "severe_shock" || pi?.category === "shock" ? "danger" : pi?.category === "warning" ? "warning" : "normal";
      const pocusTone = pocus.status === "distended" ? "danger" : pocus.status === "collapsed" ? "warning" : "normal";
      strip.innerHTML = `
      <div class="cdss-perfusion-strip">
        ${hasPi && pi ? `
          <div class="cdss-perfusion-pill cdss-perfusion-pill--${piTone}">
            <div class="cdss-perfusion-pill-head">
              <strong>PI ${pi.value}% \u2014 ${pi.label}</strong>
              <span>PL 14</span>
            </div>
            <div class="cdss-perfusion-pill-desc">${pi.action}</div>
          </div>
        ` : ""}
        ${hasPocus ? `
          <div class="cdss-perfusion-pill cdss-perfusion-pill--${pocusTone}">
            <div class="cdss-perfusion-pill-head">
              <strong>POCUS IVC: ${pocus.label}</strong>
              <span>PL 13</span>
            </div>
            <div class="cdss-perfusion-pill-desc">${pocus.action}</div>
          </div>
        ` : ""}
      </div>
    `;
    }
    renderSpecialPopulationsBanner(plan) {
      const wrap = document.getElementById("cdss-special-pop-wrap");
      if (!wrap) return;
      const list = plan.specialPopulationDirectives || [];
      if (list.length === 0) {
        wrap.innerHTML = "";
        return;
      }
      wrap.innerHTML = `
      <div class="cdss-special-pop-banner">
        <div class="cdss-special-pop-banner-head">
          <span><i class="fa-solid fa-user-shield text-primary"></i> C\xE1 th\u1EC3 h\xF3a \u0110\u1ED1i t\u01B0\u1EE3ng \u0111\u1EB7c bi\u1EC7t &amp; B\u1EC7nh n\u1EC1n (M\u1EE5c 5.1 \u2013 5.7)</span>
          <button type="button" class="cdss-link-btn" id="btn-jump-special-tab">M\u1EDF Giai \u0111o\u1EA1n 1 <i class="fa-solid fa-arrow-right"></i></button>
        </div>
        <div class="cdss-special-pop-grid">
          ${list.map((d) => `
            <div class="cdss-special-pop-card cdss-special-pop-card--${d.level}">
              <div class="cdss-special-pop-card-head">
                <strong>${d.title}</strong>
                <span class="cdss-special-pop-badge">${d.badge}</span>
              </div>
              <div class="cdss-special-pop-summary">${d.summary}</div>
              <ul class="cdss-special-pop-list">
                ${d.keyActions.map((a) => `<li>${a}</li>`).join("")}
              </ul>
            </div>
          `).join("")}
        </div>
      </div>
    `;
      const jumpBtn = document.getElementById("btn-jump-special-tab");
      if (jumpBtn) {
        jumpBtn.addEventListener("click", () => {
          this.activeWorkspaceMode = "stage_triage";
          this.updateWorkspaceModeSwitcher(plan);
          this.renderWorkspaceContent();
        });
      }
    }
    activeModalTab = "male_table";
    renderWeightAnalysis(plan) {
      const box = document.getElementById("weight-analysis-box");
      if (!box) return;
      const { weightResult, patient } = plan;
      const isAdult = patient.ageYears >= 16;
      const isObese = weightResult.isObese;
      const hasHeight = !!(patient.heightCm && patient.heightCm >= 100);
      let statusLabel = "Th\u1EC3 tr\u1EA1ng chu\u1EA9n";
      let statusTone = "normal";
      if (isAdult) {
        if (patient.isPregnant3rdTrimester) {
          statusLabel = "PNCT 3T cu\u1ED1i \xB7 M\u1EE5c 5.4.2";
          statusTone = "warning";
        } else if (!hasHeight) {
          statusLabel = "Nh\u1EADp chi\u1EC1u cao t\xEDnh BMI";
          statusTone = "warning";
        } else if (isObese) {
          statusLabel = `BMI ${weightResult.bmi} \xB7 Hi\u1EC7u ch\u1EC9nh`;
          statusTone = "danger";
        } else {
          statusLabel = `BMI ${weightResult.bmi} \xB7 Chu\u1EA9n`;
        }
      } else {
        const ratioPct = Math.round((weightResult.ratioToStandard || weightResult.actualWeightKg / weightResult.standardWeightKg) * 100);
        if (isObese) {
          statusLabel = `${ratioPct}% CDC \xB7 Hi\u1EC7u ch\u1EC9nh`;
          statusTone = "danger";
        } else {
          statusLabel = `${ratioPct}% CDC 2014`;
        }
      }
      const refMetricLabel = isAdult ? "IBW" : "CDC 50%";
      const refMetricVal = isAdult ? weightResult.idealWeightKg ? `${weightResult.idealWeightKg} kg` : "\u2014" : `${weightResult.standardWeightKg} kg`;
      box.innerHTML = `
      <div class="cdss-weight-strip">
        <div class="cdss-weight-strip-top">
          <div class="cdss-weight-strip-main">
            <span class="cdss-weight-strip-label">CN t\xEDnh d\u1ECBch</span>
            <strong class="cdss-weight-strip-val">${weightResult.adjustedWeightKg} kg</strong>
            <span class="cdss-weight-strip-meta">Th\u1EF1c ${weightResult.actualWeightKg} kg \xB7 ${refMetricLabel} ${refMetricVal}</span>
          </div>
          <span class="cdss-weight-tone cdss-weight-tone--${statusTone}">${statusLabel}</span>
        </div>
        <div class="cdss-weight-strip-bottom">
          <span class="cdss-weight-note">${weightResult.formulaNote}</span>
          <button type="button" id="btn-open-weight-modal" class="cdss-text-btn" title="Tra c\u1EE9u b\u1EA3ng c\xE2n n\u1EB7ng hi\u1EC7u ch\u1EC9nh Ph\u1EE5 l\u1EE5c 11">
            B\u1EA3ng PL 11
          </button>
        </div>
      </div>
    `;
      const btnModal = document.getElementById("btn-open-weight-modal");
      if (btnModal) {
        btnModal.onclick = () => this.openWeightLookupModal();
      }
    }
    openWeightLookupModal() {
      let modal = document.getElementById("cdss-weight-modal-overlay");
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "cdss-weight-modal-overlay";
        modal.className = "cdss-weight-modal-overlay";
        document.body.appendChild(modal);
      }
      if (this.currentPlan) {
        if (this.currentPlan.patient.ageYears < 16) {
          this.activeModalTab = "cdc_table";
        } else {
          this.activeModalTab = this.currentPlan.patient.gender === "female" ? "female_table" : "male_table";
        }
      }
      this.renderWeightLookupModalContent();
      modal.classList.add("active");
    }
    closeWeightLookupModal() {
      const modal = document.getElementById("cdss-weight-modal-overlay");
      if (modal) {
        modal.classList.remove("active");
      }
    }
    renderWeightLookupModalContent() {
      const modal = document.getElementById("cdss-weight-modal-overlay");
      if (!modal) return;
      modal.innerHTML = `
      <div class="cdss-weight-modal-dialog" onclick="event.stopPropagation()">
        <!-- Header -->
        <div class="cdss-weight-modal-header">
          <div>
            <h3 class="cdss-weight-modal-title">
              <i class="fa-solid fa-table-cells text-primary"></i>
              <span>Tra C\u1EE9u B\u1EA3ng C\xE2n N\u1EB7ng Ch\u1ED1ng S\u1ED1c SXHD &amp; CDC 2014</span>
            </h3>
            <div style="font-size:0.75rem; color:var(--cdss-text-muted); margin-top:2px;">
              Ph\u1EE5 l\u1EE5c 11 \u2014 H\u01B0\u1EDBng d\u1EABn ch\u1EA9n \u0111o\xE1n, \u0111i\u1EC1u tr\u1ECB SXHD (Ban h\xE0nh k\xE8m Quy\u1EBFt \u0111\u1ECBnh s\u1ED1 3848/Q\u0110-BYT ng\xE0y 08/12/2026)
            </div>
          </div>
          <button type="button" class="cdss-weight-modal-close" id="btn-close-weight-modal" title="\u0110\xF3ng">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <!-- Tabs -->
        <div class="cdss-weight-modal-tabs">
          <button type="button" class="cdss-weight-modal-tab-btn ${this.activeModalTab === "male_table" ? "active" : ""}" data-tab="male_table">
            <i class="fa-solid fa-mars"></i> <span>1. B\u1EA3ng Ch\u1ED1ng S\u1ED1c SXH - NAM</span>
          </button>
          <button type="button" class="cdss-weight-modal-tab-btn ${this.activeModalTab === "female_table" ? "active" : ""}" data-tab="female_table">
            <i class="fa-solid fa-venus"></i> <span>2. B\u1EA3ng Ch\u1ED1ng S\u1ED1c SXH - N\u1EEE</span>
          </button>
          <button type="button" class="cdss-weight-modal-tab-btn ${this.activeModalTab === "cdc_table" ? "active" : ""}" data-tab="cdc_table">
            <i class="fa-solid fa-child"></i> <span>3. B\u1EA3ng CDC 2014 (Tr\u1EBB Em)</span>
          </button>
          <button type="button" class="cdss-weight-modal-tab-btn ${this.activeModalTab === "formula_guide" ? "active" : ""}" data-tab="formula_guide">
            <i class="fa-solid fa-square-root-variable"></i> <span>4. C\xF4ng Th\u1EE9c &amp; Nguy\xEAn T\u1EAFc Ph\u1EE5 L\u1EE5c 11</span>
          </button>
        </div>

        <!-- Body Content -->
        <div class="cdss-weight-modal-body">
          ${this.getWeightModalTabHtml()}
        </div>
      </div>
    `;
      modal.onclick = (e) => {
        if (e.target === modal) this.closeWeightLookupModal();
      };
      const btnClose = document.getElementById("btn-close-weight-modal");
      if (btnClose) btnClose.onclick = () => this.closeWeightLookupModal();
      const tabBtns = modal.querySelectorAll(".cdss-weight-modal-tab-btn");
      tabBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const tab = btn.getAttribute("data-tab");
          if (tab) {
            this.activeModalTab = tab;
            this.renderWeightLookupModalContent();
          }
        });
      });
      const cells = modal.querySelectorAll(".cdss-matrix-cell[data-h][data-w]");
      cells.forEach((c) => {
        c.addEventListener("click", () => {
          const h = c.getAttribute("data-h");
          const w = c.getAttribute("data-w");
          const eff = c.getAttribute("data-eff");
          if (h && w) {
            this.setInputValue("input-height", h);
            this.setInputValue("input-weight", w);
            this.recalculate();
            this.showToast(`\u0110\xE3 \xE1p d\u1EE5ng: Chi\u1EC1u cao ${h} cm, C\xE2n n\u1EB7ng th\u1EF1c ${w} kg \u2192 C\xE2n ch\u1ED1ng s\u1ED1c: ${eff} kg`);
            this.closeWeightLookupModal();
          }
        });
      });
      const cdcRows = modal.querySelectorAll(".cdss-cdc-row[data-age][data-weight]");
      cdcRows.forEach((r) => {
        r.addEventListener("click", () => {
          const age = r.getAttribute("data-age");
          const weight = r.getAttribute("data-weight");
          if (age && weight) {
            this.setInputValue("input-age", age);
            this.setInputValue("input-weight", weight);
            this.recalculate();
            this.showToast(`\u0110\xE3 \xE1p d\u1EE5ng tr\u1EBB ${age} tu\u1ED5i \u2192 C\xE2n n\u1EB7ng CDC 2014: ${weight} kg`);
            this.closeWeightLookupModal();
          }
        });
      });
    }
    getWeightModalTabHtml() {
      switch (this.activeModalTab) {
        case "male_table":
          return this.renderMatrixTableHtml("male");
        case "female_table":
          return this.renderMatrixTableHtml("female");
        case "cdc_table":
          return this.renderCDCTableHtml();
        case "formula_guide":
          return this.renderFormulaGuideHtml();
        default:
          return "";
      }
    }
    renderMatrixTableHtml(gender) {
      const isMale = gender === "male";
      const patient = this.currentPlan?.patient;
      const curHeight = patient?.heightCm ? Math.round(patient.heightCm) : void 0;
      const curWeight = patient?.actualWeightKg ? Math.round(patient.actualWeightKg) : void 0;
      const curGender = patient?.gender;
      let matchedH = void 0;
      let matchedW = void 0;
      if (curHeight && curWeight && curGender === gender && patient.ageYears >= 16) {
        matchedH = ADULT_SHOCK_HEIGHTS.reduce((prev, curr) => Math.abs(curr - curHeight) < Math.abs(prev - curHeight) ? curr : prev);
        matchedW = ADULT_SHOCK_WEIGHTS.reduce((prev, curr) => Math.abs(curr - curWeight) < Math.abs(prev - curWeight) ? curr : prev);
      }
      const rowsHtml = ADULT_SHOCK_HEIGHTS.map((h) => {
        const isRowHighlight = matchedH === h;
        const cellsHtml = ADULT_SHOCK_WEIGHTS.map((w) => {
          const cell = getAdultShockCell(h, w, gender);
          const isCurrent = matchedH === h && matchedW === w;
          const cellClass = isCurrent ? "cdss-matrix-cell cdss-matrix-cell--current" : cell.isAdjusted ? "cdss-matrix-cell cdss-matrix-cell--adjusted" : "cdss-matrix-cell cdss-matrix-cell--real";
          const tooltip = `Cao ${h}cm, N\u1EB7ng ${w}kg \u2192 BMI ${cell.bmi} kg/m\xB2 ${cell.isAdjusted ? "(\u226525: B\xE9o ph\xEC)" : "(<25: Chu\u1EA9n)"} \u2192 C\xE2n ch\u1ED1ng s\u1ED1c: ${cell.tableWeight}kg (Click \u0111\u1EC3 \xE1p d\u1EE5ng)`;
          return `
          <td class="${cellClass}" data-h="${h}" data-w="${w}" data-eff="${cell.tableWeight}" title="${tooltip}">
            ${cell.isAdjusted ? cell.tableWeight : '<span style="opacity:0.4; font-size:0.6rem;">BN</span>'}
          </td>
        `;
        }).join("");
        return `
        <tr class="${isRowHighlight ? "cdss-matrix-row--highlight" : ""}">
          <th class="cdss-matrix-th-left">${h}</th>
          ${cellsHtml}
          <th class="cdss-matrix-th-right">${h}</th>
        </tr>
      `;
      }).join("");
      return `
      <div>
        <div class="cdss-matrix-guide-bar">
          <div>
            <strong style="color:${isMale ? "#0284c7" : "#ec4899"}; font-size:0.85rem;">
              <i class="fa-solid ${isMale ? "fa-mars" : "fa-venus"}"></i>
              B\u1EA2NG C\xC2N N\u1EB6NG CH\u1ED0NG S\u1ED0C SXHD \u2014 ${isMale ? "NAM" : "N\u1EEE"} (PH\u1EE4 L\u1EE4C 11 \xB7 Q\u0110 3848/2026)
            </strong>
            <div style="color:var(--cdss-text-muted); margin-top:2px;">
              Chi\u1EC1u cao: 145 \u2013 187 cm &bull; C\xE2n n\u1EB7ng th\u1EF1c t\u1EBF: 45 \u2013 101 kg. Click v\xE0o \xF4 b\u1EA5t k\u1EF3 \u0111\u1EC3 \u0111i\u1EC1n nhanh v\xE0o form t\xEDnh d\u1ECBch.
            </div>
          </div>
          <div class="cdss-matrix-legend">
            <div class="cdss-matrix-legend-item">
              <span class="cdss-matrix-legend-box" style="background:#e0f2fe;"></span>
              <span><strong>BMI &lt; 25:</strong> S\u1EED d\u1EE5ng c\xE2n n\u1EB7ng th\u1EF1c BN</span>
            </div>
            <div class="cdss-matrix-legend-item">
              <span class="cdss-matrix-legend-box" style="background:#ffffff; border:1px solid #cbd5e1;"></span>
              <span><strong>BMI &ge; 25:</strong> C\xE2n n\u1EB7ng hi\u1EC7u ch\u1EC9nh (AdjBW)</span>
            </div>
            ${matchedH && matchedW ? `
              <div class="cdss-matrix-legend-item" style="color:var(--cdss-danger); font-weight:700;">
                <span class="cdss-matrix-legend-box" style="background:#ef4444; border-color:#facc15;"></span>
                <span>BN hi\u1EC7n t\u1EA1i: Cao ${matchedH}cm, N\u1EB7ng ${matchedW}kg</span>
              </div>
            ` : ""}
          </div>
        </div>

        <div class="cdss-matrix-wrapper">
          <table class="cdss-matrix-table">
            <thead>
              <tr>
                <th class="cdss-matrix-corner">Cao (cm)</th>
                ${ADULT_SHOCK_WEIGHTS.map((w) => `<th class="cdss-matrix-th-top">${w}</th>`).join("")}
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
    renderCDCTableHtml() {
      const patient = this.currentPlan?.patient;
      const curAge = patient?.ageYears;
      const curGender = patient?.gender || "male";
      const ages = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
      const rowsHtml = ages.map((age) => {
        const entry = CDC_STANDARD_WEIGHT[age];
        const isCurrentAge = curAge !== void 0 && Math.round(curAge) === age;
        const targetWeight = curGender === "male" ? entry.male : entry.female;
        return `
        <tr class="cdss-cdc-row ${isCurrentAge ? "current-age-row" : ""}" data-age="${age}" data-weight="${targetWeight}" style="cursor:pointer;" title="Click \u0111\u1EC3 \xE1p d\u1EE5ng cho tr\u1EBB ${age} tu\u1ED5i">
          <td style="font-weight:700;">${age} tu\u1ED5i ${isCurrentAge ? '<span style="font-size:0.7rem; color:var(--cdss-primary); font-weight:800;">(BN Hi\u1EC7n T\u1EA1i)</span>' : ""}</td>
          <td style="color:${curGender === "male" && isCurrentAge ? "var(--cdss-primary)" : "inherit"}; font-weight:${curGender === "male" && isCurrentAge ? "900" : "600"};">${entry.male} kg</td>
          <td style="color:${curGender === "female" && isCurrentAge ? "var(--cdss-primary)" : "inherit"}; font-weight:${curGender === "female" && isCurrentAge ? "900" : "600"};">${entry.female} kg</td>
        </tr>
      `;
      }).join("");
      return `
      <div style="max-width:760px; margin:0 auto;">
        <div style="background:var(--cdss-surface); border:1px solid var(--cdss-border); border-radius:8px; padding:0.85rem 1.1rem; margin-bottom:1rem;">
          <h4 style="margin:0 0 0.4rem 0; font-size:0.92rem; font-weight:800; color:var(--cdss-text); display:flex; align-items:center; gap:0.4rem;">
            <i class="fa-solid fa-child text-primary"></i>
            <span>1. C\xC2N N\u1EB6NG HI\u1EC6U CH\u1EC8NH \u1EDE TR\u1EBA EM TH\u1EEAA C\xC2N HO\u1EB6C B\xC9O PH\xCC (M\u1EE9c 50% B\xE1ch Ph\xE2n V\u1ECB)</span>
          </h4>
          <div style="font-size:0.78rem; color:var(--cdss-text-muted); font-style:italic; margin-bottom:0.5rem;">
            (D\u1EF1a theo h\u01B0\u1EDBng d\u1EABn c\u1EE7a CDC 2014 \u2014 Tr\xEDch Ph\u1EE5 l\u1EE5c 11 Quy\u1EBFt \u0111\u1ECBnh s\u1ED1 3848/Q\u0110-BYT ng\xE0y 08/12/2026)
          </div>
          <div style="font-size:0.75rem; color:var(--cdss-danger); background:rgba(239,68,68,0.06); border-left:3px solid var(--cdss-danger); padding:0.5rem 0.75rem; border-radius:4px; line-height:1.45;">
            <strong>Khuy\u1EBFn c\xE1o Q\u0110 3848/BYT (2026):</strong> N\xEAn \u0111\xE1nh gi\xE1 l\u1EA1i <strong>sau gi\u1EDD \u0111\u1EA7u ti\xEAn</strong> b\u1EB1ng c\xE1ch \u0111o \xE1p l\u1EF1c t\u0129nh m\u1EA1ch trung t\xE2m (CVP) ho\u1EB7c <u>si\xEAu \xE2m t\u1EA1i gi\u01B0\u1EDDng (POCUS) kh\u1EA3o s\xE1t s\u1EF1 bi\u1EBFn thi\xEAn \u0111\u01B0\u1EDDng k\xEDnh t\u0129nh m\u1EA1ch ch\u1EE7 d\u01B0\u1EDBi (IVC)</u> \u0111\u1EC3 quy\u1EBFt \u0111\u1ECBnh t\u1ED1c \u0111\u1ED9 d\u1ECBch truy\u1EC1n ti\u1EBFp theo. T\xEDnh l\u01B0\u1EE3ng n\u01B0\u1EDBc ti\u1EC3u theo c\xE2n n\u1EB7ng hi\u1EC7u ch\u1EC9nh (M\u1EE5c 5.6.2).
          </div>
        </div>

        <div class="cdss-cdc-table-wrap">
          <table class="cdss-cdc-table">
            <thead>
              <tr>
                <th>Tu\u1ED5i (n\u0103m)</th>
                <th><i class="fa-solid fa-mars" style="color:#0284c7;"></i> Nam (kg)</th>
                <th><i class="fa-solid fa-venus" style="color:#ec4899;"></i> N\u1EEF (kg)</th>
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
    renderFormulaGuideHtml() {
      return `
      <div class="cdss-formula-card">
        <h4 style="margin:0 0 0.75rem 0; font-size:1rem; font-weight:800; color:var(--cdss-text); border-bottom:1px solid var(--cdss-border-subtle); padding-bottom:0.5rem;">
          <i class="fa-solid fa-book-medical text-primary"></i>
          H\u01AF\u1EDANG D\u1EAAN T\xCDNH C\xC2N N\u1EB6NG B\xD9 D\u1ECACH CH\u1ED0NG S\u1ED0C SXHD (PH\u1EE4 L\u1EE4C 11 \xB7 Q\u0110 3848/Q\u0110-BYT 2026)
        </h4>

        <!-- Ph\u1EA7n Ng\u01B0\u1EDDi L\u1EDBn -->
        <div style="margin-bottom:1.25rem;">
          <h5 style="font-size:0.88rem; font-weight:800; color:var(--cdss-primary); margin:0 0 0.5rem 0;">
            1. C\xE2n n\u1EB7ng (CN) ch\u1ED1ng s\u1ED1c \u1EDF ng\u01B0\u1EDDi l\u1EDBn &amp; PNCT 3 th\xE1ng cu\u1ED1i (M\u1EE5c 3.3.2 &amp; 5.4.2 &amp; PL 11)
          </h5>
          <div style="font-size:0.8rem; line-height:1.6; color:var(--cdss-text); padding-left:0.5rem;">
            <div><strong>a) BMI &lt; 25 kg/m\xB2:</strong> s\u1EED d\u1EE5ng <u>C\xE2n n\u1EB7ng th\u1EF1c t\u1EBF</u>.</div>
            <div><strong>b) BMI &ge; 25 kg/m\xB2 (ho\u1EB7c PNCT 3 th\xE1ng cu\u1ED1i):</strong> s\u1EED d\u1EE5ng <u>C\xE2n n\u1EB7ng hi\u1EC7u ch\u1EC9nh</u> (\xE1p d\u1EE5ng cho c\u1EA3 d\u1ECBch truy\u1EC1n, li\u1EC1u thu\u1ED1c v\xE0 ch\u1EBF ph\u1EA9m m\xE1u).</div>
            
            <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border); border-radius:8px; padding:0.75rem 1rem; margin:0.6rem 0;">
              <div style="font-weight:700; color:var(--cdss-text); margin-bottom:0.35rem;">+ CN l\xFD t\u01B0\u1EDFng (IBW - kg):</div>
              <div style="font-family:var(--cdss-font-mono); font-size:0.82rem; color:var(--cdss-text); padding-left:0.75rem;">
                &bull; <strong>N\u1EEF:</strong> 45,5 + 0,91 &times; (chi\u1EC1u cao (cm) - 152,4)<br/>
                &bull; <strong>Nam:</strong> 50,0 + 0,91 &times; (chi\u1EC1u cao (cm) - 152,4)
              </div>
              <div style="font-weight:700; color:var(--cdss-primary); margin-top:0.6rem; margin-bottom:0.35rem;">+ CN hi\u1EC7u ch\u1EC9nh (AdjBW - kg):</div>
              <div style="font-family:var(--cdss-font-mono); font-size:0.85rem; font-weight:800; color:var(--cdss-primary); padding-left:0.75rem;">
                CN hi\u1EC7u ch\u1EC9nh = CN l\xFD t\u01B0\u1EDFng + 0,4 &times; (CN th\u1EF1c - CN l\xFD t\u01B0\u1EDFng)
              </div>
            </div>
          </div>
        </div>

        <!-- Ph\u1EA7n Tr\u1EBB Em -->
        <div>
          <h5 style="font-size:0.88rem; font-weight:800; color:#0284c7; margin:0 0 0.5rem 0;">
            2. C\xE2n n\u1EB7ng hi\u1EC7u ch\u1EC9nh \u1EDF tr\u1EBB em th\u1EEBa c\xE2n ho\u1EB7c b\xE9o ph\xEC (CDC 2014 \u2014 Ph\u1EE5 l\u1EE5c 11)
          </h5>
          <div style="font-size:0.8rem; line-height:1.6; color:var(--cdss-text); padding-left:0.5rem;">
            <div>&bull; Khi c\xE2n n\u1EB7ng th\u1EF1c c\u1EE7a tr\u1EBB v\u01B0\u1EE3t qu\xE1 ng\u01B0\u1EE1ng th\u1EEBa c\xE2n (&gt; 120% so v\u1EDBi c\xE2n n\u1EB7ng chu\u1EA9n theo tu\u1ED5i CDC 2014): <strong>\xC1p d\u1EE5ng C\xE2n n\u1EB7ng hi\u1EC7u ch\u1EC9nh m\u1EE9c 50% b\xE1ch ph\xE2n v\u1ECB</strong> theo b\u1EA3ng CDC 2014 \u0111\u1EC3 t\xEDnh l\u01B0\u1EE3ng d\u1ECBch, t\u1ED1c \u0111\u1ED9 truy\u1EC1n, thu\u1ED1c v\xE0 ch\u1EBF ph\u1EA9m m\xE1u.</div>
            <div>&bull; <em>\u0110i\u1EC3m m\u1EDBi Q\u0110 3848 (2026): N\xEAn \u0111\xE1nh gi\xE1 l\u1EA1i sau gi\u1EDD \u0111\u1EA7u ti\xEAn b\u1EB1ng \u0111o CVP ho\u1EB7c si\xEAu \xE2m t\u1EA1i gi\u01B0\u1EDDng POCUS kh\u1EA3o s\xE1t bi\u1EBFn thi\xEAn \u0111\u01B0\u1EDDng k\xEDnh t\u0129nh m\u1EA1ch ch\u1EE7 d\u01B0\u1EDBi (IVC) \u0111\u1EC3 quy\u1EBFt \u0111\u1ECBnh t\u1ED1c \u0111\u1ED9 d\u1ECBch truy\u1EC1n ti\u1EBFp theo.</em></div>
          </div>
        </div>
      </div>
    `;
    }
    renderAlerts(plan) {
      const wrap = document.getElementById("cdss-alerts-wrap");
      if (!wrap) return;
      if (plan.alerts.length === 0) {
        wrap.innerHTML = "";
        return;
      }
      wrap.innerHTML = plan.alerts.map((a) => `
      <div class="cdss-alert-box cdss-alert-box--${a.level}">
        <i class="fa-solid ${a.level === "danger" ? "fa-triangle-exclamation" : a.level === "warning" ? "fa-circle-exclamation" : "fa-circle-info"}"></i>
        <div class="cdss-alert-body">
          <strong>${a.title}</strong>
          <div>${a.message}</div>
        </div>
      </div>
    `).join("");
    }
    renderDirective(plan) {
      const wrap = document.getElementById("cdss-directive-wrap");
      if (!wrap) return;
      const { branchDecision, patient } = plan;
      const isDanger = branchDecision.branchType === "blood" || branchDecision.branchType === "refractory_shock";
      const isWarning = branchDecision.branchType === "cpt";
      wrap.innerHTML = `
      <div class="cdss-directive-card ${isDanger ? "directive--danger" : isWarning ? "directive--warning" : ""}">
        <div class="cdss-directive-header">
          <h2 class="cdss-directive-title">
            <i class="fa-solid ${isDanger ? "fa-triangle-exclamation text-danger" : isWarning ? "fa-arrow-trend-up text-warning" : "fa-circle-check text-primary"}"></i>
            <span>${branchDecision.title}</span>
          </h2>
          <span class="cdss-directive-tag" style="background:${isDanger ? "rgba(239,68,68,0.1)" : isWarning ? "rgba(245,158,11,0.1)" : "rgba(2,132,199,0.1)"}; color:${isDanger ? "var(--cdss-danger)" : isWarning ? "var(--cdss-warning)" : "var(--cdss-primary)"};">
            ${branchDecision.branchType === "blood" ? "M\u1EA4T M\xC1U C\u1EA4P" : branchDecision.branchType === "cpt" ? "THO\xC1T HUY\u1EBET T\u01AF\u01A0NG TR\u01A0" : branchDecision.branchType === "refractory_shock" ? "S\u1ED0C KH\xC1NG TR\u1ECA" : "\u0110\xC1P \u1EE8NG CHU\u1EA8N"}
          </span>
        </div>

        <div class="cdss-directive-action-banner ${isDanger ? "action--danger" : isWarning ? "action--warning" : "action--primary"}">
          <i class="fa-solid fa-arrow-right-arrow-left" style="font-size:1.1rem;"></i>
          <div>
            <div style="font-size:0.72rem; text-transform:uppercase; letter-spacing:0.04em; font-weight:800; opacity:0.85;">Khuy\u1EBFn C\xE1o X\u1EED Tr\xED \u01AFu Ti\xEAn (Q\u0110 3848/Q\u0110-BYT):</div>
            <strong style="font-size:0.95rem;">${branchDecision.recommendedFluid}</strong>
          </div>
        </div>

        <div class="cdss-directive-reasoning">
          <strong>L\xFD lu\u1EADn l\xE2m s\xE0ng:</strong> ${branchDecision.reasoning}
        </div>

        <!-- Thanh Th\u1EED Nghi\u1EC7m K\u1ECBch B\u1EA3n L\xE2m S\xE0ng 1 Ch\u1EA1m -->
        <div class="cdss-scenario-bar">
          <div class="cdss-scenario-bar-header">
            <span class="cdss-scenario-title">
              <i class="fa-solid fa-shuffle text-primary"></i> <span>Di\u1EC5n Ti\u1EBFn &amp; K\u1ECBch B\u1EA3n:</span>
            </span>
            <div class="cdss-scenario-select-wrap">
              <select id="cdss-scenario-quick-select" class="cdss-scenario-quick-select" onchange="window.__dengueSetScenario(this.value);" aria-label="X\u1ED5 ch\u1ECDn nhanh k\u1ECBch b\u1EA3n di\u1EC5n ti\u1EBFn">
                <option value="good" ${patient.clinicalResponse === "good" ? "selected" : ""}>\u1ED4n \u0111\u1ECBnh \u2014 B\xF9 d\u1ECBch n\u1EA5c thang chu\u1EA9n</option>
                <option value="refractory_hct_high" ${patient.clinicalResponse === "refractory_hct_high" ? "selected" : ""}>Hct cao \u2265 40% \u2014 \u0110\u1ED5i CPT (WHO 2025)</option>
                <option value="refractory_bleeding" ${patient.clinicalResponse === "refractory_bleeding" ? "selected" : ""}>Xu\u1EA5t huy\u1EBFt n\u1EB7ng / \u1EA9n \u2014 Truy\u1EC1n m\xE1u HCL (PL 12)</option>
                <option value="refractory_shock_cvp" ${patient.clinicalResponse === "refractory_shock_cvp" ? "selected" : ""}>S\u1ED1c th\u1EA5t b\u1EA1i b\xF9 d\u1ECBch \u2014 CVP / POCUS &amp; V\u1EADn m\u1EA1ch</option>
                <option value="liver_failure" ${patient.clinicalResponse === "liver_failure" ? "selected" : ""}>T\u1ED5n th\u01B0\u01A1ng gan c\u1EA5p \u2014 NAC 3 m\u1ED1c CN (M\u1EE5c 4.6)</option>
                <option value="fluid_overload" ${patient.clinicalResponse === "fluid_overload" ? "selected" : ""}>D\u01B0 d\u1ECBch / Ph\xF9 ph\u1ED5i / Suy h\xF4 h\u1EA5p (M\u1EE5c 4.2\u20134.3)</option>
              </select>
              <i class="fa-solid fa-chevron-down cdss-scenario-select-arrow"></i>
            </div>
          </div>

          <div class="cdss-scenario-chips-row">
            <button type="button" class="cdss-scenario-btn ${patient.clinicalResponse === "good" ? "active" : ""}" onclick="window.__dengueSetScenario('good');" title="\u0110\xE1p \u1EE9ng t\u1ED1t sau b\xF9 d\u1ECBch, ti\u1EBFp t\u1EE5c n\u1EA5c thang gi\u1EA3m d\u1EA7n">
              <span class="cdss-scen-dot cdss-scen-dot--good"></span>
              <span>\u1ED4n \u0111\u1ECBnh</span>
            </button>
            <button type="button" class="cdss-scenario-btn cdss-scenario-btn--warn ${patient.clinicalResponse === "refractory_hct_high" ? "active" : ""}" onclick="window.__dengueSetScenario('refractory_hct_high');" title="Hct c\xF2n cao \u2265 40%: Tho\xE1t huy\u1EBFt t\u01B0\u01A1ng n\u1EB7ng \u2192 \u0110\u1ED5i CPT (Dextran/Gelatin)">
              <span class="cdss-scen-dot cdss-scen-dot--cpt"></span>
              <span>Hct \u2265 40% (\u0110\u1ED5i CPT)</span>
            </button>
            <button type="button" class="cdss-scenario-btn cdss-scenario-btn--danger ${patient.clinicalResponse === "refractory_bleeding" ? "active" : ""}" onclick="window.__dengueSetScenario('refractory_bleeding');" title="Hct t\u1EE5t ho\u1EB7c xu\u1EA5t huy\u1EBFt n\u1EB7ng \u2192 B\xE1o \u0111\u1ED9ng \u0111\u1ECF truy\u1EC1n m\xE1u HCL (PL 12)">
              <span class="cdss-scen-dot cdss-scen-dot--blood"></span>
              <span>Xu\u1EA5t huy\u1EBFt (M\xE1u HCL)</span>
            </button>
            <button type="button" class="cdss-scenario-btn cdss-scenario-btn--cvp ${patient.clinicalResponse === "refractory_shock_cvp" ? "active" : ""}" onclick="window.__dengueSetScenario('refractory_shock_cvp');" title="S\u1ED1c th\u1EA5t b\u1EA1i b\xF9 d\u1ECBch \u2265 40\u201360 ml/kg \u2192 CVP / POCUS 3 nh\xE1nh & V\u1EADn m\u1EA1ch">
              <span class="cdss-scen-dot cdss-scen-dot--cvp"></span>
              <span>CVP / POCUS &amp; V\u1EADn M\u1EA1ch</span>
            </button>
            <button type="button" class="cdss-scenario-btn cdss-scenario-btn--liver ${patient.clinicalResponse === "liver_failure" ? "active" : ""}" onclick="window.__dengueSetScenario('liver_failure');" title="AST/ALT \u2265 1000 U/L \u2192 Ph\xE1c \u0111\u1ED3 NAC 3 m\u1EE9c c\xE2n n\u1EB7ng (M\u1EE5c 4.6)">
              <span class="cdss-scen-dot cdss-scen-dot--liver"></span>
              <span>Suy Gan (NAC)</span>
            </button>
            <button type="button" class="cdss-scenario-btn cdss-scenario-btn--overload ${patient.clinicalResponse === "fluid_overload" ? "active" : ""}" onclick="window.__dengueSetScenario('fluid_overload');" title="Qu\xE1 t\u1EA3i tu\u1EA7n ho\xE0n, tr\xE0n d\u1ECBch \u0111a m\xE0ng, ph\xF9 ph\u1ED5i c\u1EA5p \u2192 Ng\u01B0ng d\u1ECBch, NCPAP, Furosemid">
              <span class="cdss-scen-dot cdss-scen-dot--overload"></span>
              <span>D\u01B0 D\u1ECBch / Ph\xF9 Ph\u1ED5i</span>
            </button>
          </div>
        </div>
      </div>
    `;
      window.__dengueSetScenario = (scenario) => {
        const respEl = document.getElementById("input-response");
        if (respEl) {
          respEl.value = scenario;
        }
        const quickSel = document.getElementById("cdss-scenario-quick-select");
        if (quickSel && quickSel.value !== scenario) {
          quickSel.value = scenario;
        }
        if (scenario === "refractory_bleeding") {
          const bl = document.getElementById("input-bleeding");
          if (bl) bl.checked = true;
        } else if (scenario === "liver_failure") {
          const ast = document.getElementById("input-ast-alt");
          if (ast && !ast.value) ast.value = "1500";
        }
        this.routeForClinicalResponse(scenario);
        this.recalculate();
      };
    }
    updateWorkspaceModeSwitcher(plan) {
      const stageBtns = document.querySelectorAll(".cdss-stage-btn");
      stageBtns.forEach((btn) => {
        const m = btn.getAttribute("data-mode");
        if (m === this.activeWorkspaceMode) {
          btn.classList.add("active");
          if (m === "stage_icu" && plan.patient.clinicalResponse !== "good") {
            btn.classList.add("mode-danger");
          } else {
            btn.classList.remove("mode-danger");
          }
        } else {
          btn.classList.remove("active", "mode-danger");
        }
      });
      const dot = document.getElementById("refractory-alert-dot");
      if (dot) {
        const isIcuResp = plan.patient.clinicalResponse !== "good" && plan.patient.clinicalResponse !== "refractory_hct_high";
        dot.style.display = isIcuResp ? "inline-flex" : "none";
      }
      const colloidDot = document.getElementById("colloid-alert-dot");
      if (colloidDot) {
        colloidDot.style.display = plan.colloidPlan.isOverLimit || plan.patient.clinicalResponse === "refractory_hct_high" ? "inline-flex" : "none";
      }
      const timelineBadge = document.getElementById("timeline-count-badge");
      if (timelineBadge) {
        timelineBadge.textContent = String(this.timelineEntries.length);
        timelineBadge.style.display = this.timelineEntries.length > 0 ? "inline-flex" : "none";
      }
    }
    renderWorkspaceContent() {
      const container = document.getElementById("cdss-workspace-content");
      if (!container || !this.currentPlan) return;
      const plan = this.currentPlan;
      switch (this.activeWorkspaceMode) {
        case "stage_triage":
          this.renderOutpatientSpecialView(container, plan);
          break;
        case "stage_fluids":
          this.renderStageFluidsView(container, plan);
          break;
        case "stage_icu":
          this.renderStageIcuView(container, plan);
          break;
        case "stage_monitoring":
          this.renderStageMonitoringView(container, plan);
          break;
      }
    }
    // STAGE 2: TRUYỀN DỊCH HỒI SỨC (HỢP NHẤT ĐIỆN GIẢI TINH THỂ <-> CAO PHÂN TỬ WHO 2025 & ALBUMIN)
    renderStageFluidsView(container, plan) {
      const isColloidRecommended = plan.branchDecision.branchType === "cpt" || plan.patient.clinicalResponse === "refractory_hct_high";
      const isOverLimit = plan.colloidPlan.isOverLimit;
      container.innerHTML = `
      <div class="cdss-subnav-bar">
        <div class="cdss-subnav-segment" role="tablist" aria-label="Ph\xE2n h\u1EC7 truy\u1EC1n d\u1ECBch">
          <button type="button" class="cdss-subnav-btn ${this.activeFluidSubMode === "crystalloid" ? "active" : ""}" data-fluid-sub="crystalloid" role="tab">
            <i class="fa-solid fa-table-list" aria-hidden="true"></i>
            <span>\u0110i\u1EC7n gi\u1EA3i tinh th\u1EC3 (PL 3\u201310)</span>
          </button>
          <button type="button" class="cdss-subnav-btn ${this.activeFluidSubMode === "colloid" ? "active" : ""} ${isColloidRecommended ? "is-attention" : ""}" data-fluid-sub="colloid" role="tab">
            <i class="fa-solid fa-flask-vial" aria-hidden="true"></i>
            <span>Cao ph\xE2n t\u1EED (WHO 2025) &amp; Albumin</span>
            ${isOverLimit ? '<span class="cdss-inline-flag is-danger">V\u01B0\u1EE3t ng\u01B0\u1EE1ng</span>' : isColloidRecommended ? '<span class="cdss-inline-flag is-warn">Khuy\u1EBFn c\xE1o</span>' : ""}
          </button>
        </div>

        <div class="cdss-subnav-quick-scenario">
          <span class="cdss-subnav-meta">Chuy\u1EC3n nhanh nh\xE1nh:</span>
          <button type="button" class="cdss-mini-link" data-quick-resp="good">Chu\u1EA9n</button>
          <button type="button" class="cdss-mini-link is-warn" data-quick-resp="refractory_hct_high">Hct \u2265 40%</button>
          <button type="button" class="cdss-mini-link is-danger" data-quick-resp="refractory_bleeding">Xu\u1EA5t huy\u1EBFt</button>
          <button type="button" class="cdss-mini-link is-danger" data-quick-resp="refractory_shock_cvp">S\u1ED1c tr\u01A1 ICU</button>
        </div>
      </div>

      <div id="cdss-stage-fluids-body"></div>
    `;
      const bodyEl = container.querySelector("#cdss-stage-fluids-body");
      if (bodyEl) {
        if (this.activeFluidSubMode === "colloid") {
          this.renderColloidScheduleView(bodyEl, plan);
        } else {
          this.renderFluidScheduleView(bodyEl, plan);
        }
      }
      container.querySelectorAll("[data-fluid-sub]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const sub = e.currentTarget.getAttribute("data-fluid-sub");
          if (sub && sub !== this.activeFluidSubMode) {
            this.activeFluidSubMode = sub;
            this.renderStageFluidsView(container, plan);
          }
        });
      });
      container.querySelectorAll("[data-quick-resp]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const resp = e.currentTarget.getAttribute("data-quick-resp");
          if (resp && typeof window.__dengueSetScenario === "function") {
            window.__dengueSetScenario(resp);
          }
        });
      });
    }
    // VIEW 1: BẢNG CỌC DỊCH BAN ĐẦU (INITIAL FLUID VIEW — QĐ 3848/QĐ-BYT 2026)
    renderFluidScheduleView(container, plan) {
      const mlPerKg = Math.round(plan.totalVolumeMl / plan.weightResult.adjustedWeightKg);
      const bottles500 = Math.ceil(plan.totalVolumeMl / 500);
      const ageGroup = plan.ageGroup;
      const tpls = DENGUE_FLUID_TEMPLATES[plan.patient.severity][ageGroup];
      const discontinueItems = plan.discontinuationChecklist || DENGUE_DISCONTINUATION_CHECKLIST;
      const selectedPref = plan.patient.preferredFluid || "auto";
      const activeFluidSpec = plan.fluidInfo.id === "ringer_lactate" ? "Na\u207A 130 \xB7 K\u207A 4 \xB7 Cl\u207B 109 \xB7 Lactat 28 mEq/L (273 mOsm/L)" : plan.fluidInfo.id === "ringer_acetate" ? "Na\u207A 130 \xB7 K\u207A 4 \xB7 Cl\u207B 109 \xB7 Acetat 28 mEq/L (270 mOsm/L \xB7 kh\xF4ng qua gan)" : "Na\u207A 154 \xB7 Cl\u207B 154 mEq/L (308 mOsm/L \xB7 \u0111\u1EB3ng tr\u01B0\u01A1ng)";
      container.innerHTML = `
      <!-- Compact 3-Cell Clinical Metric Strip -->
      <div class="cdss-fluid-kpi-strip">
        <div class="cdss-fluid-kpi-cell">
          <span class="cdss-fluid-kpi-k">T\u1ED5ng d\u1ECBch ban \u0111\u1EA7u</span>
          <div class="cdss-fluid-kpi-row">
            <strong class="cdss-fluid-kpi-v">${plan.totalVolumeMl.toLocaleString("vi-VN")} <small>ml</small></strong>
            <span class="cdss-fluid-kpi-sub">~${mlPerKg} ml/kg</span>
          </div>
        </div>

        <div class="cdss-fluid-kpi-cell">
          <span class="cdss-fluid-kpi-k">Th\u1EDDi l\u01B0\u1EE3ng d\u1EF1 ki\u1EBFn</span>
          <div class="cdss-fluid-kpi-row">
            <strong class="cdss-fluid-kpi-v">${plan.totalDurationHours} <small>gi\u1EDD</small></strong>
            <span class="cdss-fluid-kpi-sub">${plan.fluidRows.length} b\u1EADc gi\u1EA3m t\u1ED1c</span>
          </div>
        </div>

        <div class="cdss-fluid-kpi-cell" id="kpi-card-fluid">
          <span class="cdss-fluid-kpi-k">D\u1EF1 tr\xF9 chai 500ml</span>
          <div class="cdss-fluid-kpi-row">
            <strong class="cdss-fluid-kpi-v">${bottles500} <small>chai</small></strong>
            <span class="cdss-fluid-kpi-sub ${plan.fluidInfo?.isContraindicatedRL ? "is-danger" : ""}">${plan.fluidInfo?.name || "Ringer Lactate"}</span>
          </div>
        </div>
      </div>

      <!-- Compact Single-Row Crystalloid Selector Bar -->
      <section class="cdss-fluid-selector-card cdss-fluid-selector-card--minimal" id="cdss-fluid-selector-card">
        <div class="cdss-fluid-min-row">
          <div class="cdss-fluid-min-left">
            <span class="cdss-fluid-min-label">D\u1ECBch tinh th\u1EC3</span>
            <div class="cdss-fluid-seg-group" role="group" aria-label="Ch\u1ECDn d\u1ECBch truy\u1EC1n tinh th\u1EC3">
              <button type="button" class="cdss-fluid-tile cdss-fluid-seg-btn ${selectedPref === "auto" ? "is-active" : ""}" data-fluid-id="auto" title="T\u1EF1 \u0111\u1ED9ng chu\u1EA9n h\xF3a theo men gan v\xE0 b\u1EC7nh n\u1EC1n (Q\u0110 3848)">
                T\u1EF1 \u0111\u1ED9ng
              </button>
              <button type="button" class="cdss-fluid-tile cdss-fluid-seg-btn ${selectedPref === "ringer_lactate" ? "is-active" : ""} ${plan.fluidInfo.isContraindicatedRL ? "is-contraindicated" : ""}" data-fluid-id="ringer_lactate" title="${plan.fluidInfo.isContraindicatedRL ? plan.fluidInfo.reason : "Ringer Lactate chu\u1EA9n BYT"}">
                Ringer Lactat${plan.fluidInfo.isContraindicatedRL ? " \xB7 Tr\xE1nh" : ""}
              </button>
              <button type="button" class="cdss-fluid-tile cdss-fluid-seg-btn ${selectedPref === "ringer_acetate" ? "is-active" : ""}" data-fluid-id="ringer_acetate" title="\u01AFu ti\xEAn khi t\u1ED5n th\u01B0\u01A1ng gan AST/ALT \u2265 400\u20131000 U/L ho\u1EB7c thi\u1EBFu m\xE1u tan m\xE1u">
                Ringer Acetat
              </button>
              <button type="button" class="cdss-fluid-tile cdss-fluid-seg-btn ${selectedPref === "nacl_09" ? "is-active" : ""}" data-fluid-id="nacl_09" title="NaCl 0,9% \u0111\u1EB3ng tr\u01B0\u01A1ng thay th\u1EBF">
                NaCl 0,9%
              </button>
            </div>
          </div>

          <button type="button" id="btn-toggle-fluid-compare" class="cdss-text-btn cdss-fluid-compare-btn" title="Xem b\u1EA3ng so s\xE1nh \u0111i\u1EC7n gi\u1EA3i 3 lo\u1EA1i d\u1ECBch tinh th\u1EC3">
            <i class="fa-solid fa-scale-balanced" aria-hidden="true"></i>
            <span>${this.showFluidCompareTable ? "\u1EA8n \u0111i\u1EC7n gi\u1EA3i" : "So s\xE1nh \u0111i\u1EC7n gi\u1EA3i"}</span>
          </button>
        </div>

        <div class="cdss-fluid-min-meta ${plan.fluidInfo.isContraindicatedRL ? "is-danger" : ""}">
          ${plan.fluidInfo.isContraindicatedRL ? `<i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> <span><strong>Tr\xE1nh Ringer Lactat</strong> (t\u1ED5n th\u01B0\u01A1ng gan / tan m\xE1u \u2014 M\u1EE5c 4.6, 5.5). \u0110ang \xE1p d\u1EE5ng <strong>${plan.fluidInfo.name}</strong> \xB7 ${activeFluidSpec}</span>` : `<span>\u0110ang d\xF9ng <strong>${plan.fluidInfo.name}</strong> \xB7 ${activeFluidSpec}</span>`}
        </div>

        ${this.showFluidCompareTable ? `
          <div class="cdss-fluid-compare-wrap">
            <div style="font-size:0.76rem; font-weight:700; color:var(--cdss-text); margin-bottom:0.35rem;">
              So s\xE1nh \u0111i\u1EC7n gi\u1EA3i 3 d\u1ECBch tinh th\u1EC3 (Q\u0110 3848/Q\u0110-BYT 2026)
            </div>
            <div class="cdss-table-scroll">
              <table class="cdss-fluid-compare-table">
                <thead>
                  <tr>
                    <th>Ch\u1EC9 ti\xEAu so s\xE1nh</th>
                    <th>Ringer Lactate (RL)</th>
                    <th>Ringer Acetat (RA)</th>
                    <th>Natri Clorid 0,9% (NaCl)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>N\u1ED3ng \u0111\u1ED9 Na\u207A (mmol/L)</strong></td>
                    <td>130</td>
                    <td>130</td>
                    <td>154 (Cao h\u01A1n sinh l\xFD)</td>
                  </tr>
                  <tr>
                    <td><strong>N\u1ED3ng \u0111\u1ED9 Cl\u207B (mmol/L)</strong></td>
                    <td>109 (G\u1EA7n sinh l\xFD)</td>
                    <td>109 (G\u1EA7n sinh l\xFD)</td>
                    <td>154 (Nguy c\u01A1 toan t\u0103ng clo)</td>
                  </tr>
                  <tr>
                    <td><strong>N\u1ED3ng \u0111\u1ED9 K\u207A / Ca\xB2\u207A</strong></td>
                    <td>K\u207A 4 / Ca\xB2\u207A 1,5 mmol/L</td>
                    <td>K\u207A 4 / Ca\xB2\u207A 1,5 mmol/L</td>
                    <td>0 / 0</td>
                  </tr>
                  <tr>
                    <td><strong>H\u1EC7 \u0111\u1EC7m ki\u1EC1m h\xF3a</strong></td>
                    <td>Lactate 28 mmol/L</td>
                    <td>Acetate 28 mmol/L</td>
                    <td>Kh\xF4ng c\xF3 h\u1EC7 \u0111\u1EC7m</td>
                  </tr>
                  <tr>
                    <td><strong>C\u01A1 quan chuy\u1EC3n h\xF3a \u0111\u1EC7m</strong></td>
                    <td>Gan (oxy h\xF3a t\u1EA1o Bicarbonate)</td>
                    <td>C\u01A1 v\xE2n &amp; m\xF4 ngo\u1EA1i bi\xEAn (kh\xF4ng qua gan)</td>
                    <td>Th\u1EADn b\xE0i xu\u1EA5t</td>
                  </tr>
                  <tr>
                    <td><strong>\xC1p l\u1EF1c th\u1EA9m th\u1EA5u</strong></td>
                    <td>273 mOsm/L (\u0110\u1EB3ng tr\u01B0\u01A1ng)</td>
                    <td>270 mOsm/L (\u0110\u1EB3ng tr\u01B0\u01A1ng)</td>
                    <td>308 mOsm/L (H\u01A1i \u01B0u tr\u01B0\u01A1ng)</td>
                  </tr>
                  <tr>
                    <td><strong>Ch\u1EC9 \u0111\u1ECBnh ch\xEDnh (Q\u0110 3848)</strong></td>
                    <td>SXHD c\xF3 DHCB, S\u1ED1c SXHD, \u01B0u ti\xEAn \u1EDF b\u1EC7nh nh\xE2n \u0110\xE1i th\xE1o \u0111\u01B0\u1EDDng</td>
                    <td>\u01AFu ti\xEAn khi AST/ALT \u2265 400\u20131000 U/L, suy gan c\u1EA5p, Thalassemia</td>
                    <td>Thay th\u1EBF khi t\u1ED5n th\u01B0\u01A1ng gan, Thalassemia, h\u1EA1 Natri m\xE1u</td>
                  </tr>
                  <tr>
                    <td><strong>Ch\u1ED1ng ch\u1EC9 \u0111\u1ECBnh / Th\u1EADn tr\u1ECDng</strong></td>
                    <td><span style="color:var(--cdss-danger); font-weight:700;">Tr\xE1nh d\xF9ng khi t\u1ED5n th\u01B0\u01A1ng gan trung b\xECnh\u2013n\u1EB7ng (M\u1EE5c 4.6.3; CC\u0110 t\u01B0\u01A1ng \u0111\u1ED1i \u1EDF NL khi AST/ALT \u2265 1000)</span></td>
                    <td>Kh\xF4ng truy\u1EC1n chung d\xE2y v\u1EDBi ch\u1EBF ph\u1EA9m m\xE1u c\xF3 Citrate (ch\u1EE9a Ca\xB2\u207A)</td>
                    <td>Tr\xE1nh truy\u1EC1n l\u01B0\u1EE3ng l\u1EDBn k\xE9o d\xE0i (g\xE2y toan chuy\u1EC3n h\xF3a t\u0103ng clo m\xE1u)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        ` : ""}
      </section>

      <!-- VISUAL FLUID TIMELINE -->
      <div class="cdss-timeline-card">
        <div class="cdss-timeline-header">
          <span class="cdss-timeline-title">
            <i class="fa-solid fa-chart-gantt"></i> Ti\u1EBFn Tr\xECnh B\u1EADc D\u1ECBch Truy\u1EC1n Ban \u0110\u1EA7u Theo Gi\u1EDD (Q\u0110 3848)
          </span>
          <span class="cdss-brand-badge" style="background:var(--cdss-primary-light); color:var(--cdss-primary); border-color:var(--cdss-primary);">
            ${plan.totalDurationHours} Gi\u1EDD Truy\u1EC1n &bull; ${plan.fluidInfo?.name || "\u0110i\u1EC7n gi\u1EA3i"}
          </span>
        </div>
        <div class="cdss-timeline-track" id="cdss-timeline-track">
          ${plan.fluidRows.map((r, idx) => {
        const colors = ["cdss-seg-1", "cdss-seg-2", "cdss-seg-3", "cdss-seg-4", "cdss-seg-5"];
        const colClass = colors[idx % colors.length];
        return `
              <div class="cdss-timeline-segment ${colClass}" style="flex: ${r.durationHours};" title="C\u1EEF ${r.stepIndex}: ${r.rateMlKgH} ml/kg/h (${r.durationHours}h) - C\u1EA7n ${r.totalMl} ml">
                <span>${r.rateMlKgH} ml/kg/h</span>
                <small>C\u1EEF ${r.stepIndex} (${r.durationHours}h)</small>
              </div>
            `;
      }).join("")}
        </div>
        <div class="cdss-timeline-ticks">
          <span><i class="fa-regular fa-clock"></i> Kh\u1EDFi \u0111\u1EA7u: <strong>${plan.fluidRows[0]?.timeWindow.split(" - ")[0] || "08:00"}</strong></span>
          <span>${plan.fluidRows.length} giai \u0111o\u1EA1n b\xF9 d\u1ECBch li\xEAn t\u1EE5c</span>
          <span>K\u1EBFt th\xFAc: <strong>${plan.fluidRows[plan.fluidRows.length - 1]?.timeWindow.split(" - ")[1]?.split(" ")[0] || "24h"}</strong></span>
        </div>
      </div>

      <!-- B\u1EA2NG \u0110I\u1EC0U PH\u1ED0I C\u1ECCC D\u1ECACH 5 C\u1ED8T CHU\u1EA8N L\xC2M S\xC0NG -->
      <section class="cdss-table-card">
        ${plan.fluidInfo?.isContraindicatedRL ? `
          <div style="background: rgba(239, 68, 68, 0.08); border: 1.5px solid var(--cdss-danger); border-radius: 8px; padding: 0.65rem 0.9rem; margin-bottom: 1rem; display: flex; align-items: flex-start; gap: 0.65rem; color: var(--cdss-danger); font-size: 0.8rem; line-height: 1.45;">
            <i class="fa-solid fa-triangle-exclamation" style="font-size: 1.15rem; margin-top: 0.15rem; flex-shrink: 0;"></i>
            <div>
              <div style="font-weight: 700; text-transform: uppercase; margin-bottom: 0.15rem;">C\u1EA3nh B\xE1o Tr\xE1nh D\xF9ng Ringer Lactate (M\u1EE5c 4.6 &amp; 5.5 \u2014 Q\u0110 3848/2026)</div>
              <div>${plan.fluidInfo.reason} H\u1EC7 th\u1ED1ng CDSS \u0111\xE3 <strong>t\u1EF1 \u0111\u1ED9ng chuy\u1EC3n to\xE0n b\u1ED9 d\u1ECBch tr\xEAn c\u1ECDc v\xE0 c\xE2u l\u1EC7nh EMR sang ${plan.fluidInfo.name}</strong>.</div>
            </div>
          </div>
        ` : ""}

        <div class="cdss-table-header-wrap">
          <div class="cdss-table-title-area">
            <h2 class="cdss-table-title">
              <i class="fa-solid fa-table-list"></i> B\u1EA3ng \u0110i\u1EC1u Ph\u1ED1i C\u1ECDc D\u1ECBch Truy\u1EC1n L\xE2m S\xE0ng
              <span class="cdss-table-title-badge">
                <i class="fa-solid fa-calculator"></i> M\xE1y Infusomat\xAE P &bull; KVO ${plan.fluidRows[0]?.kvoRateMlH || 3} ml/h
              </span>
            </h2>
            <p class="cdss-table-desc">
              C\xE2n t\xEDnh d\u1ECBch: <strong>${plan.weightResult.adjustedWeightKg} kg</strong> (${plan.weightResult.isObese ? plan.patient.ageYears >= 16 ? "Ph\u1EE5 l\u1EE5c 11 BYT 2026" : "PL 11 \xB7 CDC 2014" : "C\xE2n th\u1EF1c t\u1EBF"}). Cung c\u1EA5p tr\u1EF1c ti\u1EBFp 2 th\xF4ng s\u1ED1 c\xE0i m\xE1y: <strong>T\u1ED1c \u0111\u1ED9 (ml/h)</strong> &amp; <strong>Th\u1EC3 t\xEDch c\u1EEF VTBI (ml)</strong>.
            </p>
          </div>
          <div style="display: flex; gap: 0.45rem; align-items: center;">
            <button type="button" id="btn-print-schedule-table" class="cdss-btn-copy-all" style="background:var(--cdss-surface); border:1px solid var(--cdss-border); color:var(--cdss-text); font-weight:600;" title="In phi\u1EBFu y l\u1EC7nh truy\u1EC1n d\u1ECBch tinh th\u1EC3 chu\u1EA9n A4" aria-label="In Phi\u1EBFu Y L\u1EC7nh">
              <i class="fa-solid fa-print" style="color:var(--cdss-primary);"></i>
              <span>In Phi\u1EBFu (A4)</span>
            </button>
            <button id="btn-copy-emr-all" class="cdss-btn-copy-all" title="Copy to\xE0n b\u1ED9 y l\u1EC7nh c\xE1ch d\xF9ng c\xE1c c\u1EEF v\xE0o B\u1EC7nh \xC1n \u0110i\u1EC7n T\u1EED (EMR)" aria-label="Copy Y L\u1EC7nh EMR">
              <i class="fa-regular fa-copy"></i>
              <span>Copy Y L\u1EC7nh EMR</span>
            </button>
            <button id="btn-reset-durations-sub" class="cdss-action-btn cdss-action-btn--icon-only" title="Kh\xF4i ph\u1EE5c th\u1EDDi l\u01B0\u1EE3ng v\xE0 t\u1ED1c \u0111\u1ED9 chu\u1EA9n Q\u0110 3848" aria-label="\u0110\u1EB7t L\u1EA1i Gi\u1EDD Chu\u1EA9n">
              <i class="fa-solid fa-clock-rotate-left"></i>
            </button>
          </div>
        </div>

        <!-- Desktop / Tablet Table -->
        <div class="cdss-table-scroll">
          <table class="cdss-table">
            <thead>
              <tr>
                <th style="width: 17%;">C\u1ED9t 1: C\u1EEF &amp; M\u1ED1c Gi\u1EDD</th>
                <th style="width: 20%;">C\u1ED9t 2: T\u1ED1c \u0110\u1ED9 B\u01A1m (ml/h)</th>
                <th style="width: 18%;">C\u1ED9t 3: Th\u1EC3 T\xEDch C\u1EEF (VTBI)</th>
                <th style="width: 21%;">C\u1ED9t 4: Chu\u1EA9n B\u1ECB T\u1EA1i C\u1ECDc</th>
                <th style="width: 24%;">C\u1ED9t 5: Theo D\xF5i &amp; Hct</th>
              </tr>
            </thead>
            <tbody>
              ${plan.fluidRows.map((r, idx) => {
        const tpl = tpls[idx];
        const durationOptions = tpl?.durationOptions || [r.durationHours];
        const optionsHtml = durationOptions.map((dur) => `
                  <option value="${dur}" ${dur === r.durationHours ? "selected" : ""}>${dur} gi\u1EDD</option>
                `).join("");
        const rateOptions = tpl?.rateOptions || [r.rateMlKgH];
        const hasRateChoices = rateOptions.length > 1;
        const rateOptionsHtml = rateOptions.map((rt) => `
                  <option value="${rt}" ${rt === r.rateMlKgH ? "selected" : ""}>${rt} ml/kg/h</option>
                `).join("");
        return `
                  <tr>
                    <td>
                      <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.35rem; margin-bottom: 0.35rem;">
                        <span class="cdss-step-badge">C\u1EEF ${r.stepIndex}</span>
                        <button type="button" class="cdss-copy-icon-btn cdss-btn-copy-row" data-row-idx="${idx}" title="Copy c\xE1ch d\xF9ng C\u1EEF ${r.stepIndex} v\xE0o EMR: ${r.emrOrderText || ""}" aria-label="Copy Y L\u1EC7nh C\u1EEF ${r.stepIndex}">
                          <i class="fa-regular fa-copy"></i>
                        </button>
                      </div>
                      <div class="cdss-time-bold">${r.timeWindow}</div>
                      <div style="display: flex; align-items: center; gap: 0.35rem; margin-bottom: 0.35rem;">
                        <select class="cdss-duration-select cdss-picker-clean" data-row-idx="${idx}" aria-label="Th\u1EDDi l\u01B0\u1EE3ng c\u1EEF ${r.stepIndex}">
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
                            <select class="cdss-rate-select cdss-picker-clean" data-row-idx="${idx}" aria-label="Li\u1EC1u c\u1EEF ${r.stepIndex}">
                              ${rateOptionsHtml}
                            </select>
                          </div>
                        ` : `
                          <div class="cdss-sub-hint">${r.rateMlKgH} ml/kg/h &bull; Ph\xEDm [RATE]</div>
                        `}
                        <div class="cdss-sub-drip">
                          <i class="fa-solid fa-water text-info" style="font-size:0.65rem;"></i> ~${r.dropsPerMin} gi\u1ECDt/ph\xFAt <small>(${ageGroup === "child" ? "d\xE2y 60g" : "d\xE2y 20g"})</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div class="cdss-val-block">
                        <div class="cdss-big-val text-primary">
                          ${r.totalMl.toLocaleString("vi-VN")} <span class="cdss-big-unit">ml</span>
                        </div>
                        <div class="cdss-sub-hint">
                          Ph\xEDm [VOL] &bull; trong ${r.durationHours}h
                        </div>
                        <div style="margin-top: 0.25rem;">
                          <span class="cdss-kvo-clean" title="Khi h\u1EBFt th\u1EC3 t\xEDch c\u1EEF, m\xE1y t\u1EF1 h\xE3m KVO gi\u1EEF ven ch\u1ED1ng ph\xF9 ph\u1ED5i">
                            <i class="fa-solid fa-shield-halved"></i> KVO: ${r.kvoRateMlH} ml/h
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div class="cdss-val-block">
                        ${r.bottlesToHang > 0 ? `
                          <div class="cdss-hang-clean hang-active">
                            <i class="fa-solid fa-plus-circle"></i> Treo th\xEAm: <strong>${r.bottlesToHang}</strong> chai 500ml
                          </div>
                        ` : `
                          <div class="cdss-hang-clean">
                            <i class="fa-solid fa-circle-check text-success"></i> 0 (D\xF9ng d\u1ECBch s\u1EB5n)
                          </div>
                        `}
                        <div style="font-size:0.74rem; color:var(--cdss-text-muted);">Lo\u1EA1i d\u1ECBch: <strong>${r.fluidName || plan.fluidInfo.name}</strong></div>
                        <div style="font-size:0.74rem; color:var(--cdss-text-muted);">C\xF3 s\u1EB5n: <strong>${r.existingFluidMl} ml</strong></div>
                        <div class="cdss-pole-clean">Tr\xEAn c\u1ECDc: <strong>${r.totalAtPoleMl.toLocaleString("vi-VN")} ml</strong></div>
                        <div style="font-size:0.72rem; color:var(--cdss-text-muted);">D\u01B0 sau c\u1EEF: <strong>${Math.max(0, r.totalAtPoleMl - r.totalMl)} ml</strong></div>
                      </div>
                    </td>
                    <td>
                      ${r.hctCheckRequired ? `
                        <div class="cdss-hct-pill-clean">
                          <i class="fa-solid fa-vial"></i> \u0110o l\u1EA1i Hct (${r.durationHours}h)
                        </div>
                      ` : ""}
                      <div class="cdss-monitor-clean">
                        ${r.monitoringNotes}
                      </div>
                    </td>
                  </tr>
                `;
      }).join("")}
            </tbody>
          </table>
        </div>

        <!-- Mobile Adaptive Fluid Cards Stack (< 768px) -->
        <div class="cdss-fluid-cards-stack">
          ${plan.fluidRows.map((r, idx) => {
        const tpl = tpls[idx];
        const durationOptions = tpl?.durationOptions || [r.durationHours];
        const optionsHtml = durationOptions.map((dur) => `
              <option value="${dur}" ${dur === r.durationHours ? "selected" : ""}>${dur} gi\u1EDD</option>
            `).join("");
        const rateOptions = tpl?.rateOptions || [r.rateMlKgH];
        const hasRateChoices = rateOptions.length > 1;
        const rateOptionsHtml = rateOptions.map((rt) => `
              <option value="${rt}" ${rt === r.rateMlKgH ? "selected" : ""}>${rt} ml/kg/h</option>
            `).join("");
        return `
              <div class="cdss-mfluid-card ${r.hctCheckRequired ? "cdss-mfluid-card--hct" : ""}">
                <div class="cdss-mfluid-card-header">
                  <div class="cdss-step-badge">C\u1EEF ${r.stepIndex}</div>
                  <button type="button" class="cdss-copy-icon-btn cdss-btn-copy-row" data-row-idx="${idx}" title="Copy c\xE1ch d\xF9ng C\u1EEF ${r.stepIndex} v\xE0o EMR: ${r.emrOrderText || ""}" style="margin-left: 0.35rem;" aria-label="Copy Y L\u1EC7nh C\u1EEF ${r.stepIndex}">
                    <i class="fa-regular fa-copy"></i>
                  </button>
                  <div class="cdss-mfluid-timewindow">${r.timeWindow}</div>
                  <div class="cdss-duration-picker" style="margin-left:auto;">
                    <select class="cdss-duration-select cdss-picker-clean" data-row-idx="${idx}" aria-label="Th\u1EDDi l\u01B0\u1EE3ng c\u1EEF ${r.stepIndex}">
                      ${optionsHtml}
                    </select>
                  </div>
                </div>

                ${hasRateChoices ? `
                  <div style="margin: 0.25rem 0 0.4rem 0;">
                    <label style="font-size:0.72rem; color:var(--cdss-text-muted);"><i class="fa-solid fa-sliders"></i> Li\u1EC1u:</label>
                    <select class="cdss-rate-select cdss-picker-clean" data-row-idx="${idx}" aria-label="Li\u1EC1u c\u1EEF ${r.stepIndex}">
                      ${rateOptionsHtml}
                    </select>
                  </div>
                ` : ""}

                <div class="cdss-mfluid-stage-title" style="margin-bottom:0.5rem;">${r.stageName}</div>

                <div class="cdss-mfluid-stats-grid">
                  <div class="cdss-mfluid-stat">
                    <span class="cdss-mfluid-stat-label"><i class="fa-solid fa-calculator"></i> T\u1ED1c \u0111\u1ED9 (ml/h)</span>
                    <strong class="cdss-mfluid-stat-val text-primary">${r.pumpRateMlH} <small>ml/h</small></strong>
                    <span class="cdss-mfluid-stat-sub">${r.rateMlKgH} ml/kg/h &bull; ~${r.dropsPerMin} gi\u1ECDt/ph</span>
                  </div>
                  <div class="cdss-mfluid-stat">
                    <span class="cdss-mfluid-stat-label"><i class="fa-solid fa-droplet text-primary"></i> Th\u1EC3 t\xEDch (VTBI)</span>
                    <strong class="cdss-mfluid-stat-val">${r.totalMl.toLocaleString("vi-VN")} <small>ml</small></strong>
                    <span class="cdss-mfluid-stat-sub">${r.durationHours}h &bull; KVO: ${r.kvoRateMlH} ml/h</span>
                  </div>
                  <div class="cdss-mfluid-stat">
                    <span class="cdss-mfluid-stat-label">Treo Th\xEAm</span>
                    <strong class="cdss-mfluid-stat-val ${r.bottlesToHang > 0 ? "text-danger" : ""}">
                      ${r.bottlesToHang > 0 ? `+${r.bottlesToHang} chai 500ml` : "0 (D\xF9ng s\u1EB5n)"}
                    </strong>
                    <span class="cdss-mfluid-stat-sub">C\xF3 s\u1EB5n: ${r.existingFluidMl} ml</span>
                  </div>
                  <div class="cdss-mfluid-stat">
                    <span class="cdss-mfluid-stat-label">T\u1EA1i C\u1ECDc</span>
                    <strong class="cdss-mfluid-stat-val text-teal-600">${r.totalAtPoleMl.toLocaleString("vi-VN")} <small>ml</small></strong>
                    <span class="cdss-mfluid-stat-sub">D\u01B0: ${Math.max(0, r.totalAtPoleMl - r.totalMl)} ml</span>
                  </div>
                </div>

                ${r.hctCheckRequired ? `
                  <div class="cdss-hct-pill-clean" style="margin-top:0.45rem; width:100%; justify-content:center;">
                    <i class="fa-solid fa-vial"></i> B\u1EAET BU\u1ED8C \u0110O L\u1EA0I HCT SAU C\u1EEE N\xC0Y (${r.durationHours}h)
                  </div>
                ` : ""}

                <div class="cdss-monitor-clean" style="margin-top:0.4rem;">
                  ${r.monitoringNotes}
                </div>
              </div>
            `;
      }).join("")}
        </div>
      </section>

      <!-- B\u1EA2NG KI\u1EC2M TI\xCAU CHU\u1EA8N NG\u01AFNG TRUY\u1EC0N D\u1ECACH (M\u1EE4C 3.4.1.4 \u2014 Q\u0110 3848/Q\u0110-BYT 2026) -->
      <section class="cdss-table-card" style="margin-top: 1.25rem; border: 1.5px solid rgba(13, 148, 136, 0.35);">
        <div class="cdss-table-header-wrap" style="background: rgba(13, 148, 136, 0.05); padding: 0.85rem 1rem; border-bottom: 1px solid var(--cdss-border);">
          <div class="cdss-table-title-area">
            <h2 class="cdss-table-title" style="color: var(--cdss-primary); font-size: 0.95rem;">
              <i class="fa-solid fa-clipboard-check"></i> Ti\xEAu Chu\u1EA9n Ng\u01B0ng Truy\u1EC1n D\u1ECBch (M\u1EE5c 3.4.1.4 \u2014 Q\u0110 3848/Q\u0110-BYT 2026)
              <span class="cdss-table-title-badge" style="background: rgba(13, 148, 136, 0.15); color: var(--cdss-primary);">
                An To\xE0n Cai D\u1ECBch
              </span>
            </h2>
            <p class="cdss-table-desc" style="color: var(--cdss-text-muted); font-size: 0.78rem;">
              R\xE0 so\xE1t ng\u01B0ng truy\u1EC1n d\u1ECBch s\u1EDBm nh\u1EA5t c\xF3 th\u1EC3 khi \u0111\u1EA1t c\xE1c ti\xEAu chu\u1EA9n d\u01B0\u1EDBi \u0111\xE2y \u0111\u1EC3 <strong>ph\xF2ng ng\u1EEBa qu\xE1 t\u1EA3i v\xE0 ph\xF9 ph\u1ED5i c\u1EA5p giai \u0111o\u1EA1n t\xE1i h\u1EA5p thu</strong>.
            </p>
          </div>
          <button type="button" id="btn-copy-discontinue-checklist" class="cdss-btn-copy-all" style="background: var(--cdss-surface); border: 1px solid var(--cdss-border); color: var(--cdss-text);" title="Copy b\u1EA3ng ki\u1EC3m ng\u01B0ng d\u1ECBch v\xE0o EMR" aria-label="Copy B\u1EA3ng Ki\u1EC3m Ng\u01B0ng D\u1ECBch">
            <i class="fa-regular fa-copy"></i>
            <span>Copy B\u1EA3ng Ki\u1EC3m</span>
          </button>
        </div>

        <div style="padding: 1rem;">
          <div style="display: flex; flex-direction: column; gap: 0.65rem;">
            ${discontinueItems.map((item, idx) => `
              <label style="display: flex; align-items: flex-start; gap: 0.75rem; padding: 0.6rem 0.8rem; background: var(--cdss-surface-alt); border: 1px solid var(--cdss-border-subtle); border-radius: 8px; cursor: pointer; transition: all 0.2s ease;">
                <input type="checkbox" class="discontinue-chk-item" data-idx="${idx}" style="margin-top: 0.2rem; width: 17px; height: 17px; accent-color: var(--cdss-primary);" />
                <span style="font-size: 0.82rem; line-height: 1.45; color: var(--cdss-text); font-weight: 500;">
                  ${item.replace(/^(Lâm sàng ổn định|Hct ổn định|Thời điểm ngưng|Tổng dịch truyền|NGƯNG DỊCH NGAY)/, "<strong>$1</strong>")}
                </span>
              </label>
            `).join("")}
          </div>

          <div id="discontinue-status-bar" style="margin-top: 0.9rem; padding: 0.75rem 1rem; border-radius: 8px; background: rgba(245, 158, 11, 0.08); border: 1px solid rgba(245, 158, 11, 0.3); display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; flex-wrap: wrap;">
            <div style="display: flex; align-items: center; gap: 0.6rem; font-size: 0.8rem; color: #b45309;">
              <i class="fa-solid fa-triangle-exclamation" style="font-size: 1rem;"></i>
              <span id="discontinue-status-text">\u0110ang duy tr\xEC truy\u1EC1n d\u1ECBch theo b\u1EADc ph\xE1c \u0111\u1ED3. \u0110\xE1nh gi\xE1 l\u1EA1i l\xE2m s\xE0ng, PI/CRT v\xE0 Hct tr\u01B0\u1EDBc m\u1ED7i l\u1EA7n gi\u1EA3m t\u1ED1c \u0111\u1ED9.</span>
            </div>
            <span id="discontinue-count-badge" style="font-size: 0.75rem; font-weight: 700; padding: 0.2rem 0.55rem; border-radius: 6px; background: rgba(245, 158, 11, 0.2); color: #b45309;">
              0/${discontinueItems.length} Ti\xEAu chu\u1EA9n
            </span>
          </div>
        </div>
      </section>
    `;
      const selects = container.querySelectorAll(".cdss-duration-select");
      selects.forEach((sel) => {
        sel.addEventListener("change", (e) => {
          const target = e.target;
          const rowIdx = parseInt(target.getAttribute("data-row-idx") || "0", 10);
          const newDur = parseFloat(target.value);
          this.customDurations[rowIdx] = newDur;
          this.recalculate();
        });
      });
      const rateSelects = container.querySelectorAll(".cdss-rate-select");
      rateSelects.forEach((sel) => {
        sel.addEventListener("change", (e) => {
          const target = e.target;
          const rowIdx = parseInt(target.getAttribute("data-row-idx") || "0", 10);
          const newRate = parseFloat(target.value);
          this.customRates[rowIdx] = newRate;
          this.recalculate();
        });
      });
      const copyRowBtns = container.querySelectorAll(".cdss-btn-copy-row");
      copyRowBtns.forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const target = btn;
          const rowIdx = parseInt(target.getAttribute("data-row-idx") || "0", 10);
          const row = plan.fluidRows[rowIdx];
          if (row && row.emrOrderText) {
            this.copyToClipboard(row.emrOrderText, `\u0110\xE3 copy c\xE1ch d\xF9ng C\u1EEF ${row.stepIndex}: "${row.emrOrderText}"`);
            const icon = target.querySelector("i");
            if (icon) {
              icon.className = "fa-solid fa-check text-success";
              target.classList.add("copied");
              setTimeout(() => {
                icon.className = "fa-regular fa-copy";
                target.classList.remove("copied");
              }, 1500);
            }
          }
        });
      });
      const copyAllBtn = container.querySelector("#btn-copy-emr-all");
      if (copyAllBtn) {
        copyAllBtn.addEventListener("click", () => {
          const allText = plan.fluidRows.map((r) => r.emrOrderText).filter(Boolean).join("\n");
          this.copyToClipboard(allText, `\u0110\xE3 copy to\xE0n b\u1ED9 ${plan.fluidRows.length} c\u1EEF y l\u1EC7nh c\xE1ch d\xF9ng EMR!`);
          const icon = copyAllBtn.querySelector("i");
          if (icon) {
            icon.className = "fa-solid fa-check text-success";
            copyAllBtn.classList.add("copied");
            setTimeout(() => {
              icon.className = "fa-regular fa-copy";
              copyAllBtn.classList.remove("copied");
            }, 1500);
          }
        });
      }
      const printScheduleBtn = container.querySelector("#btn-print-schedule-table");
      if (printScheduleBtn) {
        printScheduleBtn.addEventListener("click", () => {
          this.openPrintModal("crystalloid");
        });
      }
      const btnSub = container.querySelector("#btn-reset-durations-sub");
      if (btnSub) {
        btnSub.addEventListener("click", () => {
          this.customDurations = {};
          this.customRates = {};
          this.recalculate();
          this.showToast("\u0110\xE3 kh\xF4i ph\u1EE5c th\xF4ng s\u1ED1 th\u1EDDi l\u01B0\u1EE3ng v\xE0 t\u1ED1c \u0111\u1ED9 chu\u1EA9n Q\u0110 3848/Q\u0110-BYT!");
        });
      }
      const quickFluidSelect = container.querySelector("#kpi-quick-fluid-select");
      if (quickFluidSelect) {
        quickFluidSelect.addEventListener("change", (e) => {
          const val = e.target.value;
          this.setFluidPreference(val);
        });
      }
      const fluidTiles = container.querySelectorAll(".cdss-fluid-tile");
      fluidTiles.forEach((tile) => {
        tile.addEventListener("click", () => {
          const fluidId = tile.getAttribute("data-fluid-id");
          if (fluidId) {
            this.setFluidPreference(fluidId);
          }
        });
        tile.addEventListener("keydown", (e) => {
          const ke = e;
          if (ke.key === "Enter" || ke.key === " ") {
            ke.preventDefault();
            const fluidId = tile.getAttribute("data-fluid-id");
            if (fluidId) {
              this.setFluidPreference(fluidId);
            }
          }
        });
      });
      const toggleCompareBtn = container.querySelector("#btn-toggle-fluid-compare");
      if (toggleCompareBtn) {
        toggleCompareBtn.addEventListener("click", () => {
          this.showFluidCompareTable = !this.showFluidCompareTable;
          this.renderWorkspaceContent();
        });
      }
      const switchColloidBtn = container.querySelector("#btn-switch-to-colloid");
      if (switchColloidBtn) {
        switchColloidBtn.addEventListener("click", () => {
          this.activeWorkspaceMode = "stage_fluids";
          this.activeFluidSubMode = "colloid";
          if (this.currentPlan) {
            this.updateWorkspaceModeSwitcher(this.currentPlan);
          }
          this.renderWorkspaceContent();
          this.showToast("\u0110\xE3 chuy\u1EC3n sang Ph\xE1c \u0111\u1ED3 Cao ph\xE2n t\u1EED (WHO 2025) & Albumin");
        });
      }
      const copyDiscontinueBtn = container.querySelector("#btn-copy-discontinue-checklist");
      if (copyDiscontinueBtn) {
        copyDiscontinueBtn.addEventListener("click", () => {
          const checklistText = [
            `--- TI\xCAU CHU\u1EA8N NG\u01AFNG TRUY\u1EC0N D\u1ECACH SXHD (M\u1EE4C 3.4.1.4 \u2014 Q\u0110 3848/Q\u0110-BYT 2026) ---`,
            ...discontinueItems.map((item, idx) => `[ ] ${idx + 1}. ${item}`)
          ].join("\n");
          this.copyToClipboard(checklistText, "\u0110\xE3 copy B\u1EA3ng ki\u1EC3m Ti\xEAu chu\u1EA9n Ng\u01B0ng Truy\u1EC1n D\u1ECBch v\xE0o EMR!");
          const icon = copyDiscontinueBtn.querySelector("i");
          if (icon) {
            icon.className = "fa-solid fa-check text-success";
            copyDiscontinueBtn.classList.add("copied");
            setTimeout(() => {
              icon.className = "fa-regular fa-copy";
              copyDiscontinueBtn.classList.remove("copied");
            }, 1500);
          }
        });
      }
      const discontinueCheckboxes = container.querySelectorAll(".discontinue-chk-item");
      const statusBar = container.querySelector("#discontinue-status-bar");
      const statusText = container.querySelector("#discontinue-status-text");
      const countBadge = container.querySelector("#discontinue-count-badge");
      if (discontinueCheckboxes.length > 0 && statusBar && statusText && countBadge) {
        const dangerIndex = discontinueCheckboxes.length - 1;
        const safeThreshold = Math.min(4, Math.max(3, discontinueCheckboxes.length - 1));
        discontinueCheckboxes.forEach((chk) => {
          chk.addEventListener("change", () => {
            let checkedCount = 0;
            let isDangerChecked = false;
            discontinueCheckboxes.forEach((c) => {
              if (c.checked) {
                checkedCount++;
                const idx = parseInt(c.getAttribute("data-idx") || "-1", 10);
                if (idx === dangerIndex) {
                  isDangerChecked = true;
                }
              }
            });
            countBadge.textContent = `${checkedCount}/${discontinueCheckboxes.length} Ti\xEAu chu\u1EA9n`;
            if (isDangerChecked) {
              statusBar.style.background = "rgba(239, 68, 68, 0.12)";
              statusBar.style.borderColor = "rgba(239, 68, 68, 0.4)";
              statusText.style.color = "var(--cdss-danger)";
              countBadge.style.background = "rgba(239, 68, 68, 0.25)";
              countBadge.style.color = "var(--cdss-danger)";
              statusText.innerHTML = "<strong>C\u1EA2NH B\xC1O NGUY C\u01A0 QU\xC1 T\u1EA2I / D\u1ECCA PH\xD9 PH\u1ED4I:</strong> Ng\u01B0ng ngay d\u1ECBch truy\u1EC1n! N\u1EB1m \u0111\u1EA7u cao, th\u1EDF oxy/NCPAP, ki\u1EC3m tra ran \u1EA9m, CVP/POCUS IVC v\xE0 c\xE2n nh\u1EAFc Furosemid 0,5\u20131 mg/kg TM.";
            } else if (checkedCount >= safeThreshold) {
              statusBar.style.background = "rgba(16, 185, 129, 0.12)";
              statusBar.style.borderColor = "rgba(16, 185, 129, 0.4)";
              statusText.style.color = "#047857";
              countBadge.style.background = "rgba(16, 185, 129, 0.25)";
              countBadge.style.color = "#047857";
              statusText.innerHTML = "<strong>\u0110\u1EE6 \u0110I\u1EC0U KI\u1EC6N AN TO\xC0N \u0110\u1EC2 NG\u01AFNG D\u1ECACH:</strong> Huy\u1EBFt \u0111\u1ED9ng v\xE0 Hct \u1ED5n \u0111\u1ECBnh, ti\u1EC3u kh\xE1. Ti\u1EBFn h\xE0nh kh\xF3a d\u1ECBch (l\u01B0u kim t\u0129nh m\u1EA1ch theo d\xF5i) ph\xF2ng qu\xE1 t\u1EA3i t\xE1i h\u1EA5p thu.";
            } else {
              statusBar.style.background = "rgba(245, 158, 11, 0.08)";
              statusBar.style.borderColor = "rgba(245, 158, 11, 0.3)";
              statusText.style.color = "#b45309";
              countBadge.style.background = "rgba(245, 158, 11, 0.2)";
              countBadge.style.color = "#b45309";
              statusText.textContent = "\u0110ang duy tr\xEC truy\u1EC1n d\u1ECBch theo b\u1EADc ph\xE1c \u0111\u1ED3. \u0110\xE1nh gi\xE1 l\u1EA1i l\xE2m s\xE0ng, PI/CRT v\xE0 Hct tr\u01B0\u1EDBc m\u1ED7i l\u1EA7n gi\u1EA3m t\u1ED1c \u0111\u1ED9.";
            }
          });
        });
      }
    }
    // VIEW 2: BẢNG CỌC DỊCH CAO PHÂN TỬ (COLLOID VIEW — QĐ 3848 & WHO 2025)
    renderColloidScheduleView(container, plan) {
      const colloidPlan = calculateColloidSchedule(
        plan.patient,
        plan.weightResult.adjustedWeightKg,
        this.selectedColloidType
      );
      plan.colloidPlan = colloidPlan;
      const meta = DENGUE_COLLOID_METADATA[this.selectedColloidType];
      const isAdult = plan.ageGroup === "adult";
      const safeLimitPerKg = isAdult ? 30 : 60;
      const warnPerKg = isAdult ? 20 : 45;
      const pctOfSafeLimit = Math.min(100, Math.round(colloidPlan.totalColloidMlPerKg / safeLimitPerKg * 100));
      const isOverLimit = colloidPlan.isOverLimit;
      const isNearLimit = !isOverLimit && colloidPlan.totalColloidMlPerKg >= warnPerKg;
      const currentAlbumin = plan.patient.serumAlbuminGDl || 2;
      const albResult = calculateAlbuminDose(
        plan.weightResult.adjustedWeightKg,
        currentAlbumin,
        3.5,
        plan.patient.ageYears
      );
      const rankLabel = (rank) => {
        if (rank === "priority") return "\u01AFu ti\xEAn WHO/BYT";
        if (rank === "restricted") return "H\u1EA1n ch\u1EBF (WHO 2025)";
        return "Thay th\u1EBF";
      };
      container.innerHTML = `
      <!-- Bento Stats & C\u1EA3nh B\xE1o Tr\u1EA7n CPT (${safeLimitPerKg} ml/kg) -->
      <div class="cdss-kpi-grid" style="margin-bottom: 1.25rem;">
        <div class="cdss-kpi-card ${isOverLimit ? "cdss-kpi-card--danger" : isNearLimit ? "cdss-kpi-card--warning" : ""}">
          <div class="cdss-kpi-icon ${isOverLimit ? "cdss-kpi-icon--red" : isNearLimit ? "cdss-kpi-icon--amber" : "cdss-kpi-icon--teal"}">
            <i class="fa-solid fa-flask-vial"></i>
          </div>
          <div class="cdss-kpi-content">
            <span class="cdss-kpi-label">T\u1ED5ng Li\u1EC1u CPT T\xEDch L\u0169y</span>
            <span class="cdss-kpi-value ${isOverLimit ? "text-danger" : ""}">${colloidPlan.totalColloidMlPerKg} <small>ml/kg</small></span>
            <span class="cdss-kpi-sub">
              ${isOverLimit ? `<i class="fa-solid fa-triangle-exclamation text-danger"></i> V\u01AF\u1EE2T NG\u01AF\u1EE0NG ${safeLimitPerKg} ml/kg` : isNearLimit ? `<i class="fa-solid fa-triangle-exclamation text-warning"></i> C\u1EACN NG\u01AF\u1EE0NG ${safeLimitPerKg} ml/kg` : `<i class="fa-solid fa-circle-check text-success"></i> Trong ng\u01B0\u1EE1ng an to\xE0n`}
            </span>
          </div>
        </div>

        <div class="cdss-kpi-card">
          <div class="cdss-kpi-icon cdss-kpi-icon--blue">
            <i class="fa-solid fa-shield-halved"></i>
          </div>
          <div class="cdss-kpi-content">
            <span class="cdss-kpi-label">Ng\u01B0\u1EE1ng C\u1EA3nh B\xE1o CPT (${safeLimitPerKg} ml/kg)</span>
            <span class="cdss-kpi-value">${colloidPlan.safeLimitVolumeMl.toLocaleString("vi-VN")} <small>ml</small></span>
            <span class="cdss-kpi-sub">${plan.weightResult.adjustedWeightKg} kg \xD7 ${safeLimitPerKg} ml/kg (${isAdult ? "Ng\u01B0\u1EDDi l\u1EDBn" : "Tr\u1EBB em"})</span>
          </div>
        </div>

        <div class="cdss-kpi-card">
          <div class="cdss-kpi-icon cdss-kpi-icon--purple">
            <i class="fa-solid fa-gauge"></i>
          </div>
          <div class="cdss-kpi-content">
            <span class="cdss-kpi-label">L\u01B0\u1EE3ng CPT C\xF2n Ph\xE9p D\xF9ng</span>
            <span class="cdss-kpi-value ${colloidPlan.remainingSafeMl <= 0 ? "text-danger" : "text-primary"}">
              ${colloidPlan.remainingSafeMl.toLocaleString("vi-VN")} <small>ml</small>
            </span>
            <span class="cdss-kpi-sub">
              ${colloidPlan.remainingSafeMl <= 0 ? "\u0110\xE3 ch\u1EA1m ng\u01B0\u1EE1ng chuy\u1EC3n Albumin" : `~ ${Math.round(colloidPlan.remainingSafeMl / plan.weightResult.adjustedWeightKg)} ml/kg c\xF2n l\u1EA1i`}
            </span>
          </div>
        </div>
      </div>

      <!-- THANH \u0110O T\xCDCH L\u0168Y CPT SO V\u1EDAI NG\u01AF\u1EE0NG AN TO\xC0N -->
      <div class="cdss-timeline-card" style="margin-bottom:1.25rem;">
        <div class="cdss-timeline-header">
          <span class="cdss-timeline-title">
            <i class="fa-solid fa-chart-simple text-primary"></i> M\u1EE9c \u0110\u1ED9 S\u1EED D\u1EE5ng Dung L\u01B0\u1EE3ng D\u1ECBch Cao Ph\xE2n T\u1EED (${isAdult ? "Ng\u01B0\u1EDDi l\u1EDBn: 20\u201330 ml/kg" : "Tr\u1EBB em: 40\u201360 ml/kg"})
          </span>
          <span class="cdss-brand-badge ${isOverLimit ? "cdss-brand-badge--danger" : ""}">
            ${colloidPlan.totalColloidMlPerKg} / ${safeLimitPerKg} ml/kg (${pctOfSafeLimit}%)
          </span>
        </div>
        <div style="background:var(--cdss-surface-alt); border-radius:8px; height:18px; width:100%; overflow:hidden; position:relative; border:1px solid var(--cdss-border-subtle); margin:0.6rem 0;">
          <div style="height:100%; width:${pctOfSafeLimit}%; background:${isOverLimit ? "#ef4444" : isNearLimit ? "#f59e0b" : "var(--cdss-primary)"}; transition:width 0.4s ease;"></div>
        </div>
        <div style="display:flex; justify-content:space-between; font-size:0.75rem; color:var(--cdss-text-muted);">
          <span>0 ml/kg (B\u1EAFt \u0111\u1EA7u)</span>
          <span style="color:#f59e0b; font-weight:700;">${warnPerKg} ml/kg (Ng\u01B0\u1EE1ng h\u1ED9i ch\u1EA9n / x\xE9t Albumin)</span>
          <span style="color:#ef4444; font-weight:800;">${safeLimitPerKg} ml/kg (Tr\u1EA7n an to\xE0n Q\u0110 3848)</span>
        </div>
        ${isOverLimit ? `
          <div style="margin-top:0.75rem; background:rgba(239, 68, 68, 0.08); border:1.5px solid var(--cdss-danger); border-radius:8px; padding:0.85rem 1rem;">
            <div style="font-size:0.88rem; font-weight:800; color:var(--cdss-danger); margin-bottom:0.25rem;">
              <i class="fa-solid fa-triangle-exclamation"></i> C\u1EA2NH B\xC1O TR\u1EA6N CAO PH\xC2N T\u1EEC: \u0110\xC3 D\xD9NG ${colloidPlan.totalColloidMlPerKg} ML/KG (\u2265 ${safeLimitPerKg} ML/KG)
            </div>
            <div style="font-size:0.78rem; line-height:1.45; color:var(--cdss-text);">
              Theo Q\u0110 3848/Q\u0110-BYT (2026), h\u1EA1n ch\u1EBF v\u01B0\u1EE3t qu\xE1 ${safeLimitPerKg} ml/kg CPT \u0111\u1EC3 tr\xE1nh r\u1ED1i lo\u1EA1n \u0111\xF4ng m\xE1u v\xE0 t\u1ED5n th\u01B0\u01A1ng th\u1EADn c\u1EA5p.
              <strong>N\u1EBFu c\xF2n s\u1ED1c:</strong> \u0110o CVP ho\u1EB7c si\xEAu \xE2m POCUS IVC, \u0111i\u1EC1u tr\u1ECB g\xF3i ABCD, chuy\u1EC3n sang <strong>${isAdult ? "Albumin 10\u201320% (1 g/kg trong 4\u20136h)" : "Albumin 10% (KH\xD4NG ph\u1ED1i h\u1EE3p CPT)"}</strong> khi c\xF3 ch\u1EC9 \u0111\u1ECBnh v\xE0 ph\u1ED1i h\u1EE3p v\u1EADn m\u1EA1ch (Adrenalin / Noradrenalin / Dobutamin) khi CVP &gt; 15 cmH\u2082O.
            </div>
          </div>
        ` : ""}
      </div>

      <!-- SELECTOR CH\u1ECCN LO\u1EA0I D\u1ECACH CAO PH\xC2N T\u1EEC & KHUY\u1EBEN C\xC1O WHO (2025) -->
      <section class="cdss-table-card" style="margin-bottom:1.25rem;">
        <div class="cdss-table-header-wrap">
          <div class="cdss-table-title-area">
            <h2 class="cdss-table-title">
              <i class="fa-solid fa-vial-circle-check"></i> L\u1EF1a Ch\u1ECDn Dung D\u1ECBch Cao Ph\xE2n T\u1EED (Q\u0110 3848 &amp; WHO 2025)
            </h2>
            <p class="cdss-table-desc">
              <strong>WHO (2025) &amp; M\u1EE5c 3.3.1.2:</strong> \u01AFu ti\xEAn d\u1ECBch tinh th\u1EC3; khi c\xF3 ch\u1EC9 \u0111\u1ECBnh CPT, <strong>\u01B0u ti\xEAn Dextran 40/70 ho\u1EB7c Gelatin</strong>. H\u1EA1n ch\u1EBF t\u1ED1i \u0111a HES (hydroxyethyl starch) do t\u0103ng nguy c\u01A1 AKI, r\u1ED1i lo\u1EA1n \u0111\xF4ng m\xE1u v\xE0 t\u1EED vong \u1EDF b\u1EC7nh nh\xE2n n\u1EB7ng.
            </p>
          </div>
        </div>

        <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-bottom:1rem;" id="colloid-type-selector">
          ${Object.keys(DENGUE_COLLOID_METADATA).map((key) => {
        const cMeta = DENGUE_COLLOID_METADATA[key];
        const isSel = key === this.selectedColloidType;
        const isRestricted = cMeta.bytrank === "alternative" || !!cMeta.whoCaution;
        return `
              <button type="button" class="cdss-case-pill ${isSel ? "active" : ""}" data-colloid-type="${key}" style="font-size:0.8rem; padding:0.5rem 0.85rem;">
                <i class="fa-solid ${isRestricted ? "fa-triangle-exclamation text-warning" : "fa-droplet text-primary"}"></i>
                <strong>${cMeta.shortName}</strong>
                <span style="font-size:0.68rem; opacity:0.85;">(${rankLabel(cMeta.bytrank)})</span>
              </button>
            `;
      }).join("")}
        </div>

        <!-- TH\u1EBA D\u01AF\u1EE2C L\xDD L\xC2M S\xC0NG C\u1EE6A D\u1ECACH CPT \u0110ANG CH\u1ECCN -->
        <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:10px; padding:0.85rem 1rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.6rem; flex-wrap:wrap; gap:6px;">
            <strong style="font-size:0.95rem; color:var(--cdss-primary);">
              <i class="fa-solid fa-info-circle"></i> ${meta.name}
            </strong>
            <span class="cdss-brand-badge ${meta.bytrank === "alternative" || !!meta.whoCaution ? "cdss-brand-badge--danger" : ""}">${rankLabel(meta.bytrank)}</span>
          </div>

          ${meta.whoCaution ? `
            <div class="cdss-who-caution-box">
              <i class="fa-solid fa-triangle-exclamation" style="margin-top:2px; flex-shrink:0;"></i>
              <div><strong>Khuy\u1EBFn c\xE1o WHO (2025) &amp; Q\u0110 3848:</strong> ${meta.whoCaution}</div>
            </div>
          ` : ""}

          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap:0.6rem; margin-bottom:0.75rem;">
            <div style="background:var(--cdss-surface); border-radius:6px; padding:0.5rem; border:1px solid var(--cdss-border-subtle);">
              <div style="font-size:0.68rem; color:var(--cdss-text-muted); text-transform:uppercase;">\xC1p L\u1EF1c Keo</div>
              <strong style="font-size:0.82rem;">${meta.oncoticPower}</strong>
            </div>
            <div style="background:var(--cdss-surface); border-radius:6px; padding:0.5rem; border:1px solid var(--cdss-border-subtle);">
              <div style="font-size:0.68rem; color:var(--cdss-text-muted); text-transform:uppercase;">L\u01B0u L\xF2ng M\u1EA1ch</div>
              <strong style="font-size:0.82rem; color:var(--cdss-primary);">${meta.intravascularHalfLife}</strong>
            </div>
            <div style="background:var(--cdss-surface); border-radius:6px; padding:0.5rem; border:1px solid var(--cdss-border-subtle);">
              <div style="font-size:0.68rem; color:var(--cdss-text-muted); text-transform:uppercase;">T\u0103ng Th\u1EC3 T\xEDch</div>
              <strong style="font-size:0.82rem; color:var(--cdss-success);">${meta.volumeExpansionRatio}</strong>
            </div>
            <div style="background:var(--cdss-surface); border-radius:6px; padding:0.5rem; border:1px solid var(--cdss-border-subtle);">
              <div style="font-size:0.68rem; color:var(--cdss-text-muted); text-transform:uppercase;">Ng\u01B0\u1EE1ng Li\u1EC1u Khuy\u1EBFn C\xE1o</div>
              <strong style="font-size:0.82rem; color:var(--cdss-danger);">${meta.maxTotalDose}</strong>
            </div>
          </div>

          <div style="font-size:0.78rem; line-height:1.45; color:var(--cdss-text-muted);">
            <div><strong style="color:var(--cdss-text);">H\u01B0\u1EDBng d\u1EABn &amp; Ch\u1EC9 \u0111\u1ECBnh:</strong> ${meta.notes}</div>
            <div style="margin-top:4px;"><strong style="color:var(--cdss-danger);">Ch\u1ED1ng ch\u1EC9 \u0111\u1ECBnh &amp; C\u1EA3nh b\xE1o:</strong> ${meta.contraindications}</div>
          </div>
        </div>
      </section>

      <!-- B\u1EA2NG C\u1ECCC D\u1ECACH CAO PH\xC2N T\u1EEC 5 C\u1ED8T -->
      <section class="cdss-table-card" style="margin-bottom:1.25rem;">
        <div class="cdss-table-header-wrap">
          <div class="cdss-table-title-area">
            <h2 class="cdss-table-title">
              <i class="fa-solid fa-table-list"></i> B\u1EA3ng C\u1ECDc D\u1ECBch Cao Ph\xE2n T\u1EED N\u1EA5c Thang &amp; Chuy\u1EC3n \u0110i\u1EC7n Gi\u1EA3i (Ph\u1EE5 L\u1EE5c 6\u201310)
              <span class="cdss-table-title-badge">
                <i class="fa-solid fa-calculator"></i> M\xE1y Infusomat\xAE P &bull; KVO ${colloidPlan.rows[0]?.kvoRateMlH || 3} ml/h
              </span>
            </h2>
            <p class="cdss-table-desc">
              ${isAdult ? `Ng\u01B0\u1EDDi l\u1EDBn (PL 9 &amp; 10): CPT 10\u201315 ml/kg/h (1h) \u2192 Ra s\u1ED1c chuy\u1EC3n \u0110i\u1EC7n gi\u1EA3i 10 (2h) \u2192 6 (2h) \u2192 3 (5\u20137h) \u2192 1,5 ml/kg/h (12h).` : `Tr\u1EBB em (PL 6\u20138): CPT 10\u201320 \u2192 10 \u2192 7 \u2192 5 ml/kg/h \u2192 Ra s\u1ED1c chuy\u1EC3n \u0110i\u1EC7n gi\u1EA3i 5 (3\u20134h) \u2192 3 (4\u20136h) \u2192 1,5 ml/kg/h (${plan.fluidInfo?.name}).`}
            </p>
          </div>
          <div style="display: flex; gap: 0.45rem; align-items: center;">
            <button type="button" id="btn-print-colloid-table" class="cdss-btn-copy-all" style="background:var(--cdss-surface); border:1px solid var(--cdss-border); color:var(--cdss-text); font-weight:600;" title="In phi\u1EBFu y l\u1EC7nh b\xF9 d\u1ECBch cao ph\xE2n t\u1EED chu\u1EA9n A4" aria-label="In Phi\u1EBFu CPT">
              <i class="fa-solid fa-print" style="color:var(--cdss-warning);"></i>
              <span>In Phi\u1EBFu CPT (A4)</span>
            </button>
            <button id="btn-copy-colloid-emr-all" class="cdss-btn-copy-all" title="Copy to\xE0n b\u1ED9 y l\u1EC7nh c\xE1ch d\xF9ng CPT v\xE0o B\u1EC7nh \xC1n \u0110i\u1EC7n T\u1EED (EMR)" aria-label="Copy Y L\u1EC7nh CPT EMR">
              <i class="fa-regular fa-copy"></i>
              <span>Copy Y L\u1EC7nh EMR</span>
            </button>
          </div>
        </div>

        <div class="cdss-table-scroll">
          <table class="cdss-table">
            <thead>
              <tr>
                <th style="width: 17%;">C\u1ED9t 1: C\u1EEF &amp; M\u1ED1c Gi\u1EDD</th>
                <th style="width: 20%;">C\u1ED9t 2: T\u1ED1c \u0110\u1ED9 B\u01A1m (ml/h)</th>
                <th style="width: 18%;">C\u1ED9t 3: Th\u1EC3 T\xEDch C\u1EEF (VTBI)</th>
                <th style="width: 21%;">C\u1ED9t 4: T\xEDch L\u0169y CPT (Tr\u1EA7n ${safeLimitPerKg} ml/kg)</th>
                <th style="width: 24%;">C\u1ED9t 5: \u0110\xE1nh Gi\xE1 &amp; Theo D\xF5i</th>
              </tr>
            </thead>
            <tbody>
              ${colloidPlan.rows.map((r) => {
        const rowPct = Math.round(r.cumulativeColloidMlPerKg / safeLimitPerKg * 100);
        const isStepOver = r.exceedsThreshold;
        return `
                  <tr class="${isStepOver ? "cdss-row--danger" : ""}">
                    <td>
                      <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.35rem; margin-bottom: 0.35rem;">
                        <span class="cdss-step-badge">C\u1EEF ${r.stepIndex}</span>
                        <button type="button" class="cdss-copy-icon-btn cdss-btn-copy-colloid-row" data-row-idx="${r.stepIndex - 1}" title="Copy c\xE1ch d\xF9ng C\u1EEF ${r.stepIndex} v\xE0o EMR:
${r.emrOrderText || ""}" aria-label="Copy Y L\u1EC7nh C\u1EEF ${r.stepIndex}">
                          <i class="fa-regular fa-copy"></i>
                        </button>
                      </div>
                      <div class="cdss-time-bold">${r.timeWindow}</div>
                      <div class="cdss-stage-title" style="margin-top:2px; font-weight:700; color:${r.fluidKind === "colloid" ? "var(--cdss-primary)" : "var(--cdss-teal)"};">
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
                          ${r.rateMlKgH} ml/kg/h &bull; Ph\xEDm [RATE]
                        </div>
                        <div class="cdss-sub-drip">
                          <i class="fa-solid fa-water text-info" style="font-size:0.65rem;"></i> ~${r.dropsPerMin} gi\u1ECDt/ph\xFAt <small>(${plan.ageGroup === "child" ? "d\xE2y 60g" : "d\xE2y 20g"})</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div class="cdss-val-block">
                        <div class="cdss-big-val text-primary">
                          ${r.stepVolumeMl.toLocaleString("vi-VN")} <span class="cdss-big-unit">ml</span>
                        </div>
                        <div class="cdss-sub-hint">
                          Ph\xEDm [VOL] &bull; trong ${r.durationHours}h
                        </div>
                        <div style="margin-top: 0.25rem;">
                          <span class="cdss-kvo-clean" title="Khi h\u1EBFt th\u1EC3 t\xEDch c\u1EEF, m\xE1y t\u1EF1 h\xE3m KVO gi\u1EEF ven">
                            <i class="fa-solid fa-shield-halved"></i> KVO: ${r.kvoRateMlH} ml/h
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div class="cdss-val-block">
                        <div style="font-size:0.85rem; font-weight:800; color:${isStepOver ? "var(--cdss-danger)" : "var(--cdss-text)"};">
                          T\xEDch l\u0169y: ${r.cumulativeColloidMlPerKg} ml/kg
                        </div>
                        <div style="font-size:0.72rem; color:var(--cdss-text-muted);">
                          T\u1ED5ng CPT: ${r.cumulativeColloidMl.toLocaleString("vi-VN")} ml
                        </div>
                        <div style="margin-top:4px; height:6px; width:100%; background:var(--cdss-surface-alt); border-radius:3px; overflow:hidden; border:1px solid var(--cdss-border-subtle);">
                          <div style="height:100%; width:${Math.min(100, rowPct)}%; background:${isStepOver ? "#ef4444" : rowPct >= 70 ? "#f59e0b" : "var(--cdss-primary)"};"></div>
                        </div>
                        <div style="font-size:0.68rem; margin-top:2px; color:${isStepOver ? "var(--cdss-danger)" : "var(--cdss-text-muted)"};">
                          ${isStepOver ? `<i class="fa-solid fa-triangle-exclamation"></i> \u0110\xE3 ch\u1EA1m/v\u01B0\u1EE3t tr\u1EA7n ${safeLimitPerKg} ml/kg` : `${rowPct}% tr\u1EA7n an to\xE0n`}
                        </div>
                      </div>
                    </td>
                    <td>
                      ${r.hctCheckRequired ? `
                        <div class="cdss-hct-pill-clean">
                          <i class="fa-solid fa-vial"></i> \u0110o l\u1EA1i Hct (${r.durationHours}h)
                        </div>
                      ` : ""}
                      <div class="cdss-monitor-clean">
                        ${r.monitoringNotes}
                      </div>
                    </td>
                  </tr>
                `;
      }).join("")}
            </tbody>
          </table>
        </div>
      </section>

      <!-- 7 TI\xCAU CHU\u1EA8N DE-ESCALATION CHUY\u1EC2N CPT SANG \u0110I\u1EC6N GI\u1EA2I (Q\u0110 3848) -->
      <section class="cdss-card" style="margin-bottom:1.25rem;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-list-check text-success"></i> 7 Ti\xEAu Chu\u1EA9n Gi\u1EA3m Li\u1EC1u &amp; Chuy\u1EC3n T\u1EEB CPT Sang \u0110i\u1EC7n Gi\u1EA3i (M\u1EE5c 3.3.1 &amp; PL 6\u201310)
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              Ki\u1EC3m tra l\xE2m s\xE0ng, PI/CRT, Hct v\xE0 Lactat m\xE1u tr\u01B0\u1EDBc khi h\u1EA1 b\u1EADc t\u1ED1c \u0111\u1ED9 CPT ho\u1EB7c chuy\u1EC3n sang ${plan.fluidInfo?.name || "Ringer Lactate / NaCl 0,9%"}.
            </div>
          </div>
          <button type="button" id="btn-check-all-de-escalation" class="cdss-action-btn cdss-action-btn--icon-only" title="\u0110\xE1nh d\u1EA5u ch\u1ECDn t\u1EA5t c\u1EA3 ti\xEAu chu\u1EA9n h\u1EA1 b\u1EADc" aria-label="Ch\u1ECDn T\u1EA5t C\u1EA3">
            <i class="fa-solid fa-check-double"></i>
          </button>
        </div>

        <div style="padding:1rem;">
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:0.65rem;">
            ${DENGUE_DE_ESCALATION_CHECKLIST.map((crit, idx) => {
        const isChecked = !!this.deEscalationChecked[idx];
        return `
                <label style="display:flex; align-items:flex-start; gap:0.65rem; padding:0.65rem 0.8rem; background:var(--cdss-surface-alt); border:1px solid ${isChecked ? "var(--cdss-success)" : "var(--cdss-border-subtle)"}; border-radius:8px; cursor:pointer; transition:all 0.2s ease;">
                  <input type="checkbox" class="cdss-de-esc-cb" data-crit-idx="${idx}" ${isChecked ? "checked" : ""} style="margin-top:3px; width:16px; height:16px; accent-color:var(--cdss-success);" />
                  <span style="font-size:0.8rem; line-height:1.4; color:var(--cdss-text);">
                    ${crit}
                  </span>
                </label>
              `;
      }).join("")}
          </div>

          <div id="de-escalation-verdict" style="margin-top:0.85rem;"></div>
        </div>
      </section>

      <!-- WIDGET B\xD9 ALBUMIN KHI CPT \u0110\u1EA0T TR\u1EA6N HO\u1EB6C GI\u1EA2M ALBUMIN M\xC1U (M\u1EE4C 3.4.1 & 3.4.2 \u2014 Q\u0110 3848) -->
      <section class="cdss-card" style="margin-bottom:0;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-droplet" style="color:var(--cdss-purple);"></i> Ph\xE1c \u0110\u1ED3 B\xF9 Albumin T\u0129nh M\u1EA1ch (M\u1EE5c 3.4.1 &amp; 3.4.2 \u2014 Q\u0110 3848/2026)
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              ${isAdult ? "Ng\u01B0\u1EDDi l\u1EDBn: Albumin \u2264 2,5 g/dL k\xE8m suy gan/suy th\u1EADn/ARDS ho\u1EB7c t\u1ED5ng CPT \u2265 20\u201330 ml/kg c\xF2n s\u1ED1c \u2192 Albumin 10\u201320% li\u1EC1u 1 g/kg trong 4\u20136h." : "Tr\u1EBB em: Albumin < 2,5 g/dL, ARDS, ho\u1EB7c t\u1ED5ng CPT \u2265 40\u201360 ml/kg c\xF2n s\u1ED1c \u2192 Albumin 10% (KH\xD4NG ph\u1ED1i h\u1EE3p \u0111\u1ED3ng th\u1EDDi v\u1EDBi CPT)."}
            </div>
          </div>
          <span class="cdss-brand-badge" style="background:var(--cdss-purple-light); color:var(--cdss-purple); border-color:var(--cdss-purple);">
            ${isAdult ? "Albumin 10\u201320% (1 g/kg)" : "Albumin 10% (Kh\xF4ng ph\u1ED1i h\u1EE3p CPT)"}
          </span>
        </div>

        <div style="padding:1rem;">
          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:0.75rem; margin-bottom:0.75rem;">
            <div class="cdss-recipe-box">
              <div class="cdss-recipe-row">
                <span class="cdss-recipe-key">Albumin m\xE1u t\xEDnh to\xE1n:</span>
                <strong>${currentAlbumin} g/dL</strong>
              </div>
              <div class="cdss-recipe-row">
                <span class="cdss-recipe-key">T\u1ED5ng l\u01B0\u1EE3ng Albumin c\u1EA7n b\xF9:</span>
                <strong>${albResult.albuminGrams} gam</strong>
              </div>
              <div class="cdss-recipe-row">
                <span class="cdss-recipe-key">T\u01B0\u01A1ng \u0111\u01B0\u01A1ng l\u1ECD 20% 50ml:</span>
                <strong style="color:var(--cdss-purple);">${albResult.vials20Percent50ml} l\u1ECD (50ml/l\u1ECD)</strong>
              </div>
              <div class="cdss-recipe-row">
                <span class="cdss-recipe-key">T\u1ED1c \u0111\u1ED9 truy\u1EC1n khuy\u1EBFn c\xE1o:</span>
                <span>${albResult.infusionRateMlH}</span>
              </div>
            </div>

            <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; padding:0.75rem;">
              <div style="font-size:0.8rem; font-weight:800; color:var(--cdss-purple); margin-bottom:0.35rem;">
                <i class="fa-solid fa-mortar-pestle"></i> H\u01B0\u1EDBng D\u1EABn Pha &amp; Nguy\xEAn T\u1EAFc Truy\u1EC1n (Q\u0110 3848):
              </div>
              <div style="font-size:0.76rem; line-height:1.48; color:var(--cdss-text);">
                \u2022 <strong>Pha Albumin 10% (Tr\u1EBB em chu\u1EA9n):</strong> ${albResult.preparation10Percent}<br>
                \u2022 <strong>Pha Albumin 5%:</strong> ${albResult.preparation5Percent}<br>
                \u2022 <strong>L\u01B0u \xFD an to\xE0n:</strong> ${albResult.indicationNotes}
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
      const colloidBtns = container.querySelectorAll("#colloid-type-selector button");
      colloidBtns.forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const target = e.currentTarget;
          const cType = target.getAttribute("data-colloid-type");
          if (cType) {
            this.selectedColloidType = cType;
            this.renderColloidScheduleView(container, plan);
            this.showToast(`\u0110\xE3 chuy\u1EC3n lo\u1EA1i CPT: ${DENGUE_COLLOID_METADATA[cType].shortName}`);
          }
        });
      });
      const colloidCopyBtns = container.querySelectorAll(".cdss-btn-copy-colloid-row");
      colloidCopyBtns.forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const target = btn;
          const rowIdx = parseInt(target.getAttribute("data-row-idx") || "0", 10);
          const row = colloidPlan.rows[rowIdx];
          if (row && row.emrOrderText) {
            this.copyToClipboard(row.emrOrderText, `\u0110\xE3 copy c\xE1ch d\xF9ng C\u1EEF ${row.stepIndex}: "${row.emrOrderText}"`);
            const icon = target.querySelector("i");
            if (icon) {
              icon.className = "fa-solid fa-check text-success";
              target.classList.add("copied");
              setTimeout(() => {
                icon.className = "fa-regular fa-copy";
                target.classList.remove("copied");
              }, 1500);
            }
          }
        });
      });
      const copyColloidAllBtn = container.querySelector("#btn-copy-colloid-emr-all");
      if (copyColloidAllBtn) {
        copyColloidAllBtn.addEventListener("click", () => {
          const allText = colloidPlan.rows.map((r) => r.emrOrderText).filter(Boolean).join("\n");
          this.copyToClipboard(allText, `\u0110\xE3 copy to\xE0n b\u1ED9 ${colloidPlan.rows.length} c\u1EEF y l\u1EC7nh CPT v\xE0o EMR!`);
          const icon = copyColloidAllBtn.querySelector("i");
          if (icon) {
            icon.className = "fa-solid fa-check text-success";
            copyColloidAllBtn.classList.add("copied");
            setTimeout(() => {
              icon.className = "fa-regular fa-copy";
              copyColloidAllBtn.classList.remove("copied");
            }, 1500);
          }
        });
      }
      const printColloidBtn = container.querySelector("#btn-print-colloid-table");
      if (printColloidBtn) {
        printColloidBtn.addEventListener("click", () => {
          this.openPrintModal("colloid");
        });
      }
      const cbList = container.querySelectorAll(".cdss-de-esc-cb");
      const updateVerdict = () => {
        const checkedCount = Object.values(this.deEscalationChecked).filter(Boolean).length;
        const totalCount = DENGUE_DE_ESCALATION_CHECKLIST.length;
        const verdictEl = container.querySelector("#de-escalation-verdict");
        if (verdictEl) {
          if (checkedCount >= 5) {
            verdictEl.innerHTML = `
            <div style="background:rgba(16, 185, 129, 0.1); border:1.5px solid var(--cdss-success); border-radius:8px; padding:0.75rem 1rem; display:flex; align-items:center; gap:0.6rem;">
              <i class="fa-solid fa-circle-check text-success" style="font-size:1.25rem;"></i>
              <div>
                <strong style="color:var(--cdss-success); font-size:0.88rem;">\u0110\xC3 \u0110\u1EA0T ${checkedCount}/${totalCount} TI\xCAU CHU\u1EA8N DE-ESCALATION (Q\u0110 3848)</strong>
                <div style="font-size:0.76rem; color:var(--cdss-text);">B\u1EC7nh nh\xE2n ra s\u1ED1c \u1ED5n \u0111\u1ECBnh (PI/CRT, HA, n\u01B0\u1EDBc ti\u1EC3u, Hct, Lactat \u0111\u1EA1t). \u0110\u1EE7 \u0111i\u1EC1u ki\u1EC7n gi\u1EA3m b\u1EADc CPT ho\u1EB7c chuy\u1EC3n sang \u0111i\u1EC7n gi\u1EA3i (${plan.fluidInfo?.name}).</div>
              </div>
            </div>
          `;
          } else {
            verdictEl.innerHTML = `
            <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; padding:0.6rem 0.85rem; font-size:0.76rem; color:var(--cdss-text-muted);">
              \u0110\xE3 \u0111\u1EA1t <strong>${checkedCount}/${totalCount}</strong> ti\xEAu chu\u1EA9n. Ti\u1EBFp t\u1EE5c duy tr\xEC ph\xE1c \u0111\u1ED3 CPT hi\u1EC7n t\u1EA1i v\xE0 \u0111\xE1nh gi\xE1 l\u1EA1i l\xE2m s\xE0ng, PI/CRT, Hct sau 1 gi\u1EDD.
            </div>
          `;
          }
        }
      };
      cbList.forEach((cb) => {
        cb.addEventListener("change", (e) => {
          const target = e.target;
          const idx = parseInt(target.getAttribute("data-crit-idx") || "0", 10);
          this.deEscalationChecked[idx] = target.checked;
          const label = target.closest("label");
          if (label) {
            label.style.borderColor = target.checked ? "var(--cdss-success)" : "var(--cdss-border-subtle)";
          }
          updateVerdict();
        });
      });
      const btnCheckAll = container.querySelector("#btn-check-all-de-escalation");
      if (btnCheckAll) {
        btnCheckAll.addEventListener("click", () => {
          DENGUE_DE_ESCALATION_CHECKLIST.forEach((_, idx) => {
            this.deEscalationChecked[idx] = true;
          });
          cbList.forEach((cb) => {
            cb.checked = true;
            const label = cb.closest("label");
            if (label) label.style.borderColor = "var(--cdss-success)";
          });
          updateVerdict();
          this.showToast("\u0110\xE3 \u0111\xE1nh d\u1EA5u \u0111\u1EA1t 7/7 ti\xEAu chu\u1EA9n chuy\u1EC3n \u0111i\u1EC7n gi\u1EA3i!");
        });
      }
      updateVerdict();
    }
    // STAGE 3: HỒI SỨC SỐC TRƠ & BIẾN CHỨNG NẶNG (GỘP GỌN 4 PHÂN HỆ KHÔNG TRÙNG LẶP — QĐ 3848/2026)
    renderStageIcuView(container, plan) {
      const isBleedingAlert = plan.patient.massiveBleeding || plan.patient.clinicalResponse === "refractory_bleeding";
      const isLiverAlert = (plan.patient.liverEnzymesAST_ALT || 0) >= 400 || plan.patient.clinicalResponse === "liver_failure";
      const isOverloadAlert = plan.patient.clinicalResponse === "fluid_overload" || plan.pocusInterpretation.status === "distended" || plan.patient.cvpValue !== void 0 && plan.patient.cvpValue > 15;
      container.innerHTML = `
      <div class="cdss-subnav-bar">
        <div class="cdss-subnav-segment cdss-subnav-segment--wrap" role="tablist" aria-label="Ph\xE2n h\u1EC7 h\u1ED3i s\u1EE9c ICU">
          <button type="button" class="cdss-subnav-btn ${this.activeIcuSubTab === "hemodynamics" ? "active" : ""}" data-icu-sub="hemodynamics" role="tab">
            <i class="fa-solid fa-heart-pulse" aria-hidden="true"></i>
            <span>1. Huy\u1EBFt \u0111\u1ED9ng \xB7 CVP/POCUS &amp; V\u1EADn m\u1EA1ch</span>
          </button>
          <button type="button" class="cdss-subnav-btn ${this.activeIcuSubTab === "bleeding" ? "active" : ""} ${isBleedingAlert ? "is-attention" : ""}" data-icu-sub="bleeding" role="tab">
            <i class="fa-solid fa-droplet" aria-hidden="true"></i>
            <span>2. Xu\u1EA5t huy\u1EBFt n\u1EB7ng &amp; M\xE1u (PL 12)</span>
            ${isBleedingAlert ? '<span class="cdss-inline-flag is-danger">C\u1EA5p c\u1EE9u</span>' : ""}
          </button>
          <button type="button" class="cdss-subnav-btn ${this.activeIcuSubTab === "metabolic_liver" ? "active" : ""} ${isLiverAlert ? "is-attention" : ""}" data-icu-sub="metabolic_liver" role="tab">
            <i class="fa-solid fa-kit-medical" aria-hidden="true"></i>
            <span>3. ABCD, H\u1EA1 Na\u207A, Suy Gan (NAC) &amp; Th\u1EADn</span>
            ${isLiverAlert ? '<span class="cdss-inline-flag is-warn">Gan</span>' : ""}
          </button>
          <button type="button" class="cdss-subnav-btn ${this.activeIcuSubTab === "resp_organs" ? "active" : ""} ${isOverloadAlert ? "is-attention" : ""}" data-icu-sub="resp_organs" role="tab">
            <i class="fa-solid fa-lungs" aria-hidden="true"></i>
            <span>4. H\xF4 h\u1EA5p, Qu\xE1 t\u1EA3i, N\xE3o, Tim &amp; HLH</span>
            ${isOverloadAlert ? '<span class="cdss-inline-flag is-warn">Qu\xE1 t\u1EA3i</span>' : ""}
          </button>
        </div>

        <button type="button" class="cdss-mini-link" id="btn-icu-jump-colloid" title="M\u1EDF nhanh b\u1EA3ng gi\u1EA3m b\u1EADc Cao ph\xE2n t\u1EED WHO 2025">
          <i class="fa-solid fa-flask-vial" aria-hidden="true"></i> B\u1EA3ng Cao ph\xE2n t\u1EED (G\u0110 2)
        </button>
      </div>

      <div id="cdss-stage-icu-body"></div>
    `;
      const bodyEl = container.querySelector("#cdss-stage-icu-body");
      if (bodyEl) {
        this.renderIcuSubTabContent(bodyEl, plan);
      }
      container.querySelectorAll("[data-icu-sub]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const sub = e.currentTarget.getAttribute("data-icu-sub");
          if (sub && sub !== this.activeIcuSubTab) {
            this.activeIcuSubTab = sub;
            this.renderStageIcuView(container, plan);
          }
        });
      });
      const jumpColloid = container.querySelector("#btn-icu-jump-colloid");
      if (jumpColloid) {
        jumpColloid.addEventListener("click", () => {
          this.activeWorkspaceMode = "stage_fluids";
          this.activeFluidSubMode = "colloid";
          this.updateWorkspaceModeSwitcher(plan);
          this.renderWorkspaceContent();
        });
      }
    }
    renderIcuSubTabContent(body, plan) {
      const effectiveWeight = plan.weightResult.adjustedWeightKg;
      const currentAlbumin = plan.patient.serumAlbuminGDl || 2;
      const albuminCalc = calculateAlbuminDose(effectiveWeight, currentAlbumin, 3.5, plan.patient.ageYears);
      const isAdult = plan.ageGroup === "adult";
      switch (this.activeIcuSubTab) {
        case "hemodynamics": {
          this.renderVasopressorsView(body, plan);
          break;
        }
        case "bleeding": {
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
                      <th style="width: 24%;">Ch\u1EBF Ph\u1EA9m M\xE1u / Thu\u1ED1c</th>
                      <th style="width: 24%;">Li\u1EC1u T\xEDnh Ra (${effectiveWeight} kg)</th>
                      <th style="width: 29%;">Ch\u1EC9 \u0110\u1ECBnh &amp; Ng\u01B0\u1EE1ng Truy\u1EC1n (Q\u0110 3848)</th>
                      <th style="width: 23%;">L\u01B0u \xDD An To\xE0n</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${products.map((p) => `
                      <tr>
                        <td>
                          <div style="font-weight:700; color:var(--cdss-text);">${p.productName}</div>
                          <div style="font-size:0.72rem; color:var(--cdss-text-muted);">${p.doseFormula}</div>
                        </td>
                        <td>
                          <span class="cdss-dose-badge ${p.thresholdMet ? "cdss-dose-badge--danger" : ""}">${p.calculatedDose}</span>
                        </td>
                        <td style="font-size:0.76rem;">${p.indication}</td>
                        <td style="font-size:0.74rem; color:var(--cdss-text-muted);">${p.precautions}</td>
                      </tr>
                    `).join("")}
                  </tbody>
                </table>
              </div>

              <div class="cdss-flat-note" style="margin:0.9rem 0;">
                <strong style="color:var(--cdss-danger);"><i class="fa-solid fa-stethoscope"></i> L\u01B0u \u0111\u1ED3 x\u1EED tr\xED XHTH tr\xEAn n\u1EB7ng (Ph\u1EE5 l\u1EE5c 12 &amp; M\u1EE5c 4.1.3):</strong>
                <ul style="margin:0.35rem 0 0 1.2rem; padding:0; font-size:0.78rem; line-height:1.5;">
                  ${bloodScen.keyOrders.map((o) => `<li>${o}</li>`).join("")}
                </ul>
              </div>

              <div class="cdss-albumin-calc-card">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem; flex-wrap:wrap; gap:6px;">
                  <div style="font-size:0.88rem; font-weight:800; color:var(--cdss-primary);">
                    <i class="fa-solid fa-flask-vial"></i> T\xEDnh Li\u1EC1u B\xF9 Albumin (M\u1EE5c 3.4.1 &amp; 3.4.2 \u2014 Q\u0110 3848)
                  </div>
                  <span class="cdss-brand-badge">${isAdult ? "Ng\u01B0\u1EDDi l\u1EDBn: 1 g/kg (4\u20136h)" : "Tr\u1EBB em: Albumin 10% (Kh\xF4ng ph\u1ED1i h\u1EE3p CPT)"}</span>
                </div>
                <div style="font-size:0.78rem; color:var(--cdss-text); margin-bottom:0.6rem;">
                  ${albuminCalc.indicationNotes}
                </div>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:0.6rem; background:var(--cdss-surface); border-radius:6px; padding:0.65rem; border:1px solid var(--cdss-border);">
                  <div>
                    <div style="font-size:0.72rem; color:var(--cdss-text-muted);">Li\u1EC1u Albumin nguy\xEAn ch\u1EA5t (Alb ${currentAlbumin} g/dL)</div>
                    <strong style="font-size:1.05rem; color:var(--cdss-primary); font-family:var(--cdss-font-mono);">${albuminCalc.albuminGrams} g</strong>
                    <div style="font-size:0.7rem; color:var(--cdss-text-muted);">C\u1EA7n ${albuminCalc.vials20Percent50ml} l\u1ECD Albumin 20% 50ml</div>
                  </div>
                  <div>
                    <div style="font-size:0.72rem; color:var(--cdss-text-muted);">C\xE1ch pha Albumin 10% chu\u1EA9n BYT</div>
                    <div style="font-size:0.76rem; font-weight:600;">${albuminCalc.preparation10Percent}</div>
                  </div>
                  <div>
                    <div style="font-size:0.72rem; color:var(--cdss-text-muted);">T\u1ED1c \u0111\u1ED9 truy\u1EC1n khuy\u1EBFn c\xE1o</div>
                    <div style="font-size:0.76rem; font-weight:700; color:var(--cdss-primary);">${albuminCalc.infusionRateMlH}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
          break;
        }
        case "metabolic_liver": {
          const abcs = plan.abcsChecklist;
          const nac = plan.nacProtocol;
          const liverScen = DENGUE_REFRACTORY_SCENARIOS.acute_liver_failure;
          const akiScen = DENGUE_REFRACTORY_SCENARIOS.aki_crrt;
          body.innerHTML = `
          <!-- KH\u1ED0I 1: G\xD3I ABCD + H\u1EA0 NATRI M\xC1U (M\u1EE4C 4.4) -->
          <section class="cdss-card" style="margin-top:0; margin-bottom:1rem;">
            <div class="cdss-card-header">
              <div>
                <h2 class="cdss-card-title">
                  <i class="fa-solid fa-kit-medical text-primary"></i> G\xF3i \u0110i\u1EC1u Tr\u1ECB ABCD &amp; H\u1EA1 Natri M\xE1u (${abcs.protocolLabel || (isAdult ? "Ng\u01B0\u1EDDi l\u1EDBn" : "Tr\u1EBB em")})
                </h2>
                <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
                  T\xE1ch bi\u1EC7t ph\xE1c \u0111\u1ED3 Tr\u1EBB em (4.4.1) v\xE0 Ng\u01B0\u1EDDi l\u1EDBn (4.4.2) \u2014 ki\u1EC3m so\xE1t t\u1ED1c \u0111\u1ED9 n\xE2ng Na\u207A ch\u1ED1ng h\u1EE7y myelin th\u1EA9m th\u1EA5u.
                </div>
              </div>
              <span class="cdss-brand-badge">${isAdult ? "M\u1EE5c 4.4.2 \xB7 Ng\u01B0\u1EDDi l\u1EDBn" : "M\u1EE5c 4.4.1 \xB7 Tr\u1EBB em"}</span>
            </div>
            <div style="padding:1rem;">
              <div class="cdss-abcs-grid">
                <div class="cdss-abcs-card cdss-abcs-card--acidosis">
                  <div class="cdss-abcs-card-title"><i class="fa-solid fa-vial-virus text-danger"></i> ${abcs.acidosis.title}</div>
                  <div class="cdss-abcs-criteria">Ng\u01B0\u1EE1ng: ${abcs.acidosis.criteria}</div>
                  <div class="cdss-abcs-action">${abcs.acidosis.action}</div>
                </div>
                <div class="cdss-abcs-card cdss-abcs-card--bleeding">
                  <div class="cdss-abcs-card-title"><i class="fa-solid fa-droplet text-danger"></i> ${abcs.bleeding.title}</div>
                  <div class="cdss-abcs-criteria">Ng\u01B0\u1EE1ng: ${abcs.bleeding.criteria}</div>
                  <div class="cdss-abcs-action">${abcs.bleeding.action}</div>
                </div>
                <div class="cdss-abcs-card cdss-abcs-card--calcium">
                  <div class="cdss-abcs-card-title"><i class="fa-solid fa-bone text-warning"></i> ${abcs.calcium.title}</div>
                  <div class="cdss-abcs-criteria">Ng\u01B0\u1EE1ng: ${abcs.calcium.criteria}</div>
                  <div class="cdss-abcs-action">${abcs.calcium.action}</div>
                </div>
                <div class="cdss-abcs-card cdss-abcs-card--sugar">
                  <div class="cdss-abcs-card-title"><i class="fa-solid fa-cubes-stacked text-success"></i> ${abcs.sugar.title}</div>
                  <div class="cdss-abcs-criteria">Ng\u01B0\u1EE1ng: ${abcs.sugar.criteria}</div>
                  <div class="cdss-abcs-action">${abcs.sugar.action}</div>
                </div>
                ${abcs.hyponatremia ? `
                  <div class="cdss-abcs-card" style="border-left:4px solid #0ea5e9; grid-column: 1 / -1;">
                    <div class="cdss-abcs-card-title"><i class="fa-solid fa-bolt text-info"></i> ${abcs.hyponatremia.title}</div>
                    <div class="cdss-abcs-criteria">Ng\u01B0\u1EE1ng: ${abcs.hyponatremia.criteria}</div>
                    <div class="cdss-abcs-action">${abcs.hyponatremia.action}</div>
                  </div>
                ` : ""}
              </div>
            </div>
          </section>

          <!-- KH\u1ED0I 2: T\u1ED4N TH\u01AF\u01A0NG GAN N\u1EB6NG / SUY GAN C\u1EA4P \u2014 NAC 3 M\u1ED0C (M\u1EE4C 4.6) -->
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
                  <i class="fa-solid fa-ban"></i> TR\xC1NH RINGER LACTATE &amp; PARACETAMOL \u2014 H\u1EA0N CH\u1EBE D\u1ECACH 2/3\u20133/4 NHU C\u1EA6U
                </div>
                <div style="font-size:0.77rem; line-height:1.48; color:var(--cdss-text);">
                  Ch\u1ECDn <strong>NaCl 0,9%, Ringer Acetate ho\u1EB7c Dextrosaline</strong>; h\u1EA1n ch\u1EBF CPT, \u01B0u ti\xEAn <strong>Albumin 5\u201310%</strong>. Ph\u1ED1i h\u1EE3p Vitamin K1 1 mg/kg/ng\xE0y (t\u1ED1i \u0111a 10 mg/ng\xE0y \xD7 3 ng\xE0y), FFP, Lactulose, Rifaximin, CVVHDF ho\u1EB7c HV-TPE khi suy \u0111a t\u1EA1ng.
                </div>
              </div>

              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:0.45rem;">
                <strong style="font-size:0.83rem; color:var(--cdss-text);">Ph\xE1c \u0110\u1ED3 N-Acetylcysteine (NAC) T\u0129nh M\u1EA1ch 3 M\u1ED1c C\xE2n N\u1EB7ng (M\u1EE5c 4.6.3)</strong>
                <span class="cdss-brand-badge">${nac.weightTierLabel || `${effectiveWeight} kg`}</span>
              </div>

              <div class="cdss-table-scroll">
                <table class="cdss-ref-table">
                  <thead>
                    <tr>
                      <th style="width: 24%;">Giai \u0110o\u1EA1n</th>
                      <th style="width: 16%;">Li\u1EC1u mg/kg</th>
                      <th style="width: 22%;">T\u1ED5ng L\u01B0\u1EE3ng (${effectiveWeight} kg)</th>
                      <th style="width: 38%;">Dung M\xF4i &amp; T\u1ED1c \u0110\u1ED9 B\u01A1m Ti\xEAm</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${nac.phases.map((p) => `
                      <tr>
                        <td><strong>${p.phaseName}</strong></td>
                        <td><span class="cdss-dose-badge">${p.doseMgKg} mg/kg</span></td>
                        <td><strong style="font-family:var(--cdss-font-mono);">${p.totalMg.toLocaleString("vi-VN")} mg</strong></td>
                        <td style="font-size:0.77rem;">
                          <div>${p.diluent}</div>
                          <div style="color:var(--cdss-primary); font-weight:700;">T\u1ED1c \u0111\u1ED9: ${p.pumpRateMlH}</div>
                        </td>
                      </tr>
                    `).join("")}
                  </tbody>
                </table>
              </div>

              <ul style="margin:0.7rem 0 0 1.15rem; padding:0; font-size:0.76rem; line-height:1.5; color:var(--cdss-text-muted);">
                ${nac.precautions.map((pr) => `<li>${pr}</li>`).join("")}
              </ul>
            </div>
          </section>

          <!-- KH\u1ED0I 3: T\u1ED4N TH\u01AF\u01A0NG TH\u1EACN C\u1EA4P (KDIGO 2012) & L\u1ECCC M\xC1U LI\xCAN T\u1EE4C CRRT (M\u1EE4C 4.7) -->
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
                ${akiScen.keyOrders.map((o) => `<li>${o}</li>`).join("")}
              </ul>
              <div style="font-size:0.74rem; color:var(--cdss-text-muted); border-top:1px dashed var(--cdss-border); padding-top:0.45rem;">
                <strong>L\u01B0u \xFD l\xE2m s\xE0ng:</strong> ${akiScen.precautions}
              </div>
            </div>
          </section>
        `;
          break;
        }
        case "resp_organs": {
          const overScen = DENGUE_REFRACTORY_SCENARIOS.fluid_overload;
          const neuroScen = DENGUE_REFRACTORY_SCENARIOS.encephalopathy_icp;
          const myoScen = DENGUE_REFRACTORY_SCENARIOS.myocarditis;
          const hlhScen = DENGUE_REFRACTORY_SCENARIOS.hlh_shis;
          const furoDose = Math.round(0.75 * effectiveWeight * 10) / 10;
          const diazepamDose = Math.min(10, Math.round(0.2 * effectiveWeight * 10) / 10);
          const nacl3Dose = Math.round(4 * effectiveWeight);
          const mannitolGram = Math.round(0.5 * effectiveWeight * 10) / 10;
          const mannitol20Ml = Math.round(mannitolGram * 5);
          const renderOrganCard = (scen, icon, accentColor) => `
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
                ${scen.keyOrders.map((o) => `<li>${o}</li>`).join("")}
              </ul>
              <div style="font-size:0.74rem; color:var(--cdss-text-muted); border-top:1px dashed var(--cdss-border); padding-top:0.4rem;">
                <strong>L\u01B0u \xFD l\xE2m s\xE0ng:</strong> ${scen.precautions}
              </div>
            </div>
          </section>
        `;
          body.innerHTML = `
          <!-- KH\u1ED0I 1: SUY H\xD4 H\u1EA4P & QU\xC1 T\u1EA2I D\u1ECACH (M\u1EE4C 4.2 & 4.3) -->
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
                  <i class="fa-solid fa-stop-circle"></i> NG\u01AFNG NGAY D\u1ECACH TRUY\u1EC0N KHI PH\xD9 PH\u1ED4I \u2014 AN TH\u1EA6N NKQ \u01AFU TI\xCAN KETAMIN!
                </div>
                <div style="font-size:0.78rem; line-height:1.52; color:var(--cdss-text);">
                  &bull; <strong>H\xF4 h\u1EA5p:</strong> N\u1EB1m \u0111\u1EA7u cao &rarr; Th\u1EDF oxy &rarr; <strong>NCPAP</strong> (4\u20136 cmH\u2082O, FiO\u2082 40\u201360%, t\u0103ng d\u1EA7n \u0111\u1EBFn 8\u201310 cmH\u2082O) ho\u1EB7c <strong>HFNC</strong> (tr\u1EBB l\u1EDBn/ng\u01B0\u1EDDi l\u1EDBn). Khi \u0111\u1EB7t NKQ th\u1EDF m\xE1y: <strong>\u01B0u ti\xEAn Ketamin TM</strong> (tr\xE1nh Midazolam/Diazepam/Morphin g\xE2y t\u1EE5t HA).<br>
                  &bull; <strong>Thu\u1ED1c ph\xF9 ph\u1ED5i:</strong> <strong>Dobutamin 5\u201310 \xB5g/kg/ph\xFAt</strong> + <strong>Furosemid 0,5\u20131 mg/kg TM ch\u1EADm</strong> (BN ${effectiveWeight} kg &asymp; <strong>${furoDose} mg</strong> TM, l\u1EB7p sau 1h khi HA cho ph\xE9p).<br>
                  &bull; <strong>Ch\u1ECDc h\xFAt gi\u1EA3i \xE1p (sau \u0111i\u1EC1u ch\u1EC9nh RL\u0110M):</strong> M\xE0ng b\u1EE5ng khi th\u1EA5t b\u1EA1i NCPAP + \xE1p l\u1EF1c b\xE0ng quang <strong>&gt; 27 cmH\u2082O</strong> (&asymp; 20 mmHg) ho\u1EB7c th\u1EDF m\xE1y <strong>&gt; 34 cmH\u2082O</strong> (&asymp; 25 mmHg) k\xE8m APP &lt; 60 mmHg. Ch\u1ECDc h\xFAt m\xE0ng ph\u1ED5i khi m\u1EDD &gt; 1/2 ph\u1EBF tr\u01B0\u1EDDng g\xE2y ch\xE8n \xE9p (<strong>kh\xF4ng \u0111\u1EB7t d\u1EABn l\u01B0u m\xE0ng ph\u1ED5i</strong>).
                </div>
              </div>
            </div>
          </section>

          <!-- KH\u1ED0I 2: T\u1ED4N TH\u01AF\u01A0NG TH\u1EA6N KINH & T\u0102NG \xC1P L\u1EF0C N\u1ED8I S\u1ECC (M\u1EE4C 4.8) -->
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
                  <div style="font-size:0.68rem; color:var(--cdss-text-muted); text-transform:uppercase;">Ch\u1ED1ng co gi\u1EADt (M\u1EE5c 4.8.3)</div>
                  <strong style="font-family:var(--cdss-font-mono);">Diazepam ${diazepamDose} mg TM ch\u1EADm</strong>
                  <div style="font-size:0.72rem; color:var(--cdss-text-muted); margin-top:2px;">L\u1EB7p sau 10p (t\u1ED1i \u0111a 3 li\u1EC1u) &rarr; Th\u1EA5t b\u1EA1i: Phenobarbital 10\u201320 mg/kg (NL 200\u2013400 mg) TTM 15\u201330p</div>
                </div>
                <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:6px; padding:0.6rem 0.75rem;">
                  <div style="font-size:0.68rem; color:var(--cdss-text-muted); text-transform:uppercase;">Ch\u1ED1ng ph\xF9 n\xE3o / T\u0103ng ALNS</div>
                  <strong style="font-family:var(--cdss-font-mono);">Mannitol 20%: ${mannitol20Ml} ml (${mannitolGram}g)</strong>
                  <div style="font-size:0.72rem; color:var(--cdss-text-muted); margin-top:2px;">TTM 30p m\u1ED7i 6\u20138h; xen k\u1EBD NaCl 3% <strong>${nacl3Dose} ml</strong> (4 ml/kg/30p). D\u1ECBch = 3/4 NCCB.</div>
                </div>
                <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:6px; padding:0.6rem 0.75rem;">
                  <div style="font-size:0.68rem; color:var(--cdss-text-muted); text-transform:uppercase;">NKQ &amp; Ngo\u1EA1i th\u1EA7n kinh</div>
                  <strong style="font-family:var(--cdss-font-mono);">GCS &le; 8 &rarr; NKQ (PaCO\u2082 35\u201340)</strong>
                  <div style="font-size:0.72rem; color:var(--cdss-text-muted); margin-top:2px;">Tr\u01B0\u1EDBc m\u1ED5 l\u1EA5y m\xE1u t\u1EE5 n\u1ED9i s\u1ECD: \u0111\u1EA1t <strong>Ti\u1EC3u c\u1EA7u &ge; 100 G/L</strong> &amp; <strong>INR &le; 1,5\u20131,7</strong>.</div>
                </div>
              </div>
              <div style="color:var(--cdss-text-muted); font-size:0.75rem;"><strong>L\u01B0u \xFD:</strong> ${neuroScen.precautions}</div>
            </div>
          </section>

          <!-- KH\u1ED0I 3 & 4: VI\xCAM C\u01A0 TIM (M\u1EE4C 4.5) & HLH / T\u0102NG VI\xCAM N\u1EB6NG (M\u1EE4C 4.9) -->
          ${renderOrganCard(myoScen, "fa-solid fa-heart-crack", "#dc2626")}
          ${renderOrganCard(hlhScen, "fa-solid fa-fire-flame-curved", "#7c3aed")}
        `;
          break;
        }
      }
    }
    // VIEW 4: THUỐC VẬN MẠCH & LƯU ĐỒ HUYẾT ĐỘNG CVP / POCUS 3 NHÁNH (PHỤ LỤC 8, 9, 10 — QĐ 3848/2026)
    renderVasopressorsView(container, plan) {
      const effectiveWeight = plan.weightResult.adjustedWeightKg;
      const isAdult = plan.patient.ageYears >= 16;
      const {
        vasopressorDopamin: d,
        vasopressorNoradrenalin: n,
        vasopressorDobutamin: dob,
        vasopressorAdrenalin: adr
      } = plan;
      const activeCvpTier = this.currentHemodynamic.cvpTier ?? (this.currentHemodynamic.cvpLevel === "high" ? "high" : "mid");
      this.currentHemodynamic.cvpTier = activeCvpTier;
      this.currentHemodynamic.cvpLevel = activeCvpTier === "high" ? "high" : "low_normal";
      const decision = evaluateVasopressorAlgorithm(
        this.currentHemodynamic,
        effectiveWeight,
        plan.patient.ageYears
      );
      plan.vasopressorDecision = decision;
      const cptTestMl = Math.round(5 * effectiveWeight);
      const cptTestPumpRate = Math.round(10 * effectiveWeight);
      const curDrug = this.interactiveDrugName;
      const isNoraOrAdr = curDrug.toLowerCase().includes("noradrenalin") || curDrug.toLowerCase().includes("adrenalin");
      const calcRecipeTotalMg = isNoraOrAdr ? Math.round(0.3 * effectiveWeight * 100) / 100 : Math.round(3 * effectiveWeight * 10) / 10;
      const calcEquivText = isNoraOrAdr ? "1 ml/gi\u1EDD = 0,1 \xB5g/kg/ph\xFAt" : "1 ml/gi\u1EDD = 1 \xB5g/kg/ph\xFAt";
      const standardDoseGuide = curDrug.toLowerCase().includes("adrenalin") && !curDrug.toLowerCase().includes("noradrenalin") ? "0,05 \u2013 1,0 \xB5g/kg/p (Q\u0110 3848)" : curDrug.toLowerCase().includes("noradrenalin") ? isAdult ? "0,05 \u2013 2,0 \xB5g/kg/p (Ng\u01B0\u1EDDi l\u1EDBn \u2014 Q\u0110 3848)" : "0,05 \u2013 1,0 \xB5g/kg/p (Tr\u1EBB em \u2014 Q\u0110 3848)" : curDrug.toLowerCase().includes("dobutamin") ? "5 \u2013 10 \xB5g/kg/p (Ph\xF9 ph\u1ED5i / Gi\u1EA3m co b\xF3p)" : "5 \u2013 10 \xB5g/kg/p (Tham kh\u1EA3o)";
      container.innerHTML = `
      <!-- KH\u1ED0I 1: L\u01AFU \u0110\u1ED2 CH\u1ECCN THU\u1ED0C V\u1EACN M\u1EA0CH THEO CVP 3 NH\xC1NH & POCUS (PH\u1EE4 L\u1EE4C 8, 9, 10 \u2014 Q\u0110 3848/2026) -->
      <section class="cdss-card" style="margin-top:0; margin-bottom:1.25rem;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-diagram-project text-primary"></i> L\u01B0u \u0110\u1ED3 V\u1EADn M\u1EA1ch &amp; Inotrope Theo CVP 3 Nh\xE1nh / Si\xEAu \xC2m POCUS IVC
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              Ph\xE2n t\u1EA7ng CVP (&lt;10 / 10\u201315 / &gt;15 cmH\u2082O) ho\u1EB7c POCUS IVC, Co b\xF3p c\u01A1 tim v\xE0 Tr\u01B0\u01A1ng l\u1EF1c m\u1EA1ch \u2014 Ph\u1EE5 l\u1EE5c 8, 9, 10 &amp; M\u1EE5c 3.4 (Q\u0110 3848/Q\u0110-BYT 2026)
            </div>
          </div>
          <span class="cdss-brand-badge">PL 8, 9, 10 &bull; Q\u0110 3848</span>
        </div>

        <div style="padding:1rem;">
          <!-- B\u1ED8 CH\u1ECCN 4 TR\u1EE4C HUY\u1EBET \u0110\u1ED8NG H\u1ECCC -->
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(225px, 1fr)); gap:0.75rem; margin-bottom:1rem;">
            <!-- 1. M\u1EE9c CVP / POCUS IVC 3 Nh\xE1nh -->
            <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; padding:0.65rem 0.8rem;">
              <div style="font-size:0.72rem; font-weight:800; text-transform:uppercase; color:var(--cdss-text-muted); margin-bottom:0.4rem;">
                <i class="fa-solid fa-gauge-high text-primary"></i> 1. CVP / Si\xEAu \xC2m POCUS IVC:
              </div>
              <div style="display:flex; flex-direction:column; gap:0.35rem;">
                <button type="button" class="cdss-segmented-btn ${activeCvpTier === "low" ? "active" : ""}" data-hemo-prop="cvpTier" data-hemo-val="low" style="font-size:0.74rem; text-align:left; padding:0.38rem 0.6rem;">
                  <strong>CVP &lt; 10 cmH\u2082O</strong> / IVC x\u1EB9p &gt;50% (Thi\u1EBFu d\u1ECBch r\xF5)
                </button>
                <button type="button" class="cdss-segmented-btn ${activeCvpTier === "mid" ? "active" : ""}" data-hemo-prop="cvpTier" data-hemo-val="mid" style="font-size:0.74rem; text-align:left; padding:0.38rem 0.6rem;">
                  <strong>CVP 10\u201315 cmH\u2082O</strong> / Nghi thi\u1EBFu d\u1ECBch &rarr; PLR / Test CPT
                </button>
                <button type="button" class="cdss-segmented-btn ${activeCvpTier === "high" ? "active" : ""}" data-hemo-prop="cvpTier" data-hemo-val="high" style="font-size:0.74rem; text-align:left; padding:0.38rem 0.6rem;">
                  <strong>CVP &gt; 15 cmH\u2082O</strong> / IVC c\u0103ng &lt;20% (V\u1EADn m\u1EA1ch / Ng\u01B0ng d\u1ECBch)
                </button>
              </div>
            </div>

            <!-- 2. S\u1EE9c co b\xF3p c\u01A1 tim -->
            <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; padding:0.65rem 0.8rem;">
              <div style="font-size:0.72rem; font-weight:800; text-transform:uppercase; color:var(--cdss-text-muted); margin-bottom:0.4rem;">
                <i class="fa-solid fa-heart-pulse text-danger"></i> 2. Co B\xF3p C\u01A1 Tim (POCUS Tim):
              </div>
              <div style="display:flex; flex-direction:column; gap:0.35rem;">
                <button type="button" class="cdss-segmented-btn ${this.currentHemodynamic.cardiacContractility === "normal" ? "active" : ""}" data-hemo-prop="cardiacContractility" data-hemo-val="normal" style="font-size:0.74rem; text-align:left; padding:0.38rem 0.6rem;">
                  <strong>B\xECnh th\u01B0\u1EDDng / T\u0103ng \u0111\u1ED9ng</strong>
                </button>
                <button type="button" class="cdss-segmented-btn ${this.currentHemodynamic.cardiacContractility === "reduced" ? "active" : ""}" data-hemo-prop="cardiacContractility" data-hemo-val="reduced" style="font-size:0.74rem; text-align:left; padding:0.38rem 0.6rem;">
                  <strong>Gi\u1EA3m co b\xF3p</strong> (Vi\xEAm c\u01A1 tim / S\u1ED1c tim / EF &lt; 30%)
                </button>
              </div>
            </div>

            <!-- 3. Tr\u01B0\u01A1ng l\u1EF1c m\u1EA1ch & Huy\u1EBFt \xE1p -->
            <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; padding:0.65rem 0.8rem;">
              <div style="font-size:0.72rem; font-weight:800; text-transform:uppercase; color:var(--cdss-text-muted); margin-bottom:0.4rem;">
                <i class="fa-solid fa-bolt text-warning"></i> 3. Tr\u01B0\u01A1ng L\u1EF1c M\u1EA1ch &amp; HA:
              </div>
              <div style="display:flex; flex-direction:column; gap:0.35rem;">
                <button type="button" class="cdss-segmented-btn ${this.currentHemodynamic.vascularTone === "normal" ? "active" : ""}" data-hemo-prop="vascularTone" data-hemo-val="normal" style="font-size:0.74rem; text-align:left; padding:0.38rem 0.6rem;">
                  <strong>S\u1ED1c l\u1EA1nh / Co m\u1EA1ch</strong> (\u01AFu ti\xEAn Adrenalin)
                </button>
                <button type="button" class="cdss-segmented-btn ${this.currentHemodynamic.vascularTone === "low_warm_shock" ? "active" : ""}" data-hemo-prop="vascularTone" data-hemo-val="low_warm_shock" style="font-size:0.74rem; text-align:left; padding:0.38rem 0.6rem;">
                  <strong>Gi\u1EA3m kh\xE1ng l\u1EF1c m\u1EA1ch / S\u1ED1c gi\xE3n m\u1EA1ch</strong> (Noradrenalin)
                </button>
              </div>
            </div>

            <!-- 4. Qu\xE1 t\u1EA3i tu\u1EA7n ho\xE0n -->
            <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; padding:0.65rem 0.8rem;">
              <div style="font-size:0.72rem; font-weight:800; text-transform:uppercase; color:var(--cdss-text-muted); margin-bottom:0.4rem;">
                <i class="fa-solid fa-water text-teal-600"></i> 4. Qu\xE1 T\u1EA3i / Ph\xF9 Ph\u1ED5i C\u1EA5p:
              </div>
              <div style="display:flex; flex-direction:column; gap:0.35rem;">
                <button type="button" class="cdss-segmented-btn ${!this.currentHemodynamic.isOverloaded ? "active" : ""}" data-hemo-prop="isOverloaded" data-hemo-val="false" style="font-size:0.74rem; text-align:left; padding:0.38rem 0.6rem;">
                  <strong>Kh\xF4ng ph\xF9 ph\u1ED5i / Kh\xF4ng qu\xE1 t\u1EA3i</strong>
                </button>
                <button type="button" class="cdss-segmented-btn ${this.currentHemodynamic.isOverloaded ? "active" : ""}" data-hemo-prop="isOverloaded" data-hemo-val="true" style="font-size:0.74rem; text-align:left; padding:0.38rem 0.6rem;">
                  <strong>C\xF3 qu\xE1 t\u1EA3i / Ph\xF9 ph\u1ED5i c\u1EA5p</strong> (&ge; 3 B-line / Ran \u1EA9m)
                </button>
              </div>
            </div>
          </div>

          <!-- K\u1EBET QU\u1EA2 CH\u1EC8 \u0110\u1EA0O L\xC2M S\xC0NG THEO THU\u1EACT TO\xC1N Q\u0110 3848/2026 -->
          <div style="background:var(--cdss-surface-alt); border:1.5px solid var(--cdss-primary); border-radius:10px; padding:1rem;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:0.75rem; flex-wrap:wrap; gap:8px;">
              <div>
                <span style="font-size:0.7rem; font-weight:800; text-transform:uppercase; color:var(--cdss-primary); letter-spacing:0.5px;">
                  Ch\u1EC9 \u0110\u1ECBnh V\u1EADn M\u1EA1ch &amp; X\u1EED Tr\xED Khuy\u1EBFn C\xE1o (Q\u0110 3848/Q\u0110-BYT 2026):
                </span>
                <div style="font-size:1.12rem; font-weight:800; color:var(--cdss-text); margin-top:2px;">
                  ${decision.primaryDrug}
                </div>
              </div>
              <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
                <span class="cdss-dose-badge cdss-dose-badge--danger" style="font-size:0.8rem;">Li\u1EC1u: ${decision.primaryDose}</span>
                <span class="cdss-dose-badge" style="font-size:0.8rem; background:rgba(13,148,136,0.12); color:var(--cdss-primary); border-color:var(--cdss-primary);">
                  B\u01A1m \u0111i\u1EC7n: ${decision.primaryPumpRateMlH}
                </span>
              </div>
            </div>

            <!-- H\xE0nh \u0110\u1ED9ng V\u1EDBi D\u1ECBch Truy\u1EC1n -->
            <div style="background:var(--cdss-surface); border:1px solid var(--cdss-border-subtle); border-radius:6px; padding:0.65rem 0.85rem; margin-bottom:0.65rem;">
              <strong style="color:var(--cdss-danger); font-size:0.82rem;">
                <i class="fa-solid fa-hand-holding-droplet"></i> H\xE0nh \u0111\u1ED9ng d\u1ECBch truy\u1EC1n:
              </strong>
              <span style="font-size:0.8rem; color:var(--cdss-text); margin-left:4px;">
                ${decision.fluidAction}
              </span>
            </div>

            <!-- Thu\u1ED1c Ph\u1ED1i H\u1EE3p / C\u1EE9u Nguy n\u1EBFu c\xF3 -->
            ${decision.secondaryDrug || decision.rescueDrug ? `
              <div style="display:flex; gap:0.75rem; flex-wrap:wrap; margin-bottom:0.65rem; font-size:0.78rem;">
                ${decision.secondaryDrug ? `
                  <div style="background:var(--cdss-surface); border:1px solid var(--cdss-border-subtle); border-radius:6px; padding:0.45rem 0.75rem;">
                    <strong>Ph\u1ED1i h\u1EE3p / Thay th\u1EBF:</strong> <span style="color:var(--cdss-purple); font-weight:700;">${decision.secondaryDrug}</span> ${decision.secondaryDose ? `(${decision.secondaryDose})` : ""}
                  </div>
                ` : ""}
                ${decision.rescueDrug ? `
                  <div style="background:var(--cdss-surface); border:1px solid var(--cdss-danger); border-radius:6px; padding:0.45rem 0.75rem; color:var(--cdss-danger);">
                    <strong>C\u1EE9u nguy:</strong> <span style="font-weight:800;">${decision.rescueDrug}</span>
                  </div>
                ` : ""}
              </div>
            ` : ""}

            <!-- L\xFD lu\u1EADn l\xE2m s\xE0ng & Ch\u1EC9 d\u1EABn theo d\xF5i -->
            <div style="font-size:0.78rem; line-height:1.48; color:var(--cdss-text-muted);">
              <div><strong>L\xFD lu\u1EADn l\xE2m s\xE0ng:</strong> ${decision.clinicalRationale}</div>
              <ul style="margin:0.4rem 0 0 1.2rem; padding:0;">
                ${decision.monitoringDirectives.map((dir) => `<li>${dir}</li>`).join("")}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <!-- KH\u1ED0I 2: NGHI\u1EC6M PH\xC1P N\xC2NG CH\xC2N TH\u1EE4 \u0110\u1ED8NG (PLR) & TEST D\u1ECACH CPT 5 ML/KG / 30 PH\xDAT (M\u1EE4C 3.4.1 & PL 8, 10) -->
      <section class="cdss-card" style="margin-bottom:1.25rem;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-stopwatch text-teal-600"></i> Nghi\u1EC7m Ph\xE1p N\xE2ng Ch\xE2n Th\u1EE5 \u0110\u1ED9ng (PLR) &amp; Test D\u1ECBch CPT 5 ml/kg / 30 Ph\xFAt
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              Ch\u1EC9 \u0111\u1ECBnh khi <strong>CVP 10\u201315 cmH\u2082O</strong> ho\u1EB7c POCUS nghi thi\u1EBFu d\u1ECBch (kh\xF4ng c\xF3 d\u1EA5u qu\xE1 t\u1EA3i) \u0111\u1EC3 \u0111\xE1nh gi\xE1 \u0111\xE1p \u1EE9ng b\xF9 d\u1ECBch \u2014 M\u1EE5c 3.4.1 &amp; PL 8, 10 (Q\u0110 3848/2026)
            </div>
          </div>
          <span class="cdss-brand-badge" style="background:var(--cdss-primary-light); color:var(--cdss-primary); border-color:var(--cdss-primary);">PLR / CPT 5 ml/kg</span>
        </div>

        <div style="padding:1rem;">
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:0.75rem;">
            <div class="cdss-recipe-box">
              <div class="cdss-recipe-row">
                <span class="cdss-recipe-key">C\xE2n n\u1EB7ng t\xEDnh d\u1ECBch (PL 11):</span>
                <strong>${effectiveWeight} kg</strong>
              </div>
              <div class="cdss-recipe-row">
                <span class="cdss-recipe-key">Th\u1EC3 t\xEDch Test CPT (5 ml/kg):</span>
                <strong style="color:var(--cdss-primary); font-size:1.05rem;">${cptTestMl} ml</strong>
              </div>
              <div class="cdss-recipe-row">
                <span class="cdss-recipe-key">Th\u1EDDi gian truy\u1EC1n:</span>
                <span>Ch\xEDnh x\xE1c <strong>30 ph\xFAt</strong></span>
              </div>
              <div class="cdss-recipe-row cdss-recipe-highlight text-primary">
                <span>T\u1ED1c \u0111\u1ED9 c\xE0i m\xE1y:</span>
                <span><strong>${cptTestPumpRate} ml/gi\u1EDD</strong> trong 30 ph\xFAt</span>
              </div>
            </div>

            <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; padding:0.75rem; font-size:0.78rem; line-height:1.5;">
              <strong style="color:var(--cdss-primary); font-size:0.82rem; display:block; margin-bottom:0.35rem;">
                <i class="fa-solid fa-stethoscope"></i> Ti\xEAu Chu\u1EA9n \u0110\xE1nh Gi\xE1 \u0110\xE1p \u1EE8ng B\xF9 D\u1ECBch (Q\u0110 3848/Q\u0110-BYT 2026):
              </strong>
              &bull; <strong>C\xF3 \u0111\xE1p \u1EE9ng b\xF9 d\u1ECBch:</strong> L\xE2m s\xE0ng c\u1EA3i thi\u1EC7n HO\u1EB6C si\xEAu \xE2m <strong>cung l\u01B0\u1EE3ng tim (CO / VTI) t\u0103ng &ge; 10%</strong> HO\u1EB6C ch\u1EC9 s\u1ED1 t\u01B0\u1EDBi m\xE1u ngo\u1EA1i bi\xEAn <strong>PI t\u0103ng &ge; 10%</strong> &rarr; Ng\u01B0\u1EDDi b\u1EC7nh c\xF2n thi\u1EBFu d\u1ECBch, ti\u1EBFp t\u1EE5c b\xF9 d\u1ECBch (CPT ${isAdult ? "10\u201315" : "10\u201320"} ml/kg/h ho\u1EB7c Albumin khi c\xF3 ch\u1EC9 \u0111\u1ECBnh).<br>
              &bull; <strong>Kh\xF4ng \u0111\xE1p \u1EE9ng / C\xF3 d\u1EA5u qu\xE1 t\u1EA3i (CVP &gt; 15 cmH\u2082O / IVC c\u0103ng):</strong> Ng\u01B0ng b\xF9 d\u1ECBch ngay &rarr; D\xF9ng <strong>Dobutamin 5\u201310 \xB5g/kg/p</strong> n\u1EBFu ph\xF9 ph\u1ED5i/gi\u1EA3m co b\xF3p, ho\u1EB7c <strong>Adrenalin / Noradrenalin</strong> n\u1EBFu c\xF2n s\u1ED1c. T\xECm nguy\xEAn nh\xE2n s\u1ED1c kh\xE1c &amp; x\u1EED tr\xED g\xF3i ABCD.
            </div>
          </div>
        </div>
      </section>

      <!-- KH\u1ED0I 3: B\u1ED8 T\xCDNH LI\u1EC0U & T\u1ED0C \u0110\u1ED8 B\u01A0M TI\xCAM \u0110I\u1EC6N 50ML HAI CHI\u1EC0U TH\u1EDCI GIAN TH\u1EF0C -->
      <section class="cdss-card" style="margin-bottom:1.25rem;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-calculator text-primary"></i> B\u1ED9 T\xEDnh Li\u1EC1u &amp; T\u1ED1c \u0110\u1ED9 B\u01A1m Ti\xEAm \u0110i\u1EC7n 50ml Hai Chi\u1EC1u T\u01B0\u01A1ng T\xE1c
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              Nh\u1EADp Li\u1EC1u (\xB5g/kg/ph\xFAt) &rarr; T\u1EF1 t\xEDnh T\u1ED1c \u0111\u1ED9 b\u01A1m (ml/h) HO\u1EB6C Nh\u1EADp T\u1ED1c \u0111\u1ED9 b\u01A1m (ml/h) &rarr; T\u1EF1 t\xEDnh Li\u1EC1u
            </div>
          </div>
          <span class="cdss-brand-badge">Realtime 2-Way</span>
        </div>

        <div style="padding:1rem;">
          <!-- N\xFAt ch\u1ECDn 4 lo\u1EA1i thu\u1ED1c v\u1EADn m\u1EA1ch s\u1EAFp x\u1EBFp theo th\u1EE9 t\u1EF1 \u01B0u ti\xEAn Q\u0110 3848/2026 -->
          <div style="display:flex; gap:0.4rem; flex-wrap:wrap; margin-bottom:1rem;" id="calc-drug-selector">
            ${["Adrenalin", "Noradrenalin", "Dobutamin", "Dopamin"].map((dr) => `
              <button type="button" class="cdss-case-pill ${dr === this.interactiveDrugName ? "active" : ""}" data-calc-drug="${dr}" style="font-size:0.8rem; padding:0.45rem 0.85rem;">
                <i class="fa-solid fa-syringe ${dr.includes("Noradrenalin") || dr.includes("Adrenalin") ? "text-danger" : "text-primary"}"></i>
                <span>${dr}</span>
              </button>
            `).join("")}
          </div>

          <!-- Card c\xF4ng th\u1EE9c pha c\u1EE7a thu\u1ED1c \u0111ang ch\u1ECDn -->
          <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; padding:0.75rem 1rem; margin-bottom:1rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <div>
              <span style="font-size:0.72rem; color:var(--cdss-text-muted); text-transform:uppercase;">C\xF4ng Th\u1EE9c Pha B\u01A1m Ti\xEAm \u0110i\u1EC7n 50ml:</span>
              <div style="font-size:0.95rem; font-weight:800; color:var(--cdss-text); margin-top:2px;">
                ${curDrug}: Pha <strong>${calcRecipeTotalMg} mg</strong> trong Glucose 5% v\u1EEBa \u0111\u1EE7 50 ml
              </div>
            </div>
            <div class="cdss-brand-badge" style="font-size:0.8rem; background:rgba(13,148,136,0.12); color:var(--cdss-primary); border-color:var(--cdss-primary);">
              Quy \u0111\u1ED5i: ${calcEquivText}
            </div>
          </div>

          <!-- B\u1EA3ng 2 input song song + Slider -->
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:1rem; margin-bottom:1rem;">
            <!-- Input 1: Li\u1EC1u (\xB5g/kg/ph\xFAt) -->
            <div style="background:var(--cdss-surface); border:1.5px solid var(--cdss-primary); border-radius:8px; padding:0.85rem;">
              <label class="cdss-form-label" style="font-size:0.78rem; font-weight:800; color:var(--cdss-primary);">
                <i class="fa-solid fa-weight-hanging"></i> Li\u1EC1u Thu\u1ED1c (\xB5g/kg/ph\xFAt):
              </label>
              <div class="cdss-input-group" style="margin-top:4px;">
                <input type="number" id="calc-input-dose" min="0" max="30" step="${isNoraOrAdr ? "0.01" : "0.5"}" value="${this.interactiveDose}" class="cdss-input" style="font-size:1.15rem; font-weight:800; font-family:var(--cdss-font-mono);" />
                <span class="cdss-input-suffix">\xB5g/kg/p</span>
              </div>
              <div style="font-size:0.7rem; color:var(--cdss-text-muted); margin-top:4px;">
                Li\u1EC1u chu\u1EA9n: ${standardDoseGuide}
              </div>
            </div>

            <!-- Input 2: T\u1ED1c \u0111\u1ED9 b\u01A1m ti\xEAm \u0111i\u1EC7n (ml/gi\u1EDD) -->
            <div style="background:var(--cdss-surface); border:1.5px solid var(--cdss-teal); border-radius:8px; padding:0.85rem;">
              <label class="cdss-form-label" style="font-size:0.78rem; font-weight:800; color:var(--cdss-teal);">
                <i class="fa-solid fa-sliders"></i> T\u1ED1c \u0110\u1ED9 B\u01A1m Ti\xEAm \u0110i\u1EC7n 50ml (ml/gi\u1EDD):
              </label>
              <div class="cdss-input-group" style="margin-top:4px;">
                <input type="number" id="calc-input-rate" min="0" max="50" step="0.1" value="${this.interactivePumpRate}" class="cdss-input" style="font-size:1.15rem; font-weight:800; font-family:var(--cdss-font-mono); color:var(--cdss-teal);" />
                <span class="cdss-input-suffix">ml/gi\u1EDD</span>
              </div>
              <div style="font-size:0.7rem; color:var(--cdss-text-muted); margin-top:4px;">
                C\xE0i \u0111\u1EB7t tr\u1EF1c ti\u1EBFp tr\xEAn m\xE1y b\u01A1m ti\xEAm \u0111i\u1EC7n 50ml
              </div>
            </div>
          </div>

          <!-- Slider k\xE9o t\u1ED1c \u0111\u1ED9 -->
          <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; padding:0.75rem 1rem;">
            <div style="display:flex; justify-content:space-between; font-size:0.75rem; margin-bottom:4px;">
              <span>K\xE9o ch\u1EC9nh t\u1ED1c \u0111\u1ED9 b\u01A1m nhanh:</span>
              <strong id="slider-rate-label" style="color:var(--cdss-primary); font-family:var(--cdss-font-mono);">${this.interactivePumpRate} ml/gi\u1EDD (${this.interactiveDose} \xB5g/kg/p)</strong>
            </div>
            <input type="range" id="calc-slider-rate" min="0" max="${isNoraOrAdr ? "20" : "30"}" step="${isNoraOrAdr ? "0.1" : "0.5"}" value="${this.interactivePumpRate}" style="width:100%; height:6px; accent-color:var(--cdss-primary); cursor:pointer;" />
          </div>
        </div>
      </section>

      <!-- KH\u1ED0I 4: 4 TH\u1EBA THU\u1ED0C V\u1EACN M\u1EA0CH CHU\u1EA8N B\u01A0M TI\xCAM \u0110I\u1EC6N 50ML (S\u1EAEP X\u1EBEP THEO Q\u0110 3848/2026) -->
      <div class="cdss-card" style="margin-top:0;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-pills text-primary"></i> Tra C\u1EE9u Thu\u1ED1c V\u1EADn M\u1EA1ch &amp; T\u0103ng Co B\xF3p Chu\u1EA9n B\u01A1m Ti\xEAm \u0110i\u1EC7n 50ml
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              \u01AFu ti\xEAn h\xE0ng \u0111\u1EA7u Q\u0110 3848/Q\u0110-BYT 2026: Adrenalin, Noradrenalin, Dobutamin (T\xEDnh theo ${effectiveWeight} kg)
            </div>
          </div>
          <span class="cdss-brand-badge">B\u01A1m Ti\xEAm 50ml</span>
        </div>

        <div style="padding:1rem;">
          <div class="cdss-vaso-quad-grid">
            <!-- 1. Adrenalin (\u01AFu ti\xEAn s\u1ED1c l\u1EA1nh / s\u1ED1c n\u1EB7ng CVP > 15 cmH2O \u2014 Q\u0110 3848) -->
            <div class="cdss-vaso-card">
              <div class="cdss-vaso-card-header">
                <div>
                  <div class="cdss-drug-name text-danger">1. Adrenalin</div>
                  <div class="cdss-drug-indication">\u0110\u1EA7u tay khi c\xF2n s\u1ED1c v\u1EDBi CVP &gt; 15 / S\u1ED1c l\u1EA1nh</div>
                </div>
                <span class="cdss-brand-badge cdss-brand-badge--danger">\u01AFu ti\xEAn Q\u0110 3848</span>
              </div>
              <div class="cdss-recipe-box">
                <div class="cdss-recipe-row">
                  <span class="cdss-recipe-key">C\xF4ng th\u1EE9c pha:</span>
                  <span><strong>${adr.totalMg} mg</strong> Adrenalin (0,3 &times; ${adr.patientWeightKg} kg)</span>
                </div>
                <div class="cdss-recipe-row">
                  <span class="cdss-recipe-key">Dung m\xF4i:</span>
                  <span>Glucose 5% v\u1EEBa \u0111\u1EE7 <strong>50 ml</strong></span>
                </div>
                <div class="cdss-recipe-row cdss-recipe-highlight text-danger">
                  <span>Quy \u0111\u1ED5i li\u1EC1u:</span>
                  <span>T\u1ED1c \u0111\u1ED9 1 ml/gi\u1EDD = 0,1 \xB5g/kg/ph\xFAt</span>
                </div>
              </div>
              <div class="cdss-dosing-strip">
                <div>
                  <div style="font-size:0.7rem; color:var(--cdss-text-muted); text-transform:uppercase;">Li\u1EC1u Q\u0110 3848</div>
                  <strong>${adr.standardDoseRange}</strong>
                </div>
                <div style="text-align:right;">
                  <div style="font-size:0.7rem; color:var(--cdss-text-muted); text-transform:uppercase;">T\u1ED1c \u0110\u1ED9 B\u01A1m</div>
                  <strong style="color:var(--cdss-danger); font-size:1.05rem;">${adr.recommendedPumpRateMlH}</strong>
                </div>
              </div>
              <p class="cdss-vaso-warning">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <span>${adr.precautions}</span>
              </p>
            </div>

            <!-- 2. Noradrenalin (Gi\u1EA3m kh\xE1ng l\u1EF1c m\u1EA1ch m\xE1u / Ng\u01B0\u1EDDi l\u1EDBn 0,05-2 \xB5g/kg/p) -->
            <div class="cdss-vaso-card">
              <div class="cdss-vaso-card-header">
                <div>
                  <div class="cdss-drug-name cdss-drug-name--danger">2. Noradrenalin</div>
                  <div class="cdss-drug-indication">Gi\u1EA3m kh\xE1ng l\u1EF1c m\u1EA1ch / S\u1ED1c gi\xE3n m\u1EA1ch / Ng\u01B0\u1EDDi l\u1EDBn</div>
                </div>
                <span class="cdss-brand-badge cdss-brand-badge--danger">\u01AFu ti\xEAn Q\u0110 3848</span>
              </div>
              <div class="cdss-recipe-box">
                <div class="cdss-recipe-row">
                  <span class="cdss-recipe-key">C\xF4ng th\u1EE9c pha:</span>
                  <span><strong>${n.totalMg} mg</strong> Noradrenalin (0,3 &times; ${n.patientWeightKg} kg)</span>
                </div>
                <div class="cdss-recipe-row">
                  <span class="cdss-recipe-key">Dung m\xF4i:</span>
                  <span>Glucose 5% v\u1EEBa \u0111\u1EE7 <strong>50 ml</strong></span>
                </div>
                <div class="cdss-recipe-row cdss-recipe-highlight text-danger">
                  <span>Quy \u0111\u1ED5i li\u1EC1u:</span>
                  <span>T\u1ED1c \u0111\u1ED9 1 ml/gi\u1EDD = 0,1 \xB5g/kg/ph\xFAt</span>
                </div>
              </div>
              <div class="cdss-dosing-strip">
                <div>
                  <div style="font-size:0.7rem; color:var(--cdss-text-muted); text-transform:uppercase;">Li\u1EC1u Q\u0110 3848</div>
                  <strong>${n.standardDoseRange}</strong>
                </div>
                <div style="text-align:right;">
                  <div style="font-size:0.7rem; color:var(--cdss-text-muted); text-transform:uppercase;">T\u1ED1c \u0110\u1ED9 B\u01A1m</div>
                  <strong style="color:var(--cdss-danger); font-size:1.05rem;">${n.recommendedPumpRateMlH}</strong>
                </div>
              </div>
              <p class="cdss-vaso-warning">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <span>${n.precautions}</span>
              </p>
            </div>

            <!-- 3. Dobutamin (Ph\xF9 ph\u1ED5i / Qu\xE1 t\u1EA3i / Vi\xEAm c\u01A1 tim / EF < 30%) -->
            <div class="cdss-vaso-card">
              <div class="cdss-vaso-card-header">
                <div>
                  <div class="cdss-drug-name" style="color:var(--cdss-purple);">3. Dobutamin</div>
                  <div class="cdss-drug-indication">Ph\xF9 ph\u1ED5i / Qu\xE1 t\u1EA3i / Gi\u1EA3m co b\xF3p c\u01A1 tim</div>
                </div>
                <span class="cdss-brand-badge" style="background:var(--cdss-purple-light); color:var(--cdss-purple); border-color:var(--cdss-purple);">Inotrope</span>
              </div>
              <div class="cdss-recipe-box">
                <div class="cdss-recipe-row">
                  <span class="cdss-recipe-key">C\xF4ng th\u1EE9c pha:</span>
                  <span><strong>${dob.totalMg} mg</strong> Dobutamin (3 &times; ${dob.patientWeightKg} kg)</span>
                </div>
                <div class="cdss-recipe-row">
                  <span class="cdss-recipe-key">Dung m\xF4i:</span>
                  <span>Glucose 5% v\u1EEBa \u0111\u1EE7 <strong>50 ml</strong></span>
                </div>
                <div class="cdss-recipe-row cdss-recipe-highlight" style="color:var(--cdss-purple);">
                  <span>Quy \u0111\u1ED5i li\u1EC1u:</span>
                  <span>T\u1ED1c \u0111\u1ED9 1 ml/gi\u1EDD = 1 \xB5g/kg/ph\xFAt</span>
                </div>
              </div>
              <div class="cdss-dosing-strip">
                <div>
                  <div style="font-size:0.7rem; color:var(--cdss-text-muted); text-transform:uppercase;">Li\u1EC1u Q\u0110 3848</div>
                  <strong>${dob.standardDoseRange}</strong>
                </div>
                <div style="text-align:right;">
                  <div style="font-size:0.7rem; color:var(--cdss-text-muted); text-transform:uppercase;">T\u1ED1c \u0110\u1ED9 B\u01A1m</div>
                  <strong style="color:var(--cdss-purple); font-size:1.05rem;">${dob.recommendedPumpRateMlH}</strong>
                </div>
              </div>
              <p class="cdss-vaso-warning">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <span>${dob.precautions}</span>
              </p>
            </div>

            <!-- 4. Dopamin (Tham kh\u1EA3o / L\u1EF1a ch\u1ECDn d\u1EF1 ph\xF2ng) -->
            <div class="cdss-vaso-card">
              <div class="cdss-vaso-card-header">
                <div>
                  <div class="cdss-drug-name cdss-drug-name--primary">4. Dopamin</div>
                  <div class="cdss-drug-indication">Tham kh\u1EA3o (Q\u0110 3848 \u01B0u ti\xEAn Adrenalin / Noradrenalin)</div>
                </div>
                <span class="cdss-brand-badge">Tham kh\u1EA3o</span>
              </div>
              <div class="cdss-recipe-box">
                <div class="cdss-recipe-row">
                  <span class="cdss-recipe-key">C\xF4ng th\u1EE9c pha:</span>
                  <span><strong>${d.totalMg} mg</strong> Dopamin (3 &times; ${d.patientWeightKg} kg)</span>
                </div>
                <div class="cdss-recipe-row">
                  <span class="cdss-recipe-key">Dung m\xF4i:</span>
                  <span>Glucose 5% v\u1EEBa \u0111\u1EE7 <strong>50 ml</strong></span>
                </div>
                <div class="cdss-recipe-row cdss-recipe-highlight text-primary">
                  <span>Quy \u0111\u1ED5i li\u1EC1u:</span>
                  <span>T\u1ED1c \u0111\u1ED9 1 ml/gi\u1EDD = 1 \xB5g/kg/ph\xFAt</span>
                </div>
              </div>
              <div class="cdss-dosing-strip">
                <div>
                  <div style="font-size:0.7rem; color:var(--cdss-text-muted); text-transform:uppercase;">Li\u1EC1u Tham Kh\u1EA3o</div>
                  <strong>${d.standardDoseRange}</strong>
                </div>
                <div style="text-align:right;">
                  <div style="font-size:0.7rem; color:var(--cdss-text-muted); text-transform:uppercase;">T\u1ED1c \u0110\u1ED9 B\u01A1m</div>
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
      const hemoBtns = container.querySelectorAll(".cdss-segmented-btn[data-hemo-prop]");
      hemoBtns.forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const target = e.currentTarget;
          const prop = target.getAttribute("data-hemo-prop");
          const val = target.getAttribute("data-hemo-val");
          if (prop && val !== null) {
            if (prop === "isOverloaded") {
              this.currentHemodynamic.isOverloaded = val === "true";
            } else if (prop === "cvpTier") {
              this.currentHemodynamic.cvpTier = val;
              this.currentHemodynamic.cvpLevel = val === "high" ? "high" : "low_normal";
            } else {
              this.currentHemodynamic[prop] = val;
            }
            this.renderVasopressorsView(container, plan);
            this.showToast("\u0110\xE3 c\u1EADp nh\u1EADt l\u01B0u \u0111\u1ED3 huy\u1EBFt \u0111\u1ED9ng Q\u0110 3848!");
          }
        });
      });
      const calcDrugBtns = container.querySelectorAll("#calc-drug-selector button");
      calcDrugBtns.forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const target = e.currentTarget;
          const drug = target.getAttribute("data-calc-drug");
          if (drug) {
            this.interactiveDrugName = drug;
            if (drug.toLowerCase().includes("noradrenalin") || drug.toLowerCase().includes("adrenalin")) {
              this.interactiveDose = 0.1;
              this.interactivePumpRate = 1;
            } else {
              this.interactiveDose = 5;
              this.interactivePumpRate = 5;
            }
            this.renderVasopressorsView(container, plan);
          }
        });
      });
      const inputDose = container.querySelector("#calc-input-dose");
      const inputRate = container.querySelector("#calc-input-rate");
      const sliderRate = container.querySelector("#calc-slider-rate");
      const sliderLabel = container.querySelector("#slider-rate-label");
      const syncFromDose = (dose) => {
        this.interactiveDose = dose;
        const rate = calculatePumpRateFromDose(this.interactiveDrugName, dose);
        this.interactivePumpRate = rate;
        if (inputRate) inputRate.value = rate.toString();
        if (sliderRate) sliderRate.value = rate.toString();
        if (sliderLabel) sliderLabel.textContent = `${rate} ml/gi\u1EDD (${dose} \xB5g/kg/p)`;
      };
      const syncFromRate = (rate) => {
        this.interactivePumpRate = rate;
        const dose = calculateDoseFromPumpRate(this.interactiveDrugName, rate);
        this.interactiveDose = dose;
        if (inputDose) inputDose.value = dose.toString();
        if (sliderRate) sliderRate.value = rate.toString();
        if (sliderLabel) sliderLabel.textContent = `${rate} ml/gi\u1EDD (${dose} \xB5g/kg/p)`;
      };
      if (inputDose) {
        inputDose.addEventListener("input", () => {
          const dose = parseFloat(inputDose.value) || 0;
          syncFromDose(dose);
        });
      }
      if (inputRate) {
        inputRate.addEventListener("input", () => {
          const rate = parseFloat(inputRate.value) || 0;
          syncFromRate(rate);
        });
      }
      if (sliderRate) {
        sliderRate.addEventListener("input", () => {
          const rate = parseFloat(sliderRate.value) || 0;
          syncFromRate(rate);
        });
      }
    }
    // VIEW 5: NGOẠI TRÚ, POCUS / PI, XUẤT VIỆN & ĐỐI TƯỢNG ĐẶC BIỆT (MỤC 3.1, 3.5, 5.1–5.7, PL 13–14 — QĐ 3848/2026)
    renderOutpatientSpecialView(container, plan) {
      const oral = plan.outpatientOralPlan;
      const activePiStatus = plan.piInterpretation?.category || "";
      const activeIvcStatus = plan.patient.ivcStatus || "unknown";
      const dischargeTotal = DENGUE_DISCHARGE_CRITERIA.length;
      const checkedCount = DENGUE_DISCHARGE_CRITERIA.filter((_, idx) => !!this.dischargeChecked[idx]).length;
      const readyForDischarge = checkedCount === dischargeTotal;
      const activeSpecialIds = new Set(plan.specialPopulationDirectives.map((sp) => sp.id));
      container.innerHTML = `
      <!-- PH\u1EA6N A: B\xD9 D\u1ECACH \u0110\u01AF\u1EDCNG U\u1ED0NG & H\u1EA0 S\u1ED0T PARACETAMOL (M\u1EE4C 3.1.1 & 3.1.2) -->
      <section class="cdss-card" style="margin-top:0; margin-bottom:1.25rem;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-glass-water text-primary"></i> B\xF9 D\u1ECBch \u0110\u01B0\u1EDDng U\u1ED1ng &amp; H\u1EA1 S\u1ED1t Paracetamol An To\xE0n (M\u1EE5c 3.1.1 &amp; 3.1.2)
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              T\xEDnh t\u1EF1 \u0111\u1ED9ng theo c\xE2n n\u1EB7ng (${plan.weightResult.adjustedWeightKg} kg) \u2014 Oresol \xE1p l\u1EF1c th\u1EA9m th\u1EA5u th\u1EA5p, n\u01B0\u1EDBc tr\xE1i c\xE2y, n\u01B0\u1EDBc ch\xE1o lo\xE3ng mu\u1ED1i
            </div>
          </div>
          <span class="cdss-brand-badge">M\u1EE5c 3.1 &bull; Q\u0110 3848</span>
        </div>

        <div style="padding:1rem;">
          <div class="cdss-oral-plan-grid">
            <div class="cdss-oral-kpi-card">
              <div class="cdss-oral-kpi-label">Nhu C\u1EA7u C\u01A1 B\u1EA3n (SXHD Ngo\u1EA1i Tr\xFA)</div>
              <div class="cdss-oral-kpi-val" style="color:var(--cdss-primary);">
                &ge; ${oral.basicNeedMlDay.toLocaleString("vi-VN")} <small style="font-size:0.72rem; font-weight:600;">ml / 24h</small>
              </div>
              <div style="font-size:0.72rem; color:var(--cdss-text-muted); margin-top:4px; line-height:1.4;">
                ${oral.oralSummary}
              </div>
            </div>

            <div class="cdss-oral-kpi-card">
              <div class="cdss-oral-kpi-label">U\u1ED1ng Khi C\xF3 D\u1EA5u Hi\u1EC7u C\u1EA3nh B\xE1o (1,5&times; NCCB)</div>
              <div class="cdss-oral-kpi-val" style="color:#d97706;">
                ~${oral.warningSignOralMlDay.toLocaleString("vi-VN")} <small style="font-size:0.72rem; font-weight:600;">ml / 24h</small>
              </div>
              <div style="font-size:0.72rem; color:var(--cdss-text-muted); margin-top:4px; line-height:1.4;">
                Chia nhi\u1EC1u l\u1EA7n; \u0111i\u1EC1u ch\u1EC9nh theo s\u1ED1t, n\xF4n, n\u01B0\u1EDBc ti\u1EC3u v\xE0 di\u1EC5n bi\u1EBFn Hct. <strong>Kh\xF4ng</strong> u\u1ED1ng \u0111\u1ED3 m\xE0u \u0111\u1ECF/n\xE2u (x\xE1 x\u1ECB, s\xF4 c\xF4 la).
              </div>
            </div>

            <div class="cdss-oral-kpi-card">
              <div class="cdss-oral-kpi-label">H\u1EA1 S\u1ED1t Paracetamol \u0110\u01A1n Ch\u1EA5t (Khi &ge; 38,5&deg;C)</div>
              <div class="cdss-oral-kpi-val" style="color:var(--cdss-text);">
                ${oral.paracetamolSingleMinMg} \u2013 ${oral.paracetamolSingleMaxMg} <small style="font-size:0.72rem; font-weight:600;">mg / l\u1EA7n</small>
              </div>
              <div style="font-size:0.72rem; color:var(--cdss-text-muted); margin-top:4px; line-height:1.4;">
                C\xE1ch nhau m\u1ED7i 4\u20136 gi\u1EDD. Tr\u1EA7n t\u1ED1i \u0111a 24h: <strong>${oral.paracetamolMaxDailyMg.toLocaleString("vi-VN")} mg/ng\xE0y</strong>.
              </div>
            </div>
          </div>

          <div style="margin-top:0.85rem; padding:0.7rem 0.9rem; background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; font-size:0.77rem; line-height:1.5; color:var(--cdss-text);">
            <div><strong style="color:var(--cdss-danger);"><i class="fa-solid fa-ban"></i> Ch\u1ED1ng ch\u1EC9 \u0111\u1ECBnh tuy\u1EC7t \u0111\u1ED1i:</strong> KH\xD4NG d\xF9ng NSAID (Aspirin, Ibuprofen, Diclofenac...) v\xEC g\xE2y xu\u1EA5t huy\u1EBFt v\xE0 toan m\xE1u. KH\xD4NG d\xF9ng Corticoid trong SXHD kh\xF4ng bi\u1EBFn ch\u1EE9ng.</div>
            <div style="margin-top:4px; color:var(--cdss-text-muted);"><strong>Ghi ch\xFA Y h\u1ECDc c\u1ED5 truy\u1EC1n (M\u1EE5c 3.1.2):</strong> C\xF3 th\u1EC3 k\u1EBFt h\u1EE3p h\u1ED7 tr\u1EE3 YHCT \u1EDF SXHD <em>ch\u01B0a c\xF3 d\u1EA5u hi\u1EC7u c\u1EA3nh b\xE1o</em> theo h\u01B0\u1EDBng d\u1EABn c\u1EE7a B\u1ED9 Y t\u1EBF; kh\xF4ng l\xE0m ch\u1EADm theo d\xF5i v\xE0 kh\xF4ng d\xF9ng ch\u1EBF ph\u1EA9m g\xE2y xu\u1EA5t huy\u1EBFt ho\u1EB7c \u0111\u1ED9c gan.</div>
          </div>
        </div>
      </section>

      <!-- PH\u1EA6N B: TRA C\u1EE8U SI\xCAU \xC2M POCUS IVC (PL 13) & CH\u1EC8 S\u1ED0 T\u01AF\u1EDAI M\xC1U NGO\u1EA0I BI\xCAN PI (PL 14) -->
      <section class="cdss-card" style="margin-bottom:1.25rem;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-wave-square text-primary"></i> B\u1EA3ng Tra C\u1EE9u Si\xEAu \xC2m POCUS IVC (Ph\u1EE5 L\u1EE5c 13) &amp; Ch\u1EC9 S\u1ED1 PI (Ph\u1EE5 L\u1EE5c 14)
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              \u0110\xE1nh gi\xE1 ti\u1EC1n t\u1EA3i kh\xF4ng x\xE2m l\u1EA5n thay th\u1EBF CVP (\u0111\u1EB7c bi\u1EC7t \u1EDF nh\u0169 nhi, b\xE9o ph\xEC) v\xE0 ph\xE1t hi\u1EC7n s\u1EDBm s\u1ED1c b\u1EB1ng Perfusion Index
            </div>
          </div>
          <span class="cdss-brand-badge">PL 13 &amp; 14 &bull; Q\u0110 3848</span>
        </div>

        <div style="padding:1rem; display:flex; flex-direction:column; gap:1rem;">
          <!-- B\u1EA3ng 1: POCUS IVC -->
          <div>
            <div style="font-size:0.78rem; font-weight:800; color:var(--cdss-text); margin-bottom:0.45rem;">
              <i class="fa-solid fa-ultrasound text-primary"></i> 1. \u0110\xE1nh Gi\xE1 T\u0129nh M\u1EA1ch Ch\u1EE7 D\u01B0\u1EDBi (IVC) \u1EDE Ng\u01B0\u1EDDi B\u1EC7nh C\xF2n T\u1EF1 Th\u1EDF (M\u1EE5c 3.3.1.4 &amp; Ph\u1EE5 L\u1EE5c 13)
            </div>
            <div style="overflow-x:auto;">
              <table class="cdss-pocus-ref-table">
                <thead>
                  <tr>
                    <th>Th\u1EC3 T\xEDch Tu\u1EA7n Ho\xE0n</th>
                    <th>Ng\u01B0\u1EDDi L\u1EDBn (\u0110\u01B0\u1EDDng K\xEDnh IVC)</th>
                    <th>Tr\u1EBB Em (T\u1EF7 L\u1EC7 IVC / \u0110MC B\u1EE5ng)</th>
                    <th>Ch\u1EC9 S\u1ED1 X\u1EB9p IVC Theo Nh\u1ECBp Th\u1EDF</th>
                    <th>H\u01B0\u1EDBng X\u1EED Tr\xED L\xE2m S\xE0ng</th>
                  </tr>
                </thead>
                <tbody>
                  ${DENGUE_POCUS_IVC_TABLE.map((row) => `
                    <tr class="${row.status === activeIvcStatus ? "cdss-row-highlight-active" : ""}">
                      <td><strong>${row.volumeState}</strong>${row.status === activeIvcStatus ? ' <span class="cdss-brand-badge" style="margin-left:4px; font-size:0.65rem;">\u0110ang ch\u1ECDn</span>' : ""}</td>
                      <td>${row.adultDiameter}</td>
                      <td>${row.childRatio}</td>
                      <td>${row.collapsibility}</td>
                      <td>${row.action}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>

          <!-- B\u1EA3ng 2: Ch\u1EC9 s\u1ED1 PI -->
          <div>
            <div style="font-size:0.78rem; font-weight:800; color:var(--cdss-text); margin-bottom:0.45rem;">
              <i class="fa-solid fa-heart-pulse text-danger"></i> 2. Ph\xE2n T\xEDch Ch\u1EC9 S\u1ED1 T\u01B0\u1EDBi M\xE1u Ngo\u1EA1i Bi\xEAn PI (%) \u2014 Ph\u1EE5 L\u1EE5c 14
            </div>
            <div style="overflow-x:auto;">
              <table class="cdss-pocus-ref-table">
                <thead>
                  <tr>
                    <th>Ng\u01B0\u1EE1ng PI (%)</th>
                    <th>Ph\xE2n Lo\u1EA1i</th>
                    <th>\xDD Ngh\u0129a &amp; H\xE0nh \u0110\u1ED9ng L\xE2m S\xE0ng</th>
                  </tr>
                </thead>
                <tbody>
                  ${DENGUE_PI_REFERENCE.map((row) => `
                    <tr class="${row.status === activePiStatus ? "cdss-row-highlight-active" : ""}">
                      <td><strong style="font-family:var(--cdss-font-mono);">${row.range}</strong>${row.status === activePiStatus ? ' <span class="cdss-brand-badge" style="margin-left:4px; font-size:0.65rem;">BN hi\u1EC7n t\u1EA1i</span>' : ""}</td>
                      <td><strong>${row.label}</strong></td>
                      <td>${row.detail}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
            <div style="font-size:0.73rem; color:var(--cdss-text-muted); margin-top:0.4rem;">
              <strong>K\u1EF9 thu\u1EADt \u0111o PI chu\u1EA9n (PL 14):</strong> \u0110\u1EB7t b\xE0n tay ngang tim, \u01B0u ti\xEAn ng\xF3n gi\u1EEFa/ng\xF3n tr\u1ECF, lau s\u1EA1ch s\u01A1n m\xF3ng tay, ch\u1EDD 30\u201360 gi\xE2y \u0111\u1EBFn khi d\u1EA1ng s\xF3ng m\u1EA1ch (Plethysmograph) \u0111\u1EC1u, r\xF5 n\xE9t kh\xF4ng nhi\u1EC5u m\u1EDBi \u0111\u1ECDc k\u1EBFt qu\u1EA3.
            </div>
          </div>
        </div>
      </section>

      <!-- PH\u1EA6N C: 9 D\u1EA4U HI\u1EC6U T\xC1I KH\xC1M NGAY, TI\xCAU CHU\u1EA8N NH\u1EACP VI\u1EC6N & B\u1EA2NG KI\u1EC2M 6 TI\xCAU CHU\u1EA8N XU\u1EA4T VI\u1EC6N -->
      <section class="cdss-card" style="margin-bottom:1.25rem;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-hospital-user text-warning"></i> T\xE1i Kh\xE1m Kh\u1EA9n, Nh\u1EADp Vi\u1EC7n &amp; B\u1EA3ng Ki\u1EC3m Xu\u1EA5t Vi\u1EC7n (M\u1EE5c 3.1, 3.5 &amp; PL 2)
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              T\xEDch ki\u1EC3m tra \u0111\u1EE7 6/6 ti\xEAu chu\u1EA9n b\u1EAFt bu\u1ED9c tr\u01B0\u1EDBc khi quy\u1EBFt \u0111\u1ECBnh cho ng\u01B0\u1EDDi b\u1EC7nh xu\u1EA5t vi\u1EC7n
            </div>
          </div>
          <span class="cdss-brand-badge">M\u1EE5c 3.1 &amp; 3.5</span>
        </div>

        <div style="padding:1rem; display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:1rem;">
          <!-- C\u1ED9t 1: 9 d\u1EA5u hi\u1EC7u t\xE1i kh\xE1m ngay + Ti\xEAu chu\u1EA9n nh\u1EADp vi\u1EC7n -->
          <div style="display:flex; flex-direction:column; gap:0.85rem;">
            <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-danger); border-radius:8px; padding:0.8rem 0.9rem;">
              <div style="font-size:0.8rem; font-weight:800; color:var(--cdss-danger); margin-bottom:0.45rem;">
                <i class="fa-solid fa-bell"></i> 9 D\u1EA5u Hi\u1EC7u N\u1EB7ng C\u1EA7n T\xE1i Kh\xE1m Ngay (M\u1EE5c 3.1.4)
              </div>
              <ol style="margin:0; padding-left:1.2rem; font-size:0.77rem; line-height:1.5; color:var(--cdss-text);">
                ${DENGUE_RETURN_WARNING_SIGNS.map((sign) => `<li>${sign}</li>`).join("")}
              </ol>
            </div>

            <div style="background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; padding:0.8rem 0.9rem;">
              <div style="font-size:0.8rem; font-weight:800; color:var(--cdss-text); margin-bottom:0.45rem;">
                <i class="fa-solid fa-bed-pulse text-primary"></i> Ch\u1EC9 \u0110\u1ECBnh Nh\u1EADp Vi\u1EC7n D\xF9 Ch\u01B0a C\xF3 DHCB (M\u1EE5c 3.1 &amp; PL 2)
              </div>
              <ul style="margin:0; padding-left:1.15rem; font-size:0.76rem; line-height:1.48; color:var(--cdss-text);">
                ${DENGUE_ADMISSION_CRITERIA.map((item) => `<li>${item}</li>`).join("")}
              </ul>
            </div>
          </div>

          <!-- C\u1ED9t 2: B\u1EA3ng ki\u1EC3m 6 ti\xEAu chu\u1EA9n xu\u1EA5t vi\u1EC7n t\u01B0\u01A1ng t\xE1c -->
          <div style="background:var(--cdss-surface-alt); border:1.5px solid ${readyForDischarge ? "var(--cdss-success)" : "var(--cdss-border)"}; border-radius:8px; padding:0.85rem 0.95rem; display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.6rem;">
                <div style="font-size:0.82rem; font-weight:800; color:var(--cdss-text);">
                  <i class="fa-solid fa-clipboard-check text-success"></i> 6 Ti\xEAu Chu\u1EA9n Xu\u1EA5t Vi\u1EC7n (M\u1EE5c 3.5)
                </div>
                <span class="cdss-brand-badge" id="discharge-count-badge" style="${readyForDischarge ? "background:rgba(16,185,129,0.14); color:#047857; border-color:#10b981;" : ""}">
                  ${checkedCount}/${dischargeTotal} ti\xEAu chu\u1EA9n
                </span>
              </div>

              <div style="display:flex; flex-direction:column; gap:0.45rem;">
                ${DENGUE_DISCHARGE_CRITERIA.map((crit, idx) => `
                  <label class="cdss-discharge-check-item ${this.dischargeChecked[idx] ? "checked" : ""}">
                    <input type="checkbox" class="chk-discharge-item" data-discharge-idx="${idx}" ${this.dischargeChecked[idx] ? "checked" : ""} style="margin-top:2px; cursor:pointer;" />
                    <span><strong>${idx + 1}.</strong> ${crit}</span>
                  </label>
                `).join("")}
              </div>
            </div>

            <div id="discharge-verdict-box" style="margin-top:0.85rem; padding:0.65rem 0.8rem; border-radius:6px; font-size:0.78rem; font-weight:700; ${readyForDischarge ? "background:rgba(16,185,129,0.12); border:1px solid #10b981; color:#047857;" : "background:var(--cdss-surface); border:1px dashed var(--cdss-border); color:var(--cdss-text-muted);"}">
              ${readyForDischarge ? '<i class="fa-solid fa-circle-check"></i> \u0110\u1EA0T \u0110\u1EE6 6/6 TI\xCAU CHU\u1EA8N XU\u1EA4T VI\u1EC6N (M\u1EE5c 3.5 \u2014 Q\u0110 3848/2026). C\xF3 th\u1EC3 xem x\xE9t cho ra vi\u1EC7n k\xE8m h\u01B0\u1EDBng d\u1EABn ph\xF2ng b\u1EC7nh &amp; v\u1EAFc xin (M\u1EE5c 7).' : '<i class="fa-solid fa-hourglass-half"></i> Ch\u01B0a \u0111\u1EE7 c\u1EA3 6 ti\xEAu chu\u1EA9n b\u1EAFt bu\u1ED9c \u2014 ti\u1EBFp t\u1EE5c theo d\xF5i n\u1ED9i tr\xFA.'}
            </div>
          </div>
        </div>
      </section>

      <!-- PH\u1EA6N D: H\u01AF\u1EDANG D\u1EAAN \u0110\u1ED0I T\u01AF\u1EE2NG \u0110\u1EB6C BI\u1EC6T & B\u1EC6NH N\u1EC0N (M\u1EE4C 5.1 \u2013 5.7) -->
      <section class="cdss-card" style="margin-top:0;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-users-medical text-primary"></i> H\u01B0\u1EDBng D\u1EABn \u0110\u1ED1i T\u01B0\u1EE3ng \u0110\u1EB7c Bi\u1EC7t &amp; B\u1EC7nh N\u1EC1n (M\u1EE5c 5.1 \u2013 5.7)
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              S\u01A1 sinh/nh\u0169 nhi, ng\u01B0\u1EDDi cao tu\u1ED5i, thai k\u1EF3 (Hct 3 tam c\xE1 nguy\u1EC7t), thi\u1EBFu m\xE1u tan m\xE1u, \u0111\xE1i th\xE1o \u0111\u01B0\u1EDDng (ADA 2025), tim m\u1EA1ch m\u1EA1n v\xE0 b\u1EC7nh th\u1EADn m\u1EA1n
            </div>
          </div>
          <span class="cdss-brand-badge">M\u1EE5c 5.1 \u2013 5.7</span>
        </div>

        <div style="padding:1rem;">
          <div class="cdss-special-ref-grid">
            ${DENGUE_SPECIAL_POPULATIONS_REF.map((item) => {
        const isHighlighted = activeSpecialIds.has(item.id);
        return `
                <div class="cdss-special-ref-card ${isHighlighted ? "active" : ""}">
                  <div class="cdss-special-ref-header">
                    <h4 style="margin:0; font-size:0.84rem; font-weight:800; color:var(--cdss-text);">
                      ${item.title}
                    </h4>
                    <span class="cdss-brand-badge" style="font-size:0.68rem;">${item.section}${isHighlighted ? " &bull; \u0110ang \xE1p d\u1EE5ng" : ""}</span>
                  </div>
                  <ul style="margin:0.45rem 0 0 1.1rem; padding:0; font-size:0.76rem; line-height:1.48; color:var(--cdss-text);">
                    ${item.points.map((pt) => `<li>${pt}</li>`).join("")}
                  </ul>
                </div>
              `;
      }).join("")}
          </div>
        </div>
      </section>
    `;
      const dischargeCheckboxes = container.querySelectorAll(".chk-discharge-item");
      dischargeCheckboxes.forEach((chk) => {
        chk.addEventListener("change", (e) => {
          const input = e.currentTarget;
          const idx = parseInt(input.getAttribute("data-discharge-idx") || "-1", 10);
          if (idx >= 0) {
            this.dischargeChecked[idx] = input.checked;
            this.renderOutpatientSpecialView(container, plan);
          }
        });
      });
    }
    // STAGE 4: THEO DÕI DIỄN TIẾN TẠI GIƯỜNG (FLOWSHEET), ĐIỀU DƯỠNG (PL 16–17) & CHUYỂN TUYẾN (PL 15)
    renderStageMonitoringView(container, plan) {
      const count = this.timelineEntries.length;
      container.innerHTML = `
      <div class="cdss-subnav-bar">
        <div class="cdss-subnav-segment" role="tablist" aria-label="Ph\xE2n h\u1EC7 theo d\xF5i v\xE0 chuy\u1EC3n tuy\u1EBFn">
          <button type="button" class="cdss-subnav-btn ${this.activeMonitoringSubTab === "flowsheet" ? "active" : ""}" data-mon-sub="flowsheet" role="tab">
            <i class="fa-solid fa-chart-line" aria-hidden="true"></i>
            <span>1. Di\u1EC5n ti\u1EBFn t\u1EA1i gi\u01B0\u1EDDng (Flowsheet)</span>
            ${count > 0 ? `<span class="cdss-inline-flag is-info">${count} m\u1ED1c</span>` : ""}
          </button>
          <button type="button" class="cdss-subnav-btn ${this.activeMonitoringSubTab === "nursing" ? "active" : ""}" data-mon-sub="nursing" role="tab">
            <i class="fa-solid fa-user-nurse" aria-hidden="true"></i>
            <span>2. Ch\u0103m s\xF3c \u0110i\u1EC1u d\u01B0\u1EE1ng (PL 16\u201317)</span>
          </button>
          <button type="button" class="cdss-subnav-btn ${this.activeMonitoringSubTab === "referral" ? "active" : ""}" data-mon-sub="referral" role="tab">
            <i class="fa-solid fa-truck-medical" aria-hidden="true"></i>
            <span>3. Gi\u1EA5y Chuy\u1EC3n Tuy\u1EBFn (PL 15)</span>
          </button>
        </div>

        <button type="button" class="cdss-mini-link is-primary" id="btn-mon-print-pl15">
          <i class="fa-solid fa-print" aria-hidden="true"></i> In A4 PL 15
        </button>
      </div>

      <div id="cdss-stage-mon-body"></div>
    `;
      const bodyEl = container.querySelector("#cdss-stage-mon-body");
      if (bodyEl) {
        if (this.activeMonitoringSubTab === "flowsheet") {
          this.renderFlowsheetTab(bodyEl, plan);
        } else if (this.activeMonitoringSubTab === "nursing") {
          this.renderNursingTab(bodyEl, plan);
        } else {
          this.renderReferralTab(bodyEl, plan);
        }
      }
      container.querySelectorAll("[data-mon-sub]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const sub = e.currentTarget.getAttribute("data-mon-sub");
          if (sub && sub !== this.activeMonitoringSubTab) {
            this.activeMonitoringSubTab = sub;
            this.renderStageMonitoringView(container, plan);
          }
        });
      });
      const btnPrint = container.querySelector("#btn-mon-print-pl15");
      if (btnPrint) {
        btnPrint.addEventListener("click", () => this.openPrintModal("referral"));
      }
    }
    escapeHtml(str) {
      return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
    renderFlowsheetTab(container, plan) {
      const { patient, weightResult, fluidRows } = plan;
      const effW = weightResult.adjustedWeightKg;
      const now = /* @__PURE__ */ new Date();
      const defaultTime = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;
      const defaultLimbCrtPi = [
        patient.crtSeconds !== void 0 ? `CRT ${patient.crtSeconds}s` : null,
        patient.perfusionIndex !== void 0 ? `PI ${patient.perfusionIndex}%` : null
      ].filter(Boolean).join(", ") || (patient.severity === "warning_signs" ? "Chi \u1EA5m, CRT < 2s" : "Chi l\u1EA1nh, CRT > 3s");
      const defaultCvpPocus = patient.cvpValue !== void 0 ? `CVP ${patient.cvpValue} cmH2O` : plan.pocusInterpretation.status !== "unknown" ? plan.pocusInterpretation.label.replace("POCUS IVC: ", "IVC: ") : "";
      const firstRow = fluidRows[0];
      const defaultFluid = firstRow ? `${plan.fluidInfo?.name || "RL/NaCl"} ${firstRow.rateMlKgH} ml/kg/h (${firstRow.pumpRateMlH} ml/h)` : plan.fluidInfo?.name || "Ringer Lactate";
      const defaultResp = patient.severity !== "warning_signs" ? "Oxy g\u1ECDng m\u0169i 3 L/ph" : "Kh\xED tr\u1EDDi";
      const entries = this.timelineEntries;
      const hctValues = entries.map((e) => e.hct).filter((v) => v !== null && !isNaN(v));
      const maxHct = hctValues.length > 0 ? Math.max(...hctValues) : patient.baselineHctPercent || null;
      const autoWarnings = [];
      if (entries.length >= 2 && hctValues.length >= 2) {
        const latestHct = hctValues[hctValues.length - 1];
        const peakHct = Math.max(...hctValues.slice(0, -1));
        const dropPct = peakHct > 0 ? Math.round((peakHct - latestHct) / peakHct * 100) : 0;
        if (dropPct > 20 || latestHct <= 35) {
          autoWarnings.push(`C\u1EA2NH B\xC1O XU\u1EA4T HUY\u1EBET \u1EA8N: Hct gi\u1EA3m ${dropPct > 0 ? `${dropPct}%` : ""} (t\u1EEB ${peakHct}% xu\u1ED1ng ${latestHct}%). Ki\u1EC3m tra ngay xu\u1EA5t huy\u1EBFt n\u1ED9i & ch\u1EC9 \u0111\u1ECBnh truy\u1EC1n HCL theo Ph\u1EE5 l\u1EE5c 12.`);
        } else if (latestHct >= 40) {
          autoWarnings.push(`C\xD4 \u0110\u1EB6C M\xC1U: Hct m\u1ED1c g\u1EA7n nh\u1EA5t v\u1EABn \u2265 40% (${latestHct}%). \u0110\xE1nh gi\xE1 l\u1EA1i \u0111\xE1p \u1EE9ng b\xF9 d\u1ECBch ho\u1EB7c chuy\u1EC3n Cao ph\xE2n t\u1EED (WHO 2025).`);
        }
      }
      const latestEntry = entries[entries.length - 1];
      if (latestEntry && latestEntry.urineMl) {
        const uNum = parseFloat(latestEntry.urineMl);
        if (!isNaN(uNum) && effW > 0) {
          const uPerKg = Math.round(uNum / effW * 100) / 100;
          if (uPerKg < 0.5) {
            autoWarnings.push(`THI\u1EC2U NI\u1EC6U: N\u01B0\u1EDBc ti\u1EC3u m\u1ED1c ${latestEntry.time} l\xE0 ${uNum} ml/h (${uPerKg} ml/kg/h < 0,5 ml/kg/h theo CN hi\u1EC7u ch\u1EC9nh ${effW} kg). \u0110\xE1nh gi\xE1 t\u01B0\u1EDBi m\xE1u & KDIGO.`);
          }
        }
      }
      container.innerHTML = `
      <!-- KH\u1ED0I 1: BI\u1EC2U M\u1EAAU GHI NH\u1EACN 1 CH\u1EA0M T\u1EEA TR\u1EA0NG TH\xC1I HI\u1EC6N T\u1EA0I -->
      <section class="cdss-card" style="margin-top:0; margin-bottom:1rem;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-clock-rotate-left text-primary"></i> B\u1EA3ng Theo D\xF5i Di\u1EC5n Ti\u1EBFn T\u1EA1i Gi\u01B0\u1EDDng (Li\xEAn Th\xF4ng T\u1EF1 \u0110\u1ED9ng Ph\u1EE5 L\u1EE5c 15)
            </h2>
            <div style="font-size:0.77rem; color:var(--cdss-text-muted); margin-top:2px;">
              T\u1EF1 \u0111\u1ED9ng n\u1EA1p s\u1EB5n Hct, CRT/PI, POCUS/CVP v\xE0 t\u1ED1c \u0111\u1ED9 d\u1ECBch t\u1EEB ca hi\u1EC7n t\u1EA1i (${effW} kg) \u2014 l\u01B0u c\u1EE5c b\u1ED9 tr\xEAn tr\xECnh duy\u1EC7t \u0111\u1EC3 theo d\xF5i qua nhi\u1EC1u ca tr\u1EF1c.
            </div>
          </div>
          <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
            <button type="button" class="cdss-mini-link" id="btn-fs-demo">
              <i class="fa-solid fa-wand-magic-sparkles"></i> N\u1EA1p 3 m\u1ED1c m\u1EABu
            </button>
            ${entries.length > 0 ? `
              <button type="button" class="cdss-mini-link is-danger" id="btn-fs-clear">
                <i class="fa-solid fa-trash-can"></i> X\xF3a b\u1EA3ng / Ca m\u1EDBi
              </button>
            ` : ""}
          </div>
        </div>

        <div style="padding:0.9rem 1rem;">
          <form id="cdss-flowsheet-form" class="cdss-flowsheet-form">
            <div class="cdss-fs-grid">
              <div class="cdss-fs-field">
                <label for="fs-time">Gi\u1EDD m\u1ED1c</label>
                <input type="time" id="fs-time" value="${defaultTime}" required />
              </div>
              <div class="cdss-fs-field">
                <label for="fs-hct">Hct (%)</label>
                <input type="number" id="fs-hct" step="0.5" min="10" max="75" value="${patient.currentHctPercent ?? ""}" placeholder="VD: 46" />
              </div>
              <div class="cdss-fs-field">
                <label for="fs-pulse">M\u1EA1ch (l/ph)</label>
                <input type="text" id="fs-pulse" placeholder="VD: 124" />
              </div>
              <div class="cdss-fs-field">
                <label for="fs-bp">Huy\u1EBFt \xE1p (mmHg)</label>
                <input type="text" id="fs-bp" placeholder="VD: 90/70" />
              </div>
              <div class="cdss-fs-field">
                <label for="fs-urine">N\u01B0\u1EDBc ti\u1EC3u (ml/h)</label>
                <input type="number" id="fs-urine" step="1" min="0" placeholder="\u0110\xEDch \u2265 ${Math.round(0.5 * effW)} ml/h" />
              </div>
              <div class="cdss-fs-field">
                <label for="fs-spo2">SpO\u2082 (%)</label>
                <input type="text" id="fs-spo2" placeholder="VD: 97" />
              </div>
              <div class="cdss-fs-field">
                <label for="fs-rr">Nh\u1ECBp th\u1EDF (l/ph)</label>
                <input type="text" id="fs-rr" placeholder="VD: 24" />
              </div>
              <div class="cdss-fs-field">
                <label for="fs-lactate">Lactat (mmol/L)</label>
                <input type="text" id="fs-lactate" placeholder="VD: 2.4" />
              </div>
              <div class="cdss-fs-field cdss-fs-field--wide">
                <label for="fs-limb">\u0110\u1ED9 \u1EA5m chi / CRT / PI</label>
                <input type="text" id="fs-limb" value="${this.escapeHtml(defaultLimbCrtPi)}" />
              </div>
              <div class="cdss-fs-field cdss-fs-field--wide">
                <label for="fs-cvp">CVP / Si\xEAu \xE2m POCUS</label>
                <input type="text" id="fs-cvp" value="${this.escapeHtml(defaultCvpPocus)}" placeholder="CVP cmH2O ho\u1EB7c IVC..." />
              </div>
              <div class="cdss-fs-field cdss-fs-field--wide">
                <label for="fs-fluid">D\u1ECBch truy\u1EC1n (lo\u1EA1i, t\u1ED1c \u0111\u1ED9)</label>
                <input type="text" id="fs-fluid" value="${this.escapeHtml(defaultFluid)}" />
              </div>
              <div class="cdss-fs-field">
                <label for="fs-resp">H\u1ED7 tr\u1EE3 h\xF4 h\u1EA5p</label>
                <input type="text" id="fs-resp" value="${this.escapeHtml(defaultResp)}" />
              </div>
              <div class="cdss-fs-field">
                <label for="fs-blood">M\xE1u / Ch\u1EBF ph\u1EA9m</label>
                <input type="text" id="fs-blood" placeholder="HCL / FFP / TC..." />
              </div>
              <div class="cdss-fs-field cdss-fs-field--wide">
                <label for="fs-note">X\u1EED tr\xED kh\xE1c (V\u1EADn m\u1EA1ch, ABCD, ghi ch\xFA)</label>
                <input type="text" id="fs-note" placeholder="Ghi ch\xFA l\xE2m s\xE0ng / y l\u1EC7nh k\xE8m theo..." />
              </div>
            </div>

            <div class="cdss-fs-actions">
              <span class="cdss-fs-hint">M\u1EE5c ti\xEAu n\u01B0\u1EDBc ti\u1EC3u BN (${effW} kg): <strong>&ge; ${Math.round(0.5 * effW)} ml/gi\u1EDD</strong> (&ge; 0,5 ml/kg/h). T\u1ED1i \u0111a 5 m\u1ED1c g\u1EA7n nh\u1EA5t \u0111\u1ED3ng b\u1ED9 tr\u1EF1c ti\u1EBFp v\xE0o b\u1EA3ng in A4 Ph\u1EE5 l\u1EE5c 15.</span>
              <button type="submit" class="cdss-action-btn cdss-action-btn--primary" style="padding:0.42rem 0.9rem; font-size:0.8rem;">
                <i class="fa-solid fa-plus"></i> L\u01B0u m\u1ED1c hi\u1EC7n t\u1EA1i
              </button>
            </div>
          </form>

          ${autoWarnings.length > 0 ? `
            <div class="cdss-fs-warnings">
              ${autoWarnings.map((w) => `
                <div class="cdss-fs-warning-item">
                  <i class="fa-solid fa-triangle-exclamation"></i>
                  <span>${w}</span>
                </div>
              `).join("")}
            </div>
          ` : ""}
        </div>
      </section>

      <!-- KH\u1ED0I 2: BI\u1EC2U \u0110\u1ED2 XU H\u01AF\u1EDANG MINI (SVG THU\u1EA6N: HCT % & N\u01AF\u1EDAC TI\u1EC2U ML/KG/H) -->
      ${entries.length > 0 ? this.renderTrendChartsSvg(entries, effW, patient.baselineHctPercent) : ""}

      <!-- KH\u1ED0I 3: B\u1EA2NG DI\u1EC4N TI\u1EBEN THEO TR\u1EE4C TH\u1EDCI GIAN -->
      <section class="cdss-card" style="margin-top:0;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-table text-primary"></i> Chu\u1ED7i M\u1ED1c \u0110\xE3 Ghi Nh\u1EADn (${entries.length} m\u1ED1c)
            </h2>
            <div style="font-size:0.76rem; color:var(--cdss-text-muted); margin-top:2px;">
              D\u1EEF li\u1EC7u t\u1EF1 \u0111\u1ED9ng \u0111i\u1EC1n v\xE0o tab 3 (Gi\u1EA5y chuy\u1EC3n tuy\u1EBFn PL 15) v\xE0 phi\u1EBFu in A4.
            </div>
          </div>
          ${entries.length > 0 ? `
            <button type="button" class="cdss-mini-link is-primary" id="btn-fs-open-pl15">
              Xem tr\u01B0\u1EDBc Ph\u1EE5 l\u1EE5c 15 <i class="fa-solid fa-arrow-right"></i>
            </button>
          ` : ""}
        </div>

        <div style="padding:0.85rem 1rem;">
          ${entries.length === 0 ? `
            <div class="cdss-fs-empty">
              <i class="fa-solid fa-clipboard-list"></i>
              <div>Ch\u01B0a c\xF3 m\u1ED1c theo d\xF5i n\xE0o \u0111\u01B0\u1EE3c ghi nh\u1EADn cho ca b\u1EC7nh n\xE0y.</div>
              <div style="font-size:0.75rem; color:var(--cdss-text-muted);">Nh\u1EA5n <strong>"L\u01B0u m\u1ED1c hi\u1EC7n t\u1EA1i"</strong> \u1EDF bi\u1EC3u m\u1EABu tr\xEAn \u0111\u1EC3 b\u1EAFt \u0111\u1EA7u theo d\xF5i di\u1EC5n ti\u1EBFn Hct, m\u1EA1ch, huy\u1EBFt \xE1p, n\u01B0\u1EDBc ti\u1EC3u v\xE0 t\u1ED1c \u0111\u1ED9 d\u1ECBch, ho\u1EB7c nh\u1EA5n <strong>"N\u1EA1p 3 m\u1ED1c m\u1EABu"</strong> \u0111\u1EC3 xem bi\u1EC3u \u0111\u1ED3 xu h\u01B0\u1EDBng.</div>
            </div>
          ` : `
            <div class="cdss-table-scroll">
              <table class="cdss-ref-table cdss-fs-table">
                <thead>
                  <tr>
                    <th style="width:7%;">Gi\u1EDD</th>
                    <th style="width:12%;">Hct (%)</th>
                    <th style="width:13%;">M\u1EA1ch / HA / SpO\u2082</th>
                    <th style="width:13%;">Chi \xB7 CRT / PI</th>
                    <th style="width:13%;">N\u01B0\u1EDBc ti\u1EC3u</th>
                    <th style="width:12%;">CVP / POCUS</th>
                    <th style="width:18%;">D\u1ECBch &amp; X\u1EED tr\xED</th>
                    <th style="width:7%;">Lactat</th>
                    <th style="width:5%; text-align:center;">X\xF3a</th>
                  </tr>
                </thead>
                <tbody>
                  ${entries.map((entry, idx) => {
        const uNum = entry.urineMl ? parseFloat(entry.urineMl) : NaN;
        const uPerKg = !isNaN(uNum) && effW > 0 ? Math.round(uNum / effW * 100) / 100 : null;
        const isOliguria = uPerKg !== null && uPerKg < 0.5;
        const isHctHigh = entry.hct !== null && entry.hct >= 40;
        const prevHcts = entries.slice(0, idx).map((e) => e.hct).filter((v) => v !== null);
        const prevMax = prevHcts.length > 0 ? Math.max(...prevHcts) : null;
        const dropPct = entry.hct !== null && prevMax && prevMax > 0 ? Math.round((prevMax - entry.hct) / prevMax * 100) : 0;
        const isHctDrop = entry.hct !== null && entry.hct <= 35 || dropPct > 20;
        return `
                      <tr>
                        <td><strong style="font-family:var(--cdss-font-mono);">${this.escapeHtml(entry.time)}</strong></td>
                        <td>
                          ${entry.hct !== null ? `
                            <span class="cdss-mono-val ${isHctDrop ? "is-danger" : isHctHigh ? "is-warn" : ""}">${entry.hct}%</span>
                            ${dropPct > 20 ? `<div class="cdss-fs-flag is-danger">Gi\u1EA3m ${dropPct}%</div>` : isHctDrop ? `<div class="cdss-fs-flag is-danger">&le; 35%</div>` : isHctHigh ? `<div class="cdss-fs-flag is-warn">C\xF4 \u0111\u1EB7c</div>` : ""}
                          ` : "\u2014"}
                        </td>
                        <td style="font-size:0.75rem; font-family:var(--cdss-font-mono);">
                          <div>M: ${this.escapeHtml(entry.pulse || "-")} \xB7 HA: ${this.escapeHtml(entry.bp || "-")}</div>
                          <div style="color:var(--cdss-text-muted);">SpO\u2082: ${this.escapeHtml(entry.spo2 || "-")} \xB7 NT: ${this.escapeHtml(entry.respRate || "-")}</div>
                        </td>
                        <td style="font-size:0.75rem;">${this.escapeHtml(entry.limbCrtPi || "-")}</td>
                        <td style="font-size:0.75rem; font-family:var(--cdss-font-mono);">
                          ${uPerKg !== null ? `
                            <strong class="${isOliguria ? "text-danger" : "text-success"}">${uNum} ml</strong>
                            <div style="font-size:0.7rem; color:${isOliguria ? "var(--cdss-danger)" : "var(--cdss-text-muted)"};">${uPerKg} ml/kg/h</div>
                          ` : this.escapeHtml(entry.urineMl || "-")}
                        </td>
                        <td style="font-size:0.75rem;">${this.escapeHtml(entry.cvpOrPocus || "-")}</td>
                        <td style="font-size:0.74rem; line-height:1.4;">
                          <div><strong>${this.escapeHtml(entry.fluidOrder || "-")}</strong></div>
                          ${entry.respSupport ? `<div style="color:var(--cdss-text-muted);">HH: ${this.escapeHtml(entry.respSupport)}</div>` : ""}
                          ${entry.bloodOrder ? `<div style="color:var(--cdss-danger); font-weight:600;">M\xE1u: ${this.escapeHtml(entry.bloodOrder)}</div>` : ""}
                          ${entry.note ? `<div style="color:var(--cdss-text-muted);">${this.escapeHtml(entry.note)}</div>` : ""}
                        </td>
                        <td style="font-family:var(--cdss-font-mono); font-size:0.76rem;">${this.escapeHtml(entry.lactate || "-")}</td>
                        <td style="text-align:center;">
                          <button type="button" class="cdss-fs-del-btn" data-del-id="${entry.id}" title="X\xF3a m\u1ED1c n\xE0y" aria-label="X\xF3a m\u1ED1c">
                            <i class="fa-solid fa-xmark"></i>
                          </button>
                        </td>
                      </tr>
                    `;
      }).join("")}
                </tbody>
              </table>
            </div>
          `}
        </div>
      </section>
    `;
      const form = container.querySelector("#cdss-flowsheet-form");
      if (form) {
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const getVal = (id) => (container.querySelector(`#${id}`)?.value || "").trim();
          const hctRaw = getVal("fs-hct");
          const hctParsed = hctRaw ? parseFloat(hctRaw) : null;
          const newEntry = {
            id: `ts_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            time: getVal("fs-time") || defaultTime,
            limbCrtPi: getVal("fs-limb") || "-",
            pulse: getVal("fs-pulse") || "-",
            bp: getVal("fs-bp") || "-",
            respRate: getVal("fs-rr") || "-",
            urineMl: getVal("fs-urine"),
            spo2: getVal("fs-spo2") || "-",
            cvpOrPocus: getVal("fs-cvp") || "-",
            hct: hctParsed !== null && !isNaN(hctParsed) ? hctParsed : null,
            lactate: getVal("fs-lactate") || "-",
            respSupport: getVal("fs-resp") || "-",
            fluidOrder: getVal("fs-fluid") || "-",
            bloodOrder: getVal("fs-blood") || "-",
            note: getVal("fs-note") || ""
          };
          this.timelineEntries.push(newEntry);
          this.saveTimelineToStorage();
          this.updateWorkspaceModeSwitcher(plan);
          this.renderPrintSheet(plan);
          this.renderStageMonitoringView(document.getElementById("cdss-workspace-content"), plan);
          this.showToast(`\u0110\xE3 l\u01B0u m\u1ED1c di\u1EC5n ti\u1EBFn ${newEntry.time} (t\u1EF1 \u0111\u1ED3ng b\u1ED9 Ph\u1EE5 l\u1EE5c 15).`);
        });
      }
      container.querySelectorAll(".cdss-fs-del-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const id = e.currentTarget.getAttribute("data-del-id");
          if (!id) return;
          this.timelineEntries = this.timelineEntries.filter((item) => item.id !== id);
          this.saveTimelineToStorage();
          this.updateWorkspaceModeSwitcher(plan);
          this.renderPrintSheet(plan);
          this.renderStageMonitoringView(document.getElementById("cdss-workspace-content"), plan);
        });
      });
      const btnClear = container.querySelector("#btn-fs-clear");
      if (btnClear) {
        btnClear.addEventListener("click", () => {
          this.timelineEntries = [];
          this.saveTimelineToStorage();
          this.updateWorkspaceModeSwitcher(plan);
          this.renderPrintSheet(plan);
          this.renderStageMonitoringView(document.getElementById("cdss-workspace-content"), plan);
          this.showToast("\u0110\xE3 x\xF3a s\u1EA1ch b\u1EA3ng theo d\xF5i cho ca b\u1EC7nh m\u1EDBi.");
        });
      }
      const btnDemo = container.querySelector("#btn-fs-demo");
      if (btnDemo) {
        btnDemo.addEventListener("click", () => {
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
              time: "08:00",
              limbCrtPi: "Chi l\u1EA1nh, CRT 4s, PI 0.6%",
              pulse: "132",
              bp: "85/70",
              respRate: "26",
              urineMl: String(u1),
              spo2: "95",
              cvpOrPocus: "IVC x\u1EB9p >50%",
              hct: baseHct,
              lactate: "3.4",
              respSupport: "Oxy g\u1ECDng m\u0169i 3 L/ph",
              fluidOrder: `${plan.fluidInfo?.name || "RL"} ${firstRow?.rateMlKgH || 15} ml/kg/h (${rate1} ml/h)`,
              bloodOrder: "-",
              note: "Kh\u1EDFi \u0111\u1EA7u ch\u1ED1ng s\u1ED1c gi\u1EDD 1"
            },
            {
              id: `demo_2_${Date.now() + 1}`,
              time: "09:00",
              limbCrtPi: "Chi b\u1EDBt l\u1EA1nh, CRT 2.5s, PI 1.2%",
              pulse: "112",
              bp: "95/65",
              respRate: "22",
              urineMl: String(u2),
              spo2: "97",
              cvpOrPocus: "IVC x\u1EB9p 35%",
              hct: Math.max(36, baseHct - 4),
              lactate: "2.1",
              respSupport: "Oxy g\u1ECDng m\u0169i 2 L/ph",
              fluidOrder: `${plan.fluidInfo?.name || "RL"} ${fluidRows[1]?.rateMlKgH || 10} ml/kg/h (${rate2} ml/h)`,
              bloodOrder: "-",
              note: "Huy\u1EBFt \u0111\u1ED9ng c\u1EA3i thi\u1EC7n, gi\u1EA3m b\u1EADc t\u1ED1c \u0111\u1ED9"
            },
            {
              id: `demo_3_${Date.now() + 2}`,
              time: "11:00",
              limbCrtPi: "Chi \u1EA5m, CRT < 2s, PI 2.3%",
              pulse: "92",
              bp: "105/65",
              respRate: "20",
              urineMl: String(u3),
              spo2: "99",
              cvpOrPocus: "IVC b\xECnh th\u01B0\u1EDDng",
              hct: Math.max(35, baseHct - 7),
              lactate: "1.3",
              respSupport: "Kh\xED tr\u1EDDi",
              fluidOrder: `${plan.fluidInfo?.name || "RL"} ${fluidRows[2]?.rateMlKgH || 6} ml/kg/h (${rate3} ml/h)`,
              bloodOrder: "-",
              note: "Ra s\u1ED1c \u1ED5n \u0111\u1ECBnh, ti\u1EC3u kh\xE1"
            }
          ];
          this.saveTimelineToStorage();
          this.updateWorkspaceModeSwitcher(plan);
          this.renderPrintSheet(plan);
          this.renderStageMonitoringView(document.getElementById("cdss-workspace-content"), plan);
          this.showToast("\u0110\xE3 n\u1EA1p 3 m\u1ED1c di\u1EC5n ti\u1EBFn m\u1EABu (t\u1EF1 \u0111\u1ED3ng b\u1ED9 v\xE0o bi\u1EC3u \u0111\u1ED3 & Ph\u1EE5 l\u1EE5c 15).");
        });
      }
      const btnOpenPl15 = container.querySelector("#btn-fs-open-pl15");
      if (btnOpenPl15) {
        btnOpenPl15.addEventListener("click", () => {
          this.activeMonitoringSubTab = "referral";
          this.renderStageMonitoringView(document.getElementById("cdss-workspace-content"), plan);
        });
      }
    }
    renderTrendChartsSvg(entries, effectiveWeightKg, baselineHct) {
      const W = 380;
      const H = 132;
      const padL = 34;
      const padR = 16;
      const padT = 16;
      const padB = 24;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;
      const hctPoints = entries.map((e, i) => ({ xIdx: i, time: e.time, val: e.hct })).filter((p) => p.val !== null && !isNaN(p.val));
      const hctMin = 25;
      const hctMax = Math.max(55, ...hctPoints.map((p) => p.val + 3));
      const mapX = (idx, total) => total <= 1 ? padL + plotW / 2 : padL + idx / (total - 1) * plotW;
      const mapHctY = (v) => padT + plotH - (Math.max(hctMin, Math.min(hctMax, v)) - hctMin) / (hctMax - hctMin) * plotH;
      const hct40Y = mapHctY(40);
      const hctBaseY = baselineHct ? mapHctY(baselineHct) : null;
      const hctPolyline = hctPoints.map((p, idx) => `${mapX(idx, hctPoints.length).toFixed(1)},${mapHctY(p.val).toFixed(1)}`).join(" ");
      const urinePoints = entries.map((e, i) => {
        const raw = e.urineMl ? parseFloat(e.urineMl) : NaN;
        const perKg = !isNaN(raw) && effectiveWeightKg > 0 ? Math.round(raw / effectiveWeightKg * 100) / 100 : null;
        return { xIdx: i, time: e.time, val: perKg };
      }).filter((p) => p.val !== null);
      const uMax = Math.max(1.5, ...urinePoints.map((p) => p.val + 0.3));
      const mapUY = (v) => padT + plotH - Math.min(uMax, Math.max(0, v)) / uMax * plotH;
      const uTargetY = mapUY(0.5);
      const uPolyline = urinePoints.map((p, idx) => `${mapX(idx, urinePoints.length).toFixed(1)},${mapUY(p.val).toFixed(1)}`).join(" ");
      return `
      <div class="cdss-trend-grid" style="margin-bottom:1rem;">
        <!-- Hct Trend Card -->
        <div class="cdss-trend-card">
          <div class="cdss-trend-head">
            <span class="cdss-trend-title"><i class="fa-solid fa-droplet text-danger"></i> Di\u1EC5n ti\u1EBFn Hct (%)</span>
            <span class="cdss-trend-legend">Ng\u01B0\u1EE1ng c\xF4 \u0111\u1EB7c: 40%${baselineHct ? ` \xB7 N\u1EC1n: ${baselineHct}%` : ""}</span>
          </div>
          ${hctPoints.length === 0 ? `<div class="cdss-trend-empty">Ch\u01B0a c\xF3 s\u1ED1 li\u1EC7u Hct trong b\u1EA3ng m\u1ED1c.</div>` : `
            <svg viewBox="0 0 ${W} ${H}" class="cdss-trend-svg" role="img" aria-label="Bi\u1EC3u \u0111\u1ED3 di\u1EC5n ti\u1EBFn Hct">
              <line x1="${padL}" y1="${hct40Y}" x2="${W - padR}" y2="${hct40Y}" stroke="#d97706" stroke-width="1" stroke-dasharray="4 3" />
              <text x="${padL - 4}" y="${hct40Y + 3}" text-anchor="end" font-size="9" fill="#d97706" font-family="monospace">40</text>
              ${hctBaseY !== null ? `
                <line x1="${padL}" y1="${hctBaseY}" x2="${W - padR}" y2="${hctBaseY}" stroke="#0284c7" stroke-width="1" stroke-dasharray="2 3" />
              ` : ""}
              <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--cdss-border)" stroke-width="1" />
              ${hctPoints.length >= 2 ? `<polyline fill="none" stroke="#dc2626" stroke-width="2" points="${hctPolyline}" />` : ""}
              ${hctPoints.map((p, idx) => {
        const cx = mapX(idx, hctPoints.length);
        const cy = mapHctY(p.val);
        return `
                  <circle cx="${cx}" cy="${cy}" r="3.5" fill="${p.val >= 40 ? "#d97706" : p.val <= 35 ? "#dc2626" : "#0284c7"}" stroke="var(--cdss-surface)" stroke-width="1.5" />
                  <text x="${cx}" y="${cy - 7}" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--cdss-text)" font-family="monospace">${p.val}%</text>
                  <text x="${cx}" y="${H - 6}" text-anchor="middle" font-size="9" fill="var(--cdss-text-muted)" font-family="monospace">${this.escapeHtml(p.time)}</text>
                `;
      }).join("")}
            </svg>
          `}
        </div>

        <!-- Urine Trend Card -->
        <div class="cdss-trend-card">
          <div class="cdss-trend-head">
            <span class="cdss-trend-title"><i class="fa-solid fa-faucet-drip text-primary"></i> N\u01B0\u1EDBc ti\u1EC3u (ml/kg/gi\u1EDD \xB7 CN ${effectiveWeightKg}kg)</span>
            <span class="cdss-trend-legend">\u0110\xEDch &ge; 0,5 ml/kg/h</span>
          </div>
          ${urinePoints.length === 0 ? `<div class="cdss-trend-empty">Ch\u01B0a c\xF3 s\u1ED1 li\u1EC7u n\u01B0\u1EDBc ti\u1EC3u trong b\u1EA3ng m\u1ED1c.</div>` : `
            <svg viewBox="0 0 ${W} ${H}" class="cdss-trend-svg" role="img" aria-label="Bi\u1EC3u \u0111\u1ED3 n\u01B0\u1EDBc ti\u1EC3u theo gi\u1EDD">
              <line x1="${padL}" y1="${uTargetY}" x2="${W - padR}" y2="${uTargetY}" stroke="#059669" stroke-width="1" stroke-dasharray="4 3" />
              <text x="${padL - 4}" y="${uTargetY + 3}" text-anchor="end" font-size="9" fill="#059669" font-family="monospace">0.5</text>
              <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--cdss-border)" stroke-width="1" />
              ${urinePoints.length >= 2 ? `<polyline fill="none" stroke="#0284c7" stroke-width="2" points="${uPolyline}" />` : ""}
              ${urinePoints.map((p, idx) => {
        const cx = mapX(idx, urinePoints.length);
        const cy = mapUY(p.val);
        return `
                  <circle cx="${cx}" cy="${cy}" r="3.5" fill="${p.val < 0.5 ? "#dc2626" : "#059669"}" stroke="var(--cdss-surface)" stroke-width="1.5" />
                  <text x="${cx}" y="${cy - 7}" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--cdss-text)" font-family="monospace">${p.val}</text>
                  <text x="${cx}" y="${H - 6}" text-anchor="middle" font-size="9" fill="var(--cdss-text-muted)" font-family="monospace">${this.escapeHtml(p.time)}</text>
                `;
      }).join("")}
            </svg>
          `}
        </div>
      </div>
    `;
    }
    renderNursingTab(container, plan) {
      const isAdult = plan.patient.ageYears >= 16;
      container.innerHTML = `
      <section class="cdss-card" style="margin-top:0;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-user-nurse text-success"></i> Quy Tr\xECnh \u0110i\u1EC1u D\u01B0\u1EE1ng An To\xE0n &amp; Ch\u0103m S\xF3c T\u1EA1i Gi\u01B0\u1EDDng (${isAdult ? "Ng\u01B0\u1EDDi L\u1EDBn &ge; 16T" : "Tr\u1EBB Em &lt; 16T"})
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              Chu\u1EA9n h\xF3a theo M\u1EE5c 6, M\u1EE5c 7 &amp; ${isAdult ? "Ph\u1EE5 l\u1EE5c 17" : "Ph\u1EE5 l\u1EE5c 16"} \u2014 Q\u0110 3848/Q\u0110-BYT (08/12/2026)
            </div>
          </div>
          <span class="cdss-brand-badge">Ph\u1EE5 l\u1EE5c 16 &amp; 17 &amp; M\u1EE5c 7 &bull; Q\u0110 3848</span>
        </div>
        <div style="padding:1rem;">
          <ul class="cdss-nursing-list" style="margin:0;">
            ${plan.nursingInstructions.map((item) => `
              <li class="cdss-nursing-item">
                <i class="fa-solid fa-circle-check"></i>
                <span>${item}</span>
              </li>
            `).join("")}
          </ul>
        </div>
      </section>
    `;
    }
    buildDynamicReferralSummaryText(plan) {
      if (this.timelineEntries.length === 0) {
        return plan.referralSummaryText;
      }
      const recent = this.timelineEntries.slice(-5);
      const lines = [
        plan.referralSummaryText,
        "",
        `=== B\u1EA2NG DI\u1EC4N TI\u1EBEN \u0110\xC3 GHI NH\u1EACN T\u1EA0I GI\u01AF\u1EDCNG (${recent.length} M\u1ED0C G\u1EA6N NH\u1EA4T) ===`,
        ...recent.map(
          (e, i) => `[M\u1ED1c ${i + 1} - ${e.time}] Chi/CRT/PI: ${e.limbCrtPi} | M: ${e.pulse}, HA: ${e.bp}, NT: ${e.respRate}, SpO2: ${e.spo2}% | N\u01B0\u1EDBc ti\u1EC3u: ${e.urineMl ? `${e.urineMl} ml/h` : "-"} | CVP/POCUS: ${e.cvpOrPocus} | Hct: ${e.hct !== null ? `${e.hct}%` : "-"}, Lactat: ${e.lactate} | HH: ${e.respSupport} | D\u1ECBch: ${e.fluidOrder}${e.bloodOrder && e.bloodOrder !== "-" ? ` | M\xE1u: ${e.bloodOrder}` : ""}${e.note ? ` | Ghi ch\xFA: ${e.note}` : ""}`
        )
      ];
      return lines.join("\n");
    }
    renderReferralTab(container, plan) {
      const dynamicText = this.buildDynamicReferralSummaryText(plan);
      const syncedCount = Math.min(5, this.timelineEntries.length);
      container.innerHTML = `
      <section class="cdss-card" style="margin-top:0;">
        <div class="cdss-card-header">
          <div>
            <h2 class="cdss-card-title">
              <i class="fa-solid fa-truck-medical text-danger"></i> Gi\u1EA5y T\xF3m T\u1EAFt \u0110i\u1EC1u Tr\u1ECB K\xE8m Gi\u1EA5y Chuy\u1EC3n Tuy\u1EBFn (Ph\u1EE5 L\u1EE5c 15 \u2014 Q\u0110 3848/2026)
            </h2>
            <div style="font-size:0.78rem; color:var(--cdss-text-muted); margin-top:2px;">
              ${syncedCount > 0 ? `\u0110ang \u0111\u1ED3ng b\u1ED9 t\u1EF1 \u0111\u1ED9ng <strong>${syncedCount} m\u1ED1c di\u1EC5n ti\u1EBFn</strong> t\u1EEB Flowsheet v\xE0o v\u0103n b\u1EA3n sao ch\xE9p v\xE0 b\u1EA3ng A4 chuy\u1EC3n tuy\u1EBFn.` : "H\u1EA1n ch\u1EBF chuy\u1EC3n tuy\u1EBFn khi \u0111\xE3 v\xE0o s\u1ED1c n\u1EB7ng. Ghi nh\u1EADn th\xEAm c\xE1c m\u1ED1c \u1EDF tab 1 (Flowsheet) \u0111\u1EC3 t\u1EF1 \u0111\u1ED9ng \u0111i\u1EC1n v\xE0o b\u1EA3ng chuy\u1EC3n tuy\u1EBFn."}
            </div>
          </div>
          <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
            <button type="button" class="cdss-action-btn" id="btn-nursing-copy-referral" style="font-size:0.78rem; padding:0.4rem 0.8rem;">
              <i class="fa-solid fa-copy"></i> Sao Ch\xE9p M\u1EABu PL 15
            </button>
            <button type="button" class="cdss-action-btn cdss-action-btn--primary" id="btn-nursing-print-referral" style="font-size:0.78rem; padding:0.4rem 0.85rem;">
              <i class="fa-solid fa-print"></i> In A4 Gi\u1EA5y Chuy\u1EC3n Tuy\u1EBFn (PL 15)
            </button>
          </div>
        </div>
        <div style="padding:1rem;">
          <pre style="margin:0; padding:0.85rem; background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; font-family:var(--cdss-font-mono); font-size:0.74rem; line-height:1.52; white-space:pre-wrap; color:var(--cdss-text);">${this.escapeHtml(dynamicText)}</pre>
        </div>
      </section>
    `;
      const btnCopyRef = container.querySelector("#btn-nursing-copy-referral");
      if (btnCopyRef) {
        btnCopyRef.addEventListener("click", () => this.copyReferralSummary());
      }
      const btnPrintRef = container.querySelector("#btn-nursing-print-referral");
      if (btnPrintRef) {
        btnPrintRef.addEventListener("click", () => this.openPrintModal("referral"));
      }
    }
    updateMobileStickyBar(plan) {
      const elWeight = document.getElementById("mbar-weight");
      const elSeverity = document.getElementById("mbar-severity-badge");
      const elVolume = document.getElementById("mbar-volume-sub");
      if (elWeight) {
        elWeight.textContent = `${plan.weightResult.adjustedWeightKg} kg`;
      }
      if (elSeverity) {
        const sevMap = {
          warning_signs: "D\u1EA5u Hi\u1EC7u C\u1EA3nh B\xE1o",
          shock: "S\u1ED1c SXHD",
          severe_shock: "S\u1ED1c Nguy K\u1ECBch"
        };
        elSeverity.textContent = sevMap[plan.patient.severity];
      }
      if (elVolume) {
        elVolume.textContent = `T\u1ED5ng: ${plan.totalVolumeMl.toLocaleString("vi-VN")} ml (${plan.totalDurationHours}h)`;
      }
    }
    openPrintModal(preferredProtocol) {
      if (preferredProtocol) {
        this.printProtocolType = preferredProtocol;
      } else {
        if (this.activeWorkspaceMode === "stage_monitoring" && this.activeMonitoringSubTab === "referral") {
          this.printProtocolType = "referral";
        } else if (this.activeWorkspaceMode === "stage_fluids" && this.activeFluidSubMode === "colloid" || this.currentPlan?.branchDecision.branchType === "cpt") {
          this.printProtocolType = "colloid";
        } else {
          this.printProtocolType = "crystalloid";
        }
      }
      let modal = document.getElementById("cdss-print-modal-overlay");
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "cdss-print-modal-overlay";
        modal.className = "cdss-print-modal-overlay";
        document.body.appendChild(modal);
      }
      this.renderPrintModalContent();
      modal.classList.add("active");
    }
    closePrintModal() {
      const modal = document.getElementById("cdss-print-modal-overlay");
      if (modal) {
        modal.classList.remove("active");
      }
    }
    renderPrintModalContent() {
      const modal = document.getElementById("cdss-print-modal-overlay");
      if (!modal || !this.currentPlan) return;
      const plan = this.currentPlan;
      const isLiverImpaired = !!plan.fluidInfo?.isContraindicatedRL;
      const isAdult = plan.patient.ageYears >= 16;
      const safeColloidLimitPerKg = isAdult ? 30 : 60;
      const isReferral = this.printProtocolType === "referral";
      modal.innerHTML = `
      <div class="cdss-print-modal-dialog" onclick="event.stopPropagation()">
        <!-- Header -->
        <div class="cdss-print-modal-header">
          <div style="display:flex; align-items:center; gap:0.6rem;">
            <i class="fa-solid fa-print" style="color:var(--cdss-primary); font-size:1.15rem;"></i>
            <div>
              <h3 style="margin:0; font-size:0.96rem; font-weight:800; color:var(--cdss-text);">
                In Phi\u1EBFu Y L\u1EC7nh &amp; Chuy\u1EC3n Tuy\u1EBFn (Chu\u1EA9n A4 \u2014 Q\u0110 3848/2026)
              </h3>
              <div style="font-size:0.73rem; color:var(--cdss-text-muted); margin-top:1px;">
                \u0110\u1ECBnh d\u1EA1ng tinh g\u1ECDn 1 trang A4 &bull; T\u1ED1i \u01B0u c\xE0i m\xE1y Infusomat &bull; Q\u0110 3848/Q\u0110-BYT (08/12/2026)
              </div>
            </div>
          </div>
          <button type="button" class="cdss-weight-modal-close" id="btn-close-print-modal" title="\u0110\xF3ng">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div class="cdss-print-modal-body">
          <!-- 1. CH\u1ECCN M\u1EAAU PHI\u1EBEU IN -->
          <div>
            <label style="font-weight:700; font-size:0.8rem; color:var(--cdss-text); display:block; margin-bottom:0.4rem;">
              1. Ch\u1ECDn M\u1EABu Phi\u1EBFu C\u1EA7n In
            </label>
            <div class="cdss-print-proto-cards">
              <div class="cdss-print-proto-card ${this.printProtocolType === "crystalloid" ? "active" : ""}" id="modal-card-proto-crystalloid">
                <div class="cdss-print-proto-title">
                  <i class="fa-solid fa-droplet text-teal-600"></i>
                  <span>D\u1ECBch Tinh Th\u1EC3</span>
                </div>
                <div class="cdss-print-proto-desc">
                  Ph\xE1c \u0111\u1ED3 b\xF9 d\u1ECBch n\u1EA5c thang chu\u1EA9n Q\u0110 3848/BYT 2026 (RL / Ringer Acetate / NaCl 0,9%).
                </div>
              </div>

              <div class="cdss-print-proto-card ${this.printProtocolType === "colloid" ? "active" : ""}" id="modal-card-proto-colloid">
                <div class="cdss-print-proto-title">
                  <i class="fa-solid fa-flask-vial text-amber-600"></i>
                  <span>Cao Ph\xE2n T\u1EED (WHO 2025)</span>
                </div>
                <div class="cdss-print-proto-desc">
                  PL 6\u201310: Gi\u1EA3m li\u1EC1u CPT (\u01B0u ti\xEAn Dextran / Gelatin) &amp; chuy\u1EC3n \u0111i\u1EC7n gi\u1EA3i khi ra s\u1ED1c.
                </div>
              </div>

              <div class="cdss-print-proto-card ${this.printProtocolType === "referral" ? "active" : ""}" id="modal-card-proto-referral">
                <div class="cdss-print-proto-title">
                  <i class="fa-solid fa-truck-medical text-danger"></i>
                  <span>Chuy\u1EC3n Tuy\u1EBFn \u2014 PL 15</span>
                </div>
                <div class="cdss-print-proto-desc">
                  M\u1EABu Gi\u1EA5y t\xF3m t\u1EAFt \u0111i\u1EC1u tr\u1ECB SXHD k\xE8m gi\u1EA5y chuy\u1EC3n tuy\u1EBFn ch\xEDnh th\u1EE9c (Ph\u1EE5 l\u1EE5c 15).
                </div>
              </div>
            </div>
          </div>

          ${isReferral ? `
            <div style="padding:0.75rem 0.9rem; background:var(--cdss-surface-alt); border:1px solid var(--cdss-border-subtle); border-radius:8px; font-size:0.78rem; line-height:1.5; color:var(--cdss-text);">
              <strong style="color:var(--cdss-danger);"><i class="fa-solid fa-file-medical"></i> M\u1EABu Ph\u1EE5 L\u1EE5c 15 \u2014 Q\u0110 3848/Q\u0110-BYT (08/12/2026):</strong>
              Phi\u1EBFu A4 in s\u1EB5n th\xF4ng tin ng\u01B0\u1EDDi b\u1EC7nh, c\xE2n n\u1EB7ng hi\u1EC7u ch\u1EC9nh (PL 11), th\xF4ng s\u1ED1 hi\u1EC7n t\u1EA1i (\u0110\u1ED9 \u1EA5m chi / CRT / PI, m\u1EA1ch, HA, SpO\u2082, CVP / POCUS IVC, Hct, Lactat, d\u1ECBch truy\u1EC1n) k\xE8m c\xE1c c\u1ED9t theo d\xF5i di\u1EC5n ti\u1EBFn tr\xEAn \u0111\u01B0\u1EDDng chuy\u1EC3n vi\u1EC7n v\xE0 nguy\xEAn t\u1EAFc an to\xE0n b\u1EAFt bu\u1ED9c tr\u01B0\u1EDBc khi chuy\u1EC3n tuy\u1EBFn.
            </div>
          ` : `
            <!-- 2. L\u1EF0A CH\u1ECCN D\u1ECACH TRUY\u1EC0N CH\xCDNH X\xC1C -->
            <div>
              <label style="font-weight:700; font-size:0.8rem; color:var(--cdss-text); display:block; margin-bottom:0.4rem;">
                2. Lo\u1EA1i D\u1ECBch Truy\u1EC1n In Tr\xEAn Phi\u1EBFu
              </label>
              ${this.printProtocolType === "crystalloid" ? `
                <select id="modal-select-print-fluid" class="cdss-select" style="width:100%; font-weight:600; padding:0.5rem 0.65rem; border-radius:6px; border:1px solid var(--cdss-border); background:var(--cdss-surface); color:var(--cdss-text); font-size:0.82rem;">
                  <option value="auto" ${this.printFluidChoice === "auto" ? "selected" : ""}>
                    T\u1EF1 \u0111\u1ED9ng chu\u1EA9n h\xF3a theo men gan &amp; Q\u0110 3848 (${plan.fluidInfo?.name || "Ringer Lactate"})
                  </option>
                  <option value="ringer_acetate" ${this.printFluidChoice === "ringer_acetate" ? "selected" : ""}>
                    Ringer Acetate ${isLiverImpaired ? "(Khuy\u1EBFn c\xE1o \u01B0u ti\xEAn \u2014 T\u1ED5n th\u01B0\u01A1ng gan)" : ""}
                  </option>
                  <option value="ringer_lactate" ${this.printFluidChoice === "ringer_lactate" ? "selected" : ""} ${isLiverImpaired ? 'disabled style="color:#94a3b8;"' : ""}>
                    Ringer Lactate ${isLiverImpaired ? "(TR\xC1NH D\xD9NG do AST/ALT \u2265 400 U/L)" : ""}
                  </option>
                  <option value="nacl_09" ${this.printFluidChoice === "nacl_09" ? "selected" : ""}>
                    Natri Clorid 0,9%
                  </option>
                </select>
                ${isLiverImpaired ? `
                  <div style="margin-top:0.4rem; font-size:0.75rem; color:var(--cdss-danger); background:rgba(239,68,68,0.08); padding:0.35rem 0.6rem; border-radius:6px; border:1px solid rgba(239,68,68,0.25);">
                    <i class="fa-solid fa-triangle-exclamation"></i> <strong>L\u01B0u \xFD l\xE2m s\xE0ng:</strong> Ng\u01B0\u1EDDi b\u1EC7nh c\xF3 AST/ALT &ge; 400 U/L ho\u1EB7c suy gan c\u1EA5p. Phi\u1EBFu in \xE1p d\u1EE5ng <strong>Ringer Acetate</strong> ho\u1EB7c <strong>NaCl 0,9%</strong> theo M\u1EE5c 4.6 Q\u0110 3848.
                  </div>
                ` : ""}
              ` : `
                <select id="modal-select-print-colloid" class="cdss-select" style="width:100%; font-weight:600; padding:0.5rem 0.65rem; border-radius:6px; border:1px solid var(--cdss-border); background:var(--cdss-surface); color:var(--cdss-text); font-size:0.82rem;">
                  <option value="dextran40" ${this.selectedColloidType === "dextran40" ? "selected" : ""}>
                    Dextran 40 10% trong NaCl 0,9% (\u01AFu ti\xEAn h\xE0ng \u0111\u1EA7u \u2014 WHO 2025 &amp; Q\u0110 3848)
                  </option>
                  <option value="dextran70" ${this.selectedColloidType === "dextran70" ? "selected" : ""}>
                    Dextran 70 6% trong NaCl 0,9% (\u01AFu ti\xEAn \u2014 WHO 2025 &amp; Q\u0110 3848)
                  </option>
                  <option value="gelatin" ${this.selectedColloidType === "gelatin" ? "selected" : ""}>
                    Gelatin 4% (\u01AFu ti\xEAn tr\u01B0\u1EDBc HES theo WHO 2025 \u2014 theo d\xF5i s\xE1t Hct)
                  </option>
                  <option value="hes200" ${this.selectedColloidType === "hes200" ? "selected" : ""}>
                    6% HES 200/0.5 (H\u1EA1n ch\u1EBF theo WHO 2025 \u2014 c\u1EA5m \u1EDF AKI / RL\u0110M n\u1EB7ng / suy gan n\u1EB7ng)
                  </option>
                  <option value="hes130" ${this.selectedColloidType === "hes130" ? "selected" : ""}>
                    6% HES 130/0.4 (Thay th\u1EBF khi b\u1EA5t kh\u1EA3 kh\xE1ng \u2014 h\u1EA1n ch\u1EBF theo WHO 2025)
                  </option>
                </select>
                <div style="margin-top:0.4rem; font-size:0.75rem; color:var(--cdss-text-muted);">
                  Ng\u01B0\u1EE1ng c\xE2n nh\u1EAFc Albumin / tr\u1EA7n an to\xE0n CPT: <strong>${safeColloidLimitPerKg} ml/kg</strong> (${isAdult ? "Ng\u01B0\u1EDDi l\u1EDBn: \u2265 20\u201330 ml/kg" : "Tr\u1EBB em: \u2265 40\u201360 ml/kg"}). Khi ra s\u1ED1c chuy\u1EC3n sang \u0111i\u1EC7n gi\u1EA3i (<strong>${isLiverImpaired ? "Ringer Acetate / NaCl 0,9%" : "Ringer Lactate / NaCl 0,9%"}</strong>).
                </div>
              `}
            </div>

            <!-- 3. T\xD9Y CH\u1ECCN B\u1ED4 SUNG -->
            <div style="padding-top:0.45rem; border-top:1px dashed var(--cdss-border);">
              <label style="display:flex; align-items:center; gap:0.5rem; font-size:0.8rem; cursor:pointer; color:var(--cdss-text);">
                <input type="checkbox" id="modal-chk-print-vaso" ${this.includeVasopressorInPrint ? "checked" : ""} style="cursor:pointer;" />
                <span>In k\xE8m ph\xE1c \u0111\u1ED3 <strong>Thu\u1ED1c V\u1EADn M\u1EA1ch</strong> b\u01A1m ti\xEAm \u0111i\u1EC7n 50ml (Adrenalin / Noradrenalin / Dobutamin)</span>
              </label>
            </div>
          `}
        </div>

        <div class="cdss-print-modal-footer">
          <button type="button" class="cdss-action-btn" id="btn-cancel-print" style="padding:0.45rem 0.9rem; font-size:0.82rem;">
            \u0110\xF3ng
          </button>
          <button type="button" class="cdss-action-btn cdss-action-btn--primary" id="btn-execute-print" style="padding:0.45rem 1.25rem; font-size:0.84rem; font-weight:700; display:flex; align-items:center; gap:0.45rem;">
            <i class="fa-solid fa-print"></i>
            <span>${isReferral ? "In Gi\u1EA5y Chuy\u1EC3n Tuy\u1EBFn (PL 15)" : "In Phi\u1EBFu Y L\u1EC7nh (A4)"}</span>
          </button>
        </div>
      </div>
    `;
      modal.onclick = (e) => {
        if (e.target === modal) this.closePrintModal();
      };
      const btnClose = document.getElementById("btn-close-print-modal");
      if (btnClose) btnClose.onclick = () => this.closePrintModal();
      const btnCancel = document.getElementById("btn-cancel-print");
      if (btnCancel) btnCancel.onclick = () => this.closePrintModal();
      const cardCryst = document.getElementById("modal-card-proto-crystalloid");
      if (cardCryst) {
        cardCryst.onclick = () => {
          this.printProtocolType = "crystalloid";
          this.renderPrintModalContent();
        };
      }
      const cardColloid = document.getElementById("modal-card-proto-colloid");
      if (cardColloid) {
        cardColloid.onclick = () => {
          this.printProtocolType = "colloid";
          this.renderPrintModalContent();
        };
      }
      const cardReferral = document.getElementById("modal-card-proto-referral");
      if (cardReferral) {
        cardReferral.onclick = () => {
          this.printProtocolType = "referral";
          this.renderPrintModalContent();
        };
      }
      const selFluid = document.getElementById("modal-select-print-fluid");
      if (selFluid) {
        selFluid.onchange = () => {
          this.printFluidChoice = selFluid.value;
        };
      }
      const selColloid = document.getElementById("modal-select-print-colloid");
      if (selColloid) {
        selColloid.onchange = () => {
          this.selectedColloidType = selColloid.value;
        };
      }
      const chkVaso = document.getElementById("modal-chk-print-vaso");
      if (chkVaso) {
        chkVaso.onchange = () => {
          this.includeVasopressorInPrint = chkVaso.checked;
          const mainChkVaso = document.getElementById("chk-include-vaso");
          if (mainChkVaso) mainChkVaso.checked = chkVaso.checked;
        };
      }
      const btnExecute = document.getElementById("btn-execute-print");
      if (btnExecute) {
        btnExecute.onclick = () => {
          if (selFluid) this.printFluidChoice = selFluid.value;
          if (selColloid) this.selectedColloidType = selColloid.value;
          if (chkVaso) this.includeVasopressorInPrint = chkVaso.checked;
          this.renderPrintSheet(plan);
          this.closePrintModal();
          setTimeout(() => {
            window.print();
          }, 150);
        };
      }
    }
    renderPrintSheet(plan) {
      const el = document.getElementById("cdss-print-sheet");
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
      const now = /* @__PURE__ */ new Date();
      const dateFormatted = `${now.getDate().toString().padStart(2, "0")}/${(now.getMonth() + 1).toString().padStart(2, "0")}/${now.getFullYear()} ${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;
      const severityText = patient.severity === "warning_signs" ? "SXHD C\xF3 D\u1EA5u Hi\u1EC7u C\u1EA3nh B\xE1o (DHCB)" : patient.severity === "shock" ? "S\u1ED1c SXHD" : "S\u1ED1c SXHD N\u1EB7ng (M\u1EA1ch 0, HA 0)";
      const genderText = patient.gender === "male" ? "Nam" : "N\u1EEF";
      const perfusionSummary = [
        patient.crtSeconds !== void 0 ? `CRT ${patient.crtSeconds}s` : null,
        patient.perfusionIndex !== void 0 ? `PI ${patient.perfusionIndex}%` : null,
        plan.pocusInterpretation.status !== "unknown" ? `POCUS IVC: ${plan.pocusInterpretation.label}` : null
      ].filter(Boolean).join(" | ") || "Ch\u01B0a nh\u1EADp";
      if (this.printProtocolType === "referral") {
        const firstRow = fluidRows[0];
        const currentFluidText = firstRow ? `${plan.fluidInfo?.name || "RL/NaCl 0,9%"} ${firstRow.rateMlKgH} ml/kg/h (${firstRow.pumpRateMlH} ml/h)` : plan.fluidInfo?.name || "-";
        const hctText = patient.currentHctPercent !== void 0 ? `${patient.currentHctPercent}%` : "-";
        const cvpOrPocusText = patient.cvpValue !== void 0 ? `CVP ${patient.cvpValue} cmH\u2082O` : plan.pocusInterpretation.status !== "unknown" ? plan.pocusInterpretation.label : "-";
        const limbCrtPi = [
          patient.crtSeconds !== void 0 ? `CRT ${patient.crtSeconds}s` : null,
          patient.perfusionIndex !== void 0 ? `PI ${patient.perfusionIndex}%` : null
        ].filter(Boolean).join(", ") || "-";
        const extraLabs = [
          patient.liverEnzymesAST_ALT ? `AST/ALT ${patient.liverEnzymesAST_ALT}` : null,
          patient.plateletsCount ? `TC ${patient.plateletsCount}` : null
        ].filter(Boolean).join(", ") || "-";
        const cols = [];
        if (this.timelineEntries.length > 0) {
          this.timelineEntries.slice(-5).forEach((entry) => {
            cols.push({
              time: entry.time,
              limbCrtPi: entry.limbCrtPi || "-",
              pulse: entry.pulse || "-",
              bp: entry.bp || "-",
              respRate: entry.respRate || "-",
              urine: entry.urineMl ? `${entry.urineMl} ml` : "-",
              spo2: entry.spo2 || "-",
              cvpPocus: entry.cvpOrPocus || "-",
              hct: entry.hct !== null ? `${entry.hct}%` : "-",
              lactate: entry.lactate || "-",
              otherLab: "-",
              respSupport: entry.respSupport || "-",
              fluid: entry.fluidOrder || "-",
              blood: entry.bloodOrder || "-",
              otherTx: entry.note || "-"
            });
          });
        } else {
          cols.push({
            time: dateFormatted.split(" ")[1],
            limbCrtPi,
            pulse: "-",
            bp: "-",
            respRate: "-",
            urine: "-",
            spo2: "-",
            cvpPocus: cvpOrPocusText,
            hct: hctText,
            lactate: "-",
            otherLab: extraLabs,
            respSupport: patient.severity !== "warning_signs" ? "Th\u1EDF oxy 2\u20136 L/ph" : "-",
            fluid: currentFluidText,
            blood: "-",
            otherTx: "-"
          });
        }
        while (cols.length < 5) {
          cols.push({
            time: ".... : ....",
            limbCrtPi: "",
            pulse: "",
            bp: "",
            respRate: "",
            urine: "",
            spo2: "",
            cvpPocus: "",
            hct: "",
            lactate: "",
            otherLab: "",
            respSupport: "",
            fluid: "",
            blood: "",
            otherTx: ""
          });
        }
        const renderRowCells = (getter, bold = false) => cols.map((c) => `<td style="text-align:center;${bold ? " font-weight:700;" : ""}">${this.escapeHtml(getter(c))}</td>`).join("");
        el.innerHTML = `
        <div class="cdss-print-page">
          <div class="cdss-print-header">
            <div class="cdss-print-header-left">
              <div class="cdss-print-dept">S\u1EDE Y T\u1EBE / B\u1EC6NH VI\u1EC6N ........................</div>
              <div class="cdss-print-subdept">Khoa: ................ | M\xE3 BA: ................</div>
            </div>
            <div class="cdss-print-header-center">
              <h1 class="cdss-print-main-title">GI\u1EA4Y T\xD3M T\u1EAET \u0110I\u1EC0U TR\u1ECA SXH DENGUE K\xC8M GI\u1EA4Y CHUY\u1EC2N TUY\u1EBEN</h1>
              <div class="cdss-print-sub-title">(Ph\u1EE5 l\u1EE5c 15 \u2014 Ban h\xE0nh k\xE8m theo Quy\u1EBFt \u0111\u1ECBnh s\u1ED1 3848/Q\u0110-BYT ng\xE0y 08/12/2026 c\u1EE7a B\u1ED9 tr\u01B0\u1EDFng B\u1ED9 Y t\u1EBF)</div>
            </div>
            <div class="cdss-print-header-right">
              <div>Th\u1EDDi \u0111i\u1EC3m l\u1EADp: <strong>${dateFormatted}</strong></div>
              <div>\u0110\xE1nh d\u1EA5u &ldquo;-&rdquo; n\u1EBFu kh\xF4ng c\xF3 th\xF4ng tin</div>
            </div>
          </div>

          <div class="cdss-print-patient-box">
            <div class="cdss-print-row">
              <span>H\u1ECD t\xEAn ng\u01B0\u1EDDi b\u1EC7nh: <strong>........................................................................</strong></span>
              <span>Tu\u1ED5i: <strong>${patient.ageYears} tu\u1ED5i</strong></span>
              <span>Gi\u1EDBi: <strong>${genderText}</strong></span>
              <span>CN th\u1EF1c: <strong>${weightResult.actualWeightKg} kg</strong></span>
              <span class="cdss-print-weight-highlight">CN t\xEDnh d\u1ECBch (PL 11): <strong>${weightResult.adjustedWeightKg} kg</strong></span>
            </div>
            <div class="cdss-print-row" style="margin-top:4px; padding-top:3px; border-top:1px dashed #cbd5e1;">
              <span>Ch\u1EA9n \u0111o\xE1n: <strong style="text-transform:uppercase;">${severityText}</strong></span>
              <span>\u0110\xE1p \u1EE9ng: <strong>${branchDecision.title}</strong></span>
              <span>T\u01B0\u1EDBi m\xE1u / POCUS: <strong>${perfusionSummary}</strong></span>
            </div>
          </div>

          <table class="cdss-print-table">
            <thead>
              <tr>
                <th style="width:12%;">NH\xD3M</th>
                <th style="width:23%;">TH\xD4NG S\u1ED0 THEO D\xD5I</th>
                ${cols.map((c) => `<th style="width:13%;">${this.escapeHtml(c.time)}</th>`).join("")}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td rowspan="7" style="font-weight:800; text-align:center;">L\xE2m s\xE0ng</td>
                <td><strong>\u0110\u1ED9 \u1EA5m chi, CRT ho\u1EB7c PI</strong></td>
                ${renderRowCells((c) => c.limbCrtPi)}
              </tr>
              <tr>
                <td><strong>M\u1EA1ch</strong> (l\u1EA7n/ph\xFAt)</td>
                ${renderRowCells((c) => c.pulse)}
              </tr>
              <tr>
                <td><strong>Huy\u1EBFt \xE1p</strong> (mmHg)</td>
                ${renderRowCells((c) => c.bp)}
              </tr>
              <tr>
                <td><strong>Nh\u1ECBp th\u1EDF</strong> (l\u1EA7n/ph\xFAt)</td>
                ${renderRowCells((c) => c.respRate)}
              </tr>
              <tr>
                <td><strong>N\u01B0\u1EDBc ti\u1EC3u</strong> (ml)</td>
                ${renderRowCells((c) => c.urine)}
              </tr>
              <tr>
                <td><strong>SpO\u2082</strong> (%)</td>
                ${renderRowCells((c) => c.spo2)}
              </tr>
              <tr>
                <td><strong>CVP (cmH\u2082O) / Si\xEAu \xE2m POCUS</strong></td>
                ${renderRowCells((c) => c.cvpPocus)}
              </tr>
              <tr>
                <td rowspan="3" style="font-weight:800; text-align:center;">X\xE9t nghi\u1EC7m</td>
                <td><strong>Hct</strong> (%)</td>
                ${renderRowCells((c) => c.hct, true)}
              </tr>
              <tr>
                <td><strong>Lactat</strong> (mmol/L)</td>
                ${renderRowCells((c) => c.lactate)}
              </tr>
              <tr>
                <td><strong>Kh\xE1c</strong> (AST/ALT, TC, \u0110\u01B0\u1EDDng huy\u1EBFt...)</td>
                ${renderRowCells((c) => c.otherLab)}
              </tr>
              <tr>
                <td rowspan="4" style="font-weight:800; text-align:center;">X\u1EED tr\xED</td>
                <td><strong>H\u1ED7 tr\u1EE3 h\xF4 h\u1EA5p</strong></td>
                ${renderRowCells((c) => c.respSupport)}
              </tr>
              <tr>
                <td><strong>D\u1ECBch truy\u1EC1n</strong> (lo\u1EA1i, t\u1ED1c \u0111\u1ED9)</td>
                ${renderRowCells((c) => c.fluid)}
              </tr>
              <tr>
                <td><strong>M\xE1u / Ch\u1EBF ph\u1EA9m m\xE1u</strong></td>
                ${renderRowCells((c) => c.blood)}
              </tr>
              <tr>
                <td><strong>Kh\xE1c</strong> (V\u1EADn m\u1EA1ch, ABCD, ghi r\xF5)</td>
                ${renderRowCells((c) => c.otherTx)}
              </tr>
            </tbody>
          </table>

          <div class="cdss-print-safety-notes" style="margin-top:8px;">
            <strong>L\u01AFU \xDD B\u1EAET BU\u1ED8C KHI CHUY\u1EC2N TUY\u1EBEN (Ph\u1EE5 l\u1EE5c 15 \u2014 Q\u0110 3848/Q\u0110-BYT 08/12/2026):</strong><br>
            (1) H\u1EA1n ch\u1EBF chuy\u1EC3n tuy\u1EBFn \u0111\u1ED1i v\u1EDBi ng\u01B0\u1EDDi b\u1EC7nh SXH Dengue \u0111\xE3 v\xE0o s\u1ED1c n\u1EB7ng. B\u1EC7nh vi\u1EC7n tuy\u1EBFn t\u1EC9nh x\xE2y d\u1EF1ng n\u0103ng l\u1EF1c x\u1EED tr\xED nh\u01B0 tuy\u1EBFn cu\u1ED1i khu v\u1EF1c; t\u0103ng c\u01B0\u1EDDng h\u1ED9i ch\u1EA9n b\u1EC7nh vi\u1EC7n tuy\u1EBFn tr\xEAn.<br>
            (2) Trong tr\u01B0\u1EDDng h\u1EE3p b\u1EAFt bu\u1ED9c chuy\u1EC3n vi\u1EC7n: \u0110\xE1nh gi\xE1 v\xE0 \u1ED5n \u0111\u1ECBnh t\xECnh tr\u1EA1ng huy\u1EBFt \u0111\u1ED9ng tr\u01B0\u1EDBc khi chuy\u1EC3n, thi\u1EBFt l\u1EADp \u0111\u01B0\u1EDDng truy\u1EC1n t\u0129nh m\u1EA1ch v\u1EEFng ch\u1EAFc, chu\u1EA9n b\u1ECB \u0111\u1EA7y \u0111\u1EE7 ph\u01B0\u01A1ng ti\u1EC7n c\u1EA5p c\u1EE9u c\u01A1 b\u1EA3n v\xE0 ti\u1EBFp t\u1EE5c c\u1EA5p c\u1EE9u li\xEAn t\u1EE5c tr\xEAn \u0111\u01B0\u1EDDng v\u1EADn chuy\u1EC3n. Gi\u1EA5y chuy\u1EC3n tuy\u1EBFn s\u1EED d\u1EE5ng m\u1EABu theo quy \u0111\u1ECBnh hi\u1EC7n h\xE0nh.
          </div>

          <div class="cdss-print-signatures">
            <div class="cdss-print-sign-col">
              <div style="font-weight:bold;">NH\xC2N VI\xCAN Y T\u1EBE H\u1ED8 T\u1ED0NG</div>
              <div style="font-style:italic; font-size:0.82em;">(K\xFD v\xE0 ghi r\xF5 h\u1ECD t\xEAn)</div>
              <div style="margin-top:30px; font-weight:bold;">............................................................</div>
            </div>
            <div class="cdss-print-sign-col">
              <div style="font-weight:bold;">B\xC1C S\u0128 \u0110I\u1EC0U TR\u1ECA / CHUY\u1EC2N TUY\u1EBEN</div>
              <div style="font-style:italic; font-size:0.82em;">(K\xFD v\xE0 ghi r\xF5 h\u1ECD t\xEAn)</div>
              <div style="margin-top:30px; font-weight:bold;">............................................................</div>
            </div>
          </div>
        </div>
      `;
        return;
      }
      const isColloid = this.printProtocolType === "colloid";
      const colloidMeta = DENGUE_COLLOID_METADATA[this.selectedColloidType] || DENGUE_COLLOID_METADATA.dextran40;
      let indicatedFluidName = "";
      let isContraindicatedRL = false;
      if (isColloid) {
        indicatedFluidName = colloidMeta.name;
      } else {
        if (this.printFluidChoice === "ringer_acetate") {
          indicatedFluidName = "Ringer Acetate";
        } else if (this.printFluidChoice === "nacl_09") {
          indicatedFluidName = "Natri Clorid 0,9%";
        } else if (this.printFluidChoice === "ringer_lactate") {
          indicatedFluidName = "Ringer Lactate";
        } else {
          indicatedFluidName = plan.fluidInfo?.name || "Ringer Lactate";
        }
        isContraindicatedRL = !!plan.fluidInfo?.isContraindicatedRL;
      }
      const sheetTitle = isColloid ? "PHI\u1EBEU THEO D\xD5I TRUY\u1EC0N D\u1ECACH CAO PH\xC2N T\u1EEC (CPT) SXHD DENGUE" : "PHI\u1EBEU THEO D\xD5I &amp; Y L\u1EC6NH TRUY\u1EC0N D\u1ECACH TINH TH\u1EC2 SXHD DENGUE";
      const sheetSubtitle = isColloid ? "(Ph\xE1c \u0111\u1ED3 Gi\u1EA3m li\u1EC1u CPT WHO 2025 &amp; Chuy\u1EC3n \u0110i\u1EC7n gi\u1EA3i \u2014 Ph\u1EE5 l\u1EE5c 6\u201310, Q\u0110 3848/Q\u0110-BYT 08/12/2026)" : "(Ph\xE1c \u0111\u1ED3 B\xF9 d\u1ECBch Tinh th\u1EC3 N\u1EA5c thang \u2014 Quy\u1EBFt \u0111\u1ECBnh s\u1ED1 3848/Q\u0110-BYT ng\xE0y 08/12/2026)";
      const displayRows = [];
      if (isColloid) {
        colloidPlan.rows.forEach((r) => {
          const stageShort = r.stageName.replace(/^Cữ\s*\d+\s*:\s*/i, "").trim();
          let monitorShort = r.monitoringNotes.replace(/Bù dịch cao phân tử đẳng trương\.?\s*/gi, "").replace(/Bù dịch tinh thể đẳng trương\.?\s*/gi, "").replace(/Đo Hct ngay kết thúc/gi, "\u0110o Hct sau").trim();
          if (!monitorShort) monitorShort = "Theo d\xF5i M, HA, CRT/PI, NT, n\u01B0\u1EDBc ti\u1EC3u";
          const rowFluidName = r.fluidKind === "colloid" ? colloidMeta.shortName : plan.fluidInfo?.isContraindicatedRL ? "Ringer Acetate (\u0110i\u1EC7n gi\u1EA3i)" : "Ringer Lactate (\u0110i\u1EC7n gi\u1EA3i)";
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
        fluidRows.forEach((r) => {
          const stageShort = r.stageName.replace(/^Cữ\s*\d+\s*:\s*/i, "").trim();
          let monitorShort = r.monitoringNotes.replace(/Bù dịch tinh thể đẳng trương\.?\s*/gi, "").replace(/Đo Hct ngay kết thúc/gi, "\u0110o Hct sau").trim();
          if (!monitorShort) monitorShort = "Theo d\xF5i M, HA, CRT/PI, NT, n\u01B0\u1EDBc ti\u1EC3u";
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
      const colloidScheduleVol = isColloid ? colloidPlan.rows.reduce((sum, r) => sum + r.stepVolumeMl, 0) : 0;
      const colloidScheduleDur = isColloid ? colloidPlan.rows.reduce((sum, r) => sum + r.durationHours, 0) : 0;
      const totalVol = isColloid ? colloidScheduleVol : totalVolumeMl;
      const totalDur = isColloid ? colloidScheduleDur || 8 : totalDurationHours;
      const mlPerKg = Math.round(totalVol / weightResult.adjustedWeightKg);
      let bottlesSummary = "";
      if (isColloid) {
        const cBot = Math.ceil(colloidPlan.totalColloidVolumeMl / 500);
        const cryBot = Math.max(0, Math.ceil((colloidScheduleVol - colloidPlan.totalColloidVolumeMl) / 500));
        bottlesSummary = `${cBot} chai ${colloidMeta.shortName} (500ml) + ${cryBot} chai \u0110i\u1EC7n gi\u1EA3i (${plan.fluidInfo?.name || "Ringer Lactate"})`;
      } else {
        const b500 = Math.ceil(totalVolumeMl / 500);
        bottlesSummary = `${b500} chai 500ml (${indicatedFluidName})`;
      }
      const isVasopressorNeeded = this.includeVasopressorInPrint || patient.clinicalResponse === "refractory_shock_cvp" || branchDecision.branchType === "refractory_shock";
      el.innerHTML = `
      <div class="cdss-print-page">
        <!-- 1. HEADER C\u01A0 QUAN TINH GI\u1EA2N CHU\u1EA8N B\u1EC6NH VI\u1EC6N -->
        <div class="cdss-print-header">
          <div class="cdss-print-header-left">
            <div class="cdss-print-dept">KHOA C\u1EA4P C\u1EE8U / H\u1ED2I S\u1EE8C T\xCDCH C\u1EF0C</div>
            <div class="cdss-print-subdept">Bu\u1ED3ng/Gi\u01B0\u1EDDng: ................ | M\xE3 BA: ................</div>
          </div>
          <div class="cdss-print-header-center">
            <h1 class="cdss-print-main-title">${sheetTitle}</h1>
            <div class="cdss-print-sub-title">${sheetSubtitle}</div>
          </div>
          <div class="cdss-print-header-right">
            <div>Th\u1EDDi \u0111i\u1EC3m l\u1EADp: <strong>${dateFormatted}</strong></div>
            <div>B\xE1c s\u0129 ch\u1EC9 \u0111\u1ECBnh: <strong>BS. ........................</strong></div>
          </div>
        </div>

        <!-- 2. TH\xD4NG TIN B\u1EC6NH NH\xC2N & D\u1ECACH CH\u1EC8 \u0110\u1ECANH TINH G\u1ECCN -->
        <div class="cdss-print-patient-box">
          <div class="cdss-print-row">
            <span>H\u1ECD v\xE0 t\xEAn ng\u01B0\u1EDDi b\u1EC7nh: <strong>...........................................................................</strong></span>
            <span>Tu\u1ED5i: <strong>${patient.ageYears} tu\u1ED5i</strong></span>
            <span>Gi\u1EDBi: <strong>${genderText}</strong></span>
            <span>C\xE2n th\u1EF1c: <strong>${weightResult.actualWeightKg} kg</strong></span>
            <span class="cdss-print-weight-highlight">
              C\xC2N T\xCDNH D\u1ECACH (PL 11): <strong>${weightResult.adjustedWeightKg} kg</strong>
              ${weightResult.isObese ? '<em style="font-size:0.8em; color:#b91c1c;">(\u0110\xC3 HI\u1EC6U CH\u1EC8NH)</em>' : ""}
            </span>
          </div>

          <div class="cdss-print-row" style="margin-top: 4px; padding-top: 3px; border-top: 1px dashed #cbd5e1;">
            <span>Ch\u1EA9n \u0111o\xE1n: <strong style="text-transform:uppercase;">${severityText}</strong></span>
            <span>T\u01B0\u1EDBi m\xE1u / POCUS: <strong>${perfusionSummary}</strong></span>
            <span>
              D\u1ECBch ch\u1EC9 \u0111\u1ECBnh: <strong style="font-size:1.02em; text-transform:uppercase; color:#0369a1;">${indicatedFluidName}</strong>
              ${isContraindicatedRL ? '<span style="color:#b91c1c; font-weight:700; font-size:0.82em; margin-left:4px;">(TR\xC1NH RL DO T\u1ED4N TH\u01AF\u01A0NG GAN)</span>' : ""}
            </span>
          </div>
        </div>

        <!-- 3. B\u1EA2NG C\u1ECCC D\u1ECACH 5 C\u1ED8T CHU\u1EA8N L\xC2M S\xC0NG -->
        <table class="cdss-print-table">
          <thead>
            <tr>
              <th style="width: 17%;">C\u1EEE TRUY\u1EC0N &amp; GI\u1EDC</th>
              <th style="width: 20%;">LO\u1EA0I D\u1ECACH TRUY\u1EC0N</th>
              <th style="width: 25%;">C\xC0I M\xC1Y TRUY\u1EC0N D\u1ECACH</th>
              <th style="width: 21%;">TREO D\u1ECACH T\u1EA0I C\u1ECCC</th>
              <th style="width: 17%;">THEO D\xD5I &amp; \u0110D K\xDD</th>
            </tr>
          </thead>
          <tbody>
            ${displayRows.map((r) => `
              <tr>
                <td style="text-align: center;">
                  <div style="font-weight: 800; font-size: 1.05em;">C\u1EEF ${r.stepIndex} <span style="font-size:0.85em; font-weight:600;">(${r.durationHours}h)</span></div>
                  <div style="font-weight: 700; margin: 2px 0; font-size: 0.95em;">${r.timeWindow}</div>
                  <div style="font-size: 0.78em; color: #444;">${r.stageShort}</div>
                </td>
                <td>
                  <div style="font-weight: 800; font-size: 0.98em; color: #0f172a;">${r.fluidName}</div>
                  <div style="font-size: 0.76em; color: #555; margin-top: 1px;">Quy c\xE1ch: Chai 500ml</div>
                </td>
                <td>
                  <div>T\u1ED0C \u0110\u1ED8 C\xC0I M\xC1Y: <strong style="font-size: 1.15em; color: #0284c7;">${r.pumpRateMlH} ml/h</strong></div>
                  <div style="font-size: 0.88em; margin-top: 1px;">TH\u1EC2 T\xCDCH (VTBI): <strong>${r.vtbiMl.toLocaleString("vi-VN")} ml</strong> / ${r.durationHours}h</div>
                  <div style="font-size: 0.76em; color: #555; margin-top: 1px;">Ph\xE1c \u0111\u1ED3: ${r.rateMlKgH} ml/kg/h</div>
                </td>
                <td>
                  <div style="font-weight: 700; font-size: 0.92em;">
                    ${r.bottlesToHang > 0 ? `Treo th\xEAm: +${r.bottlesToHang} chai 500ml` : "D\xF9ng d\u1ECBch s\u1EB5n c\xF3"}
                  </div>
                  <div style="font-size: 0.82em; margin-top: 1px;">
                    T\u1ED5ng t\u1EA1i c\u1ECDc: <strong>${r.totalAtPoleMl.toLocaleString("vi-VN")} ml</strong>
                  </div>
                  ${r.remainingAfterStep > 0 ? `
                    <div style="font-size: 0.76em; color: #555;">(D\u01B0 sau c\u1EEF: ${r.remainingAfterStep} ml)</div>
                  ` : ""}
                </td>
                <td>
                  ${r.hctCheckRequired ? `
                    <div style="font-weight: 800; color: #b91c1c; font-size: 0.84em; margin-bottom: 2px;">
                      [!] \u0110O L\u1EA0I HCT (${r.durationHours}h)
                    </div>
                  ` : ""}
                  <div style="font-size: 0.78em; color: #444; line-height: 1.25;">${r.monitorShort}</div>
                  <div style="font-size: 0.76em; color: #555; margin-top: 4px;">\u0110D K\xFD: ............</div>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>

        <!-- 4. D\u1EA2I T\u1ED4NG K\u1EBET D\u1ECACH -->
        <div class="cdss-print-summary-strip">
          <span>T\u1ED5ng l\u01B0\u1EE3ng d\u1ECBch: <strong>${totalVol.toLocaleString("vi-VN")} ml</strong> (~<strong>${mlPerKg} ml/kg</strong>)</span>
          <span>Th\u1EDDi gian d\u1EF1 ki\u1EBFn: <strong>${totalDur} gi\u1EDD</strong> (${displayRows.length} c\u1EEF)</span>
          <span>D\u1EF1 tr\xF9 s\u1ED1 chai: <strong>${bottlesSummary}</strong></span>
        </div>

        <!-- 5. PH\xC1C \u0110\u1ED2 V\u1EACN M\u1EA0CH B\u01A0M TI\xCAM \u0110I\u1EC6N 50ML (Q\u0110 3848/Q\u0110-BYT 2026) -->
        ${isVasopressorNeeded ? `
          <div class="cdss-print-vaso-box">
            <div style="font-weight: bold; text-transform: uppercase; font-size: 0.85em; margin-bottom: 2px; border-bottom: 1px dotted #666; padding-bottom: 2px;">
              PH\xC1C \u0110\u1ED2 V\u1EACN M\u1EA0CH B\u01A0M TI\xCAM \u0110I\u1EC6N 50ML \u2014 Q\u0110 3848/Q\u0110-BYT 2026 (\xC1P D\u1EE4NG KHI CVP &gt; 15 cmH\u2082O / POCUS D\u01AF D\u1ECACH)
            </div>
            <div style="font-size: 8.4pt; line-height: 1.38; margin-top: 3px;">
              <div><strong>&bull; Adrenalin (C\xF2n s\u1ED1c / s\u1ED1c l\u1EA1nh):</strong> Pha <strong>${adr.totalMg} mg</strong> (0,3 &times; ${adr.patientWeightKg}kg) v\u1EEBa \u0111\u1EE7 50ml Glucose 5%. Li\u1EC1u: <strong>${adr.standardDoseRange}</strong> (T\u1ED1c \u0111\u1ED9 b\u01A1m: <strong>${adr.recommendedPumpRateMlH}</strong>; 1 ml/h = 0,1 \xB5g/kg/p).</div>
              <div><strong>&bull; Noradrenalin (Gi\u1EA3m kh\xE1ng l\u1EF1c m\u1EA1ch):</strong> Pha <strong>${n.totalMg} mg</strong> (0,3 &times; ${n.patientWeightKg}kg) v\u1EEBa \u0111\u1EE7 50ml Glucose 5%. Li\u1EC1u: <strong>${n.standardDoseRange}</strong> (T\u1ED1c \u0111\u1ED9 b\u01A1m: <strong>${n.recommendedPumpRateMlH}</strong>; 1 ml/h = 0,1 \xB5g/kg/p).</div>
              <div><strong>&bull; Dobutamin (Qu\xE1 t\u1EA3i / Ph\xF9 ph\u1ED5i / Gi\u1EA3m co b\xF3p):</strong> Pha <strong>${dob.totalMg} mg</strong> (3 &times; ${dob.patientWeightKg}kg) v\u1EEBa \u0111\u1EE7 50ml Glucose 5%. Li\u1EC1u: <strong>${dob.standardDoseRange}</strong> (T\u1ED1c \u0111\u1ED9 b\u01A1m: <strong>${dob.recommendedPumpRateMlH}</strong>; 1 ml/h = 1 \xB5g/kg/p).</div>
              <div style="font-size: 7.8pt; color: #444; margin-top: 2px;">
                <em>* N\u1EBFu CVP 10\u201315 cmH\u2082O (kh\xF4ng qu\xE1 t\u1EA3i): l\xE0m PLR ho\u1EB7c Test CPT 5 ml/kg/30p; ch\u1EC9 b\xF9 ti\u1EBFp n\u1EBFu CO/VTI ho\u1EB7c PI t\u0103ng &ge; 10%.</em>
              </div>
            </div>
          </div>
        ` : ""}

        <!-- 6. L\u01AFU \xDD \u0110I\u1EC0U D\u01AF\u1EE0NG AN TO\xC0N -->
        <div class="cdss-print-safety-notes">
          <strong>L\u01B0u \xFD \u0111i\u1EC1u d\u01B0\u1EE1ng an to\xE0n (Q\u0110 3848/Q\u0110-BYT 08/12/2026):</strong>
          (1) \u0110\xE1nh gi\xE1 \u0111\u1ED9 \u1EA5m chi, CRT (&lt; 2s) ho\u1EB7c ch\u1EC9 s\u1ED1 PI (&gt; 1,4%), m\u1EA1ch, HA, SpO\u2082 v\xE0 \u0111o l\u1EA1i Hct t\u1EA1i gi\u01B0\u1EDDng tr\u01B0\u1EDBc m\u1ED7i l\u1EA7n thay \u0111\u1ED5i t\u1ED1c \u0111\u1ED9 d\u1ECBch.
          (2) \u0110\xEDch n\u01B0\u1EDBc ti\u1EC3u &ge; 0,5 \u2013 1 ml/kg/gi\u1EDD. B\xE1o B\xE1c s\u0129 ngay v\xE0 NG\u01AFNG D\u1ECACH n\u1EBFu xu\u1EA5t hi\u1EC7n qu\xE1 t\u1EA3i tu\u1EA7n ho\xE0n ho\u1EB7c d\u1ECDa ph\xF9 ph\u1ED5i c\u1EA5p.
          (3) Ng\u01B0ng truy\u1EC1n d\u1ECBch t\u0129nh m\u1EA1ch khi l\xE2m s\xE0ng v\xE0 Hct \u1ED5n \u0111\u1ECBnh (th\u01B0\u1EDDng 24 gi\u1EDD sau khi h\u1EBFt s\u1ED1c, giai \u0111o\u1EA1n h\u1ED3i ph\u1EE5c sau N6\u20137).
        </div>

        <!-- 7. CH\u1EEE K\xDD X\xC1C NH\u1EACN Y L\u1EC6NH -->
        <div class="cdss-print-signatures">
          <div class="cdss-print-sign-col">
            <div style="font-weight: bold;">\u0110I\u1EC0U D\u01AF\u1EE0NG THEO D\xD5I</div>
            <div style="font-style: italic; font-size: 0.82em;">(K\xFD v\xE0 ghi r\xF5 h\u1ECD t\xEAn)</div>
            <div style="margin-top: 30px; font-weight: bold;">............................................................</div>
          </div>
          <div class="cdss-print-sign-col">
            <div style="font-weight: bold;">B\xC1C S\u0128 CH\u1EC8 \u0110\u1ECANH Y L\u1EC6NH</div>
            <div style="font-style: italic; font-size: 0.82em;">(K\xFD v\xE0 ghi r\xF5 h\u1ECD t\xEAn)</div>
            <div style="margin-top: 30px; font-weight: bold;">............................................................</div>
          </div>
        </div>
      </div>
    `;
    }
    copyReferralSummary() {
      if (!this.currentPlan) return;
      this.copyToClipboard(
        this.buildDynamicReferralSummaryText(this.currentPlan),
        "\u0110\xE3 sao ch\xE9p M\u1EABu Gi\u1EA5y T\xF3m T\u1EAFt \u0110i\u1EC1u Tr\u1ECB Chuy\u1EC3n Tuy\u1EBFn (Ph\u1EE5 l\u1EE5c 15 \u2014 Q\u0110 3848)!"
      );
    }
    copyHandoverReport() {
      if (!this.currentPlan) return;
      const p = this.currentPlan;
      const perfusionLine = [
        p.patient.crtSeconds !== void 0 ? `CRT: ${p.patient.crtSeconds}s` : null,
        p.patient.perfusionIndex !== void 0 ? `PI: ${p.patient.perfusionIndex}% (${p.piInterpretation?.label || ""})` : null,
        p.pocusInterpretation.status !== "unknown" ? `POCUS IVC: ${p.pocusInterpretation.label}` : null
      ].filter(Boolean).join(" | ");
      const text = [
        `B\xC1O C\xC1O GIAO BAN D\u1ECACH TRUY\u1EC0N SXHD DENGUE (Q\u0110 3848/Q\u0110-BYT 08/12/2026)`,
        `- B\u1EC7nh nh\xE2n: ${p.patient.ageYears} tu\u1ED5i (${p.patient.gender === "male" ? "Nam" : "N\u1EEF"}) | N\u1EB7ng th\u1EF1c t\u1EBF: ${p.weightResult.actualWeightKg} kg`,
        `- C\xE2n t\xEDnh d\u1ECBch (Ph\u1EE5 l\u1EE5c 11): ${p.weightResult.adjustedWeightKg} kg ${p.weightResult.isObese ? "(\u0110\xC3 HI\u1EC6U CH\u1EC8NH)" : ""}`,
        `- Ph\xE2n \u0111\u1ED9: ${p.patient.severity === "warning_signs" ? "SXHD c\xF3 d\u1EA5u hi\u1EC7u c\u1EA3nh b\xE1o" : p.patient.severity === "shock" ? "S\u1ED1c SXHD" : "S\u1ED1c SXHD n\u1EB7ng"}`,
        perfusionLine ? `- T\u01B0\u1EDBi m\xE1u / POCUS: ${perfusionLine}` : null,
        `- \u0110\xE1nh gi\xE1 \u0111\xE1p \u1EE9ng: ${p.branchDecision.title}`,
        `- H\u01B0\u1EDBng x\u1EED tr\xED: ${p.branchDecision.recommendedFluid}`,
        `- K\u1EBF ho\u1EA1ch c\u1ECDc d\u1ECBch:`,
        ...p.fluidRows.map((r) => `  + C\u1EEF ${r.stepIndex} (${r.timeWindow}): C\xE0i m\xE1y ${r.pumpRateMlH} ml/h (VTBI: ${r.totalMl} ml, KVO: ${r.kvoRateMlH} ml/h) | Ph\xE1c \u0111\u1ED3: ${r.rateMlKgH} ml/kg/h (${r.dropsPerMin} gi\u1ECDt/ph\xFAt) | Treo th\xEAm: ${r.bottlesToHang} chai | T\u1EA1i c\u1ECDc: ${r.totalAtPoleMl} ml`),
        `- T\u1ED5ng d\u1ECBch: ${p.totalVolumeMl} ml trong ${p.totalDurationHours} gi\u1EDD.`,
        `- L\u01B0u \xFD theo d\xF5i: \u0110\u1ED9 \u1EA5m chi, CRT/PI, SpO2, n\u01B0\u1EDBc ti\u1EC3u >= 0,5-1 ml/kg/h, \u0111o l\u1EA1i Hct tr\u01B0\u1EDBc khi gi\u1EA3m t\u1ED1c \u0111\u1ED9 d\u1ECBch.`
      ].filter(Boolean).join("\n");
      this.copyToClipboard(text, "\u0110\xE3 sao ch\xE9p b\u1EA3ng b\xE0n giao c\u1ECDc d\u1ECBch (Q\u0110 3848) v\xE0o b\u1ED9 nh\u1EDB t\u1EA1m!");
    }
    copySoapPlan() {
      if (!this.currentPlan) return;
      this.copyToClipboard(
        this.currentPlan.soapExportText,
        "\u0110\xE3 sao ch\xE9p K\u1EBF ho\u1EA1ch SOAP Plan Q\u0110 3848 (B\u1EC7nh \xC1n / DocSpace)!"
      );
    }
    copyToClipboard(text, successMsg) {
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
    fallbackCopyText(text, successMsg) {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-9999px";
      textArea.style.top = "0";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand("copy");
        this.showToast(successMsg);
      } catch (err) {
        this.showToast("Kh\xF4ng th\u1EC3 sao ch\xE9p y l\u1EC7nh, vui l\xF2ng th\u1EED l\u1EA1i!");
      }
      document.body.removeChild(textArea);
    }
    showToast(msg) {
      const toast = document.getElementById("cdss-toast");
      const toastText = document.getElementById("cdss-toast-text");
      if (!toast || !toastText) return;
      toastText.textContent = msg;
      toast.classList.add("visible");
      setTimeout(() => {
        toast.classList.remove("visible");
      }, 3200);
    }
  };
  if (typeof window !== "undefined") {
    window.DengueCDSSController = DengueCDSSController;
  }
  return __toCommonJS(dengue_ui_exports);
})();
