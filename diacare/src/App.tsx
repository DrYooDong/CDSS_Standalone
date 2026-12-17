/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Header } from './components/Header';
import { BottomNav, ActiveTab } from './components/BottomNav';
import { UnifiedDashboardTab } from './components/UnifiedDashboardTab';
import { SpecialScenariosTab } from './components/SpecialScenariosTab';
import { GuidelinesTab } from './components/GuidelinesTab';
import { ReportModal } from './components/ReportModal';
import { PatientData, GlucoseUnit } from './types/cdss';
import { calculateInsulinPlan, evaluateClinicalAlerts, formatGlucose, mgDlToMmolL, mmolLToMgDl, calculateBMI } from './utils/calculations';
import { SAMPLE_CASES } from './utils/sampleCases';
import { 
  LayoutDashboard, 
  Sparkles, 
  BookOpen, 
  FileText, 
  ShieldAlert,
  SlidersHorizontal,
  RotateCcw
} from 'lucide-react';

const defaultPatient: PatientData = {
  id: 'BN-' + Math.floor(1000 + Math.random() * 9000),
  patientName: 'Bệnh nhân nội viện',
  age: 60,
  gender: 'male',
  weightKg: 65,
  heightCm: 165,
  diabetesType: 'T2D',
  wardType: 'NON_ICU',
  dietType: 'ORAL_FULL',
  currentGlucose: 215,
  unit: 'mg_dl',
  fastingGlucose: 155,
  hba1c: 8.4,
  egfr: 62,
  creatinine: 95,
  potassium: 4.2,
  bloodKetones: 0.2,
  venousPh: 7.38,
  bicarbonate: 24,
  sodium: 138,
  chloride: 101,
  urea: 6.0,
  isTakingSteroids: false,
  isScheduledSurgery: false,
  isOnDialysis: false,
  currentOralMeds: ['metformin'],
  isPriorInsulinTreated: false,
  isOnIVInsulin: false,
};

