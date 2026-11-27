import React, { useState } from 'react';
import {
  Pill,
  Droplets,
  ShieldAlert,
  FileText,
  BookOpen,
  LayoutGrid,
  ArrowLeft,
  ArrowRight,
  Table2,
  Activity,
  Sparkles
} from 'lucide-react';
import {
  AntibioticItem,
  CalculatedRenalMetrics,
  DrugInteraction,
  Language,
  PatientState
} from '../types';
import { DoseResult, ExtractedDrugData } from '../utils/drugDataExtractor';
import { QuickSepsisDrugChip } from '../sepsis/patientBridge';
import { AntibioticSearch } from './AntibioticSearch';
import { DosingRecommendationCard } from './DosingRecommendationCard';
import { RenalAdjustmentTable } from './RenalAdjustmentTable';
import { DialysisPanel } from './DialysisPanel';
import { DrugInteractionChecker } from './DrugInteractionChecker';
import { ClinicalNotesTiers } from './ClinicalNotesTiers';
import { ReferencesList } from './ReferencesList';

type DosingSectionTab = 'all' | 'dosing' | 'dialysis' | 'ddi' | 'notes' | 'refs';

interface DosingStudioProps {
  antibiotics: AntibioticItem[];
  selectedDrugId: string;
  activeDrug: AntibioticItem;
  drugDetails: ExtractedDrugData;
  doseResult: DoseResult;
  drugInteractions: DrugInteraction[];
  selectedScenario: string;
  onScenarioChange: (scn: string) => void;
  onSelectDrug: (drugId: string) => void;
  patient: PatientState;
  renal: CalculatedRenalMetrics;
  recommendedChips: QuickSepsisDrugChip[];
  contextSummaryVi: string;
  onOpenSpectrum: () => void;
  onOpenAmr: () => void;
  onExportPdf: () => void;
  onPrevStage: () => void;
  onNextStage: () => void;
  language: Language;
}

