/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { Header } from './components/Header';
import { StickyPatientBar, UnifiedStage } from './components/StickyPatientBar';
import { UnifiedPatientSidebar, SidebarTab } from './components/UnifiedPatientSidebar';
import { DrugSearchModal } from './components/DrugSearchModal';
import { AmrModal } from './components/AmrModal';
import { AntibioticSpectrumModal } from './components/AntibioticSpectrumModal';
import { OriginalPreviewModal } from './components/OriginalPreviewModal';
import { PdfConsultationModal } from './components/PdfConsultationModal';
import { GuidelineImageModal } from './components/selection/GuidelineImageModal';
import { ClinicalGuideModal } from './components/sepsis/ClinicalGuideModal';
import { CaseHistoryModal } from './components/sepsis/CaseHistoryModal';
import { PresetCasesModal } from './components/sepsis/PresetCasesModal';
import { SelectionWizard } from './components/selection/SelectionWizard';

import { Language, PatientState } from './types';
import { ANTIBIOTICS } from './data/antibiotics';
import { DRUG_INTERACTIONS } from './data/drugInteractions';
import { calculateRenalMetrics } from './utils/clinicalFormulas';
import { extractDrugData, calculateDose } from './utils/drugDataExtractor';
import { ConsultationReportData } from './utils/pdfGenerator';

// Unified Sepsis Engine & Bidirectional Patient Bridge
import { PatientData } from './sepsis/types';
import { evaluatePatientCDSS } from './sepsis/calculators';
import { NORMAL_PATIENT_CASE, PresetCase } from './sepsis/presetCases';
import {
  buildUnifiedConsultationSummary,
  syncRenalToSepsisPatient,
  syncSepsisToRenalPatient
} from './sepsis/patientBridge';

const DEFAULT_PATIENT: PatientState = {
  scr: 90,
  scrUnit: 'umol',
  age: 60,
  gender: 'm',
  weight: 60,
  height: 165,
  dialysis: 'none'
};

interface SavedRecord {
  id: string;
  savedAt: string;
  patientData: PatientData;
}

function getInitialStage(): UnifiedStage {
  if (typeof window === 'undefined') return 1;
  try {
    const params = new URLSearchParams(window.location.search);
    const stageParam = params.get('stage');
    if (stageParam === '1' || stageParam === '2' || stageParam === '3' || stageParam === '4') {
      return Number(stageParam) as UnifiedStage;
    }
    const tabParam = (params.get('tab') || '').toLowerCase();
    if (tabParam === 'sepsis') return 1;
    if (tabParam === 'regimen' || tabParam === 'mdr' || tabParam === 'antibiotic') return 2;
    if (tabParam === 'dosing' || tabParam === 'dose') return 3;
    if (tabParam === 'reassess' || tabParam === 'ams') return 4;
  } catch {
    // ignore URL parse errors
  }
  return 1;
}

function buildInitialSepsisPatient(): PatientData {
  return {
    ...NORMAL_PATIENT_CASE,
    id: 'current-patient',
    ageYears: DEFAULT_PATIENT.age,
    gender: DEFAULT_PATIENT.gender === 'f' ? 'female' : 'male',
    weightKg: DEFAULT_PATIENT.weight,
    heightCm: DEFAULT_PATIENT.height || 165,
    dialysis: DEFAULT_PATIENT.dialysis,
    creatinineUmolL: DEFAULT_PATIENT.scr
  };
}

