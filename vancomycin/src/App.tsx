import React, { useState, useMemo } from 'react';
import { 
  Header 
} from './components/Header';
import { PatientInputCard } from './components/PatientInputCard';
import { DosingRegimenCard } from './components/DosingRegimenCard';
import { TdmCalculatorCard } from './components/TdmCalculatorCard';
import { SafetyAlertsCard } from './components/SafetyAlertsCard';
import { ClinicalQuickReferenceCard } from './components/ClinicalQuickReferenceCard';
import { GuidelineReferenceModal } from './components/GuidelineReferenceModal';
import { ClinicalReportPrint } from './components/ClinicalReportPrint';
import { ClinicalGuideModal } from './components/ClinicalGuideModal';
import { 
  PatientProfile, 
  InfusionMethod, 
  TdmInput 
} from './types';
import { 
  calculateRenalFunction, 
  calculateInitialDosing, 
  evaluateTdm 
} from './utils/pharmacokinetics';
import { exportClinicalReportPDF } from './utils/pdfExport';
import {
  User,
  Pill,
  Activity,
  Sparkles,
  FileDown,
  Printer,
  GraduationCap
} from 'lucide-react';

const DEFAULT_PATIENT: PatientProfile = {
  id: 'BN-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
  name: 'Bệnh nhân mẫu 01',
  age: 62,
  ageUnit: 'years',
  gender: 'male',
  weight: 65,
  height: 168,
  scrValue: 110,
  scrUnit: 'umol_L',
  patientType: 'adult',
  clinicalSetting: 'ward',
  renalStatus: 'normal_or_ckd',
  hdDialyzerPermeability: 'high',
  hdTiming: 'after_dialysis',
  indication: 'severe_mrsa',
  mic: 1.0,
  concomitantNephrotoxins: ['Piperacillin/Tazobactam']
};