export const DosingStudio: React.FC<DosingStudioProps> = ({
  antibiotics,
  selectedDrugId,
  activeDrug,
  drugDetails,
  doseResult,
  drugInteractions,
  selectedScenario,
  onScenarioChange,
  onSelectDrug,
  patient,
  renal,
  recommendedChips,
  contextSummaryVi,
  onOpenSpectrum,
  onOpenAmr,
  onExportPdf,
  onPrevStage,
  onNextStage,
  language
}) => {
  const [activeTab, setActiveTab] = useState<DosingSectionTab>('all');
  const isEn = language === 'en';

  const tabs: Array<{
    id: DosingSectionTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'all', label: isEn ? 'All Sections' : 'Tất cả', icon: LayoutGrid },
    { id: 'dosing', label: isEn ? 'Dose & CrCl' : 'Liều & Bảng CrCl', icon: Pill },
    { id: 'dialysis', label: isEn ? 'Dialysis (RRT)' : 'Lọc máu (HD/CRRT)', icon: Droplets },
    {
      id: 'ddi',
      label: isEn ? 'Interactions' : 'Tương tác DDI',
      icon: ShieldAlert,
      badge: drugInteractions.length > 0 ? drugInteractions.length : undefined
    },
    { id: 'notes', label: isEn ? 'Clinical Notes' : 'Lưu ý Dược lý', icon: FileText },
    { id: 'refs', label: isEn ? 'References' : 'Tài liệu', icon: BookOpen }
  ];

  return (
    <div id="unified-dosing-workspace" className="space-y-4">
      {/* 1. Unified Stage 3 Header & Linked Clinical Context */}
      <div className="clinical-card p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-7 h-7 rounded-xl bg-teal-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-2xs">
              03
            </span>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 leading-tight truncate">
                {isEn
                  ? 'Personalized 43-Antibiotic Dosing & Safety Studio'
                  : 'Tính Liều Cá Thể Hóa 43 Kháng Sinh & An Toàn Thuốc'}
              </h2>
              <p className="text-[11px] text-slate-500 truncate">
                {contextSummaryVi}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onOpenSpectrum}
              className="px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-800 border border-slate-200 hover:border-teal-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Table2 className="w-3.5 h-3.5 text-teal-600" />
              <span>Phổ KS</span>
            </button>
            <button
              type="button"
              onClick={onOpenAmr}
              className="px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-amber-50 text-slate-700 hover:text-amber-900 border border-slate-200 hover:border-amber-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
              <span>AMR</span>
            </button>
          </div>
        </div>

        {/* Linked Recommended Drugs from Stage 1/2 (1-click instant switch) */}
        {recommendedChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 bg-teal-50/60 border border-teal-200/80 rounded-xl px-3 py-2">
            <span className="text-[10.5px] font-extrabold text-teal-900 flex items-center gap-1 mr-1">
              <Sparkles className="w-3.5 h-3.5 text-teal-600" />
              <span>Gợi ý từ Bước 1–2:</span>
            </span>
            {recommendedChips.map((chip) => {
              const isSelected = selectedDrugId === chip.drugId;
              return (
                <button
                  key={chip.drugId}
                  type="button"
                  onClick={() => onSelectDrug(chip.drugId)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-teal-600 text-white border-teal-600 shadow-2xs'
                      : 'bg-white hover:bg-teal-50 text-slate-700 border-slate-200 hover:border-teal-300'
                  }`}
                  title={chip.noteVi || chip.label}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Instant 43-Drug Switcher */}
        <AntibioticSearch
          antibiotics={antibiotics}
          selectedId={selectedDrugId}
          onSelect={onSelectDrug}
          language={language}
        />

        {/* Live Renal & Dialysis Calculation Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px]">
          <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums text-slate-600">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 text-slate-800 font-bold">
              <Activity className="w-3 h-3 text-teal-600" />
              CrCl {renal.crcl} mL/p
            </span>
            <span>IBW {renal.ibw ?? '--'} kg</span>
            <span>•</span>
            <span>Dùng tính liều: <strong className="text-teal-700">{renal.usedWeight} kg</strong></span>
            {patient.dialysis !== 'none' && (
              <span className="px-2 py-0.5 rounded-lg bg-violet-100 text-violet-800 font-black uppercase">
                Lọc máu {patient.dialysis}
              </span>
            )}
          </div>
          <span className="text-[10.5px] text-slate-500">
            Chỉnh SCr / Cân nặng / RRT ở cột trái → Liều tự động cập nhật tức thì
          </span>
        </div>
      </div>

      {/* 2. Unified Section Filter Bar */}
      <div className="clinical-card p-1.5 no-print">
        <div className="flex flex-wrap items-center gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-teal-300' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`text-[10px] px-1.5 rounded-full font-black ${
                      isActive ? 'bg-rose-500 text-white' : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Primary Dosing Recommendation Hero Card */}
      {(activeTab === 'all' || activeTab === 'dosing') && (
        <div id="dosing-card-anchor">
          <DosingRecommendationCard
            drugDetails={drugDetails}
            doseResult={doseResult}
            renal={renal}
            selectedScenario={selectedScenario}
            onScenarioChange={onScenarioChange}
            language={language}
            onExportPdf={onExportPdf}
          />
        </div>
      )}

      {/* 4. Complete Renal Adjustment Stratification Table */}
      {(activeTab === 'all' || activeTab === 'dosing') && (
        <div id="renal-table-section">
          <RenalAdjustmentTable
            drugDetails={drugDetails}
            renal={renal}
            selectedScenario={selectedScenario}
            language={language}
          />
        </div>
      )}

      {/* 5. Dialysis / RRT Protocol Panel */}
      {(activeTab === 'all' || activeTab === 'dialysis') && (
        <div id="dialysis-section">
          <DialysisPanel
            drugDetails={drugDetails}
            dialysis={patient.dialysis}
            language={language}
          />
        </div>
      )}

      {/* 6. Drug-Drug Interaction Checker */}
      {(activeTab === 'all' || activeTab === 'ddi') && (
        <div id="ddi-section">
          <DrugInteractionChecker
            antibioticId={selectedDrugId}
            antibioticName={activeDrug.name}
            language={language}
          />
        </div>
      )}

      {/* 7. Clinical Guidance Tier 1-3 */}
      {(activeTab === 'all' || activeTab === 'notes') && (
        <div id="notes-section">
          <ClinicalNotesTiers drugDetails={drugDetails} language={language} />
        </div>
      )}

      {/* 8. Clinical References */}
      {(activeTab === 'all' || activeTab === 'refs') && (
        <div id="references-section">
          <ReferencesList drugDetails={drugDetails} language={language} />
        </div>
      )}

      {/* 9. Seamless Stage Footer Navigation */}
      <div className="clinical-card p-3.5 flex flex-wrap items-center justify-between gap-2 no-print">
        <button
          type="button"
          onClick={onPrevStage}
          className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Quay lại Bước 2: Phác Đồ &amp; VKĐK</span>
        </button>

        <button
          type="button"
          onClick={onNextStage}
          className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
        >
          <span>Tiếp tục Bước 4: Tái Đánh Giá 48–72h &amp; AMS</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
