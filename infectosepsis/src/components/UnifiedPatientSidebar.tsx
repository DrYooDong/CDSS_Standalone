import React, { useState } from 'react';
import {
  User,
  Heart,
  TestTube,
  Droplet,
  Activity,
  Gauge,
  ChevronsLeft,
  ChevronsRight,
  ChevronDown,
  ShieldAlert,
  Dna,
  X,
  Sparkles
} from 'lucide-react';
import {
  CalculatedRenalMetrics,
  DialysisMode,
  Language,
  PatientState
} from '../types';
import {
  CDSSAssessmentResult,
  ClinicalSetting,
  InfectionSource,
  PatientData
} from '../sepsis/types';
import {
  calculateLactateClearance,
  calculateMAP,
  calculateNLR
} from '../sepsis/calculators';
import { SmartNumberInput } from './sepsis/SmartNumberInput';

export type SidebarTab = 'renal' | 'vitals' | 'labs';

interface UnifiedPatientSidebarProps {
  patient: PatientState;
  sepsisPatient: PatientData;
  renal: CalculatedRenalMetrics;
  sepsisResult: CDSSAssessmentResult;
  onRenalChange: (updated: Partial<PatientState>) => void;
  onSepsisChange: (updated: PatientData) => void;
  activeTab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  language: Language;
  isDrawer?: boolean;
  onCloseDrawer?: () => void;
}

const RESISTANCE_GENE_OPTIONS = [
  { id: 'blaCTX-M', label: 'blaCTX-M (ESBL)' },
  { id: 'mecA', label: 'mecA (MRSA)' },
  { id: 'blaKPC', label: 'blaKPC (CRE)' },
  { id: 'blaOXA-48', label: 'blaOXA-48 (CRE)' },
  { id: 'blaNDM', label: 'blaNDM (MBL)' }
];