export default function App() {
  const [patient, setPatient] = useState<PatientData>(defaultPatient);
  const [unit, setUnit] = useState<GlucoseUnit>('mg_dl');
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isReportOpen, setIsReportOpen] = useState<boolean>(false);

  // Toggle glucose unit
  const handleToggleUnit = () => {
    const nextUnit: GlucoseUnit = unit === 'mg_dl' ? 'mmol_l' : 'mg_dl';
    const convertedCurrent = nextUnit === 'mmol_l' 
      ? mgDlToMmolL(patient.currentGlucose) 
      : mmolLToMgDl(patient.currentGlucose);
      
    const convertedFasting = patient.fastingGlucose 
      ? (nextUnit === 'mmol_l' ? mgDlToMmolL(patient.fastingGlucose) : mmolLToMgDl(patient.fastingGlucose)) 
      : undefined;

    setUnit(nextUnit);
    setPatient(prev => ({
      ...prev,
      unit: nextUnit,
      currentGlucose: convertedCurrent,
      fastingGlucose: convertedFasting,
    }));
  };

  const handleUpdatePatient = (updated: Partial<PatientData>) => {
    setPatient(prev => ({ ...prev, ...updated }));
  };

  // Clear data in memory
  const handleReset = () => {
    setPatient({
      ...defaultPatient,
      id: 'BN-' + Math.floor(1000 + Math.random() * 9000),
      currentGlucose: unit === 'mg_dl' ? 180 : 10.0,
      fastingGlucose: unit === 'mg_dl' ? 130 : 7.2,
      unit,
    });
    setActiveTab('dashboard');
  };

  const handleLoadPreset = (caseId: string) => {
    const sample = SAMPLE_CASES.find(c => c.id === caseId);
    if (sample) {
      let currentG = sample.data.currentGlucose;
      let fastingG = sample.data.fastingGlucose;
      if (unit === 'mmol_l' && sample.data.unit === 'mg_dl') {
        currentG = mgDlToMmolL(currentG);
        if (fastingG) fastingG = mgDlToMmolL(fastingG);
      } else if (unit === 'mg_dl' && sample.data.unit === 'mmol_l') {
        currentG = mmolLToMgDl(currentG);
        if (fastingG) fastingG = mmolLToMgDl(fastingG);
      }

      setPatient({
        ...sample.data,
        id: 'BN-' + Math.floor(1000 + Math.random() * 9000),
        unit,
        currentGlucose: currentG,
        fastingGlucose: fastingG,
      });
      setActiveTab('dashboard');
    }
  };

  // Calculations
  const insulinPlan = useMemo(() => calculateInsulinPlan(patient), [patient]);
  const alerts = useMemo(() => evaluateClinicalAlerts(patient), [patient]);

  const criticalCount = useMemo(() => alerts.filter(a => a.level === 'CRITICAL').length, [alerts]);

  return (
    <div className="min-h-screen bg-[#f4f7f9] dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* Contextual Module Toolbar (Theme managed globally by Shell Navbar) */}
      <Header
        unit={unit}
        onToggleUnit={handleToggleUnit}
        onReset={handleReset}
        onLoadPreset={handleLoadPreset}
        onOpenReport={() => setIsReportOpen(true)}
        criticalAlertCount={criticalCount}
      />

      {/* Mobile / Tablet Inline Segmented Tabs (< md, zero collision with Shell Bedside Dock) */}
      <BottomNav
        activeTab={activeTab}
        onChangeTab={(tab) => {
          if (tab === 'report') {
            setIsReportOpen(true);
          } else {
            setActiveTab(tab);
          }
        }}
        criticalAlertCount={criticalCount}
      />

      {/* Desktop/Tablet Horizontal Navigation Tabs */}
      <div className="hidden md:block bg-white dark:bg-[#111c2e] border-b border-slate-200/90 dark:border-slate-800 no-print transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8" aria-label="Tabs">
            {[
              {
                id: 'dashboard' as ActiveTab,
                label: 'Điều Trị & Quản Lý Liều Insulin',
                icon: LayoutDashboard,
                badge: `${insulinPlan.tddEstimated} UI`,
                alertBadge: criticalCount > 0 ? criticalCount : undefined
              },
              { id: 'special' as ActiveTab, label: 'Tình Huống Lâm Sàng Đặc Thù', icon: Sparkles },
              { id: 'guidelines' as ActiveTab, label: 'Hướng Dẫn & Cẩm Nang Điều Trị', icon: BookOpen },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center space-x-2 py-3 px-1 border-b-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                    isActive
                      ? 'border-teal-600 dark:border-teal-400 text-teal-700 dark:text-teal-300 font-bold'
                      : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span className="ml-1 px-1.5 py-0.5 rounded bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300 text-[10px] font-bold font-mono tabular-nums border border-teal-200 dark:border-teal-800/70">
                      {tab.badge}
                    </span>
                  )}
                  {tab.alertBadge && (
                    <span className="ml-1 min-w-[20px] h-5 px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {tab.alertBadge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 md:pb-8">
        {activeTab === 'dashboard' && (
          <UnifiedDashboardTab
            patient={patient}
            insulinPlan={insulinPlan}
            alerts={alerts}
            unit={unit}
            onChangePatient={handleUpdatePatient}
            onOpenReport={() => setIsReportOpen(true)}
          />
        )}

        {activeTab === 'special' && (
          <div>
            <div className="mb-4">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Phác Đồ Cho Các Tình Huống Lâm Sàng Đặc Thù
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Chu phẫu, Dùng Corticoid, Lọc máu nhân tạo và Nuôi ăn qua sonde dạ dày
              </p>
            </div>
            <SpecialScenariosTab
              patient={patient}
              unit={unit}
              onChangePatient={handleUpdatePatient}
            />
          </div>
        )}

        {activeTab === 'guidelines' && (
          <GuidelinesTab />
        )}

        {activeTab === 'report' && (
          <div className="text-center py-8 space-y-4 bg-white dark:bg-[#111c2e] rounded-2xl p-6 border border-slate-200 dark:border-slate-800">
            <FileText className="w-12 h-12 text-teal-600 mx-auto" />
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">
              Báo Cáo Chỉ Định Điều Trị &amp; Xuất PDF
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Bản tóm tắt chỉ định lâm sàng, phác đồ liều insulin, hướng dẫn theo dõi đường huyết mao mạch và xử trí hạ ĐH cho bác sĩ/điều dưỡng.
            </p>
            <div className="pt-2">
              <button
                onClick={() => setIsReportOpen(true)}
                className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm transition cursor-pointer"
              >
                Mở Phiếu Báo Cáo &amp; Tải PDF
              </button>
            </div>
          </div>
        )}
      </main>

      {/* PDF & Printable Report Modal */}
      <ReportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        patient={patient}
        insulinPlan={insulinPlan}
        alerts={alerts}
        unit={unit}
      />
    </div>
  );
}
