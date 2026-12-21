/**
 * CDSS Vancomycin TDM Calculator Card
 * Tính năng Giám sát TDM & Hiệu chỉnh liều Vancomycin theo AUC24 chuẩn ASHP/IDSA 2020.
 */

import React, { useState, useEffect } from 'react';
import {
  Activity,
  Target,
  AlertTriangle,
  LineChart as ChartIcon,
  ChevronDown,
  ChevronUp,
  Clock,
  FlaskConical,
  ShieldAlert,
  Calendar,
  Check,
  RotateCcw,
  User,
  Info
} from 'lucide-react';
import {
  TdmInput,
  TdmEvaluationResult,
  InfusionMethod,
  ClinCalcDosingRegimen,
  PatientProfile,
  RenalCalculations
} from '../types';
import { VancomycinPkChart } from './VancomycinPkChart';

interface TdmCalculatorCardProps {
  tdmInput: TdmInput;
  tdmResult: TdmEvaluationResult;
  regimenMethod: InfusionMethod;
  patient?: PatientProfile;
  renal?: RenalCalculations;
  mic?: number;
  onChange: (updated: Partial<TdmInput>) => void;
  onMethodChange?: (method: InfusionMethod) => void;
  onApplyAdjustment: (newDose: number, newInterval?: number) => void;
}