export const UnifiedPatientSidebar: React.FC<UnifiedPatientSidebarProps> = ({
  patient,
  sepsisPatient,
  renal,
  sepsisResult,
  onRenalChange,
  onSepsisChange,
  activeTab,
  onTabChange,
  isCollapsed,
  onToggleCollapse,
  language,
  isDrawer = false,
  onCloseDrawer
}) => {
  const [showAdvancedRenal, setShowAdvancedRenal] = useState(false);
  const isEn = language === 'en';

  const map = calculateMAP(sepsisPatient.sbp, sepsisPatient.dbp);
  const nlrCalc = calculateNLR(sepsisPatient.neutrophilCount, sepsisPatient.lymphocyteCount);
  const lactateKinetics = calculateLactateClearance(
    sepsisPatient.lactateInitial,
    sepsisPatient.lactateRepeat6h
  );

  const isEmergency = sepsisResult.urgencyLevel === 'emergency';
  const isUrgent = sepsisResult.urgencyLevel === 'urgent';
  const hasVitalsAlert =
    map < 65 ||
    sepsisPatient.sbp <= 90 ||
    sepsisPatient.spo2 <= 91 ||
    sepsisPatient.respiratoryRate >= 25 ||
    sepsisPatient.vasoactiveMedCount > 0;
  const hasLabsAlert =
    (sepsisPatient.lactateInitial ?? 0) > 2 ||
    (nlrCalc.nlr ?? 0) >= 6 ||
    (sepsisPatient.platelets !== undefined && sepsisPatient.platelets < 100) ||
    (sepsisPatient.rapidMolecularT2Done && sepsisPatient.rapidMolecularResult === 'positive');

  const updateSepsis = <K extends keyof PatientData>(field: K, value: PatientData[K]) => {
    onSepsisChange({
      ...sepsisPatient,
      [field]: value
    });
  };

  const updateVasoactive = (key: keyof PatientData['vasoactiveUsed'], val: boolean) => {
    const updatedUsed = {
      ...sepsisPatient.vasoactiveUsed,
      [key]: val
    };
    const count = Object.values(updatedUsed).filter(Boolean).length;
    onSepsisChange({
      ...sepsisPatient,
      vasoactiveUsed: updatedUsed,
      vasoactiveMedCount: count
    });
  };

  const toggleResistanceGene = (gene: string) => {
    const current = sepsisPatient.rapidMolecularResistanceGenes || [];
    const next = current.includes(gene)
      ? current.filter(g => g !== gene)
      : [...current, gene];
    updateSepsis('rapidMolecularResistanceGenes', next);
  };

  const handleScrUnitToggle = (newUnit: 'umol' | 'mgdl') => {
    if (newUnit === patient.scrUnit) return;
    if (newUnit === 'mgdl') {
      const converted = Math.round((patient.scr / 88.4) * 100) / 100;
      onRenalChange({ scrUnit: 'mgdl', scr: converted });
    } else {
      const converted = Math.round(patient.scr * 88.4);
      onRenalChange({ scrUnit: 'umol', scr: converted });
    }
  };

  const applyQuickRenalPreset = (key: 'normal' | 'ckd' | 'hd' | 'arc' | 'obese') => {
    if (key === 'normal') {
      onRenalChange({ scr: patient.scrUnit === 'umol' ? 85 : 0.96, age: 52, gender: 'm', weight: 62, height: 168, dialysis: 'none' });
    } else if (key === 'ckd') {
      onRenalChange({ scr: patient.scrUnit === 'umol' ? 175 : 1.98, age: 68, gender: 'm', weight: 58, height: 165, dialysis: 'none' });
    } else if (key === 'hd') {
      onRenalChange({ scr: patient.scrUnit === 'umol' ? 480 : 5.43, age: 60, gender: 'f', weight: 52, height: 155, dialysis: 'hd' });
    } else if (key === 'arc') {
      onRenalChange({ scr: patient.scrUnit === 'umol' ? 45 : 0.51, age: 28, gender: 'm', weight: 75, height: 175, dialysis: 'none' });
    } else if (key === 'obese') {
      onRenalChange({ scr: patient.scrUnit === 'umol' ? 115 : 1.3, age: 56, gender: 'f', weight: 102, height: 158, dialysis: 'none' });
    }
  };

  const getCrclBarColor = () => {
    if (patient.dialysis !== 'none') return 'bg-violet-600';
    if (renal.isArc) return 'bg-teal-500';
    if (renal.crcl >= 90) return 'bg-emerald-500';
    if (renal.crcl >= 60) return 'bg-sky-500';
    if (renal.crcl >= 30) return 'bg-amber-500';
    return 'bg-rose-600';
  };

  const crclPercent = Math.min(100, Math.max(5, Math.round((Math.min(150, Math.max(0, renal.crcl)) / 150) * 100)));

  // =========================================================================
  // COLLAPSED SLIM VERTICAL RAIL (DESKTOP ONLY)
  // =========================================================================
  if (isCollapsed && !isDrawer) {
    return (
      <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-sm p-2 flex flex-col items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleCollapse}
          className="w-10 h-10 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 flex items-center justify-center shadow-xs transition-all cursor-pointer"
          title={isEn ? 'Expand Unified Patient Profile' : 'Mở rộng Hồ sơ Bệnh nhân hợp nhất'}
        >
          <ChevronsRight className="w-4 h-4" />
        </button>

        <div className="w-8 h-px bg-slate-700/80" />

        {/* Tab 1 Icon */}
        <button
          type="button"
          onClick={() => {
            onTabChange('renal');
            onToggleCollapse();
          }}
          className={`w-10 h-10 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer relative ${
            activeTab === 'renal'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
          }`}
          title={`Hồ sơ & Thận — CrCl ${renal.crcl} mL/p (${patient.age}t, ${patient.weight}kg)`}
        >
          <User className="w-4 h-4" />
          <span className="text-[8px] font-mono font-bold mt-0.5">{renal.crcl}</span>
        </button>

        {/* Tab 2 Icon */}
        <button
          type="button"
          onClick={() => {
            onTabChange('vitals');
            onToggleCollapse();
          }}
          className={`w-10 h-10 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer relative ${
            activeTab === 'vitals'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
          }`}
          title={`Sinh hiệu & Huyết động — MAP ${map} mmHg, NEWS2 ${sepsisResult.news2Score}`}
        >
          <Heart className="w-4 h-4" />
          <span className="text-[8px] font-mono font-bold mt-0.5">{map}</span>
          {hasVitalsAlert && (
            <span className="w-2 h-2 rounded-full bg-rose-500 absolute -top-0.5 -right-0.5 ring-2 ring-slate-900 animate-pulse" />
          )}
        </button>

        {/* Tab 3 Icon */}
        <button
          type="button"
          onClick={() => {
            onTabChange('labs');
            onToggleCollapse();
          }}
          className={`w-10 h-10 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer relative ${
            activeTab === 'labs'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
          }`}
          title={`Cận lâm sàng & Vi sinh — SOFA ${sepsisResult.sofaScore}đ, Lac ${sepsisPatient.lactateInitial ?? 'N/A'}`}
        >
          <TestTube className="w-4 h-4" />
          <span className="text-[8px] font-mono font-bold mt-0.5">S{sepsisResult.sofaScore}</span>
          {hasLabsAlert && (
            <span className="w-2 h-2 rounded-full bg-amber-400 absolute -top-0.5 -right-0.5 ring-2 ring-slate-900" />
          )}
        </button>

        <div className="w-8 h-px bg-slate-700/80" />

        {/* Live Status Pill */}
        <div
          className={`w-10 py-1.5 rounded-xl text-center font-mono text-[9px] font-black leading-tight ${
            isEmergency
              ? 'bg-rose-600 text-white'
              : isUrgent
              ? 'bg-amber-500 text-slate-950'
              : 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30'
          }`}
          title={`Trạng thái Sepsis: ${sepsisResult.primaryDiagnosis}`}
        >
          <div>N2:{sepsisResult.news2Score}</div>
          <div>SF:{sepsisResult.sofaScore}</div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // EXPANDED UNIFIED PATIENT PROFILE SIDEBAR (SINGLE SOURCE OF TRUTH)
  // =========================================================================
  return (
    <div className="clinical-card overflow-hidden flex flex-col">
      {/* 1. Unified Dark Authority Header with Live Telemetry HUD */}
      <div className="bg-slate-900 text-white px-3.5 py-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
              isEmergency
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                : 'bg-teal-500/20 text-teal-300 border-teal-500/30'
            }`}>
              <User className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xs font-extrabold tracking-tight text-white truncate">
                {isEn ? 'Unified Patient Profile' : 'Hồ Sơ Bệnh Nhân Hợp Nhất'}
              </h2>
              <p className="text-[10.5px] text-slate-400 truncate font-mono tabular-nums">
                {sepsisPatient.patientType === 'adult' ? 'Người lớn' : sepsisPatient.patientType === 'pediatric' ? 'Nhi' : 'Sản khoa'} • {patient.age}t • {patient.gender === 'm' ? 'Nam' : 'Nữ'} • {patient.weight}kg
              </p>
            </div>
          </div>

          {isDrawer && onCloseDrawer ? (
            <button
              type="button"
              onClick={onCloseDrawer}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 cursor-pointer"
              aria-label="Đóng hồ sơ bệnh nhân"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 text-[11px] font-bold transition-colors cursor-pointer shrink-0"
              title="Thu gọn thành thanh icon"
            >
              <ChevronsLeft className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">{isEn ? 'Slim' : 'Thu gọn'}</span>
            </button>
          )}
        </div>

        {/* Live 3-Metric Clinical Telemetry Strip */}
        <div className="grid grid-cols-3 gap-1.5 font-mono tabular-nums text-center">
          <div className="bg-slate-800/90 border border-slate-700/80 rounded-xl px-2 py-1.5">
            <span className="text-[9px] font-sans font-bold uppercase tracking-wider text-slate-400 block">
              CrCl {patient.dialysis !== 'none' ? `(${patient.dialysis.toUpperCase()})` : ''}
            </span>
            <span className={`text-xs font-black ${
              patient.dialysis !== 'none'
                ? 'text-violet-300'
                : renal.crcl < 30
                ? 'text-rose-400'
                : renal.crcl < 60
                ? 'text-amber-300'
                : 'text-teal-300'
            }`}>
              {renal.crcl} <span className="text-[9px] font-normal opacity-75">mL/p</span>
            </span>
          </div>

          <div className="bg-slate-800/90 border border-slate-700/80 rounded-xl px-2 py-1.5">
            <span className="text-[9px] font-sans font-bold uppercase tracking-wider text-slate-400 block">
              MAP
            </span>
            <span className={`text-xs font-black ${map < 65 ? 'text-rose-400' : 'text-white'}`}>
              {map} <span className="text-[9px] font-normal opacity-75">mmHg</span>
            </span>
          </div>

          <div className={`rounded-xl px-2 py-1.5 border ${
            isEmergency
              ? 'bg-rose-600/30 border-rose-500/50'
              : isUrgent
              ? 'bg-amber-500/20 border-amber-500/40'
              : 'bg-slate-800/90 border-slate-700/80'
          }`}>
            <span className="text-[9px] font-sans font-bold uppercase tracking-wider text-slate-300 block">
              NEWS2 / SOFA
            </span>
            <span className={`text-xs font-black ${
              isEmergency ? 'text-rose-200' : isUrgent ? 'text-amber-200' : 'text-emerald-300'
            }`}>
              {sepsisResult.news2Score} <span className="opacity-50">/</span> {sepsisResult.sofaScore}
            </span>
          </div>
        </div>
      </div>

      {/* 2. 3-Tab Unified Intake Switcher */}
      <div className="p-2 bg-slate-50 border-b border-slate-200/90">
        <div className="grid grid-cols-3 gap-1 bg-slate-200/70 p-0.5 rounded-xl">
          <button
            type="button"
            onClick={() => onTabChange('renal')}
            className={`py-1.5 px-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
              activeTab === 'renal'
                ? 'bg-white text-teal-800 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Droplet className="w-3.5 h-3.5 text-teal-600 shrink-0" />
            <span className="truncate">{isEn ? 'Profile/Renal' : 'Hồ Sơ & Thận'}</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('vitals')}
            className={`py-1.5 px-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer relative ${
              activeTab === 'vitals'
                ? 'bg-white text-teal-800 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 shrink-0 ${hasVitalsAlert ? 'text-rose-600' : 'text-slate-500'}`} />
            <span className="truncate">{isEn ? 'Vitals' : 'Sinh Hiệu'}</span>
            {hasVitalsAlert && (
              <span className="w-1.5 h-1.5 rounded-full bg-rose-600 shrink-0" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onTabChange('labs')}
            className={`py-1.5 px-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer relative ${
              activeTab === 'labs'
                ? 'bg-white text-teal-800 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <TestTube className={`w-3.5 h-3.5 shrink-0 ${hasLabsAlert ? 'text-amber-600' : 'text-slate-500'}`} />
            <span className="truncate">{isEn ? 'Labs/Micro' : 'CLS & Vi Sinh'}</span>
            {hasLabsAlert && (
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
            )}
          </button>
        </div>
      </div>

      {/* 3. Tab Content Body */}
      <div className="p-3.5 space-y-3.5 text-xs">

        {/* =============================================================== */}
        {/* TAB 1: PROFILE, ANTHROPOMETRICS, RENAL CrCl, RRT & RISK FACTORS */}
        {/* =============================================================== */}
        {activeTab === 'renal' && (
          <div className="space-y-3.5 animate-fadeIn">
            {/* Patient Type & Setting */}
            <div className="space-y-2">
              <div className="grid grid-cols-3 gap-1 bg-slate-100 p-0.5 rounded-xl border border-slate-200/80">
                {([
                  { id: 'adult', label: 'Người lớn' },
                  { id: 'pediatric', label: 'Nhi (<18t)' },
                  { id: 'maternal', label: 'Sản khoa' }
                ] as const).map((pt) => (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => updateSepsis('patientType', pt.id)}
                    className={`py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      sepsisPatient.patientType === pt.id
                        ? 'bg-teal-600 text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {pt.label}
                  </button>
                ))}
              </div>

              {sepsisPatient.patientType === 'maternal' && (
                <div className="p-2.5 rounded-xl bg-rose-50/70 border border-rose-200 flex items-center justify-between text-[11px] text-rose-950">
                  <label className="flex items-center gap-1.5 cursor-pointer font-semibold">
                    <input
                      type="checkbox"
                      checked={Boolean(sepsisPatient.isPostpartum)}
                      onChange={(e) => updateSepsis('isPostpartum', e.target.checked)}
                      className="w-3.5 h-3.5 text-rose-600 rounded"
                    />
                    <span>Hậu sản (≤ 4 tuần)</span>
                  </label>
                  {!sepsisPatient.isPostpartum && (
                    <div className="flex items-center gap-1">
                      <span className="text-slate-600">Tuần thai:</span>
                      <SmartNumberInput
                        value={sepsisPatient.pregnancyWeek ?? 32}
                        fallbackValue={32}
                        min={4}
                        max={44}
                        onChange={(v) => updateSepsis('pregnancyWeek', v ?? 32)}
                        className="w-12 h-6 px-1.5 text-xs font-mono bg-white border border-rose-300 rounded-md text-center"
                      />
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 gap-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-slate-500 w-16 shrink-0">Bối cảnh:</span>
                  <select
                    value={sepsisPatient.setting}
                    onChange={(e) => updateSepsis('setting', e.target.value as ClinicalSetting)}
                    className="flex-1 h-8 px-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500/30"
                  >
                    <option value="acute_hospital">Cấp cứu / Khoa phòng nội trú</option>
                    <option value="icu">Hồi sức tích cực (ICU)</option>
                    <option value="emergency_ambulance">Xe cấp cứu / Tiền viện</option>
                    <option value="community_custodial">Y tế cơ sở / Cộng đồng</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-slate-500 w-16 shrink-0">Ổ nhiễm:</span>
                  <select
                    value={sepsisPatient.infectionSource}
                    onChange={(e) => {
                      const src = e.target.value as InfectionSource;
                      onSepsisChange({
                        ...sepsisPatient,
                        infectionSource: src,
                        suspectedInfection: src !== 'unknown'
                      });
                    }}
                    className="flex-1 h-8 px-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500/30"
                  >
                    <option value="unknown">Chưa rõ / Tầm soát</option>
                    <option value="respiratory">Hô hấp (Viêm phổi CAP/HAP/VAP)</option>
                    <option value="urinary">Tiết niệu (UTI / Đài bể thận)</option>
                    <option value="abdominal">Ổ bụng / Tiêu hóa / Dịch báng</option>
                    <option value="skin_soft_tissue">Da &amp; Mô mềm (SSTI)</option>
                    <option value="bloodstream_catheter">Máu / Catheter (CRBSI)</option>
                    <option value="cns">Thần kinh TW (Viêm màng não)</option>
                    <option value="pelvic_obstetric">Sản phụ khoa / Tiểu khung</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Demographics Grid */}
            <div className="grid grid-cols-2 gap-2">
              <div className="clinical-well p-2.5">
                <label className="text-[10.5px] font-bold text-slate-600 block mb-1">Tuổi (năm)</label>
                <input
                  type="number"
                  min="0"
                  max="120"
                  value={patient.age || ''}
                  onChange={(e) => onRenalChange({ age: parseInt(e.target.value) || 0 })}
                  className="w-full h-8 px-2.5 text-sm font-black font-mono tabular-nums text-slate-900 bg-white rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                />
              </div>

              <div className="clinical-well p-2.5">
                <label className="text-[10.5px] font-bold text-slate-600 block mb-1">Giới tính</label>
                <div className="grid grid-cols-2 gap-1 bg-white p-0.5 rounded-lg border border-slate-200 h-8">
                  <button
                    type="button"
                    onClick={() => onRenalChange({ gender: 'm' })}
                    className={`rounded-md font-bold text-[11px] transition-all cursor-pointer ${
                      patient.gender === 'm' ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Nam
                  </button>
                  <button
                    type="button"
                    onClick={() => onRenalChange({ gender: 'f' })}
                    className={`rounded-md font-bold text-[11px] transition-all cursor-pointer ${
                      patient.gender === 'f' ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Nữ
                  </button>
                </div>
              </div>

              <div className="clinical-well p-2.5">
                <label className="text-[10.5px] font-bold text-slate-600 flex items-center justify-between mb-1">
                  <span>Cân nặng (kg)</span>
                  <span className="text-[9.5px] font-mono text-teal-700">IBW {renal.ibw ?? '--'}</span>
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  max="300"
                  value={patient.weight || ''}
                  onChange={(e) => onRenalChange({ weight: parseFloat(e.target.value) || 0 })}
                  className="w-full h-8 px-2.5 text-sm font-black font-mono tabular-nums text-slate-900 bg-white rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                />
              </div>

              <div className="clinical-well p-2.5">
                <label className="text-[10.5px] font-bold text-slate-600 flex items-center justify-between mb-1">
                  <span>Chiều cao (cm)</span>
                  <span className="text-[9.5px] font-mono text-slate-500">BMI {renal.bmi ?? '--'}</span>
                </label>
                <input
                  type="number"
                  min="40"
                  max="240"
                  value={patient.height || ''}
                  onChange={(e) => onRenalChange({ height: parseInt(e.target.value) || 0 })}
                  className="w-full h-8 px-2.5 text-sm font-black font-mono tabular-nums text-slate-900 bg-white rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                />
              </div>
            </div>

            {/* Serum Creatinine & Live Cockcroft-Gault Gauge */}
            <div className="p-3 rounded-xl border border-teal-200/80 bg-gradient-to-br from-teal-50/70 to-white space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[11px] font-extrabold text-slate-800 flex items-center gap-1.5">
                  <Droplet className="w-3.5 h-3.5 text-teal-600" />
                  <span>Creatinine huyết thanh</span>
                </label>
                <div className="flex items-center bg-white border border-slate-200 rounded-lg p-0.5 text-[10px] font-bold">
                  <button
                    type="button"
                    onClick={() => handleScrUnitToggle('umol')}
                    className={`px-2 py-0.5 rounded-md cursor-pointer transition-colors ${
                      patient.scrUnit === 'umol' ? 'bg-teal-600 text-white' : 'text-slate-600'
                    }`}
                  >
                    µmol/L
                  </button>
                  <button
                    type="button"
                    onClick={() => handleScrUnitToggle('mgdl')}
                    className={`px-2 py-0.5 rounded-md cursor-pointer transition-colors ${
                      patient.scrUnit === 'mgdl' ? 'bg-teal-600 text-white' : 'text-slate-600'
                    }`}
                  >
                    mg/dL
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step={patient.scrUnit === 'umol' ? '1' : '0.01'}
                  min="0"
                  value={patient.scr || ''}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value.replace(',', '.'));
                    onRenalChange({ scr: isNaN(val) ? 0 : val });
                  }}
                  className="w-28 h-9 px-3 text-base font-black font-mono tabular-nums text-slate-900 bg-white rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                />
                <div className="flex-1 text-right leading-tight">
                  <div className="flex items-baseline justify-end gap-1 font-mono tabular-nums">
                    <Gauge className="w-3.5 h-3.5 text-teal-600 self-center" />
                    <span className="text-xl font-black text-slate-900">{renal.crcl}</span>
                    <span className="text-[10px] font-bold text-slate-500">mL/p</span>
                  </div>
                  <span className="text-[10px] font-bold text-teal-800 block truncate">
                    {renal.isArc ? 'Tăng thải ARC (>130)' : renal.categoryLabelVi}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <div className="w-full bg-slate-200/90 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${getCrclBarColor()}`}
                    style={{ width: `${crclPercent}%` }}
                  />
                </div>
                <div className="flex justify-between text-[9px] font-mono text-slate-400">
                  <span>0</span>
                  <span>15</span>
                  <span>30</span>
                  <span>60</span>
                  <span>90</span>
                  <span>130+</span>
                </div>
              </div>

              {/* Quick Renal Scenarios */}
              <div className="pt-1 border-t border-teal-100 flex items-center gap-1 flex-wrap">
                <span className="text-[10px] font-bold text-slate-500 mr-0.5 flex items-center gap-0.5">
                  <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                  Thử nhanh:
                </span>
                {([
                  { k: 'normal', l: 'Chuẩn' },
                  { k: 'ckd', l: 'Suy vừa' },
                  { k: 'hd', l: 'Lọc HD' },
                  { k: 'arc', l: 'ARC' },
                  { k: 'obese', l: 'Béo phì' }
                ] as const).map((p) => (
                  <button
                    key={p.k}
                    type="button"
                    onClick={() => applyQuickRenalPreset(p.k)}
                    className="px-1.5 py-0.5 rounded-md bg-white hover:bg-teal-50 text-slate-700 hover:text-teal-800 border border-slate-200 text-[10px] font-bold transition-colors cursor-pointer"
                  >
                    {p.l}
                  </button>
                ))}
              </div>
            </div>

            {/* Dialysis / RRT Selector */}
            <div className="clinical-well p-2.5 space-y-1.5">
              <label className="text-[10.5px] font-extrabold text-slate-700 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-violet-600" />
                <span>Lọc máu thay thế thận (RRT)</span>
              </label>
              <div className="grid grid-cols-4 gap-1">
                {([
                  { key: 'none', label: 'Không' },
                  { key: 'hd', label: 'HD' },
                  { key: 'crrt', label: 'CRRT' },
                  { key: 'capd', label: 'CAPD' }
                ] as const).map((d) => (
                  <button
                    key={d.key}
                    type="button"
                    onClick={() => onRenalChange({ dialysis: d.key as DialysisMode })}
                    className={`py-1.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                      patient.dialysis === d.key
                        ? d.key === 'none'
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-violet-600 text-white border-violet-600 shadow-2xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Clinical Risk Factors (Synced automatically to Sepsis NICE & Stage 2 MDR) */}
            <div className="clinical-well p-2.5 space-y-2">
              <span className="text-[10.5px] font-extrabold text-slate-700 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                <span>Yếu tố nguy cơ nền (Đồng bộ Sepsis &amp; VKĐK)</span>
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {([
                  { key: 'hasIndwellingCatheter', label: 'Catheter / Sonde lưu' },
                  { key: 'hasRepeatedAntibioticUse', label: 'Dùng KS < 30–90 ngày' },
                  { key: 'hasImmunosuppression', label: 'Suy giảm miễn dịch' },
                  { key: 'hasRecentSurgery', label: 'Phẫu thuật < 6 tuần' },
                  { key: 'hasFrailty', label: 'Già yếu / Suy kiệt' },
                  { key: 'hasSkinBreach', label: 'Tổn thương da / Loét' }
                ] as const).map((rf) => {
                  const active = Boolean(sepsisPatient[rf.key]);
                  return (
                    <button
                      key={rf.key}
                      type="button"
                      onClick={() => updateSepsis(rf.key, !active)}
                      className={`px-2 py-1.5 rounded-lg text-[10.5px] font-bold border text-left transition-all cursor-pointer truncate ${
                        active
                          ? 'bg-amber-50 text-amber-950 border-amber-400 shadow-2xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {active ? '✓ ' : ''}{rf.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Expandable Extended Anthropometrics */}
            <div>
              <button
                type="button"
                onClick={() => setShowAdvancedRenal(!showAdvancedRenal)}
                className="w-full py-1.5 px-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 text-[11px] font-bold flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>Chỉ số eGFR CKD-EPI, IBW &amp; AdjBW</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showAdvancedRenal ? 'rotate-180' : ''}`} />
              </button>
              {showAdvancedRenal && (
                <div className="mt-1.5 p-2.5 clinical-well space-y-1 text-[11px] font-mono tabular-nums animate-fadeIn">
                  <div className="flex justify-between">
                    <span className="font-sans text-slate-500">eGFR (CKD-EPI):</span>
                    <strong className="text-slate-800">{renal.egfrCkdEpi} mL/p/1.73m²</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-slate-500">IBW / AdjBW:</span>
                    <strong className="text-slate-800">{renal.ibw ?? '--'} / {renal.adjBw ?? '--'} kg</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-slate-500">Trọng lượng tính liều:</span>
                    <strong className="text-teal-700">{renal.usedWeight} kg ({renal.usedWeightType})</strong>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* TAB 2: VITALS, HEMODYNAMICS, NEURO, PERFUSION & VASOPRESSORS    */}
        {/* =============================================================== */}
        {activeTab === 'vitals' && (
          <div className="space-y-3.5 animate-fadeIn">
            {/* Core 6 Vitals Grid */}
            <div className="clinical-well p-2.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-slate-800 flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-rose-600" />
                  <span>Sinh Hiệu &amp; Huyết Động (NEWS2)</span>
                </span>
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                  map < 65 ? 'bg-rose-100 text-rose-800' : 'bg-white text-slate-700 border border-slate-200'
                }`}>
                  MAP {map} mmHg
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">HATT (mmHg)</label>
                  <SmartNumberInput
                    value={sepsisPatient.sbp}
                    fallbackValue={120}
                    min={30}
                    max={300}
                    onChange={(v) => updateSepsis('sbp', v ?? 120)}
                    className={`w-full h-8 px-2 text-xs font-mono tabular-nums rounded-lg border ${
                      sepsisPatient.sbp <= 90 ? 'bg-rose-50 border-rose-400 text-rose-900 font-black' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">HATTr (mmHg)</label>
                  <SmartNumberInput
                    value={sepsisPatient.dbp}
                    fallbackValue={80}
                    min={10}
                    max={200}
                    onChange={(v) => updateSepsis('dbp', v ?? 80)}
                    className="w-full h-8 px-2 text-xs font-mono tabular-nums bg-white border border-slate-200 rounded-lg"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">Mạch (bpm)</label>
                  <SmartNumberInput
                    value={sepsisPatient.heartRate}
                    fallbackValue={80}
                    min={20}
                    max={250}
                    onChange={(v) => updateSepsis('heartRate', v ?? 80)}
                    className={`w-full h-8 px-2 text-xs font-mono tabular-nums rounded-lg border ${
                      sepsisPatient.heartRate > 130 || sepsisPatient.heartRate < 40
                        ? 'bg-rose-50 border-rose-400 text-rose-900 font-black'
                        : 'bg-white border-slate-200'
                    }`}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">Nhịp thở (l/p)</label>
                  <SmartNumberInput
                    value={sepsisPatient.respiratoryRate}
                    fallbackValue={16}
                    min={4}
                    max={70}
                    onChange={(v) => updateSepsis('respiratoryRate', v ?? 16)}
                    className={`w-full h-8 px-2 text-xs font-mono tabular-nums rounded-lg border ${
                      sepsisPatient.respiratoryRate >= 25 || sepsisPatient.respiratoryRate <= 8
                        ? 'bg-rose-50 border-rose-400 text-rose-900 font-black'
                        : 'bg-white border-slate-200'
                    }`}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">Thân nhiệt (°C)</label>
                  <SmartNumberInput
                    value={sepsisPatient.temperature}
                    isDecimal
                    fallbackValue={37.0}
                    min={25}
                    max={45}
                    onChange={(v) => updateSepsis('temperature', v ?? 37.0)}
                    className={`w-full h-8 px-2 text-xs font-mono tabular-nums rounded-lg border ${
                      sepsisPatient.temperature <= 35 || sepsisPatient.temperature >= 39
                        ? 'bg-amber-50 border-amber-400 text-amber-900 font-black'
                        : 'bg-white border-slate-200'
                    }`}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">SpO2 (%)</label>
                  <SmartNumberInput
                    value={sepsisPatient.spo2}
                    fallbackValue={98}
                    min={40}
                    max={100}
                    onChange={(v) => updateSepsis('spo2', v ?? 98)}
                    className={`w-full h-8 px-2 text-xs font-mono tabular-nums rounded-lg border ${
                      sepsisPatient.spo2 <= 91 ? 'bg-rose-50 border-rose-400 text-rose-900 font-black' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
              </div>

              {/* Oxygen & Ventilation */}
              <div className="pt-2 border-t border-slate-200/80 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="flex items-center gap-1.5 cursor-pointer text-[11px] font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={sepsisPatient.onSupplementalOxygen}
                      onChange={(e) => updateSepsis('onSupplementalOxygen', e.target.checked)}
                      className="w-3.5 h-3.5 text-teal-600 rounded"
                    />
                    <span>Thở Oxy hỗ trợ</span>
                  </label>

                  {sepsisPatient.onSupplementalOxygen && (
                    <div className="flex items-center gap-1 text-[11px]">
                      <span className="text-slate-500">FiO2:</span>
                      <SmartNumberInput
                        min={21}
                        max={100}
                        value={sepsisPatient.fio2Percent}
                        fallbackValue={21}
                        onChange={(v) => updateSepsis('fio2Percent', v ?? 21)}
                        className="w-12 h-6 px-1 text-xs font-mono bg-white border border-slate-200 rounded text-center"
                      />
                      <span className="text-slate-500">%</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <label className="flex items-center gap-1.5 cursor-pointer text-[10.5px] text-slate-700">
                    <input
                      type="checkbox"
                      checked={sepsisPatient.copdOrHypercapnicRisk}
                      onChange={(e) => updateSepsis('copdOrHypercapnicRisk', e.target.checked)}
                      className="w-3.5 h-3.5 text-teal-600 rounded"
                    />
                    <span>COPD (SpO2 88-92%)</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer text-[10.5px] text-slate-700">
                    <input
                      type="checkbox"
                      checked={sepsisPatient.invasiveMechanicalVentilation}
                      onChange={(e) => updateSepsis('invasiveMechanicalVentilation', e.target.checked)}
                      className="w-3.5 h-3.5 text-rose-600 rounded"
                    />
                    <span>Thở máy (IMV)</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Neurology & Perfusion */}
            <div className="clinical-well p-2.5 space-y-2.5">
              <span className="text-[11px] font-extrabold text-slate-800 block">
                Tri Giác, Da &amp; Tưới Máu Mô
              </span>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">Tri giác AVPU</label>
                  <select
                    value={sepsisPatient.avpu}
                    onChange={(e) => updateSepsis('avpu', e.target.value as PatientData['avpu'])}
                    className="w-full h-8 px-2 text-xs bg-white border border-slate-200 rounded-lg"
                  >
                    <option value="A">A - Tỉnh táo</option>
                    <option value="V">V - Đáp ứng lời nói</option>
                    <option value="P">P - Đáp ứng đau</option>
                    <option value="U">U - Hôn mê</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">Điểm GCS (3–15)</label>
                  <SmartNumberInput
                    min={3}
                    max={15}
                    value={sepsisPatient.gcs}
                    fallbackValue={15}
                    onChange={(v) => updateSepsis('gcs', v ?? 15)}
                    className="w-full h-8 px-2 text-xs font-mono bg-white border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {([
                  { key: 'mottledOrAshen', label: 'Da vân đá / Tái xám', danger: true },
                  { key: 'cyanosis', label: 'Tím tái môi / Chi', danger: true },
                  { key: 'nonBlanchingRash', label: 'Ban XH không mất', danger: true },
                  { key: 'newAlteredMentalState', label: 'Lú lẫn cấp tính mới', danger: false }
                ] as const).map((item) => {
                  const checked = Boolean(sepsisPatient[item.key]);
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => updateSepsis(item.key, !checked)}
                      className={`px-2 py-1.5 rounded-lg border text-[10.5px] font-bold text-left transition-colors cursor-pointer ${
                        checked
                          ? item.danger
                            ? 'bg-rose-50 border-rose-400 text-rose-900'
                            : 'bg-amber-50 border-amber-400 text-amber-900'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {checked ? '● ' : ''}{item.label}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200/80">
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">CRT (giây)</label>
                  <SmartNumberInput
                    value={sepsisPatient.capillaryRefillSeconds}
                    isDecimal
                    fallbackValue={2.0}
                    min={0}
                    max={15}
                    onChange={(v) => updateSepsis('capillaryRefillSeconds', v ?? 2.0)}
                    className={`w-full h-8 px-2 text-xs font-mono rounded-lg border ${
                      sepsisPatient.capillaryRefillSeconds > 2
                        ? 'bg-amber-50 border-amber-400 font-bold'
                        : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">Nước tiểu (18h)</label>
                  <select
                    value={sepsisPatient.urineOutputStatus}
                    onChange={(e) => updateSepsis('urineOutputStatus', e.target.value as PatientData['urineOutputStatus'])}
                    className="w-full h-8 px-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                  >
                    <option value="normal">Bình thường</option>
                    <option value="not_12_18h">Thiểu niệu (12–18h)</option>
                    <option value="not_over_18h">Vô niệu (&gt;18h)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Vasopressors */}
            <div className="clinical-well p-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-slate-800">Thuốc Vận Mạch Đang Dùng</span>
                {sepsisPatient.vasoactiveMedCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-black font-mono">
                    {sepsisPatient.vasoactiveMedCount} thuốc
                  </span>
                )}
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {([
                  { key: 'norepinephrine', label: 'NorEpi' },
                  { key: 'epinephrine', label: 'Epi' },
                  { key: 'vasopressin', label: 'Vaso' },
                  { key: 'dopamine', label: 'Dopa' }
                ] as const).map((drug) => (
                  <button
                    key={drug.key}
                    type="button"
                    onClick={() => updateVasoactive(drug.key, !sepsisPatient.vasoactiveUsed[drug.key])}
                    className={`py-1.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                      sepsisPatient.vasoactiveUsed[drug.key]
                        ? 'bg-rose-600 text-white border-rose-600 shadow-2xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-rose-300'
                    }`}
                  >
                    {drug.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* TAB 3: LABS (CBC/NLR), BIOMARKERS, ORGAN SOFA & MICROBIOLOGY    */}
        {/* =============================================================== */}
        {activeTab === 'labs' && (
          <div className="space-y-3.5 animate-fadeIn">
            {/* CBC & NLR */}
            <div className="clinical-well p-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-slate-800">Công Thức Máu (G/L)</span>
                {nlrCalc.nlr !== undefined && (
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                    nlrCalc.riskLevel === 'high' || nlrCalc.riskLevel === 'critical'
                      ? 'bg-rose-100 text-rose-800'
                      : nlrCalc.riskLevel === 'elevated' || nlrCalc.riskLevel === 'mild'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    NLR {nlrCalc.nlr}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                <div>
                  <label className="text-[9.5px] font-bold text-slate-500 block mb-0.5">WBC</label>
                  <SmartNumberInput
                    isDecimal
                    value={sepsisPatient.wbc}
                    onChange={(v) => updateSepsis('wbc', v)}
                    placeholder="4-10"
                    className="w-full h-7 px-1.5 text-xs font-mono bg-white border border-slate-200 rounded-md"
                  />
                </div>
                <div>
                  <label className="text-[9.5px] font-bold text-slate-500 block mb-0.5">NEU</label>
                  <SmartNumberInput
                    isDecimal
                    value={sepsisPatient.neutrophilCount}
                    onChange={(v) => updateSepsis('neutrophilCount', v)}
                    placeholder="2-7"
                    className="w-full h-7 px-1.5 text-xs font-mono bg-white border border-slate-200 rounded-md"
                  />
                </div>
                <div>
                  <label className="text-[9.5px] font-bold text-slate-500 block mb-0.5">LYM</label>
                  <SmartNumberInput
                    isDecimal
                    value={sepsisPatient.lymphocyteCount}
                    onChange={(v) => updateSepsis('lymphocyteCount', v)}
                    placeholder="1-3"
                    className="w-full h-7 px-1.5 text-xs font-mono bg-white border border-slate-200 rounded-md"
                  />
                </div>
                <div>
                  <label className="text-[9.5px] font-bold text-slate-500 block mb-0.5">PLT</label>
                  <SmartNumberInput
                    value={sepsisPatient.platelets}
                    onChange={(v) => updateSepsis('platelets', v)}
                    placeholder="150+"
                    className={`w-full h-7 px-1.5 text-xs font-mono rounded-md border ${
                      sepsisPatient.platelets !== undefined && sepsisPatient.platelets < 100
                        ? 'bg-rose-50 border-rose-400 text-rose-900 font-bold'
                        : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Lactate & Sepsis Biomarkers */}
            <div className="clinical-well p-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-slate-800">Lactate &amp; Biomarkers</span>
                {lactateKinetics.clearancePercent !== undefined && (
                  <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                    lactateKinetics.clearancePercent >= 10
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}>
                    TT {lactateKinetics.clearancePercent}%
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">Lactate 0h (mmol/L)</label>
                  <SmartNumberInput
                    isDecimal
                    value={sepsisPatient.lactateInitial}
                    onChange={(v) => updateSepsis('lactateInitial', v)}
                    placeholder="< 2.0"
                    className={`w-full h-8 px-2 text-xs font-mono rounded-lg border ${
                      (sepsisPatient.lactateInitial ?? 0) > 2
                        ? 'bg-rose-50 border-rose-400 text-rose-900 font-bold'
                        : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">Lactate 6h (mmol/L)</label>
                  <SmartNumberInput
                    isDecimal
                    value={sepsisPatient.lactateRepeat6h}
                    onChange={(v) => updateSepsis('lactateRepeat6h', v)}
                    placeholder="mmol/L"
                    className="w-full h-8 px-2 text-xs font-mono bg-white border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">PCT (ng/mL)</label>
                  <SmartNumberInput
                    isDecimal
                    value={sepsisPatient.procalcitonin}
                    onChange={(v) => updateSepsis('procalcitonin', v)}
                    placeholder="< 0.5"
                    className="w-full h-8 px-2 text-xs font-mono bg-white border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">CRP (mg/L)</label>
                  <SmartNumberInput
                    isDecimal
                    value={sepsisPatient.crp}
                    onChange={(v) => updateSepsis('crp', v)}
                    placeholder="< 5"
                    className="w-full h-8 px-2 text-xs font-mono bg-white border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
            </div>

            {/* Organ Function (SOFA / Phoenix) */}
            <div className="clinical-well p-2.5 space-y-2">
              <span className="text-[11px] font-extrabold text-slate-800 block">
                Chức Năng Cơ Quan (SOFA / Phoenix)
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 flex items-center justify-between mb-0.5">
                    <span>Bilirubin (µmol/L)</span>
                  </label>
                  <SmartNumberInput
                    isDecimal
                    value={sepsisPatient.bilirubinUmolL}
                    onChange={(v) => updateSepsis('bilirubinUmolL', v)}
                    placeholder="< 20"
                    className="w-full h-8 px-2 text-xs font-mono bg-white border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">PaO2 (mmHg)</label>
                  <SmartNumberInput
                    isDecimal
                    value={sepsisPatient.pao2}
                    onChange={(v) => updateSepsis('pao2', v)}
                    placeholder="80-100"
                    className="w-full h-8 px-2 text-xs font-mono bg-white border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">INR Đông máu</label>
                  <SmartNumberInput
                    isDecimal
                    value={sepsisPatient.inr}
                    onChange={(v) => updateSepsis('inr', v)}
                    placeholder="1.0"
                    className="w-full h-8 px-2 text-xs font-mono bg-white border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">D-Dimer (mg/L)</label>
                  <SmartNumberInput
                    isDecimal
                    value={sepsisPatient.dDimerMgL}
                    onChange={(v) => updateSepsis('dDimerMgL', v)}
                    placeholder="< 0.5"
                    className="w-full h-8 px-2 text-xs font-mono bg-white border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
            </div>

            {/* Microbiology & Rapid Molecular T2MR */}
            <div className="p-2.5 rounded-xl bg-violet-50/60 border border-violet-200/90 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-violet-950 flex items-center gap-1.5">
                  <Dna className="w-3.5 h-3.5 text-violet-600" />
                  <span>Cấy Máu &amp; T2MR Phân Tử (3–5h)</span>
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 text-[11px]">
                <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={sepsisPatient.bloodCultureCollected}
                    onChange={(e) => updateSepsis('bloodCultureCollected', e.target.checked)}
                    className="w-3.5 h-3.5 text-teal-600 rounded"
                  />
                  <span>Đã cấy máu</span>
                </label>

                <select
                  value={sepsisPatient.bloodCultureResult || 'pending'}
                  onChange={(e) => updateSepsis('bloodCultureResult', e.target.value as PatientData['bloodCultureResult'])}
                  className="h-7 px-2 text-[11px] bg-white border border-slate-200 rounded-lg text-slate-800"
                >
                  <option value="pending">Cấy: Đang chờ</option>
                  <option value="negative">Cấy: Âm tính</option>
                  <option value="positive">Cấy: Dương tính (+)</option>
                </select>
              </div>

              <div className="pt-2 border-t border-violet-200/70 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-1.5 cursor-pointer text-[11px] font-bold text-violet-950">
                    <input
                      type="checkbox"
                      checked={sepsisPatient.rapidMolecularT2Done}
                      onChange={(e) => updateSepsis('rapidMolecularT2Done', e.target.checked)}
                      className="w-3.5 h-3.5 text-violet-600 rounded"
                    />
                    <span>Làm xét nghiệm T2MR</span>
                  </label>

                  {sepsisPatient.rapidMolecularT2Done && (
                    <select
                      value={sepsisPatient.rapidMolecularResult ?? 'pending'}
                      onChange={(e) => updateSepsis('rapidMolecularResult', e.target.value as PatientData['rapidMolecularResult'])}
                      className="h-7 px-2 text-[11px] bg-white border border-violet-300 rounded-lg font-bold text-violet-900"
                    >
                      <option value="pending">Đang chạy máy</option>
                      <option value="positive">Dương tính (+)</option>
                      <option value="negative">Âm tính (-)</option>
                    </select>
                  )}
                </div>

                {sepsisPatient.rapidMolecularT2Done && sepsisPatient.rapidMolecularResult === 'positive' && (
                  <div className="space-y-1.5 animate-fadeIn">
                    <input
                      type="text"
                      value={sepsisPatient.rapidMolecularPathogen || ''}
                      onChange={(e) => updateSepsis('rapidMolecularPathogen', e.target.value)}
                      placeholder="VD: K. pneumoniae, P. aeruginosa..."
                      className="w-full h-7 px-2 text-[11px] bg-white border border-violet-300 rounded-lg"
                    />
                    <div className="flex flex-wrap gap-1">
                      {RESISTANCE_GENE_OPTIONS.map((gene) => {
                        const active = (sepsisPatient.rapidMolecularResistanceGenes || []).includes(gene.id);
                        return (
                          <button
                            key={gene.id}
                            type="button"
                            onClick={() => toggleResistanceGene(gene.id)}
                            className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold border transition-colors cursor-pointer ${
                              active
                                ? 'bg-violet-600 text-white border-violet-600'
                                : 'bg-white text-violet-800 border-violet-200 hover:bg-violet-100'
                            }`}
                          >
                            {gene.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