export default function App() {
  const [language, setLanguage] = useState<Language>('vi');
  const [currentStep, setCurrentStep] = useState<UnifiedStage>(() => getInitialStage());
  const [viewMode, setViewMode] = useState<'stepper' | 'all-in-one'>('stepper');

  // Single Unified Patient State (Sepsis Clinical + Renal Pharmacokinetics synced 100%)
  const [sepsisPatient, setSepsisPatient] = useState<PatientData>(() => buildInitialSepsisPatient());
  const [patient, setPatient] = useState<PatientState>(() => DEFAULT_PATIENT);
  const [sepsisSyncToken, setSepsisSyncToken] = useState<number>(0);

  // Unified Sidebar State (Persistent across ALL 4 stages)
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('renal');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isPatientDrawerOpen, setIsPatientDrawerOpen] = useState<boolean>(false);

  // Active Antibiotic Dosing Selection (Stage 3)
  const [selectedDrugId, setSelectedDrugId] = useState<string>('meropenem');
  const [selectedScenario, setSelectedScenario] = useState<string>('standard');

  // Saved Cases History (Compatible with existing localStorage key)
  const [savedCases, setSavedCases] = useState<SavedRecord[]>([]);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Reference & Utility Modals
  const [isDrugSearchOpen, setIsDrugSearchOpen] = useState(false);
  const [isAmrOpen, setIsAmrOpen] = useState(false);
  const [isSpectrumOpen, setIsSpectrumOpen] = useState(false);
  const [isOriginalOpen, setIsOriginalOpen] = useState(false);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [isGuidelineAtlasOpen, setIsGuidelineAtlasOpen] = useState(false);
  const [guidelineAtlasImageId, setGuidelineAtlasImageId] = useState<string | undefined>(undefined);
  const [isPresetsOpen, setIsPresetsOpen] = useState(false);
  const [isSepsisGuideOpen, setIsSepsisGuideOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('sepsis_cdss_saved_cases');
      if (stored) {
        setSavedCases(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to parse saved cases:', e);
    }
  }, []);

  // Global keyboard shortcut '/' for instant 43-drug search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        setIsDrugSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Live Sepsis CDSS Assessment
  const sepsisResult = useMemo(() => evaluatePatientCDSS(sepsisPatient), [sepsisPatient]);

  // Active Drug & Dosing Calculations
  const activeDrug = useMemo(
    () => ANTIBIOTICS.find(a => a.id === selectedDrugId) || ANTIBIOTICS[0],
    [selectedDrugId]
  );

  const drugDetails = useMemo(() => extractDrugData(selectedDrugId), [selectedDrugId]);

  useEffect(() => {
    const defScn = drugDetails.scenarios.find(s => s.def) || drugDetails.scenarios[0];
    if (defScn) {
      setSelectedScenario(defScn.key);
    }
  }, [selectedDrugId, drugDetails]);

  const renal = useMemo(
    () => calculateRenalMetrics(patient, drugDetails.weightRule),
    [patient, drugDetails]
  );

  const doseResult = useMemo(
    () => calculateDose(drugDetails, renal, selectedScenario, patient),
    [drugDetails, renal, selectedScenario, patient]
  );

  const drugInteractions = useMemo(
    () => DRUG_INTERACTIONS.filter(di => di.antibioticIds.includes(selectedDrugId)),
    [selectedDrugId]
  );

  // Bidirectional Patient Sync Handlers (1 Unified Patient Truth)
  const handleRenalChange = (updated: Partial<PatientState>) => {
    setPatient(prev => {
      const nextRenal = { ...prev, ...updated };
      setSepsisPatient(prevSepsis => syncRenalToSepsisPatient(updated, prevSepsis, nextRenal));
      return nextRenal;
    });
    setSepsisSyncToken(t => t + 1);
  };

  const handleSepsisChange = (updated: PatientData) => {
    setSepsisPatient(updated);
    setPatient(prevRenal => syncSepsisToRenalPatient(updated, prevRenal));
    setSepsisSyncToken(t => t + 1);
  };

  const handleSelectPreset = (preset: PresetCase) => {
    const cloned = { ...preset.patientData };
    setSepsisPatient(cloned);
    setPatient(prevRenal => syncSepsisToRenalPatient(cloned, prevRenal));
    setSepsisSyncToken(t => t + 1);
    setIsPresetsOpen(false);
  };

  const handleSelectDrugForDosing = (drugId: string, jumpToStage3 = true) => {
    if (ANTIBIOTICS.some(a => a.id === drugId)) {
      setSelectedDrugId(drugId);
      if (jumpToStage3) {
        setCurrentStep(3);
        setSidebarTab('renal');
        if (viewMode === 'all-in-one') {
          setTimeout(() => {
            document.getElementById('section-stage-3')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 60);
        } else {
          window.scrollTo({ top: 56, behavior: 'smooth' });
        }
      }
    }
  };

  const handleSaveCurrentCase = () => {
    const newRecord: SavedRecord = {
      id: `rec-${Date.now()}`,
      savedAt: new Date().toISOString(),
      patientData: {
        ...sepsisPatient,
        heightCm: patient.height || sepsisPatient.heightCm,
        dialysis: patient.dialysis
      }
    };
    const updated = [newRecord, ...savedCases].slice(0, 30);
    setSavedCases(updated);
    try {
      localStorage.setItem('sepsis_cdss_saved_cases', JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handleDeleteCase = (id: string) => {
    const updated = savedCases.filter(c => c.id !== id);
    setSavedCases(updated);
    localStorage.setItem('sepsis_cdss_saved_cases', JSON.stringify(updated));
  };

  const handleClearAllCases = () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa toàn bộ lịch sử ca bệnh đã lưu?')) {
      setSavedCases([]);
      localStorage.removeItem('sepsis_cdss_saved_cases');
    }
  };

  const handleLoadCase = (data: PatientData) => {
    const cloned = { ...data };
    setSepsisPatient(cloned);
    setPatient(prevRenal => syncSepsisToRenalPatient(cloned, prevRenal));
    setSepsisSyncToken(t => t + 1);
  };

  const handleReset = () => {
    const resetSepsis = buildInitialSepsisPatient();
    setSepsisPatient(resetSepsis);
    setPatient(DEFAULT_PATIENT);
    setSepsisSyncToken(t => t + 1);
    setSelectedDrugId('meropenem');
    setSelectedScenario('standard');
  };

  const handleOpenGuidelineAtlas = (imageId?: string) => {
    setGuidelineAtlasImageId(imageId);
    setIsGuidelineAtlasOpen(true);
  };

  const activeScenarioObj = drugDetails.scenarios.find(s => s.key === selectedScenario);
  const scenarioLabel =
    language === 'en'
      ? activeScenarioObj?.labelEn || activeScenarioObj?.label || 'Standard'
      : activeScenarioObj?.label || 'Tiêu chuẩn';

  const reportData: ConsultationReportData = {
    patient,
    renal,
    drug: activeDrug,
    drugDetails,
    doseResult,
    interactions: drugInteractions,
    scenarioLabel,
    language,
    sepsisPatient,
    sepsisResult
  };

  const handleCopyUnifiedSummary = () => {
    const text = buildUnifiedConsultationSummary({
      patient,
      renal,
      sepsisPatient,
      sepsisResult,
      selectedDrugName: activeDrug.name,
      doseSummaryVi: `${doseResult.loadingDoseTextVi ? `Liều nạp ${doseResult.loadingDoseTextVi} | ` : ''}Liều duy trì ${doseResult.maintenanceDoseTextVi} | ${doseResult.infusionInstructionsVi}`
    });
    navigator.clipboard.writeText(text);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2200);
  };

  return (
    <div className="min-h-screen cockpit-canvas flex flex-col selection:bg-teal-600 selection:text-white pb-20 md:pb-8">

      {/* 1. Unified Brand & Utility Header */}
      <Header
        language={language}
        onLanguageChange={setLanguage}
        onReset={handleReset}
        onOpenAmr={() => setIsAmrOpen(true)}
        onOpenSpectrum={() => setIsSpectrumOpen(true)}
        onOpenOriginal={() => setIsOriginalOpen(true)}
        onOpenPdfModal={() => setIsPdfModalOpen(true)}
        onOpenGuidelineAtlas={() => handleOpenGuidelineAtlas()}
        onOpenDrugSearch={() => setIsDrugSearchOpen(true)}
        onOpenPatientDrawer={() => setIsPatientDrawerOpen(true)}
        onOpenPresets={() => setIsPresetsOpen(true)}
        onOpenSepsisGuide={() => setIsSepsisGuideOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        savedCount={savedCases.length}
        selectedDrugName={activeDrug.name}
      />

      {/* 2. Sticky 4-Stage Pipeline Navigation & Live Telemetry Bar */}
      <StickyPatientBar
        patient={patient}
        renal={renal}
        dialysis={patient.dialysis}
        sepsisPatient={sepsisPatient}
        sepsisResult={sepsisResult}
        selectedDrugName={activeDrug.name}
        currentStep={currentStep}
        onStepChange={(step) => {
          setCurrentStep(step);
          if (step === 3) setSidebarTab('renal');
          if (viewMode === 'stepper') {
            window.scrollTo({ top: 56, behavior: 'smooth' });
          }
        }}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onCopyUnifiedSummary={handleCopyUnifiedSummary}
        copiedSummary={copiedSummary}
        onOpenPatientDrawer={() => setIsPatientDrawerOpen(true)}
        language={language}
      />

      {/* 3. Unified 2-Column Clinical Cockpit: 1 Persistent Patient Sidebar + 4-Stage Linked Workspace */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-5 lg:px-6 py-4 sm:py-5">
        <div className="lg:flex lg:gap-5 items-start">

          {/* LEFT PERSISTENT UNIFIED PATIENT SIDEBAR (Desktop: Always mounted across ALL 4 stages!) */}
          <aside
            aria-label="Hồ sơ bệnh nhân hợp nhất"
            className={`hidden lg:block shrink-0 transition-all duration-200 lg:sticky lg:top-[114px] lg:max-h-[calc(100vh-130px)] lg:overflow-y-auto cockpit-dock-scroll lg:pr-1 ${
              isSidebarCollapsed ? 'lg:w-[68px]' : 'lg:w-[355px] xl:w-[375px]'
            }`}
          >
            <UnifiedPatientSidebar
              patient={patient}
              sepsisPatient={sepsisPatient}
              renal={renal}
              sepsisResult={sepsisResult}
              onRenalChange={handleRenalChange}
              onSepsisChange={handleSepsisChange}
              activeTab={sidebarTab}
              onTabChange={setSidebarTab}
              isCollapsed={isSidebarCollapsed}
              onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              language={language}
            />
          </aside>

          {/* RIGHT FLUID WORKSPACE: 4-Stage Seamless Clinical Flow */}
          <div className="flex-1 min-w-0">
            <SelectionWizard
              currentStage={currentStep}
              onStageChange={setCurrentStep}
              viewMode={viewMode}
              onOpenGuidelineAtlas={handleOpenGuidelineAtlas}
              onOpenSpectrum={() => setIsSpectrumOpen(true)}
              onOpenAmr={() => setIsAmrOpen(true)}
              onOpenPatientDrawer={() => setIsPatientDrawerOpen(true)}
              onExportPdf={() => setIsPdfModalOpen(true)}
              patient={patient}
              renal={renal}
              language={language}
              selectedDrugId={selectedDrugId}
              activeDrug={activeDrug}
              drugDetails={drugDetails}
              doseResult={doseResult}
              drugInteractions={drugInteractions}
              selectedScenario={selectedScenario}
              onScenarioChange={setSelectedScenario}
              onSelectDrugForDosing={handleSelectDrugForDosing}
              sepsisPatient={sepsisPatient}
              sepsisResult={sepsisResult}
              onSelectPreset={handleSelectPreset}
              onSaveCase={handleSaveCurrentCase}
              saveSuccess={saveSuccess}
              onOpenSepsisGuide={() => setIsSepsisGuideOpen(true)}
              sepsisSyncToken={sepsisSyncToken}
            />
          </div>
        </div>
      </main>

      {/* Mobile / Tablet Slide-Over Unified Patient Drawer */}
      {isPatientDrawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-start lg:hidden animate-fadeIn no-print"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsPatientDrawerOpen(false);
          }}
        >
          <div className="w-full max-w-[390px] bg-[#f4f7f9] h-full overflow-y-auto p-3 shadow-2xl">
            <UnifiedPatientSidebar
              patient={patient}
              sepsisPatient={sepsisPatient}
              renal={renal}
              sepsisResult={sepsisResult}
              onRenalChange={handleRenalChange}
              onSepsisChange={handleSepsisChange}
              activeTab={sidebarTab}
              onTabChange={setSidebarTab}
              isCollapsed={false}
              onToggleCollapse={() => {}}
              language={language}
              isDrawer
              onCloseDrawer={() => setIsPatientDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Printable Consultation Sheet (Ctrl+P) */}
      <div className="print-only p-8 text-black bg-white">
        <div className="border-b-2 border-black pb-4 mb-4 flex justify-between">
          <div>
            <h1 className="text-xl font-bold uppercase">BỆNH VIỆN - HỘI CHẨN HỒI SỨC &amp; DƯỢC LÂM SÀNG</h1>
            <h2 className="text-sm font-semibold">PHIẾU ĐÁNH GIÁ SEPSIS &amp; QUẢN LÝ LIỀU KHÁNG SINH (CDSS)</h2>
          </div>
          <div className="text-right text-xs">
            <p>Thời điểm: {new Date().toLocaleDateString('vi-VN')}</p>
            <p className="font-semibold text-slate-600">INFECTOSEPSIS CDSS v5.0</p>
          </div>
        </div>

        <div className="mb-3 text-xs">
          <p>
            <strong>Nhân trắc:</strong> {patient.age} tuổi / {patient.gender === 'm' ? 'Nam' : 'Nữ'} | <strong>Cân nặng:</strong> {patient.weight} kg {patient.height ? `| Chiều cao: ${patient.height} cm (IBW: ${renal.ibw} kg, BMI: ${renal.bmi})` : ''}
          </p>
          <p>
            <strong>Chức năng thận:</strong> Scr {renal.scrUmol} µmol/L ({renal.scrMgdl} mg/dL) | <strong>CrCl (Cockcroft-Gault):</strong> {renal.crcl} mL/phút ({renal.categoryLabelVi}) {patient.dialysis !== 'none' ? `| Lọc máu: ${patient.dialysis.toUpperCase()}` : ''}
          </p>
        </div>

        <div className="border border-black p-3 mb-3 text-xs">
          <p className="text-sm font-bold uppercase">Đánh giá Sepsis &amp; Huyết động: {sepsisResult.primaryDiagnosis.replace('_', ' ')}</p>
          <p><strong>Điểm số:</strong> NEWS2: {sepsisResult.news2Score} | SOFA: {sepsisResult.sofaScore} | LP-NEWS: {sepsisResult.lpNewsScore} | SIRS: {sepsisResult.sirsScore}/4 | qSOFA: {sepsisResult.qsofaScore}/3 | NLR: {sepsisResult.calculatedNlr ?? 'N/A'}</p>
          <p><strong>Sinh hiệu:</strong> HA {sepsisPatient.sbp}/{sepsisPatient.dbp} (MAP {sepsisResult.calculatedMap} mmHg) | HR {sepsisPatient.heartRate} | RR {sepsisPatient.respiratoryRate} | T° {sepsisPatient.temperature}°C | SpO2 {sepsisPatient.spo2}% | Lactate: {sepsisPatient.lactateInitial ?? 'N/A'} mmol/L</p>
          <p><strong>Khung giờ vàng NICE:</strong> {sepsisResult.actions.antibioticTiming}</p>
        </div>

        <div className="border border-black p-3 mb-4 text-xs">
          <p className="text-sm font-bold">Kháng sinh chỉ định: {activeDrug.name} ({activeDrug.group})</p>
          <p>Phác đồ / Kịch bản: {scenarioLabel}</p>
          {doseResult.loadingDoseTextVi && <p><strong>Liều nạp:</strong> {doseResult.loadingDoseTextVi}</p>}
          <p><strong>Liều duy trì:</strong> {doseResult.maintenanceDoseTextVi}</p>
          <p><strong>Cách dùng:</strong> {doseResult.infusionInstructionsVi}</p>
          <p className="mt-1"><strong>Cơ sở hiệu chỉnh:</strong> {doseResult.renalAdjustmentAdviceVi}</p>
        </div>

        <div className="mt-12 grid grid-cols-2 text-center text-xs">
          <div>
            <p className="font-bold">BÁC SĨ ĐIỀU TRỊ</p>
            <p className="text-[10px] italic">(Ký và ghi rõ họ tên)</p>
          </div>
          <div>
            <p className="font-bold">DƯỢC SĨ LÂM SÀNG</p>
            <p className="text-[10px] italic">(Ký và ghi rõ họ tên)</p>
          </div>
        </div>
      </div>

      {/* Modals */}
      <DrugSearchModal
        isOpen={isDrugSearchOpen}
        onClose={() => setIsDrugSearchOpen(false)}
        selectedDrugId={selectedDrugId}
        onSelectDrug={(drugId) => {
          handleSelectDrugForDosing(drugId, true);
          setIsDrugSearchOpen(false);
        }}
        language={language}
      />

      <AntibioticSpectrumModal
        isOpen={isSpectrumOpen}
        onClose={() => setIsSpectrumOpen(false)}
        language={language}
        activeDrugId={selectedDrugId}
        onSelectDrug={(drugId) => {
          handleSelectDrugForDosing(drugId, true);
          setIsSpectrumOpen(false);
        }}
      />

      <AmrModal
        isOpen={isAmrOpen}
        onClose={() => setIsAmrOpen(false)}
        selectedDrugId={selectedDrugId}
        selectedDrugName={activeDrug.name}
        language={language}
      />

      <OriginalPreviewModal
        isOpen={isOriginalOpen}
        onClose={() => setIsOriginalOpen(false)}
        drugId={selectedDrugId}
        drugName={activeDrug.name}
        patient={patient}
        language={language}
      />

      <PdfConsultationModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        reportData={reportData}
        language={language}
      />

      <GuidelineImageModal
        isOpen={isGuidelineAtlasOpen}
        onClose={() => setIsGuidelineAtlasOpen(false)}
        initialImageId={guidelineAtlasImageId}
      />

      <ClinicalGuideModal
        isOpen={isSepsisGuideOpen}
        onClose={() => setIsSepsisGuideOpen(false)}
      />

      <CaseHistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        savedCases={savedCases}
        onLoadCase={handleLoadCase}
        onDeleteCase={handleDeleteCase}
        onClearAll={handleClearAllCases}
      />

      <PresetCasesModal
        isOpen={isPresetsOpen}
        onClose={() => setIsPresetsOpen(false)}
        onSelectCase={handleSelectPreset}
      />
    </div>
  );
}
