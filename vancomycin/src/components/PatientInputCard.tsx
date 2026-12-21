import React, { useState } from 'react';
import {
  User,
  Scale,
  Droplet,
  Building2,
  AlertTriangle,
  ArrowRightLeft,
  Activity,
  ChevronDown,
  ChevronUp,
  Edit3,
  Calendar,
  Ruler
} from 'lucide-react';
import { PatientProfile, RenalCalculations } from '../types';

interface PatientInputCardProps {
  patient: PatientProfile;
  renal: RenalCalculations;
  onChange: (updated: Partial<PatientProfile>) => void;
  defaultCollapsed?: boolean;
}

const NEPHROTOXIC_DRUGS = [
  'Piperacillin/Tazobactam',
  'Flucloxacillin',
  'Aminoglycoside',
  'Furosemide (Lợi tiểu)',
  'Amphotericin B',
  'Thuốc cản quang IV',
  'Thuốc vận mạch'
];

export const PatientInputCard: React.FC<PatientInputCardProps> = ({
  patient,
  renal,
  onChange,
  defaultCollapsed = false
}) => {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);

  // Local state for smooth typing without 0-glitches
  const [rawAge, setRawAge] = useState<string>(String(patient.age ?? ''));
  const [rawWeight, setRawWeight] = useState<string>(String(patient.weight ?? ''));
  const [rawHeight, setRawHeight] = useState<string>(String(patient.height ?? ''));
  const [rawScr, setRawScr] = useState<string>(String(patient.scrValue ?? ''));

  // Sync from props if external load/reset happens
  React.useEffect(() => {
    setRawAge(String(patient.age ?? ''));
    setRawWeight(String(patient.weight ?? ''));
    setRawHeight(String(patient.height ?? ''));
    setRawScr(String(patient.scrValue ?? ''));
  }, [patient.age, patient.weight, patient.height, patient.scrValue]);

  const toggleNephrotoxin = (drug: string) => {
    const list = [...patient.concomitantNephrotoxins];
    const idx = list.indexOf(drug);
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.push(drug);
    }
    onChange({ concomitantNephrotoxins: list });
  };

  const toggleScrUnit = () => {
    if (patient.scrUnit === 'umol_L') {
      const newScr = Number((patient.scrValue / 88.4).toFixed(2));
      onChange({ scrUnit: 'mg_dL', scrValue: newScr });
      setRawScr(String(newScr));
    } else {
      const newScr = Math.round(patient.scrValue * 88.4);
      onChange({ scrUnit: 'umol_L', scrValue: newScr });
      setRawScr(String(newScr));
    }
  };

  const handleAgeChange = (val: string) => {
    setRawAge(val);
    const num = Number(val);
    if (!isNaN(num) && num >= 0) {
      onChange({ age: num });
    }
  };

  const handleWeightChange = (val: string) => {
    setRawWeight(val);
    const num = Number(val);
    if (!isNaN(num) && num > 0) {
      onChange({ weight: num });
    }
  };

  const handleHeightChange = (val: string) => {
    setRawHeight(val);
    const num = Number(val);
    if (!isNaN(num) && num > 0) {
      onChange({ height: num });
    }
  };

  const handleScrChange = (val: string) => {
    setRawScr(val);
    const num = Number(val);
    if (!isNaN(num) && num > 0) {
      onChange({ scrValue: num });
    }
  };

  return (
    <div className="bg-white dark:bg-[#111c2e] rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-4 sm:p-5 transition-colors">
      {/* Header with Title & Collapse Toggle */}
      <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 flex items-center justify-center shrink-0 border border-teal-100 dark:border-teal-800/70">
            <User className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 tracking-tight truncate">
              Bệnh Nhân &amp; Chức Năng Thận
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Cockcroft-Gault · CKD-EPI · ASHP/IDSA 2020
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 rounded-lg transition-colors flex items-center gap-1 cursor-pointer border border-slate-200/70 dark:border-slate-700 shrink-0 whitespace-nowrap"
          title={isCollapsed ? 'Mở rộng biểu mẫu' : 'Thu gọn biểu mẫu'}
        >
          {isCollapsed ? (
            <>
              <Edit3 className="w-3 h-3 text-teal-600 dark:text-teal-400" />
              <span>Mở</span>
              <ChevronDown className="w-3 h-3" />
            </>
          ) : (
            <>
              <span>Thu gọn</span>
              <ChevronUp className="w-3 h-3" />
            </>
          )}
        </button>
      </div>

      {/* COLLAPSED SUMMARY VIEW */}
      {isCollapsed ? (
        <div
          onClick={() => setIsCollapsed(false)}
          className="cursor-pointer bg-slate-50 dark:bg-[#0b1120] hover:bg-teal-50/40 dark:hover:bg-teal-950/20 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-y-2 gap-x-3 text-xs transition-colors"
        >
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-slate-900 dark:text-slate-100">
              {patient.gender === 'male' ? 'Nam' : 'Nữ'}, {patient.age} {patient.ageUnit === 'years' ? 'tuổi' : 'tuần'}
            </span>
            <span className="text-slate-300 dark:text-slate-600">·</span>
            <span className="text-slate-700 dark:text-slate-300 font-medium font-mono tabular-nums">
              {patient.weight} kg, {patient.height} cm
            </span>
            <span className="text-[10px] bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-1.5 py-0.5 rounded font-semibold tabular-nums">
              BMI {renal.bmi}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 dark:text-slate-400 font-medium">CrCl:</span>
              <span className={`font-black font-mono tabular-nums text-xs ${
                renal.crcl >= 90 ? 'text-emerald-700 dark:text-emerald-400' :
                renal.crcl >= 50 ? 'text-teal-700 dark:text-teal-400' :
                renal.crcl >= 30 ? 'text-amber-700 dark:text-amber-400' : 'text-rose-700 dark:text-rose-400'
              }`}>
                {renal.crcl} mL/phút
              </span>
            </div>

            <span className="text-[11px] text-teal-700 dark:text-teal-400 font-bold underline underline-offset-2 whitespace-nowrap">
              Chỉnh sửa &rarr;
            </span>
          </div>
        </div>
      ) : (
        /* EXPANDED FULL INPUT VIEW */
        <div className="space-y-4">
          {/* Dedicated Patient Group Segmented Row */}
          <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-[#0b1120] p-1 rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs font-semibold">
            <button
              type="button"
              onClick={() => onChange({ patientType: 'adult', ageUnit: 'years', age: Math.max(18, patient.age) })}
              className={`py-1.5 px-2 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                patient.patientType === 'adult'
                  ? 'bg-white dark:bg-slate-800 text-teal-800 dark:text-teal-300 shadow-2xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Người lớn
            </button>
            <button
              type="button"
              onClick={() => onChange({ patientType: 'pediatric', ageUnit: 'years', age: 8 })}
              className={`py-1.5 px-2 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                patient.patientType === 'pediatric'
                  ? 'bg-white dark:bg-slate-800 text-teal-800 dark:text-teal-300 shadow-2xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Trẻ em
            </button>
            <button
              type="button"
              onClick={() => onChange({ patientType: 'neonatal', ageUnit: 'weeks', age: 3 })}
              className={`py-1.5 px-2 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                patient.patientType === 'neonatal'
                  ? 'bg-white dark:bg-slate-800 text-teal-800 dark:text-teal-300 shadow-2xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Sơ sinh
            </button>
          </div>

          {/* Spacious 2-Column Demographics Grid */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            {/* Age */}
            <div>
              <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                <span>Tuổi ({patient.ageUnit === 'years' ? 'năm' : 'tuần'})</span>
              </label>
              <input
                type="number"
                min="0"
                max="120"
                value={rawAge}
                onChange={(e) => handleAgeChange(e.target.value)}
                placeholder="VD: 62"
                className="w-full h-9 px-3 text-xs bg-slate-50 dark:bg-[#0b1120] border border-slate-300 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-[#0f172a] focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 dark:focus:border-teal-400 outline-none transition-colors font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100"
              />
            </div>

            {/* Gender */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Giới tính
              </label>
              <div className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-[#0b1120] p-0.5 rounded-xl h-9 border border-slate-200/80 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => onChange({ gender: 'male' })}
                  className={`text-xs font-semibold rounded-lg transition-all flex items-center justify-center cursor-pointer ${
                    patient.gender === 'male'
                      ? 'bg-white dark:bg-slate-800 text-teal-900 dark:text-teal-300 shadow-2xs font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Nam
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ gender: 'female' })}
                  className={`text-xs font-semibold rounded-lg transition-all flex items-center justify-center cursor-pointer ${
                    patient.gender === 'female'
                      ? 'bg-white dark:bg-slate-800 text-teal-900 dark:text-teal-300 shadow-2xs font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Nữ
                </button>
              </div>
            </div>

            {/* Weight */}
            <div>
              <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                <Scale className="w-3 h-3 text-slate-400 shrink-0" />
                <span>Cân nặng</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  max="250"
                  step="0.5"
                  value={rawWeight}
                  onChange={(e) => handleWeightChange(e.target.value)}
                  placeholder="VD: 65"
                  className="w-full h-9 pl-3 pr-9 text-xs bg-slate-50 dark:bg-[#0b1120] border border-slate-300 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-[#0f172a] focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 dark:focus:border-teal-400 outline-none transition-colors font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100"
                />
                <span className="absolute right-3 top-2.5 text-[11px] text-slate-400 dark:text-slate-500 font-semibold pointer-events-none">
                  kg
                </span>
              </div>
            </div>

            {/* Height */}
            <div>
              <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                <Ruler className="w-3 h-3 text-slate-400 shrink-0" />
                <span>Chiều cao</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="30"
                  max="220"
                  step="1"
                  value={rawHeight}
                  onChange={(e) => handleHeightChange(e.target.value)}
                  placeholder="VD: 168"
                  className="w-full h-9 pl-3 pr-9 text-xs bg-slate-50 dark:bg-[#0b1120] border border-slate-300 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-[#0f172a] focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 dark:focus:border-teal-400 outline-none transition-colors font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100"
                />
                <span className="absolute right-3 top-2.5 text-[11px] text-slate-400 dark:text-slate-500 font-semibold pointer-events-none">
                  cm
                </span>
              </div>
            </div>

            {/* Serum Creatinine (Full-width col-span-2) */}
            <div className="col-span-2">
              <div className="flex items-center justify-between gap-2 mb-1">
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <Droplet className="w-3 h-3 text-teal-600 dark:text-teal-400 shrink-0" />
                  <span>Creatinin huyết thanh (SCr)</span>
                </label>
                <button
                  type="button"
                  onClick={toggleScrUnit}
                  className="inline-flex items-center gap-1 text-[10px] font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/70 px-2 py-0.5 rounded-md border border-teal-200 dark:border-teal-800/70 transition-colors cursor-pointer whitespace-nowrap"
                  title="Nhấn để chuyển đổi giữa µmol/L và mg/dL"
                >
                  <ArrowRightLeft className="w-2.5 h-2.5" />
                  <span>Đổi sang {patient.scrUnit === 'umol_L' ? 'mg/dL' : 'µmol/L'}</span>
                </button>
              </div>
              <div className="relative">
                <input
                  type="number"
                  min="0.1"
                  max="2000"
                  step={patient.scrUnit === 'umol_L' ? '1' : '0.01'}
                  value={rawScr}
                  onChange={(e) => handleScrChange(e.target.value)}
                  placeholder={patient.scrUnit === 'umol_L' ? 'VD: 110' : 'VD: 1.24'}
                  className="w-full h-9 pl-3 pr-20 text-xs bg-slate-50 dark:bg-[#0b1120] border border-slate-300 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-[#0f172a] focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 dark:focus:border-teal-400 outline-none transition-colors font-mono tabular-nums font-black text-slate-900 dark:text-slate-100"
                />
                <span className="absolute right-3 top-2.5 text-[11px] text-slate-500 dark:text-slate-400 font-mono font-bold pointer-events-none">
                  {patient.scrUnit === 'umol_L' ? 'µmol/L' : 'mg/dL'}
                </span>
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap items-center justify-between gap-1">
                <span className="font-mono tabular-nums">
                  Quy đổi: {patient.scrUnit === 'umol_L' ? `${renal.scrMgDl} mg/dL` : `${renal.scrUmolL} µmol/L`}
                </span>
                <span className="italic text-slate-400 dark:text-slate-500">Nữ cao tuổi SCr &lt; 60 chuẩn hóa 60</span>
              </div>
            </div>

            {/* Indication (Full-width col-span-2) */}
            <div className="col-span-2">
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Chỉ định điều trị
              </label>
              <div className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-[#0b1120] p-0.5 rounded-xl min-h-[38px] border border-slate-200/80 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => onChange({ indication: 'severe_mrsa' })}
                  className={`py-1.5 px-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center cursor-pointer whitespace-nowrap ${
                    patient.indication === 'severe_mrsa'
                      ? 'bg-white dark:bg-slate-800 text-teal-900 dark:text-teal-300 shadow-2xs font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Nhiễm MRSA nặng
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ indication: 'non_severe' })}
                  className={`py-1.5 px-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center cursor-pointer whitespace-nowrap ${
                    patient.indication === 'non_severe'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-2xs font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Nhiễm khuẩn khác
                </button>
              </div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-1">
                {patient.indication === 'severe_mrsa' ? 'Mục tiêu AUC24: 400 – 600 mg·h/L' : 'Mục tiêu AUC24: 400 – 600 (hoặc đáy 10–15 mg/L)'}
              </span>
            </div>
          </div>

          {/* High-Yield Renal & Weight Metrics Strip */}
          <div className="p-3 bg-slate-50 dark:bg-[#0b1120] rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                <span className="text-slate-600 dark:text-slate-400 font-medium">CrCl (Cockcroft-Gault):</span>
                <span className={`font-black font-mono tabular-nums text-sm ${
                  renal.crcl >= 90 ? 'text-emerald-700 dark:text-emerald-400' :
                  renal.crcl >= 50 ? 'text-teal-700 dark:text-teal-400' :
                  renal.crcl >= 30 ? 'text-amber-700 dark:text-amber-400' : 'text-rose-700 dark:text-rose-400'
                }`}>
                  {renal.crcl} mL/phút
                </span>
              </div>
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono">
                {renal.crclUsedWeight}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] pt-1.5 border-t border-slate-200/70 dark:border-slate-800">
              <div className="flex items-center gap-1">
                <span className="text-slate-500 dark:text-slate-400">eGFR:</span>
                <span className="font-mono tabular-nums font-bold text-slate-800 dark:text-slate-100">{renal.egfrCkdEpi}</span>
                <span className="text-slate-400 dark:text-slate-500">mL/phút/1.73m²</span>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 dark:text-slate-400">BMI:</span>
                <strong className="font-mono tabular-nums text-slate-800 dark:text-slate-100">{renal.bmi}</strong>
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                  renal.bmi >= 30
                    ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                    : 'bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}>
                  {renal.bmiClassification}
                </span>
              </div>

              <span className="text-slate-600 dark:text-slate-400">
                IBW: <strong className="font-mono tabular-nums text-slate-800 dark:text-slate-100">{renal.ibw} kg</strong>
              </span>

              {renal.bmi >= 30 && (
                <span className="text-teal-800 dark:text-teal-300 font-bold bg-teal-50 dark:bg-teal-950/60 px-1.5 py-0.5 rounded border border-teal-200 dark:border-teal-800/70 font-mono tabular-nums">
                  ABW: {renal.abw} kg
                </span>
              )}
            </div>
          </div>

          {/* Clinical Setting & Dialysis Controls (Stacked Full-Width Rows — No Clipping) */}
          <div className="space-y-3 text-xs">
            {/* Ward vs ICU */}
            <div>
              <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Khoa điều trị</span>
              </label>
              <div className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-[#0b1120] p-0.5 rounded-xl min-h-[38px] border border-slate-200/80 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => onChange({ clinicalSetting: 'ward' })}
                  className={`py-1.5 px-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center cursor-pointer whitespace-nowrap ${
                    patient.clinicalSetting === 'ward'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-2xs font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Khoa thường
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ clinicalSetting: 'icu' })}
                  className={`py-1.5 px-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center cursor-pointer whitespace-nowrap ${
                    patient.clinicalSetting === 'icu'
                      ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/70 shadow-2xs font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Hồi sức (ICU)
                </button>
              </div>
            </div>

            {/* Renal / Dialysis Status */}
            <div>
              <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                <Droplet className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Tình trạng thận &amp; Phương thức lọc máu</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 bg-slate-100 dark:bg-[#0b1120] p-1 rounded-xl border border-slate-200/80 dark:border-slate-800 text-[11px]">
                <button
                  type="button"
                  onClick={() => onChange({ renalStatus: 'normal_or_ckd' })}
                  className={`min-h-[34px] py-1.5 px-1.5 rounded-lg font-semibold transition-all text-center flex items-center justify-center cursor-pointer whitespace-nowrap ${
                    patient.renalStatus === 'normal_or_ckd'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-2xs font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Không lọc
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ renalStatus: 'intermittent_hd' })}
                  className={`min-h-[34px] py-1.5 px-1.5 rounded-lg font-semibold transition-all text-center flex items-center justify-center cursor-pointer whitespace-nowrap ${
                    patient.renalStatus === 'intermittent_hd'
                      ? 'bg-white dark:bg-slate-800 text-blue-800 dark:text-blue-300 shadow-2xs font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  IHD chu kỳ
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ renalStatus: 'crrt' })}
                  className={`min-h-[34px] py-1.5 px-1.5 rounded-lg font-semibold transition-all text-center flex items-center justify-center cursor-pointer whitespace-nowrap ${
                    patient.renalStatus === 'crrt'
                      ? 'bg-white dark:bg-slate-800 text-purple-800 dark:text-purple-300 shadow-2xs font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Lọc CRRT
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ renalStatus: 'sled' })}
                  className={`min-h-[34px] py-1.5 px-1.5 rounded-lg font-semibold transition-all text-center flex items-center justify-center cursor-pointer whitespace-nowrap ${
                    patient.renalStatus === 'sled'
                      ? 'bg-white dark:bg-slate-800 text-indigo-800 dark:text-indigo-300 shadow-2xs font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Lọc SLED
                </button>
              </div>
            </div>
          </div>

          {/* IHD Membrane & Timing Controls (if Dialysis is selected) */}
          {patient.renalStatus === 'intermittent_hd' && (
            <div className="p-3 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/70 rounded-xl space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-blue-950 dark:text-blue-200 text-[11px]">Màng lọc:</span>
                <div className="flex bg-blue-100/80 dark:bg-blue-950/70 p-0.5 rounded-lg border border-blue-200/70 dark:border-blue-800/60">
                  <button
                    type="button"
                    onClick={() => onChange({ hdDialyzerPermeability: 'high' })}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                      patient.hdDialyzerPermeability !== 'low'
                        ? 'bg-white dark:bg-slate-800 text-blue-900 dark:text-blue-200 shadow-2xs'
                        : 'text-blue-700 dark:text-blue-400'
                    }`}
                  >
                    High-flux
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange({ hdDialyzerPermeability: 'low' })}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                      patient.hdDialyzerPermeability === 'low'
                        ? 'bg-white dark:bg-slate-800 text-blue-900 dark:text-blue-200 shadow-2xs'
                        : 'text-blue-700 dark:text-blue-400'
                    }`}
                  >
                    Low-flux
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-blue-950 dark:text-blue-200 text-[11px]">Thời điểm truyền:</span>
                <div className="flex bg-blue-100/80 dark:bg-blue-950/70 p-0.5 rounded-lg border border-blue-200/70 dark:border-blue-800/60">
                  <button
                    type="button"
                    onClick={() => onChange({ hdTiming: 'after_dialysis' })}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                      patient.hdTiming !== 'intradialytic'
                        ? 'bg-white dark:bg-slate-800 text-blue-900 dark:text-blue-200 shadow-2xs'
                        : 'text-blue-700 dark:text-blue-400'
                    }`}
                  >
                    Sau buổi lọc
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange({ hdTiming: 'intradialytic' })}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                      patient.hdTiming === 'intradialytic'
                        ? 'bg-white dark:bg-slate-800 text-blue-900 dark:text-blue-200 shadow-2xs'
                        : 'text-blue-700 dark:text-blue-400'
                    }`}
                  >
                    60–90p cuối lọc
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Nephrotoxic Drugs Row */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-1 mb-2">
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>Thuốc gây độc thận dùng kèm</span>
                {patient.concomitantNephrotoxins.length > 0 && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300">
                    {patient.concomitantNephrotoxins.length} thuốc
                  </span>
                )}
              </label>
              <span className="text-[10px] text-slate-400 dark:text-slate-500">Tăng nguy cơ AKI</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {NEPHROTOXIC_DRUGS.map((drug) => {
                const isSelected = patient.concomitantNephrotoxins.includes(drug);
                return (
                  <button
                    key={drug}
                    type="button"
                    onClick={() => toggleNephrotoxin(drug)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200 border border-rose-300 dark:border-rose-800'
                        : 'bg-slate-50 dark:bg-[#0b1120] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {isSelected ? '✓ ' : '+ '}
                    {drug}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