export const TdmCalculatorCard: React.FC<TdmCalculatorCardProps> = ({
  tdmInput,
  tdmResult,
  regimenMethod,
  patient,
  renal,
  mic = 1.0,
  onChange,
  onMethodChange,
  onApplyAdjustment
}) => {
  const isContinuous = regimenMethod === 'continuous';
  const [showChart, setShowChart] = useState(false);
  const intermittentMethod = tdmInput.intermittentMethod || 'bayesian_single';

  // Smooth string buffers for numeric inputs to eliminate "0" jumping and backspace bugs
  const [rawDose, setRawDose] = useState<string>(String(tdmInput.currentDoseMg ?? 1000));
  const [rawInterval, setRawInterval] = useState<string>(String(tdmInput.currentIntervalHours ?? 12));
  const [rawDuration, setRawDuration] = useState<string>(String(tdmInput.infusionDurationHours ?? 1.5));
  const [rawSingleConc, setRawSingleConc] = useState<string>(
    tdmInput.singleConcentration !== undefined && tdmInput.singleConcentration !== null
      ? String(tdmInput.singleConcentration)
      : ''
  );
  const [rawPeakConc, setRawPeakConc] = useState<string>(
    tdmInput.peakConcentration !== undefined && tdmInput.peakConcentration !== null
      ? String(tdmInput.peakConcentration)
      : ''
  );
  const [rawTroughConc, setRawTroughConc] = useState<string>(
    tdmInput.troughConcentration !== undefined && tdmInput.troughConcentration !== null
      ? String(tdmInput.troughConcentration)
      : ''
  );
  const [rawContDailyDose, setRawContDailyDose] = useState<string>(
    String(tdmInput.continuousDailyDoseMg ?? 2000)
  );
  const [rawCss, setRawCss] = useState<string>(
    tdmInput.steadyStateConcentration !== undefined && tdmInput.steadyStateConcentration !== null
      ? String(tdmInput.steadyStateConcentration)
      : ''
  );

  // Sync buffers if external load or reset occurs
  useEffect(() => {
    setRawDose(String(tdmInput.currentDoseMg ?? 1000));
    setRawInterval(String(tdmInput.currentIntervalHours ?? 12));
    setRawDuration(String(tdmInput.infusionDurationHours ?? 1.5));
    setRawSingleConc(
      tdmInput.singleConcentration !== undefined && tdmInput.singleConcentration !== null
        ? String(tdmInput.singleConcentration)
        : ''
    );
    setRawPeakConc(
      tdmInput.peakConcentration !== undefined && tdmInput.peakConcentration !== null
        ? String(tdmInput.peakConcentration)
        : ''
    );
    setRawTroughConc(
      tdmInput.troughConcentration !== undefined && tdmInput.troughConcentration !== null
        ? String(tdmInput.troughConcentration)
        : ''
    );
    setRawContDailyDose(String(tdmInput.continuousDailyDoseMg ?? 2000));
    setRawCss(
      tdmInput.steadyStateConcentration !== undefined && tdmInput.steadyStateConcentration !== null
        ? String(tdmInput.steadyStateConcentration)
        : ''
    );
  }, [
    tdmInput.currentDoseMg,
    tdmInput.currentIntervalHours,
    tdmInput.infusionDurationHours,
    tdmInput.singleConcentration,
    tdmInput.peakConcentration,
    tdmInput.troughConcentration,
    tdmInput.continuousDailyDoseMg,
    tdmInput.steadyStateConcentration
  ]);

  // Mode switcher handler
  const handleSelectMode = (mode: 'bayesian_single' | 'two_point' | 'continuous') => {
    if (mode === 'continuous') {
      const daily = tdmInput.continuousDailyDoseMg || 2000;
      onMethodChange?.('continuous');
      onChange({
        regimenType: 'continuous',
        continuousDailyDoseMg: daily,
        continuousRateMgPerHour: tdmInput.continuousRateMgPerHour || Math.round(daily / 24)
      });
    } else {
      onMethodChange?.('intermittent');
      onChange({
        regimenType: 'intermittent',
        intermittentMethod: mode
      });
    }
  };

  // Sample presets for quick clinical scenarios
  const loadPreset = (type: 'optimal' | 'low' | 'toxic' | 'clear') => {
    if (type === 'clear') {
      setRawSingleConc('');
      setRawPeakConc('');
      setRawTroughConc('');
      setRawCss('');
      onChange({
        singleConcentration: undefined,
        troughConcentration: undefined,
        peakConcentration: undefined,
        steadyStateConcentration: undefined
      });
      return;
    }

    if (isContinuous) {
      if (type === 'optimal') {
        setRawContDailyDose('2000');
        setRawCss('22.0');
        onChange({
          continuousDailyDoseMg: 2000,
          continuousRateMgPerHour: Math.round(2000 / 24),
          steadyStateConcentration: 22.0
        });
      } else if (type === 'low') {
        setRawContDailyDose('1500');
        setRawCss('14.0');
        onChange({
          continuousDailyDoseMg: 1500,
          continuousRateMgPerHour: Math.round(1500 / 24),
          steadyStateConcentration: 14.0
        });
      } else {
        setRawContDailyDose('2500');
        setRawCss('32.0');
        onChange({
          continuousDailyDoseMg: 2500,
          continuousRateMgPerHour: Math.round(2500 / 24),
          steadyStateConcentration: 32.0
        });
      }
    } else if (intermittentMethod === 'bayesian_single') {
      if (type === 'optimal') {
        setRawDose('1000');
        setRawInterval('12');
        setRawDuration('1.5');
        setRawSingleConc('11.5');
        onChange({
          currentDoseMg: 1000,
          currentIntervalHours: 12,
          infusionDurationHours: 1.5,
          singleConcentration: 11.5,
          troughConcentration: 11.5,
          singleSampleType: 'trough',
          singleDoseNumber: 2
        });
      } else if (type === 'low') {
        setRawDose('1000');
        setRawInterval('12');
        setRawDuration('1.5');
        setRawSingleConc('6.0');
        onChange({
          currentDoseMg: 1000,
          currentIntervalHours: 12,
          infusionDurationHours: 1.5,
          singleConcentration: 6.0,
          troughConcentration: 6.0,
          singleSampleType: 'trough',
          singleDoseNumber: 2
        });
      } else {
        setRawDose('1250');
        setRawInterval('12');
        setRawDuration('2.0');
        setRawSingleConc('22.5');
        onChange({
          currentDoseMg: 1250,
          currentIntervalHours: 12,
          infusionDurationHours: 2.0,
          singleConcentration: 22.5,
          troughConcentration: 22.5,
          singleSampleType: 'trough',
          singleDoseNumber: 2
        });
      }
    } else {
      if (type === 'optimal') {
        setRawDose('1000');
        setRawInterval('12');
        setRawDuration('1.5');
        setRawPeakConc('28.5');
        setRawTroughConc('11.5');
        onChange({
          currentDoseMg: 1000,
          currentIntervalHours: 12,
          infusionDurationHours: 1.5,
          peakConcentration: 28.5,
          peakTimeAfterEndHours: 1.0,
          troughConcentration: 11.5,
          troughTimeBeforeNextHours: 0.5
        });
      } else if (type === 'low') {
        setRawDose('1000');
        setRawInterval('12');
        setRawDuration('1.5');
        setRawPeakConc('18.0');
        setRawTroughConc('6.0');
        onChange({
          currentDoseMg: 1000,
          currentIntervalHours: 12,
          infusionDurationHours: 1.5,
          peakConcentration: 18.0,
          peakTimeAfterEndHours: 1.0,
          troughConcentration: 6.0,
          troughTimeBeforeNextHours: 0.5
        });
      } else {
        setRawDose('1250');
        setRawInterval('12');
        setRawDuration('2.0');
        setRawPeakConc('42.0');
        setRawTroughConc('23.0');
        onChange({
          currentDoseMg: 1250,
          currentIntervalHours: 12,
          infusionDurationHours: 2.0,
          peakConcentration: 42.0,
          peakTimeAfterEndHours: 1.0,
          troughConcentration: 23.0,
          troughTimeBeforeNextHours: 0.5
        });
      }
    }
  };

  const getAttainmentColor = (att: string, hasToxicWarning: boolean) => {
    if (hasToxicWarning || att === 'supratherapeutic') {
      return {
        bg: 'bg-rose-50/80 dark:bg-rose-950/25 border-rose-300 dark:border-rose-800/80 text-rose-950 dark:text-rose-100',
        badge: 'bg-rose-600 text-white',
        label: 'VƯỢT NGƯỠNG AN TOÀN (AUC > 600 hoặc Đáy ≥ 20)',
        actionDesc: 'Nguy cơ độc tính thận (AKI) tăng cao. Cần tạm ngừng liều và giảm phác đồ điều trị.'
      };
    }
    if (att === 'target') {
      return {
        bg: 'bg-emerald-50/80 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-800/80 text-emerald-950 dark:text-emerald-100',
        badge: 'bg-emerald-600 text-white',
        label: 'ĐẠT ĐÍCH ĐIỀU TRỊ (AUC 400 – 600 mg·h/L)',
        actionDesc: 'Nồng độ vancomycin tối ưu về hiệu quả diệt khuẩn và an toàn thận. Tiếp tục duy trì phác đồ.'
      };
    }
    return {
      bg: 'bg-amber-50/80 dark:bg-amber-950/25 border-amber-300 dark:border-amber-800/80 text-amber-950 dark:text-amber-100',
      badge: 'bg-amber-600 text-white',
      label: 'DƯỚI MỤC TIÊU (AUC < 400 mg·h/L)',
      actionDesc: 'Nguy cơ thất bại điều trị hoặc chọn lọc chủng vi khuẩn kháng thuốc. Cần tăng liều.'
    };
  };

  const hasToxicity = Boolean(
    tdmResult.isHighTroughRisk ||
    (tdmResult.holdDoseHours && tdmResult.holdDoseHours > 0) ||
    (tdmResult.cMinEstimated && tdmResult.cMinEstimated >= 20) ||
    (tdmResult.auc24 > 600)
  );

  const statusStyle = getAttainmentColor(tdmResult.targetAttainment, hasToxicity);

  const preferredRegimen = tdmResult.preferredAdjustedRegimen ||
    tdmResult.adjustedRegimens?.find((r: ClinCalcDosingRegimen) => r.isPreferred) ||
    (tdmResult.adjustedRegimens && tdmResult.adjustedRegimens.length > 0 ? tdmResult.adjustedRegimens[0] : undefined);

  const hasResults = tdmResult.auc24 > 0;

  return (
    <div id="tdm-calculator-card" className="bg-white dark:bg-[#111c2e] rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-4 sm:p-5 space-y-4 transition-colors">
      {/* Header: Title & 3-Mode Selector */}
      <div className="flex flex-col gap-3 pb-3.5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-start justify-between gap-2.5 flex-wrap">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 border border-teal-100 dark:border-teal-800/70 flex items-center justify-center shrink-0">
              <Activity className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                  Hiệu Chỉnh Liều Theo Nồng Độ (TDM)
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-100 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300 border border-teal-200/70 dark:border-teal-800/70 whitespace-nowrap">
                  ASHP/IDSA 2020
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Đích tối ưu: AUC24/MIC = <strong className="text-slate-700 dark:text-slate-200 font-mono tabular-nums">400 – 600 mg·h/L</strong> (giảm tối đa nguy cơ AKI)
              </p>
            </div>
          </div>
        </div>

        {/* 3-Mode Selector Tabs */}
        <div className="flex bg-slate-100 dark:bg-[#0b1120] p-1 rounded-xl text-xs font-semibold border border-slate-200/80 dark:border-slate-800 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => handleSelectMode('bayesian_single')}
            className={`flex-1 px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap text-xs ${
              !isContinuous && intermittentMethod === 'bayesian_single'
                ? 'bg-white dark:bg-slate-800 text-teal-900 dark:text-teal-300 shadow-2xs font-bold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Bayesian 1 Mẫu (Chuẩn)
          </button>
          <button
            type="button"
            onClick={() => handleSelectMode('two_point')}
            className={`flex-1 px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap text-xs ${
              !isContinuous && intermittentMethod === 'two_point'
                ? 'bg-white dark:bg-slate-800 text-indigo-900 dark:text-indigo-300 shadow-2xs font-bold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            2 Mẫu (Đỉnh – Đáy)
          </button>
          <button
            type="button"
            onClick={() => handleSelectMode('continuous')}
            className={`flex-1 px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap text-xs ${
              isContinuous
                ? 'bg-white dark:bg-slate-800 text-teal-900 dark:text-teal-300 shadow-2xs font-bold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Truyền Liên Tục (CIV)
          </button>
        </div>
      </div>

      {/* Patient Clinical Context Ribbon */}
      {patient && (
        <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-slate-50 dark:bg-[#0b1120] rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs">
          <div className="flex items-center gap-2 flex-wrap text-slate-700 dark:text-slate-300 font-medium">
            <User className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
            <span className="font-bold text-slate-900 dark:text-slate-100">{patient.name || patient.id}</span>
            <span className="text-slate-400 dark:text-slate-600">·</span>
            <span className="tabular-nums">{patient.age} tuổi ({patient.gender === 'male' ? 'Nam' : 'Nữ'})</span>
            <span className="text-slate-400 dark:text-slate-600">·</span>
            <span className="font-mono tabular-nums">{patient.weight} kg</span>
            {renal && (
              <>
                <span className="text-slate-400 dark:text-slate-600">·</span>
                <span className="font-mono tabular-nums">CrCl: <strong className="text-teal-800 dark:text-teal-300">{renal.crcl}</strong> mL/phút</span>
                <span className="text-slate-400 dark:text-slate-600">·</span>
                <span className="font-mono tabular-nums">SCr: <strong className="text-slate-900 dark:text-slate-100">{patient.scrValue}</strong> {patient.scrUnit === 'umol_L' ? 'µmol/L' : 'mg/dL'}</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">MIC:</span>
            <span className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono tabular-nums font-bold text-slate-800 dark:text-slate-100 text-[11px]">
              {mic} mg/L
            </span>
          </div>
        </div>
      )}

      {/* Quick Clinical Scenario Presets */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-slate-50/90 dark:bg-slate-900/60 rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs">
        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
          <FlaskConical className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
          <span>Kịch bản TDM mẫu:</span>
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => loadPreset('optimal')}
            className="px-2.5 py-1 bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/70 rounded-lg font-semibold text-[11px] transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
          >
            <Target className="w-3 h-3 shrink-0" />
            <span>Đạt đích (~500)</span>
          </button>
          <button
            type="button"
            onClick={() => loadPreset('low')}
            className="px-2.5 py-1 bg-white dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/70 rounded-lg font-semibold text-[11px] transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
          >
            <AlertTriangle className="w-3 h-3 shrink-0" />
            <span>Dưới đích (&lt; 400)</span>
          </button>
          <button
            type="button"
            onClick={() => loadPreset('toxic')}
            className="px-2.5 py-1 bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800/70 rounded-lg font-semibold text-[11px] transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
          >
            <ShieldAlert className="w-3 h-3 shrink-0" />
            <span>Độc thận (Đáy &gt; 20)</span>
          </button>
          <button
            type="button"
            onClick={() => loadPreset('clear')}
            className="px-2 py-1 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg font-medium text-[11px] transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
            title="Xóa trắng để tự nhập"
          >
            <RotateCcw className="w-3 h-3 shrink-0" />
            <span>Xóa</span>
          </button>
        </div>
      </div>

      {/* BƯỚC 1: NHẬP THÔNG TIN PHÁC ĐỒ & NỒNG ĐỘ ĐO ĐƯỢC */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
          <span className="flex items-center gap-1.5 uppercase tracking-wide">
            <span className="w-5 h-5 rounded-md bg-slate-900 dark:bg-teal-600 text-white flex items-center justify-center text-[10px] font-mono">1</span>
            <span>Thông tin phác đồ &amp; Nồng độ xét nghiệm</span>
          </span>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-normal hidden sm:inline">ASHP/IDSA 2020 Standard</span>
        </div>

        {isContinuous ? (
          /* TRUYỀN LIÊN TỤC (CIV) */
          <div className="p-3.5 bg-slate-50 dark:bg-[#0b1120] rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                  Liều truyền liên tục hiện tại:
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="500"
                    max="5000"
                    step="100"
                    value={rawContDailyDose}
                    onChange={(e) => {
                      const val = e.target.value;
                      setRawContDailyDose(val);
                      const num = Number(val);
                      if (!isNaN(num) && num > 0) {
                        onChange({
                          continuousDailyDoseMg: num,
                          continuousRateMgPerHour: Math.round(num / 24)
                        });
                      }
                    }}
                    placeholder="2000"
                    className="w-full h-9 pl-3 pr-16 text-xs font-bold font-mono tabular-nums bg-white dark:bg-[#111c2e] text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 dark:focus:border-teal-400 outline-none"
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-slate-400 dark:text-slate-500 font-semibold pointer-events-none">mg/24h</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Tốc độ truyền: <strong className="font-mono tabular-nums text-slate-800 dark:text-slate-200">{(Number(rawContDailyDose || 2000) / 24).toFixed(1)} mg/giờ</strong>
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                  Nồng độ ổn định đo được (C_ss):
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    max="100"
                    step="0.1"
                    value={rawCss}
                    onChange={(e) => {
                      const val = e.target.value;
                      setRawCss(val);
                      if (val === '') {
                        onChange({ steadyStateConcentration: undefined });
                      } else {
                        const num = Number(val);
                        if (!isNaN(num) && num >= 0) {
                          onChange({ steadyStateConcentration: num });
                        }
                      }
                    }}
                    placeholder="VD: 22.5"
                    className="w-full h-9 pl-3 pr-12 text-xs font-bold font-mono tabular-nums bg-white dark:bg-[#111c2e] text-slate-900 dark:text-slate-100 border border-teal-400 dark:border-teal-700 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 dark:focus:border-teal-400 outline-none"
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-slate-400 dark:text-slate-500 font-semibold pointer-events-none">mg/L</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Lấy mẫu sau ≥ 24h truyền liên tục (Đích: <strong className="text-teal-700 dark:text-teal-400 font-mono">20 – 25 mg/L</strong>).
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* TRUYỀN NGẮT QUÃNG (Bayesian 1 mẫu hoặc 2 mẫu) */
          <div className="space-y-3">
            {/* Phác đồ hiện tại */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 bg-slate-50 dark:bg-[#0b1120] rounded-xl border border-slate-200/90 dark:border-slate-800 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Liều đang dùng:</label>
                <div className="relative">
                  <input
                    type="number"
                    step="50"
                    value={rawDose}
                    onChange={(e) => {
                      const val = e.target.value;
                      setRawDose(val);
                      const num = Number(val);
                      if (!isNaN(num) && num > 0) {
                        onChange({ currentDoseMg: num });
                      }
                    }}
                    placeholder="1000"
                    className="w-full h-9 pl-3 pr-9 text-xs font-mono tabular-nums font-bold bg-white dark:bg-[#111c2e] text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg outline-none focus:border-teal-600 dark:focus:border-teal-400"
                  />
                  <span className="absolute right-2.5 top-2.5 text-[10px] font-bold text-slate-400 dark:text-slate-500 pointer-events-none">mg</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Khoảng cách liều:</label>
                <select
                  value={rawInterval}
                  onChange={(e) => {
                    const val = e.target.value;
                    setRawInterval(val);
                    onChange({ currentIntervalHours: Number(val) });
                  }}
                  className="w-full h-9 px-2.5 text-xs font-bold bg-white dark:bg-[#111c2e] text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg outline-none cursor-pointer focus:border-teal-600 dark:focus:border-teal-400"
                >
                  <option value="8" className="bg-white dark:bg-slate-900">Mỗi 8 giờ (q8h)</option>
                  <option value="12" className="bg-white dark:bg-slate-900">Mỗi 12 giờ (q12h)</option>
                  <option value="18" className="bg-white dark:bg-slate-900">Mỗi 18 giờ (q18h)</option>
                  <option value="24" className="bg-white dark:bg-slate-900">Mỗi 24 giờ (q24h)</option>
                  <option value="36" className="bg-white dark:bg-slate-900">Mỗi 36 giờ (q36h)</option>
                  <option value="48" className="bg-white dark:bg-slate-900">Mỗi 48 giờ (q48h)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Thời gian truyền:</label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="6"
                    value={rawDuration}
                    onChange={(e) => {
                      const val = e.target.value;
                      setRawDuration(val);
                      const num = Number(val);
                      if (!isNaN(num) && num > 0) {
                        onChange({ infusionDurationHours: num });
                      }
                    }}
                    placeholder="1.5"
                    className="w-full h-9 pl-3 pr-9 text-xs font-mono tabular-nums font-bold bg-white dark:bg-[#111c2e] text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg outline-none focus:border-teal-600 dark:focus:border-teal-400"
                  />
                  <span className="absolute right-2.5 top-2.5 text-[10px] font-bold text-slate-400 dark:text-slate-500 pointer-events-none">giờ</span>
                </div>
              </div>
            </div>

            {/* Khung nhập nồng độ đo được (Bayesian 1 Mẫu) */}
            {intermittentMethod === 'bayesian_single' ? (
              <div className="p-3.5 rounded-xl border border-teal-200 dark:border-teal-800/70 bg-teal-50/40 dark:bg-teal-950/20 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 pb-2 border-b border-teal-200/60 dark:border-teal-800/60">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-teal-600 text-white flex items-center justify-center shrink-0">
                      <FlaskConical className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-bold text-teal-950 dark:text-teal-100">
                      Định lượng TDM Mẫu Đáy (Bayesian Single-Sample)
                    </span>
                  </div>
                  <span className="text-[10px] text-teal-800 dark:text-teal-200 bg-teal-100 dark:bg-teal-900/60 px-2 py-0.5 rounded font-bold self-start sm:self-auto">
                    Rút máu trước cữ ≤ 30 phút (C_trough)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
                  {/* Ô nhập nồng độ */}
                  <div>
                    <label className="block text-[11px] font-bold text-teal-950 dark:text-teal-200 mb-1">
                      Nồng độ đáy đo được (C_trough):
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.1"
                        min="0.5"
                        max="100"
                        value={rawSingleConc}
                        onChange={(e) => {
                          const val = e.target.value;
                          setRawSingleConc(val);
                          if (val === '') {
                            onChange({
                              singleConcentration: undefined,
                              troughConcentration: undefined
                            });
                          } else {
                            const num = Number(val);
                            if (!isNaN(num) && num >= 0) {
                              onChange({
                                singleConcentration: num,
                                troughConcentration: num
                              });
                            }
                          }
                        }}
                        placeholder="VD: 11.5"
                        className="w-full h-10 pl-3 pr-12 text-base font-black font-mono tabular-nums bg-white dark:bg-[#0b1120] text-slate-900 dark:text-slate-50 border border-teal-300 dark:border-teal-700 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 dark:focus:border-teal-400 outline-none"
                      />
                      <span className="absolute right-3 top-2.5 text-xs text-slate-400 dark:text-slate-500 font-bold pointer-events-none">mg/L</span>
                    </div>
                    <span className="text-[10px] text-teal-800 dark:text-teal-300 mt-1 font-semibold block">
                      Khoảng đích an toàn: 10 – 15 mg/L
                    </span>
                  </div>

                  {/* Thời điểm lấy mẫu */}
                  <div>
                    <label className="block text-[11px] font-bold text-teal-950 dark:text-teal-200 mb-1">
                      Thời điểm rút máu đáy:
                    </label>
                    <div className="relative">
                      <select
                        value={tdmInput.troughTimeBeforeNextHours ?? 0.5}
                        onChange={(e) => onChange({ troughTimeBeforeNextHours: Number(e.target.value) })}
                        className="w-full h-10 pl-8 pr-7 bg-white dark:bg-[#0b1120] border border-teal-300 dark:border-teal-700 rounded-xl font-bold text-xs text-slate-800 dark:text-slate-100 cursor-pointer outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 dark:focus:border-teal-400 appearance-none"
                      >
                        <option value="0.5" className="bg-white dark:bg-slate-900">Trước cữ kế ≤ 30 phút (Chuẩn)</option>
                        <option value="1" className="bg-white dark:bg-slate-900">Trước cữ kế 1.0 giờ</option>
                        <option value="1.5" className="bg-white dark:bg-slate-900">Trước cữ kế 1.5 giờ</option>
                        <option value="2" className="bg-white dark:bg-slate-900">Trước cữ kế 2.0 giờ</option>
                      </select>
                      <Clock className="w-4 h-4 text-teal-600 dark:text-teal-400 absolute left-2.5 top-3 pointer-events-none" />
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-3.5 pointer-events-none" />
                    </div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-medium block truncate">
                      Giờ thứ <strong className="text-slate-800 dark:text-slate-200 font-mono tabular-nums">{(Math.max(0, Number(rawInterval || 12) - (tdmInput.troughTimeBeforeNextHours ?? 0.5))).toFixed(1)}</strong> của cữ liều
                    </span>
                  </div>

                  {/* Cữ liều lấy mẫu */}
                  <div>
                    <label className="block text-[11px] font-bold text-teal-950 dark:text-teal-200 mb-1">
                      Mẫu thuộc cữ liều:
                    </label>
                    <div className="relative">
                      <select
                        value={tdmInput.singleDoseNumber || 2}
                        onChange={(e) => onChange({ singleDoseNumber: Number(e.target.value) })}
                        className="w-full h-10 px-3 pr-7 bg-white dark:bg-[#0b1120] border border-teal-300 dark:border-teal-700 rounded-xl font-bold text-xs text-slate-800 dark:text-slate-100 cursor-pointer outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 dark:focus:border-teal-400 appearance-none"
                      >
                        <option value="1" className="bg-white dark:bg-slate-900">Cữ 1 (khởi đầu)</option>
                        <option value="2" className="bg-white dark:bg-slate-900">Cữ 2 (khuyên dùng trong 24h đầu)</option>
                        <option value="3" className="bg-white dark:bg-slate-900">Cữ 3 (sau 24–36h)</option>
                        <option value="4" className="bg-white dark:bg-slate-900">Cữ 4+ (đã đạt ổn định)</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-3.5 pointer-events-none" />
                    </div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-medium block">
                      Khuyến cáo ASHP: Lấy trước cữ 2 hoặc 3
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              /* 2 MẪU (ĐỈNH & ĐÁY) */
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Đỉnh */}
                <div className="p-3 bg-teal-50/40 dark:bg-teal-950/20 rounded-xl border border-teal-200 dark:border-teal-800/70 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-bold text-teal-900 dark:text-teal-200 flex items-center gap-1">
                      <FlaskConical className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
                      <span>Nồng độ Đỉnh (C_peak)</span>
                    </label>
                    <span className="text-[10px] text-teal-700 dark:text-teal-400 font-medium">1–2h sau truyền</span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      value={rawPeakConc}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRawPeakConc(val);
                        if (val === '') {
                          onChange({ peakConcentration: undefined });
                        } else {
                          const num = Number(val);
                          if (!isNaN(num) && num >= 0) {
                            onChange({ peakConcentration: num });
                          }
                        }
                      }}
                      placeholder="VD: 28.5"
                      className="w-full h-9 pl-3 pr-12 text-sm font-bold font-mono tabular-nums bg-white dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 border border-teal-400 dark:border-teal-700 rounded-xl outline-none focus:border-teal-600 dark:focus:border-teal-400"
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-slate-400 dark:text-slate-500 pointer-events-none">mg/L</span>
                  </div>
                </div>

                {/* Đáy */}
                <div className="p-3 bg-indigo-50/40 dark:bg-indigo-950/20 rounded-xl border border-indigo-200 dark:border-indigo-800/70 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-indigo-700 dark:text-indigo-400 shrink-0" />
                      <span>Nồng độ Đáy (C_trough)</span>
                    </label>
                    <span className="text-[10px] text-indigo-700 dark:text-indigo-400 font-medium">≤ 30p trước cữ sau</span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      value={rawTroughConc}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRawTroughConc(val);
                        if (val === '') {
                          onChange({ troughConcentration: undefined });
                        } else {
                          const num = Number(val);
                          if (!isNaN(num) && num >= 0) {
                            onChange({ troughConcentration: num });
                          }
                        }
                      }}
                      placeholder="VD: 11.5"
                      className="w-full h-9 pl-3 pr-12 text-sm font-bold font-mono tabular-nums bg-white dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 border border-indigo-400 dark:border-indigo-700 rounded-xl outline-none focus:border-indigo-600 dark:focus:border-indigo-400"
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-slate-400 dark:text-slate-500 pointer-events-none">mg/L</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* BƯỚC 2: KẾT QUẢ ĐÁNH GIÁ NỒNG ĐỘ & AUC24 */}
      {hasResults ? (
        <div className={`p-4 rounded-xl border ${statusStyle.bg} transition-colors space-y-3.5`}>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            <span className="flex items-center gap-1.5 uppercase tracking-wide">
              <span className="w-5 h-5 rounded-md bg-slate-900 dark:bg-teal-600 text-white flex items-center justify-center text-[10px] font-mono">2</span>
              <span>Đánh giá AUC24 &amp; Mức độ an toàn</span>
            </span>
            <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold ${statusStyle.badge}`}>
              {statusStyle.label}
            </span>
          </div>

          {/* AUC24 Big Display */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-[#0e1726] p-3.5 rounded-xl border border-slate-200/90 dark:border-slate-800">
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold block">AUC24 thực tế ước tính:</span>
              <div className="flex items-baseline gap-2 mt-0.5 flex-wrap">
                <span className="text-3xl font-black font-mono tabular-nums text-slate-900 dark:text-slate-50">{tdmResult.auc24}</span>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">mg·h/L</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  (AUC24/MIC = <strong className="font-mono tabular-nums text-slate-800 dark:text-slate-100">{Math.round(tdmResult.auc24 / Math.max(0.1, mic))}</strong>)
                </span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 font-medium leading-relaxed">{statusStyle.actionDesc}</p>
            </div>

            {/* Dược động học PK tóm tắt */}
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs border-t sm:border-t-0 sm:border-l border-slate-200/80 dark:border-slate-800 pt-2.5 sm:pt-0 sm:pl-3.5 shrink-0">
              <div>
                <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase font-bold">CL</span>
                <span className="font-mono tabular-nums font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap">{tdmResult.clEstimated || '-'} L/h</span>
              </div>
              <div>
                <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase font-bold">Vd</span>
                <span className="font-mono tabular-nums font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap">{tdmResult.vdEstimated || '-'} L</span>
              </div>
              <div>
                <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase font-bold">t½</span>
                <span className="font-mono tabular-nums font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap">{tdmResult.halfLifeHours || '-'} giờ</span>
              </div>
              <div>
                <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase font-bold">
                  {isContinuous ? 'C_ss' : 'C_trough'}
                </span>
                <span className={`font-mono tabular-nums font-bold whitespace-nowrap ${
                  (tdmResult.cMinEstimated || 0) >= 20 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-800 dark:text-slate-100'
                }`}>
                  {tdmResult.cMinEstimated || '-'} mg/L
                </span>
              </div>
            </div>
          </div>

          {/* CẢNH BÁO NGUY CƠ ĐỘC THẬN & TẠM NGƯNG LIỀU (HOLD DOSE) */}
          {hasToxicity && (
            <div className="p-3.5 rounded-xl bg-rose-100/90 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 text-rose-950 dark:text-rose-100 space-y-2">
              <div className="flex items-center gap-2 font-black text-xs text-rose-900 dark:text-rose-200">
                <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                <span>CẢNH BÁO NGUY CƠ ĐỘC TÍNH THẬN (AKI): NỒNG ĐỘ VƯỢT NGƯỠNG AN TOÀN</span>
              </div>
              <p className="text-xs text-rose-900 dark:text-rose-200 leading-relaxed">
                Nồng độ đáy đo được <strong>≥ 20 mg/L</strong> hoặc AUC24 <strong>&gt; 600 mg·h/L</strong>. Cần tạm ngừng liều và điều chỉnh lại phác đồ.
              </p>
              {tdmResult.holdDoseHours && tdmResult.holdDoseHours > 0 && (
                <div className="p-2.5 bg-white dark:bg-[#0b1120] rounded-lg border border-rose-200 dark:border-rose-800/80 text-xs text-rose-900 dark:text-rose-200 font-bold flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                  <span>
                    Chỉ định tạm ngừng liều (Hold Dose): Ngưng trong <span className="underline font-black font-mono text-rose-700 dark:text-rose-300">{tdmResult.holdDoseHours} giờ</span> trước khi dùng liều hiệu chỉnh mới.
                  </span>
                </div>
              )}
            </div>
          )}

          {/* BƯỚC 3: PHƯƠNG ÁN CHỈNH LIỀU TỐI ƯU & BẢNG SO SÁNH */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-100">
              <span className="flex items-center gap-1.5 uppercase tracking-wide">
                <span className="w-5 h-5 rounded-md bg-slate-900 dark:bg-teal-600 text-white flex items-center justify-center text-[10px] font-mono">3</span>
                <span>Phương án chỉnh liều tối ưu &amp; Kế hoạch tiếp theo</span>
              </span>
            </div>

            {/* Phác đồ khuyến nghị chính (Preferred Regimen Highlight) */}
            {preferredRegimen && (
              <div className="p-3.5 bg-white dark:bg-[#0e1726] rounded-xl border-2 border-emerald-500 dark:border-emerald-600 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 uppercase tracking-wide">
                      Phác Đồ Đề Xuất Tối Ưu
                    </span>
                    <span className="text-xs font-semibold font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      Tổng: {preferredRegimen.dailyDoseMg} mg/24h
                    </span>
                  </div>
                  <div className="text-base font-black font-mono tabular-nums text-slate-900 dark:text-slate-50">
                    {isContinuous
                      ? `Tốc độ: ${preferredRegimen.doseMg} mg/giờ (${preferredRegimen.dailyDoseMg} mg/24h)`
                      : `${preferredRegimen.doseMg} mg mỗi ${preferredRegimen.intervalHours} giờ (q${preferredRegimen.intervalHours}h)`
                    }
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                    Dự kiến AUC24: <strong className="text-slate-900 dark:text-slate-100">{preferredRegimen.auc24} mg·h/L</strong> · {isContinuous ? 'Css' : 'Đáy'}: <strong className="text-slate-900 dark:text-slate-100">{preferredRegimen.cTrough} mg/L</strong>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onApplyAdjustment(preferredRegimen.doseMg, preferredRegimen.intervalHours)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <Check className="w-4 h-4 shrink-0" />
                  <span>Áp Dụng Phác Đồ Này</span>
                </button>
              </div>
            )}

            {/* Bảng so sánh các phương án khả thi */}
            {tdmResult.adjustedRegimens && tdmResult.adjustedRegimens.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 block">
                  Bảng so sánh các phương án liều khả thi (Candidate Regimens):
                </span>
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0e1726]">
                  <table className="w-full text-left text-xs border-collapse min-w-[560px]">
                    <thead className="bg-slate-50 dark:bg-slate-800/90 text-[10px] text-slate-600 dark:text-slate-300 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-700">
                      <tr>
                        <th className="py-2.5 px-3">Phác đồ ({isContinuous ? 'mg/h' : 'Liều × Cữ'})</th>
                        <th className="py-2.5 px-2.5">Tổng 24h</th>
                        <th className="py-2.5 px-2.5">{isContinuous ? 'C_ss dự kiến' : 'Đáy (C_trough)'}</th>
                        <th className="py-2.5 px-2.5">AUC24 dự kiến</th>
                        <th className="py-2.5 px-2.5">Đánh giá</th>
                        <th className="py-2.5 px-3 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {tdmResult.adjustedRegimens.map((opt: any, idx) => {
                        const isRec = opt.isPreferred ?? opt.isRecommended;
                        const troughVal = opt.cTrough ?? opt.predictedTrough;
                        const aucVal = opt.auc24 ?? opt.predictedAuc24;
                        const isHighTrough = (troughVal && troughVal >= 20) || opt.isHighTroughRisk;
                        const isTarget = opt.isWithinGoal || (aucVal >= 400 && aucVal <= 600);
                        const isSub = aucVal < 400;

                        return (
                          <tr
                            key={`regimen-${idx}`}
                            className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors ${
                              isRec ? 'bg-emerald-50/50 dark:bg-emerald-950/25 font-semibold' : ''
                            }`}
                          >
                            <td className="py-2.5 px-3 font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                              <div className="flex items-center gap-1.5">
                                <span>
                                  {isContinuous
                                    ? `${opt.doseMg} mg/giờ`
                                    : `${opt.doseMg} mg q${opt.intervalHours}h`
                                  }
                                </span>
                                {isRec && (
                                  <span className="text-[10px] font-bold font-sans text-emerald-800 dark:text-emerald-200 bg-emerald-100 dark:bg-emerald-900/60 px-1.5 py-0.5 rounded">
                                    Ưu tiên
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-2.5 px-2.5 font-mono tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">{opt.dailyDoseMg} mg</td>
                            <td className={`py-2.5 px-2.5 font-mono tabular-nums whitespace-nowrap ${
                              isHighTrough ? 'text-rose-600 dark:text-rose-400 font-bold' : 'text-slate-700 dark:text-slate-300'
                            }`}>
                              {troughVal} mg/L
                            </td>
                            <td className="py-2.5 px-2.5 font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                              {aucVal} <span className="text-[10px] font-normal text-slate-400 dark:text-slate-500">mg·h/L</span>
                            </td>
                            <td className="py-2.5 px-2.5 whitespace-nowrap">
                              {isTarget ? (
                                <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded">
                                  Đạt đích
                                </span>
                              ) : isSub ? (
                                <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 px-1.5 py-0.5 rounded">
                                  Dưới đích
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold text-rose-800 dark:text-rose-300 bg-rose-100 dark:bg-rose-950/60 px-1.5 py-0.5 rounded">
                                  Quá liều
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => onApplyAdjustment(opt.doseMg, opt.intervalHours)}
                                className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                                  isRec
                                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                                }`}
                              >
                                Áp dụng
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Kế hoạch theo dõi TDM tiếp theo */}
            {tdmResult.monitoringPlan && (
              <div className="p-3 bg-white/80 dark:bg-[#0b1120] rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2">
                <Calendar className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-900 dark:text-slate-100">Kế hoạch theo dõi TDM tiếp theo: </span>
                  <span>{tdmResult.monitoringPlan}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Empty State */
        <div className="p-5 rounded-xl bg-slate-50 dark:bg-[#0b1120] border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-2">
          <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 mx-auto flex items-center justify-center">
            <Info className="w-4 h-4" />
          </div>
          <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
            Chưa có nồng độ vancomycin xét nghiệm
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            Nhập nồng độ đáy C_trough (hoặc C_ss nếu truyền liên tục) ở Bước 1 ở trên, hoặc chọn một <strong className="text-slate-700 dark:text-slate-200">Kịch bản TDM mẫu</strong> để hệ thống tự động tính toán AUC24 và đề xuất phác đồ hiệu chỉnh.
          </p>
        </div>
      )}

      {/* Nút bật / tắt Biểu đồ Dược động học SVG */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-2.5">
        <button
          type="button"
          onClick={() => setShowChart(!showChart)}
          className="text-xs font-bold text-teal-700 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-teal-50 dark:hover:bg-teal-950/50 transition-colors cursor-pointer"
        >
          <ChartIcon className="w-3.5 h-3.5 shrink-0" />
          <span>{showChart ? 'Thu gọn biểu đồ dược động học' : 'Xem biểu đồ nồng độ theo thời gian (AUC/MIC)'}</span>
          {showChart ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
          Mô hình PK 1-ngăn &amp; 2-ngăn chuẩn ASHP 2020
        </span>
      </div>

      {showChart && (
        <VancomycinPkChart
          tdmInput={tdmInput}
          tdmResult={tdmResult}
          regimenMethod={regimenMethod}
          mic={mic}
        />
      )}
    </div>
  );
};
