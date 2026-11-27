import React from 'react';
import {
  Activity,
  Pill,
  User,
  Clock,
  Stethoscope,
  Layers,
  LayoutList,
  Copy,
  Check,
  AlertOctagon,
  Calculator,
  Dna
} from 'lucide-react';
import { CalculatedRenalMetrics, DialysisMode, Language, PatientState } from '../types';
import { CDSSAssessmentResult, PatientData } from '../sepsis/types';

export type UnifiedStage = 1 | 2 | 3 | 4;

interface StickyPatientBarProps {
  patient: PatientState;
  renal: CalculatedRenalMetrics;
  dialysis: DialysisMode;
  sepsisPatient: PatientData;
  sepsisResult: CDSSAssessmentResult;
  selectedDrugName: string;
  currentStep: UnifiedStage;
  onStepChange: (step: UnifiedStage) => void;
  viewMode: 'stepper' | 'all-in-one';
  onViewModeChange: (mode: 'stepper' | 'all-in-one') => void;
  onCopyUnifiedSummary: () => void;
  copiedSummary: boolean;
  onOpenPatientDrawer: () => void;
  language: Language;
}

export const StickyPatientBar: React.FC<StickyPatientBarProps> = ({
  patient,
  renal,
  dialysis,
  sepsisPatient,
  sepsisResult,
  selectedDrugName,
  currentStep,
  onStepChange,
  viewMode,
  onViewModeChange,
  onCopyUnifiedSummary,
  copiedSummary,
  onOpenPatientDrawer,
  language
}) => {
  const isEn = language === 'en';
  const isEmergency = sepsisResult.urgencyLevel === 'emergency';
  const isUrgent = sepsisResult.urgencyLevel === 'urgent';
  const hasPositiveT2 = sepsisPatient.rapidMolecularT2Done && sepsisPatient.rapidMolecularResult === 'positive';
  const genderText = patient.gender === 'm' ? (isEn ? 'M' : 'Nam') : (isEn ? 'F' : 'Nữ');

  const getCrclStyle = () => {
    if (dialysis !== 'none') return 'bg-violet-50 text-violet-900 border-violet-300';
    if (renal.isArc) return 'bg-teal-50 text-teal-900 border-teal-300';
    if (renal.crcl >= 60) return 'bg-emerald-50 text-emerald-900 border-emerald-300';
    if (renal.crcl >= 30) return 'bg-amber-50 text-amber-900 border-amber-300';
    return 'bg-rose-50 text-rose-900 border-rose-300';
  };

  const stages = [
    {
      id: 1 as const,
      short: isEn ? '1. Sepsis 1h' : '1. Sepsis & 1h',
      mobileLabel: '1. Sepsis',
      icon: Stethoscope,
      activeClass: isEmergency ? 'bg-rose-600 text-white shadow-xs' : 'bg-teal-600 text-white shadow-xs',
      dot: isEmergency ? 'bg-rose-500 animate-ping' : isUrgent ? 'bg-amber-500' : ''
    },
    {
      id: 2 as const,
      short: isEn ? '2. MDR & Regimens' : '2. VKĐK & Phác Đồ',
      mobileLabel: '2. Phác đồ',
      icon: Pill,
      activeClass: 'bg-teal-600 text-white shadow-xs',
      dot: ''
    },
    {
      id: 3 as const,
      short: isEn ? '3. 43-Drug Dosing' : '3. Tính Liều KS',
      mobileLabel: '3. Tính liều',
      icon: Calculator,
      activeClass: 'bg-teal-600 text-white shadow-xs',
      dot: ''
    },
    {
      id: 4 as const,
      short: isEn ? '4. 48–72h AMS' : '4. AMS 48–72h',
      mobileLabel: '4. AMS',
      icon: Clock,
      activeClass: 'bg-slate-900 text-white shadow-xs',
      dot: hasPositiveT2 ? 'bg-violet-500' : ''
    }
  ];

  const handleStageSelect = (stage: UnifiedStage) => {
    onStepChange(stage);
    if (viewMode === 'all-in-one') {
      const el = document.getElementById(`section-stage-${stage}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* 1. UNIFIED 4-STAGE COMMAND & TELEMETRY BAR (Sticky below 54px portal navbar) */}
      <div className="sticky top-[54px] z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-2xs no-print">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-2">
          <div className="flex items-center justify-between gap-2">

            {/* LEFT: Mobile/Tablet Patient Profile Drawer Trigger (Hidden on Desktop where Left Rail is visible) */}
            <button
              type="button"
              onClick={onOpenPatientDrawer}
              className="lg:hidden flex items-center gap-2 text-left bg-slate-50 hover:bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-xl transition-colors cursor-pointer min-w-0 shrink-0"
              title="Mở Hồ sơ bệnh nhân (Nhân trắc, Thận, Sinh hiệu, CLS)"
            >
              <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                isEmergency ? 'bg-rose-600 text-white' : 'bg-teal-600 text-white'
              }`}>
                <User className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0 leading-tight">
                <div className="font-extrabold text-[11px] text-slate-900 truncate tabular-nums">
                  {genderText} {patient.age}t • {patient.weight}kg
                </div>
                <div className="text-[9.5px] text-slate-500 font-mono tabular-nums truncate">
                  CrCl {renal.crcl} • SOFA {sepsisResult.sofaScore}
                </div>
              </div>
            </button>

            {/* CENTER / LEFT-DESKTOP: 4-Stage Linked Clinical Pipeline Stepper */}
            <div className="hidden md:flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/90 overflow-x-auto scrollbar-none">
              {stages.map((st, idx) => {
                const Icon = st.icon;
                const isActive = viewMode === 'stepper' && currentStep === st.id;
                return (
                  <React.Fragment key={st.id}>
                    <button
                      type="button"
                      onClick={() => handleStageSelect(st.id)}
                      className={`relative px-2.5 lg:px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                        isActive
                          ? st.activeClass
                          : 'text-slate-600 hover:text-slate-950 hover:bg-white/80'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{st.short}</span>
                      {st.dot && !isActive && (
                        <span className={`w-2 h-2 rounded-full ${st.dot}`} />
                      )}
                      {st.id === 4 && hasPositiveT2 && !isActive && (
                        <Dna className="w-3 h-3 text-violet-600" />
                      )}
                    </button>
                    {idx < stages.length - 1 && (
                      <span className="text-slate-300 text-[10px] select-none hidden xl:inline">›</span>
                    )}
                  </React.Fragment>
                );
              })}

              <div className="w-px h-5 bg-slate-300/80 mx-0.5 shrink-0" />

              <button
                type="button"
                onClick={() => onViewModeChange(viewMode === 'stepper' ? 'all-in-one' : 'stepper')}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
                  viewMode === 'all-in-one'
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/80'
                }`}
                title={viewMode === 'all-in-one' ? 'Chuyển sang chế độ xem từng bước' : 'Hiển thị nối tiếp cả 4 giai đoạn trên 1 trang'}
              >
                {viewMode === 'all-in-one' ? <LayoutList className="w-3.5 h-3.5" /> : <Layers className="w-3.5 h-3.5" />}
                <span className="hidden xl:inline">{viewMode === 'all-in-one' ? 'Từng bước' : 'Toàn bộ'}</span>
              </button>
            </div>

            {/* RIGHT: Compact Live Telemetry Chips + 1-Click SBAR */}
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Active Drug Chip -> jumps to Stage 3 */}
              <button
                type="button"
                onClick={() => handleStageSelect(3)}
                className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-teal-200 bg-teal-50/70 hover:bg-teal-100/70 text-teal-900 text-[11px] font-bold transition-colors cursor-pointer max-w-[165px]"
                title={`Kháng sinh đang tính liều: ${selectedDrugName} — Bấm để mở Bước 3`}
              >
                <Pill className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span className="truncate">{selectedDrugName}</span>
              </button>

              {/* Sepsis Status Chip -> jumps to Stage 1 */}
              <button
                type="button"
                onClick={() => handleStageSelect(1)}
                className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-[11px] font-bold font-mono tabular-nums cursor-pointer transition-all ${
                  isEmergency
                    ? 'bg-rose-600 text-white border-rose-700 shadow-2xs'
                    : isUrgent
                    ? 'bg-amber-50 text-amber-900 border-amber-300'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
                title={`Sepsis: NEWS2 ${sepsisResult.news2Score} | SOFA ${sepsisResult.sofaScore} | MAP ${sepsisResult.calculatedMap} mmHg`}
              >
                {isEmergency && <AlertOctagon className="w-3.5 h-3.5 animate-pulse shrink-0" />}
                <span className="font-sans font-extrabold">
                  {isEmergency ? `KS ≤${sepsisResult.niceAntibioticMaxDelayHours}h` : `NEWS2 ${sepsisResult.news2Score}`}
                </span>
              </button>

              {/* CrCl Chip */}
              <button
                type="button"
                onClick={onOpenPatientDrawer}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-xl border text-[11px] font-bold font-mono tabular-nums cursor-pointer ${getCrclStyle()}`}
                title={`Cockcroft-Gault CrCl: ${renal.crcl} mL/phút (${renal.categoryLabelVi})`}
              >
                <Activity className="w-3.5 h-3.5 shrink-0" />
                <span>CrCl {renal.crcl}</span>
                {dialysis !== 'none' && (
                  <span className="uppercase text-[9px] font-black bg-violet-700 text-white px-1 rounded">
                    {dialysis}
                  </span>
                )}
              </button>

              {/* 1-Click SBAR + EMR Copy */}
              <button
                type="button"
                onClick={onCopyUnifiedSummary}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all flex items-center gap-1 cursor-pointer ${
                  copiedSummary
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
                title="Sao chép tóm tắt SBAR + Y lệnh Kháng sinh cho Bệnh án EMR"
              >
                {copiedSummary ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
                <span className="hidden sm:inline">{copiedSummary ? 'Đã chép' : 'SBAR'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. MOBILE BOTTOM 4-STAGE DOCK (< md) */}
      <nav
        aria-label="4 giai đoạn lâm sàng trên di động"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-lg px-1.5 py-1.5 no-print"
      >
        <div className="grid grid-cols-4 gap-1">
          {stages.map((st) => {
            const Icon = st.icon;
            const isActive = currentStep === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => handleStageSelect(st.id)}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all cursor-pointer relative ${
                  isActive
                    ? st.id === 1 && isEmergency
                      ? 'bg-rose-50 text-rose-800 font-bold ring-1 ring-rose-200'
                      : 'bg-teal-50 text-teal-800 font-bold ring-1 ring-teal-200'
                    : 'text-slate-500 hover:text-slate-900 font-medium'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span className="text-[10px] leading-tight text-center font-bold truncate max-w-full">
                  {st.mobileLabel}
                </span>
                {st.id === 1 && isEmergency && (
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping absolute top-1 right-2.5" />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