export default function App() {
  const [patient, setPatient] = useState<PatientProfile>(DEFAULT_PATIENT);
  const [methodPreference, setMethodPreference] = useState<InfusionMethod>('intermittent');
  const [clinicalTask, setClinicalTask] = useState<'initial_dosing' | 'tdm_adjustment'>('initial_dosing');
  const [mobileTab, setMobileTab] = useState<'input' | 'dosing' | 'tdm' | 'safety'>('dosing');
  
  const [isGuidelinesOpen, setIsGuidelinesOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  // TDM State
  const [tdmInput, setTdmInput] = useState<TdmInput>({
    regimenType: 'intermittent',
    intermittentMethod: 'bayesian_single',
    currentDoseMg: 1000,
    currentIntervalHours: 12,
    infusionDurationHours: 1.5,
    singleConcentration: 11.5,
    singleSampleType: 'trough',
    singleDoseNumber: 2,
    peakConcentration: 28.0,
    peakTimeAfterEndHours: 1.0,
    troughConcentration: 11.5,
    troughTimeBeforeNextHours: 0.5,
    steadyStateConcentration: 22.0,
    continuousDailyDoseMg: 2000,
    continuousRateMgPerHour: Math.round(2000 / 24)
  });

  // Calculate Renal & Body Metrics
  const renal = useMemo(() => {
    return calculateRenalFunction(
      patient.age,
      patient.ageUnit,
      patient.gender,
      patient.weight,
      patient.height,
      patient.scrValue,
      patient.scrUnit
    );
  }, [
    patient.age,
    patient.ageUnit,
    patient.gender,
    patient.weight,
    patient.height,
    patient.scrValue,
    patient.scrUnit
  ]);

  // Calculate Initial Dosing
  const dosing = useMemo(() => {
    return calculateInitialDosing(patient, renal, methodPreference);
  }, [patient, renal, methodPreference]);

  // Sync TDM initial values when dosing changes
  const activeTdmInput = useMemo(() => {
    return {
      ...tdmInput,
      regimenType: methodPreference,
      currentDoseMg: tdmInput.currentDoseMg || dosing.maintenanceDoseMg,
      currentIntervalHours: tdmInput.currentIntervalHours || dosing.maintenanceIntervalHours
    };
  }, [tdmInput, methodPreference, dosing.maintenanceDoseMg, dosing.maintenanceIntervalHours]);

  // Calculate TDM Results
  const tdmResult = useMemo(() => {
    return evaluateTdm(activeTdmInput, patient, renal);
  }, [activeTdmInput, patient, renal]);

  // Handlers
  const handlePatientChange = (updated: Partial<PatientProfile>) => {
    setPatient((prev) => ({ ...prev, ...updated }));
  };

  const handleTdmChange = (updated: Partial<TdmInput>) => {
    if (updated.regimenType && updated.regimenType !== methodPreference) {
      setMethodPreference(updated.regimenType);
    }
    setTdmInput((prev) => ({ ...prev, ...updated }));
  };

  const handleReset = () => {
    setPatient({
      ...DEFAULT_PATIENT,
      id: 'BN-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
      name: ''
    });
    setTdmInput({
      regimenType: 'intermittent',
      intermittentMethod: 'bayesian_single',
      currentDoseMg: 1000,
      currentIntervalHours: 12,
      infusionDurationHours: 1.5,
      singleConcentration: undefined,
      singleSampleType: 'trough',
      singleDoseNumber: 2,
      peakConcentration: undefined,
      peakTimeAfterEndHours: 1.0,
      troughConcentration: undefined,
      troughTimeBeforeNextHours: 0.5,
      steadyStateConcentration: undefined,
      continuousDailyDoseMg: 2000,
      continuousRateMgPerHour: Math.round(2000 / 24)
    });
  };

  const handleLoadSample = (sampleType: 'ward_elderly' | 'obese_icu' | 'ckd_camau' | 'ihd') => {
    if (sampleType === 'obese_icu') {
      setPatient({
        id: 'BN-OBESE-ICU',
        name: 'Trần Văn B (108kg, ICU)',
        age: 58,
        ageUnit: 'years',
        gender: 'male',
        weight: 108,
        height: 172,
        scrValue: 125,
        scrUnit: 'umol_L',
        patientType: 'adult',
        clinicalSetting: 'icu',
        renalStatus: 'normal_or_ckd',
        indication: 'severe_mrsa',
        mic: 1.0,
        concomitantNephrotoxins: ['Furosemide (Lợi tiểu quai)', 'Thuốc vận mạch']
      });
      setMethodPreference('continuous');
      setTdmInput((prev) => ({
        ...prev,
        regimenType: 'continuous',
        continuousDailyDoseMg: 2500,
        continuousRateMgPerHour: Math.round(2500 / 24),
        steadyStateConcentration: 23.5
      }));
    } else if (sampleType === 'ckd_camau') {
      setPatient({
        id: 'BN-CKD-CAMAU',
        name: 'Lê Thị C (Suy thận CrCl 32)',
        age: 72,
        ageUnit: 'years',
        gender: 'female',
        weight: 54,
        height: 155,
        scrValue: 165,
        scrUnit: 'umol_L',
        patientType: 'adult',
        clinicalSetting: 'ward',
        renalStatus: 'normal_or_ckd',
        indication: 'severe_mrsa',
        mic: 1.0,
        concomitantNephrotoxins: []
      });
      setMethodPreference('intermittent');
      setTdmInput((prev) => ({
        ...prev,
        regimenType: 'intermittent',
        intermittentMethod: 'bayesian_single',
        currentDoseMg: 1000,
        currentIntervalHours: 24,
        infusionDurationHours: 1.5,
        singleConcentration: 12.5,
        troughConcentration: 12.5,
        singleSampleType: 'trough',
        singleDoseNumber: 2
      }));
    } else if (sampleType === 'ihd') {
      setPatient({
        id: 'BN-IHD-DIALYSIS',
        name: 'Hoàng Văn D (Thận nhân tạo chu kỳ)',
        age: 64,
        ageUnit: 'years',
        gender: 'male',
        weight: 68,
        height: 165,
        scrValue: 580,
        scrUnit: 'umol_L',
        patientType: 'adult',
        clinicalSetting: 'ward',
        renalStatus: 'intermittent_hd',
        hdDialyzerPermeability: 'high',
        hdTiming: 'after_dialysis',
        indication: 'severe_mrsa',
        mic: 1.0,
        concomitantNephrotoxins: []
      });
      setMethodPreference('intermittent');
      setTdmInput((prev) => ({
        ...prev,
        regimenType: 'intermittent',
        intermittentMethod: 'bayesian_single',
        currentDoseMg: 1000,
        currentIntervalHours: 48,
        infusionDurationHours: 1.5,
        singleConcentration: 14.5,
        troughConcentration: 14.5,
        singleSampleType: 'trough',
        singleDoseNumber: 2
      }));
    } else {
      setPatient(DEFAULT_PATIENT);
      setMethodPreference('intermittent');
      setTdmInput((prev) => ({
        ...prev,
        regimenType: 'intermittent',
        intermittentMethod: 'bayesian_single',
        currentDoseMg: 1000,
        currentIntervalHours: 12,
        infusionDurationHours: 1.5,
        singleConcentration: 11.5,
        troughConcentration: 11.5,
        singleSampleType: 'trough',
        singleDoseNumber: 2
      }));
    }
  };

  const handleExportPdf = () => {
    exportClinicalReportPDF(patient, renal, dosing, activeTdmInput, tdmResult);
  };

  const handleApplyAdjustment = (newDose: number, newInterval?: number) => {
    if (methodPreference === 'continuous') {
      const daily = newDose <= 200 ? newDose * 24 : newDose;
      setTdmInput((prev) => ({
        ...prev,
        continuousDailyDoseMg: daily,
        continuousRateMgPerHour: Math.round(daily / 24)
      }));
    } else {
      setTdmInput((prev) => ({
        ...prev,
        currentDoseMg: newDose,
        currentIntervalHours: newInterval || prev.currentIntervalHours
      }));
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7f9] dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 flex flex-col font-sans pb-24 md:pb-8 transition-colors">
      {/* Contextual Module Toolbar */}
      <Header
        onReset={handleReset}
        onLoadSample={() => handleLoadSample('obese_icu')}
        onExportPdf={handleExportPdf}
        onPrint={() => setIsPrintOpen(true)}
        onOpenGuidelines={() => setIsGuidelinesOpen(true)}
        onOpenGuide={() => setIsGuideOpen(true)}
      />

      {/* Quick Clinical Scenarios Ribbon (Compact, One-tap) */}
      <div className="bg-slate-100/90 dark:bg-[#0e1726] border-b border-slate-200/80 dark:border-slate-800 px-3 sm:px-6 py-2 no-print transition-colors">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 overflow-x-auto text-xs no-scrollbar">
          <div className="flex items-center gap-1.5 shrink-0 text-slate-500 dark:text-slate-400 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span className="hidden sm:inline">Ca lâm sàng mẫu:</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleLoadSample('ward_elderly')}
              className="px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer"
            >
              1. Nội khoa (CrCl ~50)
            </button>
            <button
              type="button"
              onClick={() => handleLoadSample('obese_icu')}
              className="px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer"
            >
              2. Béo phì 108kg ICU (Zhang 2024)
            </button>
            <button
              type="button"
              onClick={() => handleLoadSample('ckd_camau')}
              className="px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer"
            >
              3. Suy thận CrCl 32 (Bảng Cà Mau)
            </button>
            <button
              type="button"
              onClick={() => handleLoadSample('ihd')}
              className="px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer"
            >
              4. Chạy thận chu kỳ (IHD)
            </button>
            <button
              type="button"
              onClick={() => setIsGuideOpen(true)}
              className="px-2.5 py-1 rounded-md bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800/70 text-teal-800 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/70 text-[11px] font-semibold whitespace-nowrap transition-colors flex items-center gap-1 cursor-pointer"
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Cẩm nang Bác sĩ mới</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <main className="max-w-7xl mx-auto w-full px-3 sm:px-6 py-4 flex-1">
        {/* Core Task Segmented Switch (Initial Dosing vs TDM Adjustment) */}
        <div className="flex bg-slate-200/80 dark:bg-slate-900 p-1 rounded-xl max-w-xl mx-auto mb-4 font-bold text-xs border border-slate-300/60 dark:border-slate-800 no-print">
          <button
            type="button"
            onClick={() => {
              setClinicalTask('initial_dosing');
              setMobileTab('dosing');
            }}
            className={`flex-1 py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
              clinicalTask === 'initial_dosing'
                ? 'bg-white dark:bg-slate-800 text-teal-900 dark:text-teal-300 shadow-2xs font-bold ring-1 ring-slate-200 dark:ring-slate-700'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Pill className={`w-4 h-4 ${clinicalTask === 'initial_dosing' ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400'}`} />
            <span>1. Tính Liều Khởi Đầu</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setClinicalTask('tdm_adjustment');
              setMobileTab('tdm');
            }}
            className={`flex-1 py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
              clinicalTask === 'tdm_adjustment'
                ? 'bg-white dark:bg-slate-800 text-teal-900 dark:text-teal-300 shadow-2xs font-bold ring-1 ring-slate-200 dark:ring-slate-700'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Activity className={`w-4 h-4 ${clinicalTask === 'tdm_adjustment' ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400'}`} />
            <span>2. Chỉnh Liều TDM (AUC24)</span>
          </button>
        </div>

        {/* Mobile View Switcher (Visible only on small screens) */}
        <div className="md:hidden grid grid-cols-3 gap-1 bg-white dark:bg-[#111c2e] p-1 rounded-xl border border-slate-200 dark:border-slate-800 mb-4 text-xs font-semibold no-print">
          <button
            type="button"
            onClick={() => setMobileTab('input')}
            className={`min-h-[44px] py-1.5 px-1 rounded-lg flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              mobileTab === 'input' ? 'bg-teal-600 text-white font-bold' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <User className="w-4 h-4" />
            <span className="text-[10px] truncate">Bệnh nhân</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileTab('dosing');
              setClinicalTask('initial_dosing');
            }}
            className={`min-h-[44px] py-1.5 px-1 rounded-lg flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              mobileTab === 'dosing' ? 'bg-teal-600 text-white font-bold' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Pill className="w-4 h-4" />
            <span className="text-[10px] truncate">Tính liều</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileTab('tdm');
              setClinicalTask('tdm_adjustment');
            }}
            className={`min-h-[44px] py-1.5 px-1 rounded-lg flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              mobileTab === 'tdm' ? 'bg-teal-600 text-white font-bold' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span className="text-[10px] truncate">Chỉnh liều TDM</span>
          </button>
        </div>

        {/* Responsive Desktop 2-Column Grid (35% Input & Safety, 65% Focused Active Task) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start">
          {/* Left Column (Input & Compact Safety Guardrails) */}
          <div className={`lg:col-span-4 xl:col-span-4 space-y-3.5 lg:sticky lg:top-[116px] ${
            mobileTab === 'input' ? 'block' : 'hidden md:block'
          }`}>
            <PatientInputCard
              patient={patient}
              renal={renal}
              onChange={handlePatientChange}
            />

            <SafetyAlertsCard
              patient={patient}
              renal={renal}
            />
          </div>

          {/* Right Column (Focused Active Task Card) */}
          <div className={`lg:col-span-8 xl:col-span-8 space-y-4 ${
            mobileTab === 'dosing' || mobileTab === 'tdm' ? 'block' : 'hidden md:block'
          }`}>
            {clinicalTask === 'initial_dosing' ? (
              <DosingRegimenCard
                dosing={dosing}
                selectedMethod={methodPreference}
                onMethodChange={setMethodPreference}
                weightKg={patient.weight}
              />
            ) : (
              <TdmCalculatorCard
                tdmInput={activeTdmInput}
                tdmResult={tdmResult}
                regimenMethod={methodPreference}
                patient={patient}
                renal={renal}
                mic={patient.mic || 1.0}
                onChange={handleTdmChange}
                onMethodChange={setMethodPreference}
                onApplyAdjustment={handleApplyAdjustment}
              />
            )}
          </div>
        </div>
      </main>

      {/* Floating Action Button for Mobile PDF Export (Cleared above 52px Shell Bedside Dock) */}
      <div className="md:hidden fixed bottom-[64px] right-3 z-30 flex items-center gap-2 no-print">
        <button
          type="button"
          onClick={() => setIsPrintOpen(true)}
          className="p-2.5 bg-white dark:bg-[#172438] text-slate-800 dark:text-slate-100 rounded-full shadow-lg border border-slate-200 dark:border-slate-700 active:scale-95 transition-all flex items-center justify-center"
          title="In phiếu A4"
          aria-label="In phiếu A4"
        >
          <Printer className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleExportPdf}
          className="px-3.5 py-2.5 bg-teal-600 text-white rounded-full shadow-lg font-semibold active:scale-95 transition-all flex items-center gap-1.5"
          title="Tải PDF"
        >
          <FileDown className="w-4 h-4" />
          <span className="text-xs">Xuất PDF</span>
        </button>
      </div>

      {/* Guideline Reference Modal */}
      <GuidelineReferenceModal
        isOpen={isGuidelinesOpen}
        onClose={() => setIsGuidelinesOpen(false)}
      />

      {/* Clinical Guide Handbook for New Doctors */}
      <ClinicalGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />

      {/* Clinical Report Print Preview */}
      {isPrintOpen && (
        <ClinicalReportPrint
          patient={patient}
          renal={renal}
          dosing={dosing}
          tdmInput={activeTdmInput}
          tdmResult={tdmResult}
          onClose={() => setIsPrintOpen(false)}
          onExportPdf={handleExportPdf}
        />
      )}
    </div>
  );
}
