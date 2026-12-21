/**
 * HepaCDSS Input Panel Component
 * Giao diện nhập liệu lâm sàng trực quan, hỗ trợ chuyển đổi đơn vị và cảnh báo an toàn nhầm đơn vị.
 */

import React, { useState } from 'react';
import {
  AscitesGrade,
  CustomULNSettings,
  EncephalopathyGrade,
  HepaInputData,
  ULNStandard,
  UltrasoundBiliaryDilatation,
  UnitPreferences,
} from '../types';
import { UnitConverter } from '../engine/units';
import { PatternEngine } from '../engine/pattern';
import {
  AlertCircle,
  Activity,
  HeartPulse,
  Flame,
  RotateCcw,
  Sliders,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface InputPanelProps {
  input: HepaInputData;
  onChange: (data: HepaInputData) => void;
  units: UnitPreferences;
  onUnitsChange: (units: UnitPreferences) => void;
  standard: ULNStandard;
  onStandardChange: (std: ULNStandard) => void;
  customULNs?: Partial<CustomULNSettings>;
  onReset: () => void;
}

const INPUT_BASE =
  'w-full px-3 py-1.5 text-sm font-semibold font-mono bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500 focus:outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors';

const SELECT_BASE =
  'w-full px-2.5 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500 focus:outline-none transition-colors';

export const InputPanel: React.FC<InputPanelProps> = ({
  input,
  onChange,
  units,
  onUnitsChange,
  standard,
  customULNs,
  onReset,
}) => {
  const [showAdvancedLabs, setShowAdvancedLabs] = useState(false);
  const [showClinicalContext, setShowClinicalContext] = useState(true);

  // Tính ULN hiện tại để hiển thị cho bác sĩ
  const currentULNs = PatternEngine.resolveULN(
    input.gender,
    standard,
    customULNs,
    {
      altUln: input.altUln,
      astUln: input.astUln,
      alpUln: input.alpUln,
      ggtUln: input.ggtUln,
    },
    {
      isPregnancyThirdTrimester: input.isPregnancyThirdTrimester,
      isChildOrAdolescent: input.isChildOrAdolescent,
    }
  );

  // Kiểm tra cảnh báo nhầm lẫn đơn vị (Plausibility Safety Check)
  const unitWarnings = UnitConverter.validatePlausibility({
    bilirubin: { value: input.totalBilirubin, unit: units.bilirubin },
    albumin: input.albumin ? { value: input.albumin, unit: units.albumin } : undefined,
    creatinine: input.creatinine ? { value: input.creatinine, unit: units.creatinine } : undefined,
  });

  const handleBilirubinUnitToggle = () => {
    const nextUnit = units.bilirubin === 'umol_l' ? 'mg_dl' : 'umol_l';
    let newTotal = input.totalBilirubin;
    let newDirect = input.directBilirubin;
    if (nextUnit === 'mg_dl') {
      newTotal = UnitConverter.bilirubinToMgDl(input.totalBilirubin, 'umol_l');
      if (newDirect !== undefined) newDirect = UnitConverter.bilirubinToMgDl(newDirect, 'umol_l');
    } else {
      newTotal = UnitConverter.bilirubinToUmolL(input.totalBilirubin, 'mg_dl');
      if (newDirect !== undefined) newDirect = UnitConverter.bilirubinToUmolL(newDirect, 'mg_dl');
    }
    onUnitsChange({ ...units, bilirubin: nextUnit });
    onChange({
      ...input,
      totalBilirubin: newTotal,
      directBilirubin: newDirect,
      bilirubinUnit: nextUnit,
    });
  };

  const handleAlbuminUnitToggle = () => {
    const nextUnit = units.albumin === 'g_l' ? 'g_dl' : 'g_l';
    let newAlb = input.albumin;
    if (newAlb !== undefined) {
      if (nextUnit === 'g_dl') newAlb = UnitConverter.albuminToGDl(newAlb, 'g_l');
      else newAlb = UnitConverter.albuminToGL(newAlb, 'g_dl');
    }
    onUnitsChange({ ...units, albumin: nextUnit });
    onChange({ ...input, albumin: newAlb, albuminUnit: nextUnit });
  };

  const handleCreatinineUnitToggle = () => {
    const nextUnit = units.creatinine === 'umol_l' ? 'mg_dl' : 'umol_l';
    let newCr = input.creatinine;
    if (newCr !== undefined) {
      if (nextUnit === 'mg_dl') newCr = UnitConverter.creatinineToMgDl(newCr, 'umol_l');
      else newCr = UnitConverter.creatinineToUmolL(newCr, 'mg_dl');
    }
    onUnitsChange({ ...units, creatinine: nextUnit });
    onChange({ ...input, creatinine: newCr, creatinineUnit: nextUnit });
  };

  return (
    <div className="bg-white dark:bg-[#111c2e] rounded-xl shadow-2xs border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 space-y-5 transition-colors">
      {/* Tiêu đề & Nút thao tác nhanh */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2 min-w-0">
          <Activity className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
          <h2 className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-100 truncate">
            Thông Số Xét Nghiệm &amp; Lâm Sàng
          </h2>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 whitespace-nowrap transition cursor-pointer shrink-0"
          title="Đặt lại thông số mặc định"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Mặc định</span>
        </button>
      </div>

      {/* Cảnh báo nhầm lẫn đơn vị (Plausibility Alert) */}
      {unitWarnings.length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/70 p-3 rounded-lg space-y-1.5">
          {unitWarnings.map((w, idx) => (
            <div key={idx} className="flex items-start gap-2 text-xs text-amber-900 dark:text-amber-200">
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Cảnh báo nhầm đơn vị: </span>
                {w.message}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 1. KHỐI HÀNH CHÍNH & BỐI CẢNH */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            1. Bệnh Nhân &amp; Bối Cảnh
          </label>
          <button
            type="button"
            onClick={() => setShowClinicalContext(!showClinicalContext)}
            className="text-xs text-teal-700 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 flex items-center gap-1 font-semibold whitespace-nowrap cursor-pointer"
          >
            <span>{showClinicalContext ? 'Thu gọn' : 'Bối cảnh'}</span>
            {showClinicalContext ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1">
              Giới tính
            </label>
            <div className="grid grid-cols-2 gap-1 p-0.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg">
              <button
                type="button"
                onClick={() => onChange({ ...input, gender: 'male' })}
                className={`py-1.5 text-xs font-bold rounded-md transition cursor-pointer ${
                  input.gender === 'male'
                    ? 'bg-teal-600 text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Nam
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...input, gender: 'female' })}
                className={`py-1.5 text-xs font-bold rounded-md transition cursor-pointer ${
                  input.gender === 'female'
                    ? 'bg-teal-600 text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Nữ
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1">
              Tuổi (năm)
            </label>
            <input
              type="number"
              min="1"
              max="120"
              value={input.age}
              onChange={e => onChange({ ...input, age: Number(e.target.value) || 0 })}
              className={INPUT_BASE}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1">
              Cân nặng (kg)
            </label>
            <input
              type="number"
              min="20"
              max="250"
              value={input.weightKg || ''}
              placeholder="70"
              onChange={e => onChange({ ...input, weightKg: Number(e.target.value) || undefined })}
              className={INPUT_BASE}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Rượu (g/tuần)
              </label>
              <span className="text-[10px] text-slate-400 dark:text-slate-500">Nữ &gt;140 / Nam &gt;210</span>
            </div>
            <input
              type="number"
              min="0"
              max="2000"
              value={input.alcoholGramsPerWeek || ''}
              placeholder="0"
              onChange={e =>
                onChange({ ...input, alcoholGramsPerWeek: Number(e.target.value) || undefined })
              }
              className={INPUT_BASE}
              title="Gam cồn tiêu thụ mỗi tuần (>210g ở nam, >140g ở nữ gợi ý bệnh gan do rượu)"
            />
          </div>
        </div>

        {showClinicalContext && (
          <div className="grid grid-cols-1 gap-2 pt-1">
            <label className="flex items-center gap-2.5 px-3 py-2 bg-slate-50 dark:bg-slate-900/70 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700/80 cursor-pointer text-xs text-slate-700 dark:text-slate-200 transition-colors">
              <input
                type="checkbox"
                checked={!!(input.hasDiabetesOrMetabolicRisk || input.hasDiabetesOrIFG)}
                onChange={e =>
                  onChange({
                    ...input,
                    hasDiabetesOrMetabolicRisk: e.target.checked,
                    hasDiabetesOrIFG: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-teal-600 rounded border-slate-300 dark:border-slate-600 shrink-0"
              />
              <span className="font-medium">Hội chứng chuyển hóa / Đái tháo đường type 2</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <label className="flex items-center gap-2 px-3 py-2 bg-slate-50 dark:bg-slate-900/70 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700/80 cursor-pointer text-xs text-slate-700 dark:text-slate-200 transition-colors">
                <input
                  type="checkbox"
                  checked={!!input.isPregnancyThirdTrimester}
                  onChange={e => onChange({ ...input, isPregnancyThirdTrimester: e.target.checked })}
                  className="w-4 h-4 accent-teal-600 rounded border-slate-300 dark:border-slate-600 shrink-0"
                />
                <span className="font-medium leading-snug">Thai quý 3 (ALP bánh nhau)</span>
              </label>

              <label className="flex items-center gap-2 px-3 py-2 bg-slate-50 dark:bg-slate-900/70 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700/80 cursor-pointer text-xs text-slate-700 dark:text-slate-200 transition-colors">
                <input
                  type="checkbox"
                  checked={!!input.isChildOrAdolescent}
                  onChange={e => onChange({ ...input, isChildOrAdolescent: e.target.checked })}
                  className="w-4 h-4 accent-teal-600 rounded border-slate-300 dark:border-slate-600 shrink-0"
                />
                <span className="font-medium leading-snug">Trẻ em / Thiếu niên (ALP xương)</span>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* 2. KHỐI MEN TRANSAMINASE & ENZYME MẬT (U/L) */}
      <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400 shrink-0" />
            <span>2. Men Transaminase &amp; Đường Mật (U/L)</span>
          </label>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
            ULN: <strong className="text-teal-700 dark:text-teal-400">{standard.toUpperCase()}</strong>
          </span>
        </div>

        {/* Clean 2x2 Matrix — generous breathing room inside 5-col sidebar */}
        <div className="grid grid-cols-2 gap-3">
          {/* ALT */}
          <div className="p-3 bg-rose-50/55 dark:bg-rose-950/25 rounded-xl border border-rose-200/80 dark:border-rose-900/60">
            <div className="flex items-center justify-between gap-1 mb-1.5">
              <span className="text-xs font-bold text-rose-900 dark:text-rose-200 whitespace-nowrap">ALT (SGPT)</span>
              <span className="text-[10px] font-mono font-semibold text-rose-700 dark:text-rose-300 whitespace-nowrap">
                ULN {currentULNs.altUln}
              </span>
            </div>
            <input
              type="number"
              min="0"
              value={input.alt}
              onChange={e => onChange({ ...input, alt: Number(e.target.value) || 0 })}
              className="w-full px-2.5 py-1.5 text-base font-bold font-mono text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800/80 rounded-lg focus:ring-2 focus:ring-rose-500/40 focus:border-rose-500 focus:outline-none"
            />
            <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1.5 flex items-center justify-between gap-1">
              <span>Bào tương</span>
              <span className="font-mono font-bold text-rose-700 dark:text-rose-300 whitespace-nowrap">
                {(input.alt / currentULNs.altUln).toFixed(1)}× ULN
              </span>
            </div>
          </div>

          {/* AST */}
          <div className="p-3 bg-amber-50/55 dark:bg-amber-950/25 rounded-xl border border-amber-200/80 dark:border-amber-900/60">
            <div className="flex items-center justify-between gap-1 mb-1.5">
              <span className="text-xs font-bold text-amber-900 dark:text-amber-200 whitespace-nowrap">AST (SGOT)</span>
              <span className="text-[10px] font-mono font-semibold text-amber-700 dark:text-amber-300 whitespace-nowrap">
                ULN {currentULNs.astUln}
              </span>
            </div>
            <input
              type="number"
              min="0"
              value={input.ast}
              onChange={e => onChange({ ...input, ast: Number(e.target.value) || 0 })}
              className="w-full px-2.5 py-1.5 text-base font-bold font-mono text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800/80 rounded-lg focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 focus:outline-none"
            />
            <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1.5 flex items-center justify-between gap-1">
              <span>80% Ty thể</span>
              <span className="font-mono font-bold text-amber-700 dark:text-amber-300 whitespace-nowrap">
                {(input.ast / currentULNs.astUln).toFixed(1)}× ULN
              </span>
            </div>
          </div>

          {/* ALP */}
          <div className="p-3 bg-teal-50/55 dark:bg-teal-950/25 rounded-xl border border-teal-200/80 dark:border-teal-900/60">
            <div className="flex items-center justify-between gap-1 mb-1.5">
              <span className="text-xs font-bold text-teal-900 dark:text-teal-200 whitespace-nowrap">ALP (Kiềm)</span>
              <span className="text-[10px] font-mono font-semibold text-teal-700 dark:text-teal-300 whitespace-nowrap">
                ULN {currentULNs.alpUln}
              </span>
            </div>
            <input
              type="number"
              min="0"
              value={input.alp}
              onChange={e => onChange({ ...input, alp: Number(e.target.value) || 0 })}
              className="w-full px-2.5 py-1.5 text-base font-bold font-mono text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 border border-teal-200 dark:border-teal-800/80 rounded-lg focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500 focus:outline-none"
            />
            <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1.5 flex items-center justify-between gap-1">
              <span>Màng vi quản</span>
              <span className="font-mono font-bold text-teal-700 dark:text-teal-300 whitespace-nowrap">
                {(input.alp / currentULNs.alpUln).toFixed(1)}× ULN
              </span>
            </div>
          </div>

          {/* GGT */}
          <div className="p-3 bg-slate-50 dark:bg-slate-900/70 rounded-xl border border-slate-200 dark:border-slate-700/80">
            <div className="flex items-center justify-between gap-1 mb-1.5">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">GGT</span>
              <span className="text-[10px] font-mono font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                ULN {currentULNs.ggtUln}
              </span>
            </div>
            <input
              type="number"
              min="0"
              value={input.ggt ?? ''}
              placeholder="35"
              onChange={e =>
                onChange({ ...input, ggt: e.target.value ? Number(e.target.value) : undefined })
              }
              className="w-full px-2.5 py-1.5 text-base font-bold font-mono text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500 focus:outline-none"
            />
            <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1.5 flex items-center justify-between gap-1">
              <span>Xác định gan</span>
              {input.ggt && currentULNs.ggtUln > 0 ? (
                <span className="font-mono font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                  {(input.ggt / currentULNs.ggtUln).toFixed(1)}× ULN
                </span>
              ) : (
                <span className="italic text-slate-400 dark:text-slate-500">Tùy chọn</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3. KHỐI BILIRUBIN */}
      <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            3. Bilirubin &amp; Phân Đoạn
          </label>
          <button
            type="button"
            onClick={handleBilirubinUnitToggle}
            className="text-[11px] px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-300 font-semibold hover:bg-teal-100 dark:hover:bg-teal-900/60 transition flex items-center gap-1 whitespace-nowrap cursor-pointer"
            title="Bấm để chuyển đổi đơn vị Bilirubin"
          >
            <span>Đơn vị:</span>
            <span className="underline">{units.bilirubin === 'umol_l' ? 'µmol/L' : 'mg/dL'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <div className="flex items-center justify-between gap-1 mb-1">
              <label className="text-xs text-slate-600 dark:text-slate-300 font-semibold">
                Bilirubin TP ({units.bilirubin === 'umol_l' ? 'µmol/L' : 'mg/dL'})
              </label>
              <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 whitespace-nowrap">
                {units.bilirubin === 'umol_l' ? '< 21' : '< 1.2'}
              </span>
            </div>
            <input
              type="number"
              step="0.1"
              min="0"
              value={input.totalBilirubin}
              onChange={e => onChange({ ...input, totalBilirubin: Number(e.target.value) || 0 })}
              className={INPUT_BASE}
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-1 mb-1">
              <label className="text-xs text-slate-600 dark:text-slate-300 font-semibold">
                Bilirubin TT ({units.bilirubin === 'umol_l' ? 'µmol/L' : 'mg/dL'})
              </label>
              <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 whitespace-nowrap">
                {input.directBilirubin && input.totalBilirubin > 0
                  ? `${((input.directBilirubin / input.totalBilirubin) * 100).toFixed(0)}% tổng`
                  : 'Tùy chọn'}
              </span>
            </div>
            <input
              type="number"
              step="0.1"
              min="0"
              value={input.directBilirubin ?? ''}
              placeholder="Nhập nếu có..."
              onChange={e =>
                onChange({
                  ...input,
                  directBilirubin: e.target.value ? Number(e.target.value) : undefined,
                })
              }
              className={INPUT_BASE}
            />
          </div>
        </div>
      </div>

      {/* 4. KHỐI CHỨC NĂNG TỔNG HỢP & XƠ HÓA */}
      <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <HeartPulse className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400 shrink-0" />
          <span>4. Tổng Hợp &amp; Xơ Hóa (FIB-4 / Child-Pugh)</span>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Albumin */}
          <div>
            <div className="flex items-center justify-between gap-1 mb-1">
              <label className="text-xs text-slate-600 dark:text-slate-300 font-semibold whitespace-nowrap">
                Albumin ({units.albumin === 'g_l' ? 'g/L' : 'g/dL'})
              </label>
              <button
                type="button"
                onClick={handleAlbuminUnitToggle}
                className="text-[10px] text-teal-700 dark:text-teal-400 font-bold hover:underline whitespace-nowrap cursor-pointer"
              >
                {units.albumin === 'g_l' ? '→ g/dL' : '→ g/L'}
              </button>
            </div>
            <input
              type="number"
              step="0.1"
              min="0"
              value={input.albumin ?? ''}
              placeholder={units.albumin === 'g_l' ? '40' : '4.0'}
              onChange={e =>
                onChange({ ...input, albumin: e.target.value ? Number(e.target.value) : undefined })
              }
              className={INPUT_BASE}
            />
            <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-1">
              {units.albumin === 'g_l' ? 'BT: 35 – 50 g/L' : 'BT: 3.5 – 5.0 g/dL'}
            </span>
          </div>

          {/* INR */}
          <div>
            <div className="flex items-center justify-between gap-1 mb-1">
              <label className="text-xs text-slate-600 dark:text-slate-300 font-semibold whitespace-nowrap">
                PT / INR
              </label>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 whitespace-nowrap">ALF ≥ 1.5</span>
            </div>
            <input
              type="number"
              step="0.05"
              min="0.5"
              max="15"
              value={input.inr ?? ''}
              placeholder="1.0"
              onChange={e =>
                onChange({ ...input, inr: e.target.value ? Number(e.target.value) : undefined })
              }
              className={INPUT_BASE}
            />
            <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-1">BT: 0.9 – 1.15</span>
          </div>

          {/* Tiểu cầu */}
          <div>
            <div className="flex items-center justify-between gap-1 mb-1">
              <label className="text-xs text-slate-600 dark:text-slate-300 font-semibold whitespace-nowrap">
                Tiểu cầu (G/L)
              </label>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 whitespace-nowrap">FIB-4</span>
            </div>
            <input
              type="number"
              min="5"
              max="1500"
              value={input.platelets ?? ''}
              placeholder="200"
              onChange={e =>
                onChange({
                  ...input,
                  platelets: e.target.value ? Number(e.target.value) : undefined,
                })
              }
              className={INPUT_BASE}
            />
            <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-1">BT: 150 – 400 G/L</span>
          </div>
        </div>

        {/* Lâm sàng xơ gan: Cổ trướng, Bệnh não gan, Siêu âm đường mật */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label className="text-xs text-slate-600 dark:text-slate-300 font-semibold block mb-1">
              Cổ trướng (Ascites)
            </label>
            <select
              value={input.ascites || 'none'}
              onChange={e => onChange({ ...input, ascites: e.target.value as AscitesGrade })}
              className={SELECT_BASE}
            >
              <option value="none">Không có (1 điểm)</option>
              <option value="mild">Nhẹ / Vừa — Đáp ứng lợi tiểu (2đ)</option>
              <option value="moderate_severe">Vừa – Nặng / Kháng trị (3đ)</option>
            </select>
          </div>

          <div>
            <label className="text-xs text-slate-600 dark:text-slate-300 font-semibold block mb-1">
              Bệnh não gan (West Haven)
            </label>
            <select
              value={input.encephalopathy || 'none'}
              onChange={e =>
                onChange({ ...input, encephalopathy: e.target.value as EncephalopathyGrade })
              }
              className={SELECT_BASE}
            >
              <option value="none">Không có (1 điểm)</option>
              <option value="grade_1_2">Độ 1 – 2: Lú lẫn nhẹ (2đ)</option>
              <option value="grade_3_4">Độ 3 – 4: Lơ mơ, hôn mê (3đ)</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs text-slate-600 dark:text-slate-300 font-semibold block mb-1">
              Siêu âm đường mật (USG)
            </label>
            <select
              value={input.ultrasoundBiliaryDilatation || 'not_done'}
              onChange={e =>
                onChange({
                  ...input,
                  ultrasoundBiliaryDilatation: e.target.value as UltrasoundBiliaryDilatation,
                })
              }
              className={SELECT_BASE}
            >
              <option value="not_done">Chưa làm siêu âm</option>
              <option value="non_dilated">Không dãn đường mật (Ứ mật trong gan)</option>
              <option value="dilated">Có dãn đường mật (Sỏi / U tắc mật ngoài gan)</option>
            </select>
          </div>
        </div>
      </div>

      {/* 5. KHỐI XÉT NGHIỆM MỞ RỘNG (Creatinine, CK, LDH, Na+, BMI, Vitamin D) */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setShowAdvancedLabs(!showAdvancedLabs)}
          className="w-full flex items-center justify-between text-xs font-bold text-teal-700 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 py-1 transition cursor-pointer"
        >
          <span className="flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 shrink-0" />
            <span>
              {showAdvancedLabs
                ? 'Ẩn xét nghiệm chuyên khoa sâu'
                : 'Xét nghiệm chuyên khoa (Creatinine, CK, LDH, Na⁺, BMI...)'}
            </span>
          </span>
          {showAdvancedLabs ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
        </button>

        {showAdvancedLabs && (
          <div className="space-y-3 pt-3">
            <div className="grid grid-cols-2 gap-3">
              {/* Creatinine */}
              <div>
                <div className="flex items-center justify-between gap-1 mb-1">
                  <label className="text-xs text-slate-600 dark:text-slate-300 font-semibold whitespace-nowrap">
                    Creatinine ({units.creatinine === 'umol_l' ? 'µmol/L' : 'mg/dL'})
                  </label>
                  <button
                    type="button"
                    onClick={handleCreatinineUnitToggle}
                    className="text-[10px] text-teal-700 dark:text-teal-400 font-bold hover:underline whitespace-nowrap cursor-pointer"
                  >
                    {units.creatinine === 'umol_l' ? '→ mg/dL' : '→ µmol/L'}
                  </button>
                </div>
                <input
                  type="number"
                  step="0.1"
                  value={input.creatinine ?? ''}
                  placeholder={units.creatinine === 'umol_l' ? '80' : '0.9'}
                  onChange={e =>
                    onChange({
                      ...input,
                      creatinine: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className={INPUT_BASE}
                />
                <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-0.5">Tính MELD / MELD 3.0</span>
              </div>

              {/* Natri máu */}
              <div>
                <label className="text-xs text-slate-600 dark:text-slate-300 font-semibold block mb-1">
                  Natri máu (mEq/L)
                </label>
                <input
                  type="number"
                  step="1"
                  value={input.sodiumMeqL ?? ''}
                  placeholder="135 – 145"
                  onChange={e =>
                    onChange({
                      ...input,
                      sodiumMeqL: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className={INPUT_BASE}
                />
                <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-0.5">Tính MELD-Na</span>
              </div>

              {/* CK */}
              <div>
                <label className="text-xs text-slate-600 dark:text-slate-300 font-semibold block mb-1">
                  Creatine Kinase (U/L)
                </label>
                <input
                  type="number"
                  value={input.ckUL ?? ''}
                  placeholder="U/L"
                  onChange={e =>
                    onChange({ ...input, ckUL: e.target.value ? Number(e.target.value) : undefined })
                  }
                  className={INPUT_BASE}
                />
                <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-0.5">Loại trừ tiêu cơ vân</span>
              </div>

              {/* LDH */}
              <div>
                <label className="text-xs text-slate-600 dark:text-slate-300 font-semibold block mb-1">
                  LDH (U/L)
                </label>
                <input
                  type="number"
                  value={input.ldhUL ?? ''}
                  placeholder="U/L"
                  onChange={e =>
                    onChange({ ...input, ldhUL: e.target.value ? Number(e.target.value) : undefined })
                  }
                  className={INPUT_BASE}
                />
                <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-0.5">Nhận diện gan sốc</span>
              </div>

              {/* BMI */}
              <div>
                <label className="text-xs text-slate-600 dark:text-slate-300 font-semibold block mb-1">
                  Chỉ số BMI (kg/m²)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={input.bmi ?? ''}
                  placeholder="24.5"
                  onChange={e =>
                    onChange({
                      ...input,
                      bmi: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className={INPUT_BASE}
                />
                <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-0.5">Tính NFS &amp; MASLD</span>
              </div>

              {/* 25-OH Vitamin D */}
              <div>
                <label className="text-xs text-slate-600 dark:text-slate-300 font-semibold block mb-1">
                  25-OH Vitamin D (ng/mL)
                </label>
                <input
                  type="number"
                  step="1"
                  value={input.vitaminDNgMl ?? ''}
                  placeholder="ng/mL"
                  onChange={e =>
                    onChange({
                      ...input,
                      vitaminDNgMl: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className={INPUT_BASE}
                />
                <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-0.5">Đánh giá ALP xương</span>
              </div>
            </div>

            {/* Yếu tố thuốc & vận động */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="flex items-center gap-2 px-3 py-2 bg-slate-50 dark:bg-slate-900/70 rounded-lg border border-slate-200 dark:border-slate-700/80 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-colors">
                <input
                  type="checkbox"
                  checked={Boolean(input.isTakingStatin)}
                  onChange={e => onChange({ ...input, isTakingStatin: e.target.checked })}
                  className="w-4 h-4 accent-teal-600 rounded border-slate-300 dark:border-slate-600 shrink-0"
                />
                <span>Đang dùng Statin hạ mỡ</span>
              </label>

              <label className="flex items-center gap-2 px-3 py-2 bg-slate-50 dark:bg-slate-900/70 rounded-lg border border-slate-200 dark:border-slate-700/80 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-colors">
                <input
                  type="checkbox"
                  checked={Boolean(input.strenuousExercise)}
                  onChange={e => onChange({ ...input, strenuousExercise: e.target.checked })}
                  className="w-4 h-4 accent-teal-600 rounded border-slate-300 dark:border-slate-600 shrink-0"
                />
                <span>Vận động nặng / Tập gym</span>
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
