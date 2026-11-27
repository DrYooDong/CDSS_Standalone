import React, { useCallback, useEffect, useState } from 'react';
import {
  SelectionWizardState,
  Population,
  InfectionSite,
  SepsisSource,
  SpecificPathogenRisk,
  ClinicalResponseStatus,
  CultureStatus,
  SusceptibilityStatus
} from '../../selection/types';
import {
  ClinicalScoreId,
  ScoreCalculationResult,
  ScoreSuggestedAction
} from '../../selection/scoring/scoringTypes';
import { classifyRiskGroup } from '../../selection/engine';
import { StepAssessmentAndRegimens } from './StepAssessmentAndRegimens';
import { StepReassess } from './StepReassess';
import { DecisionSummaryCard } from './DecisionSummaryCard';
import { SepsisDashboard } from '../sepsis/SepsisDashboard';
import { DosingStudio } from '../DosingStudio';
import { PRESET_CASES, PresetCase } from '../../sepsis/presetCases';
import { CDSSAssessmentResult, PatientData } from '../../sepsis/types';
import {
  buildUnifiedConsultationSummary,
  deriveAntibioticBridgeFromSepsis,
  extractSepsisQuickDrugChips
} from '../../sepsis/patientBridge';
import {
  Sparkles,
  Copy,
  Check,
  FileText,
  RefreshCw,
  ArrowLeft,
  User
} from 'lucide-react';
import { ANTIBIOTICS } from '../../data/antibiotics';
import { DoseResult, ExtractedDrugData } from '../../utils/drugDataExtractor';
import {
  AntibioticItem,
  CalculatedRenalMetrics,
  DrugInteraction,
  Language,
  PatientState
} from '../../types';
import { UnifiedStage } from '../StickyPatientBar';

interface SelectionWizardProps {
  currentStage: UnifiedStage;
  onStageChange: (stage: UnifiedStage) => void;
  viewMode: 'stepper' | 'all-in-one';
  onOpenGuidelineAtlas: (imageId?: string) => void;
  onOpenSpectrum: () => void;
  onOpenAmr: () => void;
  onOpenPatientDrawer: () => void;
  onExportPdf: () => void;
  // Shared Patient & Renal
  patient: PatientState;
  renal: CalculatedRenalMetrics;
  language: Language;
  // Active Dosing State (Stage 3)
  selectedDrugId: string;
  activeDrug: AntibioticItem;
  drugDetails: ExtractedDrugData;
  doseResult: DoseResult;
  drugInteractions: DrugInteraction[];
  selectedScenario: string;
  onScenarioChange: (scn: string) => void;
  onSelectDrugForDosing: (drugId: string, jumpToStage3?: boolean) => void;
  // Unified Sepsis State (Stage 1 & Cross-Stage Bridge)
  sepsisPatient: PatientData;
  sepsisResult: CDSSAssessmentResult;
  onSelectPreset: (preset: PresetCase) => void;
  onSaveCase: () => void;
  saveSuccess: boolean;
  onOpenSepsisGuide: () => void;
  sepsisSyncToken: number;
}

export const SelectionWizard: React.FC<SelectionWizardProps> = ({
  currentStage,
  onStageChange,
  viewMode,
  onOpenGuidelineAtlas,
  onOpenSpectrum,
  onOpenAmr,
  onOpenPatientDrawer,
  onExportPdf,
  patient,
  renal,
  language,
  selectedDrugId,
  activeDrug,
  drugDetails,
  doseResult,
  drugInteractions,
  selectedScenario,
  onScenarioChange,
  onSelectDrugForDosing,
  sepsisPatient,
  sepsisResult,
  onSelectPreset,
  onSaveCase,
  saveSuccess,
  onOpenSepsisGuide,
  sepsisSyncToken
}) => {
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Live bridge snapshot derived from unified Sepsis + Patient profile
  const bridgeSnapshot = deriveAntibioticBridgeFromSepsis(sepsisPatient, sepsisResult);
  const recommendedSepsisChips = extractSepsisQuickDrugChips(sepsisPatient, sepsisResult);

  // Stage 2 Clinical Stratification State (auto-synced from Stage 1/Sidebar)
  const [indicationConfirmed] = useState<boolean>(true);
  const [population, setPopulation] = useState<Population>(bridgeSnapshot.population);
  const [site, setSite] = useState<InfectionSite>(bridgeSnapshot.site);
  const [sepsisSource, setSepsisSource] = useState<SepsisSource | undefined>(bridgeSnapshot.sepsisSource);
  const [checkedGeneralRiskIds, setCheckedGeneralRiskIds] = useState<string[]>(
    bridgeSnapshot.generalRiskIds.length > 0 ? bridgeSnapshot.generalRiskIds : []
  );
  const [sofaScore, setSofaScore] = useState<number>(bridgeSnapshot.sofaScore);
  const [psofaScore, setPsofaScore] = useState<number>(bridgeSnapshot.psofaScore);
  const [clifSofaScore, setClifSofaScore] = useState<number>(0);
  const [isChronicLiverDisease, setIsChronicLiverDisease] = useState<boolean>(false);
  const [checkedSpecificRisks, setCheckedSpecificRisks] = useState<SpecificPathogenRisk[]>(
    bridgeSnapshot.specificRisks
  );
  const [checkedSpecificRiskFactorIds, setCheckedSpecificRiskFactorIds] = useState<string[]>(
    bridgeSnapshot.specificRiskFactorIds
  );
  const [savedScores, setSavedScores] = useState<Partial<Record<ClinicalScoreId, ScoreCalculationResult>>>({});
  const [isManuallyOverridden, setIsManuallyOverridden] = useState<boolean>(false);

  // Stage 4 Reassessment State
  const [clinicalResponse] = useState<ClinicalResponseStatus>('improved');
  const [cultureStatus] = useState<CultureStatus>('pending');
  const [susceptibilityStatus] = useState<SusceptibilityStatus>('sensitive');
  const [daysOnAntibiotic] = useState<number>(3);

  // Sync Stage 2 parameters from Unified Patient/Sepsis assessment
  const applyBridgeFromSepsis = useCallback(() => {
    const snap = deriveAntibioticBridgeFromSepsis(sepsisPatient, sepsisResult);
    setPopulation(snap.population);
    setSite(snap.site);
    setSepsisSource(snap.sepsisSource);
    setSofaScore(snap.sofaScore);
    setPsofaScore(snap.psofaScore);
    setCheckedGeneralRiskIds(snap.generalRiskIds);
    setCheckedSpecificRisks(snap.specificRisks);
    setCheckedSpecificRiskFactorIds(snap.specificRiskFactorIds);
    setIsManuallyOverridden(false);
  }, [sepsisPatient, sepsisResult]);

  useEffect(() => {
    if (sepsisSyncToken > 0) {
      applyBridgeFromSepsis();
    }
  }, [sepsisSyncToken, applyBridgeFromSepsis]);

  const handleToggleSpecificRisk = (risk: SpecificPathogenRisk) => {
    setIsManuallyOverridden(true);
    setCheckedSpecificRisks(prev =>
      prev.includes(risk) ? prev.filter(x => x !== risk) : [...prev, risk]
    );
  };

  const handleToggleGeneralRisk = (factorId: string) => {
    setIsManuallyOverridden(true);
    setCheckedGeneralRiskIds(prev =>
      prev.includes(factorId) ? prev.filter(x => x !== factorId) : [...prev, factorId]
    );
  };

  const handleToggleSpecificRiskFactor = (factorId: string) => {
    setIsManuallyOverridden(true);
    setCheckedSpecificRiskFactorIds(prev => {
      const next = prev.includes(factorId) ? prev.filter(x => x !== factorId) : [...prev, factorId];
      let riskType: SpecificPathogenRisk | null = null;
      if (factorId.startsWith('mrsa_')) riskType = 'mrsa';
      else if (factorId.startsWith('esbl_')) riskType = 'esbl';
      else if (factorId.startsWith('ps_')) riskType = 'pseudo_acineto';
      else if (factorId.startsWith('ent_')) riskType = 'enterococcus';
      else if (factorId.startsWith('candida_')) riskType = 'candida';

      if (riskType) {
        if (!next.includes(factorId)) {
          const hasOther = next.some(id => {
            if (riskType === 'mrsa') return id.startsWith('mrsa_');
            if (riskType === 'esbl') return id.startsWith('esbl_');
            if (riskType === 'pseudo_acineto') return id.startsWith('ps_');
            if (riskType === 'enterococcus') return id.startsWith('ent_');
            if (riskType === 'candida') return id.startsWith('candida_');
            return false;
          });
          if (!hasOther) {
            setCheckedSpecificRisks(r => r.filter(x => x !== riskType));
          }
        } else {
          setCheckedSpecificRisks(r => (r.includes(riskType!) ? r : [...r, riskType!]));
        }
      }
      return next;
    });
  };

  const activeSeverity = {
    scoreType: population === 'pediatric' ? ('psofa' as const) : isChronicLiverDisease ? ('clif_sofa' as const) : ('sofa' as const),
    scoreValue: population === 'pediatric' ? psofaScore : isChronicLiverDisease ? clifSofaScore : sofaScore
  };

  const riskResult = classifyRiskGroup(
    checkedGeneralRiskIds,
    activeSeverity,
    population,
    checkedSpecificRisks,
    site,
    checkedSpecificRiskFactorIds
  );

  const handleQuickGroupSelect = (targetGroup: 'group_1' | 'group_2') => {
    setIsManuallyOverridden(true);
    if (targetGroup === 'group_1') {
      setCheckedGeneralRiskIds([]);
      setCheckedSpecificRisks([]);
      setCheckedSpecificRiskFactorIds([]);
      setSofaScore(0);
      setPsofaScore(0);
      setClifSofaScore(0);
    } else {
      if (!checkedGeneralRiskIds.includes('hospital_90d')) {
        setCheckedGeneralRiskIds(prev => [...prev, 'hospital_90d', 'iv_abx_30d']);
      }
      if (!checkedSpecificRisks.includes('pseudo_acineto')) {
        setCheckedSpecificRisks(prev => [...prev, 'pseudo_acineto']);
      }
      if (sofaScore < 2) setSofaScore(4);
    }
  };

  const handleSaveScoreResult = useCallback((result: ScoreCalculationResult) => {
    setSavedScores(prev => {
      const existing = prev[result.scoreId];
      if (
        existing &&
        existing.totalScore === result.totalScore &&
        existing.displayScoreText === result.displayScoreText &&
        existing.riskClassVi === result.riskClassVi
      ) {
        return prev;
      }
      return { ...prev, [result.scoreId]: result };
    });
  }, []);

  const handleApplyScoreSuggestion = useCallback((action: ScoreSuggestedAction) => {
    setIsManuallyOverridden(true);
    if (action.suggestSofaScore !== undefined) setSofaScore(action.suggestSofaScore);
    if (action.suggestPsofaScore !== undefined) setPsofaScore(action.suggestPsofaScore);
    if (action.suggestClifSofaScore !== undefined) {
      setClifSofaScore(action.suggestClifSofaScore);
      setIsChronicLiverDisease(true);
    }
    if (action.suggestGroup === 'group_1') {
      setCheckedGeneralRiskIds([]);
      setCheckedSpecificRisks([]);
      setCheckedSpecificRiskFactorIds([]);
      setSofaScore(0);
      setPsofaScore(0);
      setClifSofaScore(0);
    } else if (action.suggestGroup === 'group_2') {
      setCheckedGeneralRiskIds(prev => (prev.length > 0 ? prev : ['hospital_90d']));
    }
    if (action.suggestSpecificRisks && action.suggestSpecificRisks.length > 0) {
      setCheckedSpecificRisks(prev => Array.from(new Set([...prev, ...action.suggestSpecificRisks!])));
    }
  }, []);

  const wizardState: SelectionWizardState = {
    currentStep: (currentStage === 1 ? 1 : currentStage === 2 ? 3 : currentStage === 3 ? 4 : 5) as 1 | 2 | 3 | 4 | 5,
    indicationConfirmed,
    nhsnCheckedIds: [],
    population,
    site,
    sepsisSource,
    checkedGeneralRiskIds,
    checkedSpecificRiskFactorIds,
    sofaScore,
    psofaScore,
    clifSofaScore,
    isChronicLiverDisease,
    checkedSpecificRisks,
    clinicalResponse,
    cultureStatus,
    susceptibilityStatus,
    checkedStopCriteriaIds: [],
    checkedIvToPoCriteriaIds: [],
    daysOnAntibiotic,
    calculatedScores: savedScores as Record<string, ScoreCalculationResult>
  };

  const handleCopyConsultationSummary = () => {
    const text = buildUnifiedConsultationSummary({
      patient,
      renal,
      sepsisPatient,
      sepsisResult,
      site,
      riskGroupLabelVi:
        riskResult.group === 'group_2' ? 'NHÓM 2 (Nguy cơ cao VKĐK MDR)' : 'NHÓM 1 (Ít nguy cơ VKĐK)',
      selectedDrugName: activeDrug.name,
      doseSummaryVi: `${doseResult.loadingDoseTextVi ? `Liều nạp ${doseResult.loadingDoseTextVi} | ` : ''}Liều duy trì ${doseResult.maintenanceDoseTextVi} | ${doseResult.infusionInstructionsVi}`
    });
    navigator.clipboard.writeText(text);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2500);
  };

  const jumpToStage = (stage: UnifiedStage) => {
    onStageChange(stage);
    if (viewMode === 'all-in-one') {
      const el = document.getElementById(`section-stage-${stage}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 56, behavior: 'smooth' });
    }
  };

  const siteLabelsVi: Record<InfectionSite, string> = {
    respiratory: 'Hô hấp',
    sepsis: 'Nhiễm khuẩn huyết',
    skin_soft_tissue: 'Da & Mô mềm',
    urinary: 'Tiết niệu',
    peritoneal: 'Dịch báng (SBP)',
    gastrointestinal: 'Tiêu hóa / Ổ bụng',
    cns: 'Thần kinh TW'
  };

  const dosingContextSummary = `Đồng bộ liên hoàn: ${siteLabelsVi[site]} • ${
    riskResult.group === 'group_2' ? 'Nhóm 2 (Nguy cơ cao VKĐK)' : 'Nhóm 1 (Ít nguy cơ VKĐK)'
  } • SOFA ${sofaScore}đ • NEWS2 ${sepsisResult.news2Score} • CrCl ${renal.crcl} mL/p`;

  return (
    <div className="space-y-5">

      {/* =================================================================== */}
      {/* UNIFIED QUICK CLINICAL PRESETS RIBBON (Visible at top of Stage 1)   */}
      {/* =================================================================== */}
      {(viewMode === 'all-in-one' || currentStage === 1) && (
        <div className="clinical-card px-3 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none min-w-0">
            <div className="flex items-center gap-1.5 shrink-0 pr-2 border-r border-slate-200">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-[11px] font-extrabold text-slate-700 whitespace-nowrap">Ca mẫu nhanh:</span>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
              {PRESET_CASES.map((c) => {
                const isSelectedPreset = sepsisPatient.id === c.patientData.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onSelectPreset(c)}
                    className={`px-2.5 py-1 text-[11px] font-bold rounded-lg whitespace-nowrap transition-all cursor-pointer border ${
                      isSelectedPreset
                        ? 'bg-slate-900 text-teal-300 border-slate-900 shadow-2xs'
                        : 'bg-slate-50 border-slate-200 hover:border-teal-400 hover:bg-teal-50/40 text-slate-700'
                    }`}
                  >
                    {c.title.split(':')[0]} • {c.category.split('-')[0].trim()}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenPatientDrawer}
            className="lg:hidden px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <User className="w-3 h-3 text-teal-300" />
            <span>Sửa BN</span>
          </button>
        </div>
      )}

      {/* =================================================================== */}
      {/* STAGE 1: SEPSIS TRIAGE, MULTI-SCORES & HOUR-1 RESUSCITATION         */}
      {/* =================================================================== */}
      {(viewMode === 'all-in-one' || currentStage === 1) && (
        <section id="section-stage-1" className="space-y-4 scroll-mt-32">
          {viewMode === 'all-in-one' && (
            <div className="flex items-center gap-2.5 pb-2 border-b border-slate-200">
              <span className="w-7 h-7 rounded-xl bg-rose-600 text-white font-black text-xs flex items-center justify-center shadow-2xs">
                01
              </span>
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 leading-tight">
                  Giai Đoạn 1: Sàng Lọc Sepsis Đa Thang Điểm &amp; Phác Đồ Giờ Vàng (0–1h)
                </h2>
                <p className="text-[11px] text-slate-500">
                  NEWS2 • Sepsis-3 SOFA • Phoenix 2024 • Obstetric SOFA • LP-NEWS • NICE NG253 • NLR
                </p>
              </div>
            </div>
          )}

          <SepsisDashboard
            patient={sepsisPatient}
            result={sepsisResult}
            renal={renal}
            onSaveCase={onSaveCase}
            saveSuccess={saveSuccess}
            onSelectDrugForDosing={(drugId) => onSelectDrugForDosing(drugId, true)}
            onGoToAntibioticStage={() => {
              applyBridgeFromSepsis();
              jumpToStage(2);
            }}
            onGoToReassessStage={() => {
              applyBridgeFromSepsis();
              jumpToStage(4);
            }}
            onOpenSepsisGuide={onOpenSepsisGuide}
          />
        </section>
      )}

      {/* =================================================================== */}
      {/* STAGE 2: MDR STRATIFICATION & EMPIRIC REGIMENS (BVBND / WHO)        */}
      {/* =================================================================== */}
      {(viewMode === 'all-in-one' || currentStage === 2) && (
        <section id="section-stage-2" className="space-y-4 scroll-mt-32">
          {viewMode === 'all-in-one' && (
            <div className="flex items-center gap-2.5 pt-2 pb-2 border-b border-slate-200">
              <span className="w-7 h-7 rounded-xl bg-teal-600 text-white font-black text-xs flex items-center justify-center shadow-2xs">
                02
              </span>
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 leading-tight">
                  Giai Đoạn 2: Phân Tầng Nguy Cơ VKĐK &amp; Phác Đồ Khởi Đầu (BVBND 2026 / WHO AWaRe)
                </h2>
                <p className="text-[11px] text-slate-500">
                  Đồng bộ trực tiếp SOFA, Ổ nhiễm &amp; YTNC từ Hồ sơ BN → Phác đồ nhóm 1 / nhóm 2 &amp; Antibiogram
                </p>
              </div>
            </div>
          )}

          {/* Compact Sepsis-to-Antibiotic Sync Ribbon */}
          <div className={`px-3.5 py-2.5 rounded-2xl border shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs ${
            sepsisResult.urgencyLevel === 'emergency'
              ? 'bg-rose-50/80 border-rose-200 text-rose-950'
              : 'bg-white border-slate-200/90 text-slate-800'
          }`}>
            <div className="flex items-center gap-2 min-w-0">
              <span className={`w-2 h-2 rounded-full shrink-0 ${
                sepsisResult.urgencyLevel === 'emergency' ? 'bg-rose-600 animate-pulse' : 'bg-teal-500'
              }`} />
              <div className="truncate flex items-center gap-1.5 flex-wrap">
                <span className="font-extrabold text-slate-900">Liên kết Bước 1:</span>
                <span className="font-mono font-bold text-[11px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200/80">
                  SOFA {bridgeSnapshot.sofaScore}đ
                </span>
                <span className="font-mono font-bold text-[11px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200/80">
                  NEWS2 {sepsisResult.news2Score}
                </span>
                <span className="text-[11px] font-semibold text-slate-600 truncate">
                  {sepsisResult.actions.antibioticTiming.split('.')[0]}
                </span>
                {bridgeSnapshot.isMaternal && (
                  <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-extrabold border border-rose-200">
                    Sản khoa
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {isManuallyOverridden && (
                <button
                  type="button"
                  onClick={applyBridgeFromSepsis}
                  className="px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Đồng bộ lại</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => jumpToStage(1)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>Bước 1: Sepsis</span>
              </button>
            </div>
          </div>

          <StepAssessmentAndRegimens
            site={site}
            onSelectSite={(s) => { setIsManuallyOverridden(true); setSite(s); }}
            population={population}
            onSelectPopulation={(p) => { setIsManuallyOverridden(true); setPopulation(p); }}
            isChronicLiverDisease={isChronicLiverDisease}
            onToggleChronicLiver={setIsChronicLiverDisease}
            sepsisSource={sepsisSource}
            onSelectSepsisSource={(src) => { setIsManuallyOverridden(true); setSepsisSource(src); }}
            riskResult={riskResult}
            onQuickGroupSelect={handleQuickGroupSelect}
            sofaScore={sofaScore}
            onSofaChange={(val) => { setIsManuallyOverridden(true); setSofaScore(val); }}
            psofaScore={psofaScore}
            onPsofaChange={(val) => { setIsManuallyOverridden(true); setPsofaScore(val); }}
            clifSofaScore={clifSofaScore}
            onClifSofaChange={(val) => { setIsManuallyOverridden(true); setClifSofaScore(val); }}
            checkedSpecificRisks={checkedSpecificRisks}
            onToggleSpecificRisk={handleToggleSpecificRisk}
            checkedGeneralRiskIds={checkedGeneralRiskIds}
            onToggleGeneralRisk={handleToggleGeneralRisk}
            checkedSpecificRiskFactorIds={checkedSpecificRiskFactorIds}
            onToggleSpecificRiskFactor={handleToggleSpecificRiskFactor}
            patient={patient}
            renal={renal}
            selectedDrugId={selectedDrugId}
            onSelectDrug={(drugId) => onSelectDrugForDosing(drugId, true)}
            detailedDrugId={selectedDrugId}
            onToggleDetailedDrug={(dId) => {
              if (dId) onSelectDrugForDosing(dId, true);
            }}
            onNextStep={() => jumpToStage(3)}
            onOpenGuidelineAtlas={onOpenGuidelineAtlas}
            savedScores={savedScores}
            onSaveScoreResult={handleSaveScoreResult}
            onApplyScoreSuggestion={handleApplyScoreSuggestion}
          />
        </section>
      )}

      {/* =================================================================== */}
      {/* STAGE 3: PERSONALIZED 43-ANTIBIOTIC DOSING & SAFETY STUDIO          */}
      {/* =================================================================== */}
      {(viewMode === 'all-in-one' || currentStage === 3) && (
        <section id="section-stage-3" className="space-y-4 scroll-mt-32">
          <DosingStudio
            antibiotics={ANTIBIOTICS}
            selectedDrugId={selectedDrugId}
            activeDrug={activeDrug}
            drugDetails={drugDetails}
            doseResult={doseResult}
            drugInteractions={drugInteractions}
            selectedScenario={selectedScenario}
            onScenarioChange={onScenarioChange}
            onSelectDrug={(drugId) => onSelectDrugForDosing(drugId, false)}
            patient={patient}
            renal={renal}
            recommendedChips={recommendedSepsisChips}
            contextSummaryVi={dosingContextSummary}
            onOpenSpectrum={onOpenSpectrum}
            onOpenAmr={onOpenAmr}
            onExportPdf={onExportPdf}
            onPrevStage={() => jumpToStage(2)}
            onNextStage={() => jumpToStage(4)}
            language={language}
          />
        </section>
      )}

      {/* =================================================================== */}
      {/* STAGE 4: 48-72h REASSESSMENT, TARGETED MDR & AMS CONSULTATION       */}
      {/* =================================================================== */}
      {(viewMode === 'all-in-one' || currentStage === 4) && (
        <section id="section-stage-4" className="space-y-5 scroll-mt-32">
          {viewMode === 'all-in-one' && (
            <div className="flex items-center gap-2.5 pt-2 pb-2 border-b border-slate-200">
              <span className="w-7 h-7 rounded-xl bg-slate-900 text-white font-black text-xs flex items-center justify-center shadow-2xs">
                04
              </span>
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 leading-tight">
                  Giai Đoạn 4: Tái Đánh Giá 48–72h, Phác Đồ Đích MDR &amp; Quản Lý Kháng Sinh (AMS)
                </h2>
                <p className="text-[11px] text-slate-500">
                  Động học Lactate/PCT/NLR • T2MR CRE/CRAB/DTR-PA • Ngưng KS &amp; Chuyển IV-to-PO • Xuất Phiếu Hội Chẩn
                </p>
              </div>
            </div>
          )}

          <StepReassess
            site={site}
            onOpenGuidelineAtlas={onOpenGuidelineAtlas}
            sepsisPatient={sepsisPatient}
            sepsisResult={sepsisResult}
            suggestedMdrCategory={bridgeSnapshot.suggestedMdrCategory}
            suggestedCreEnzyme={bridgeSnapshot.suggestedCreEnzyme}
            onSelectDrugForDosing={(drugId) => onSelectDrugForDosing(drugId, true)}
            onPrevStep={() => jumpToStage(3)}
          />

          {/* Master Decision Summary & Unified Consultation Export Deck */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <DecisionSummaryCard
              state={wizardState}
              riskResult={riskResult}
              onNavigateStep={(s) => jumpToStage(s === 1 ? 2 : 4)}
              onSwitchToDosing={(drugId) => onSelectDrugForDosing(drugId || selectedDrugId, true)}
              currentStage={2}
            />

            <div className="bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 text-white p-5 rounded-2xl shadow-sm border border-teal-500/30 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-teal-300 text-[11px] font-black uppercase tracking-wider mb-2">
                  <Sparkles className="w-4 h-4" />
                  <span>Hoàn Tất Hồ Sơ Hội Chẩn Hợp Nhất</span>
                </div>
                <h3 className="text-base sm:text-lg font-black text-white mb-2">
                  InfectoSepsis CDSS v5.0 — Báo Cáo 4 Giai Đoạn
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Tích hợp trọn vẹn từ 1 hồ sơ duy nhất: Đánh giá Sepsis &amp; Giờ vàng (NEWS2 {sepsisResult.news2Score}, SOFA {sepsisResult.sofaScore}đ, MAP {sepsisResult.calculatedMap} mmHg), Phân tầng MDR ({riskResult.group === 'group_2' ? 'Nhóm 2' : 'Nhóm 1'}), Liều cá thể hóa <strong className="text-white">{activeDrug.name}</strong> theo CrCl {renal.crcl} mL/p, và kế hoạch AMS 48–72h.
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-white/10 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onExportPdf}
                  className="px-4 py-2 rounded-xl bg-teal-400 hover:bg-teal-300 text-slate-950 font-black text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <FileText className="w-4 h-4" />
                  <span>Xuất Phiếu Hội Chẩn PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyConsultationSummary}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer border border-white/20"
                >
                  {copiedSummary ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedSummary ? 'Đã sao chép SBAR + EMR' : 'Sao chép SBAR + EMR'}</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
