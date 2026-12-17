/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { CSFInput, PresetCase } from './types/csf';
import { analyzeCSF } from './utils/csfAnalyzer';
import { PRESET_CASES } from './data/presetCases';
import { CSFInputForm } from './components/CSFInputForm';
import { CDSSOutput } from './components/CDSSOutput';
import { CSFCharts } from './components/CSFCharts';
import { CSFGuide } from './components/CSFGuide';
import { PresetsModal } from './components/PresetsModal';
import {
  Activity,
  BarChart3,
  BookOpen,
  RotateCcw,
  ClipboardList,
  Printer,
  ChevronRight,
  ArrowLeft,
  SlidersHorizontal
} from 'lucide-react';

const INITIAL_INPUT: CSFInput = {
  patientAge: 35,
  ageGroup: 'adult',
  gender: 'male',
  daysSinceOnset: 2,
  hasPriorAntibiotics: false,
  isImmunocompromised: false,
  isPostNeurosurgical: false,
  hasThunderclapHeadache: false,
  hasFocalDeficitOrSeizure: false,
  hasAlteredMentalStatus: false,
  openingPressure: 160,
  color: 'clear',
  supernatant: 'clear',
  pellicleFormation: false,
  protein: 35,
  proteinUnit: 'mg/dL',
  csfGlucose: 65,
  serumGlucose: 100,
  glucoseUnit: 'mg/dL',
  lactate: 1.8,
  lactateUnit: 'mmol/L',
  wbc: 3,
  neutrophilPercent: 0,
  lymphocytePercent: 75,
  monocytePercent: 25,
  rbc: 0,
  gramStain: 'not_done',
  crAgOrIndiaInk: 'not_done',
  tbPcrOrAfb: 'not_done',
  viralPcr: 'not_done',
};

export default function App() {
  const [input, setInput] = useState<CSFInput>(PRESET_CASES[0].data);
  const [mobileTab, setMobileTab] = useState<'input' | 'cdss' | 'charts' | 'guide'>('input');
  const [desktopTab, setDesktopTab] = useState<'workbench' | 'charts' | 'guide'>('workbench');

  const [isPresetsModalOpen, setIsPresetsModalOpen] = useState<boolean>(false);
  const [currentPresetId, setCurrentPresetId] = useState<string>(PRESET_CASES[0].id);

  // Compute CDSS analysis whenever input changes
  const analysisResult = useMemo(() => {
    return analyzeCSF(input);
  }, [input]);

  const handleReset = () => {
    setInput(INITIAL_INPUT);
    setCurrentPresetId('');
  };

  const handleLoadPreset = (preset: PresetCase) => {
    setInput(preset.data);
    setCurrentPresetId(preset.id);
  };

  const handlePrint = () => {
    window.print();
  };

  const topDiag = analysisResult.topDiagnosis;

  return (
    <div className="min-h-screen bg-[#f4f7f9] dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 flex flex-col font-sans pb-16 lg:pb-0 transition-colors duration-200">
      {/* 1. CONTEXTUAL CLINICAL TOOLBAR (Sticky below 52px Shell navbar on desktop only) */}
      <header className="bg-white dark:bg-[#111c2e] border-b border-slate-200/90 dark:border-slate-800 lg:sticky lg:top-[52px] z-30 no-print transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-12 sm:h-13 gap-3">
            {/* Compact Module Title */}
            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <h1 className="font-extrabold text-sm sm:text-[15px] text-slate-900 dark:text-slate-100 tracking-tight truncate">
                  Phân Tích Dịch Não Tủy <span className="text-teal-700 dark:text-teal-400">CSF</span>
                </h1>
                <span className="hidden xl:inline text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                  · EFNS · AAFP · IDSA · Quy trình chọc dò LP
                </span>
              </div>
            </div>

            {/* Desktop Navigation Tabs (Clear Labeled Tabs) */}
            <nav className="hidden lg:flex items-center gap-1 bg-slate-100 dark:bg-slate-900/90 p-1 rounded-xl border border-slate-200/90 dark:border-slate-800" aria-label="Điều hướng chính">
              <button
                type="button"
                onClick={() => setDesktopTab('workbench')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  desktopTab === 'workbench'
                    ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-2xs font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                <span>Phân Tích</span>
              </button>

              <button
                type="button"
                onClick={() => setDesktopTab('charts')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  desktopTab === 'charts'
                    ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-2xs font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Biểu Đồ</span>
              </button>

              <button
                type="button"
                onClick={() => setDesktopTab('guide')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  desktopTab === 'guide'
                    ? 'bg-teal-600 text-white shadow-2xs font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Cẩm Nang LP</span>
              </button>
            </nav>

            {/* Quick Action Cluster (Theme & Hub Back handled by Shell Navbar) */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsPresetsModalOpen(true)}
                title="Tải ca bệnh mẫu lâm sàng (7 ca kinh điển)"
                aria-label="Ca lâm sàng mẫu"
                className="px-2.5 py-1.5 bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/70 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800/70 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
              >
                <ClipboardList className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span className="hidden sm:inline">Ca mẫu</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                title="In phiếu kết quả CDSS (A4)"
                aria-label="In phiếu CDSS"
                className="px-2.5 py-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer hidden sm:flex items-center gap-1.5 text-xs font-semibold"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>In A4</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                title="Đặt lại thông số mặc định"
                aria-label="Đặt lại mặc định"
                className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border border-slate-200/90 dark:border-slate-700 transition-colors cursor-pointer flex items-center justify-center"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Quick Telemetry Strip (Tabular Nums, Clean Unboxed Clinical Summary) */}
        <div className="bg-slate-50/90 dark:bg-[#0e1726] border-t border-slate-200/80 dark:border-slate-800 px-3 sm:px-6 py-1.5 text-[11px] text-slate-600 dark:text-slate-400 overflow-x-auto scrollbar-none transition-colors">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 min-w-[480px] sm:min-w-0">
            <div className="flex items-center gap-2 font-mono tabular-nums">
              <span className="font-sans text-slate-500 dark:text-slate-400 font-medium">Thông số:</span>
              <span className="bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200">
                WBC <strong>{analysisResult.correctedWbc}</strong>/µL
              </span>
              <span className="bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200">
                Protein <strong>{input.protein}</strong>
              </span>
              <span className="bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200">
                Đường <strong>{input.csfGlucose}</strong>{' '}
                {analysisResult.glucoseRatio !== null && (
                  <span className={analysisResult.glucoseRatioPathological ? 'text-rose-600 dark:text-rose-400 font-bold' : 'text-emerald-600 dark:text-emerald-400 font-bold'}>
                    (Tỷ số {analysisResult.glucoseRatio})
                  </span>
                )}
              </span>
              <span className="bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200">
                RBC <strong>{input.rbc}</strong>
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0 font-sans">
              <span className="text-slate-500 dark:text-slate-400">Gợi ý hàng đầu:</span>
              <span className="font-bold text-teal-800 dark:text-teal-300 tabular-nums">
                {topDiag.nameVi} ({topDiag.score}%)
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* 2. MAIN CONTENT AREA */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-5 md:p-6 lg:p-8 space-y-5">
        {/* ========================================================= */}
        {/* DESKTOP VIEW (>= lg: 1024px)                             */}
        {/* ========================================================= */}
        <div className="hidden lg:block space-y-6">
          {desktopTab === 'workbench' && (
            <div className="grid grid-cols-12 gap-6 items-start">
              {/* Left Column: Form inputs (5 cols) */}
              <div className="col-span-5 space-y-5">
                <CSFInputForm
                  input={input}
                  onChange={setInput}
                  onReset={handleReset}
                  onOpenPresets={() => setIsPresetsModalOpen(true)}
                />
              </div>

              {/* Right Column: CDSS Results & Live Charts (7 cols) */}
              <div className="col-span-7 space-y-5">
                <CDSSOutput input={input} result={analysisResult} />
                <CSFCharts input={input} result={analysisResult} />
              </div>
            </div>
          )}

          {desktopTab === 'charts' && (
            <div className="space-y-5">
              <div className="bg-white dark:bg-[#111c2e] rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Biểu Đồ So Sánh: Đường, Protein &amp; Bạch Cầu</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Tự động định vị thông số bệnh nhân và đối chiếu với các khoảng bệnh cảnh kinh điển
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDesktopTab('workbench')}
                  className="px-3 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 shrink-0"
                >
                  <Activity className="w-4 h-4" />
                  <span>Về Bàn Phân Tích</span>
                </button>
              </div>
              <CSFCharts input={input} result={analysisResult} />
            </div>
          )}

          {desktopTab === 'guide' && (
            <CSFGuide />
          )}
        </div>

        {/* ========================================================= */}
        {/* MOBILE & TABLET VIEW (< lg: 1024px)                      */}
        {/* ========================================================= */}
        <div className="block lg:hidden space-y-4">
          {/* Clean Top Segmented 4-Tab Bar (Zero collision with Shell Bedside Dock) */}
          <nav
            aria-label="Điều hướng trên thiết bị di động"
            className="grid grid-cols-4 gap-1 bg-white dark:bg-[#111c2e] p-1 rounded-xl border border-slate-200 dark:border-slate-800 no-print"
          >
            <button
              type="button"
              onClick={() => setMobileTab('input')}
              className={`min-h-[44px] py-1.5 px-1 rounded-lg transition-colors cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                mobileTab === 'input'
                  ? 'bg-teal-600 text-white font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="text-[10px] leading-tight">Nhập liệu</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileTab('cdss')}
              className={`min-h-[44px] py-1.5 px-1 rounded-lg transition-colors cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                mobileTab === 'cdss'
                  ? 'bg-teal-600 text-white font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
              }`}
            >
              <Activity className="w-4 h-4" />
              <span className="text-[10px] leading-tight tabular-nums">Biện giải ({topDiag.score}%)</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileTab('charts')}
              className={`min-h-[44px] py-1.5 px-1 rounded-lg transition-colors cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                mobileTab === 'charts'
                  ? 'bg-teal-600 text-white font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span className="text-[10px] leading-tight">Biểu đồ</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileTab('guide')}
              className={`min-h-[44px] py-1.5 px-1 rounded-lg transition-colors cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                mobileTab === 'guide'
                  ? 'bg-teal-600 text-white font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span className="text-[10px] leading-tight">Cẩm nang</span>
            </button>
          </nav>

          {/* TAB 1: INPUT FORM ON MOBILE/TABLET */}
          {mobileTab === 'input' && (
            <div className="space-y-4">
              <CSFInputForm
                input={input}
                onChange={setInput}
                onReset={handleReset}
                onOpenPresets={() => setIsPresetsModalOpen(true)}
              />

              {/* Clean Quick-Jump CTA while in Input mode */}
              <div className="sticky bottom-16 z-20 no-print">
                <button
                  type="button"
                  onClick={() => setMobileTab('cdss')}
                  className="w-full bg-slate-900 dark:bg-[#172438] text-white p-3 rounded-xl shadow-lg border border-teal-500/50 flex items-center justify-between gap-3 active:scale-[0.99] transition-all cursor-pointer"
                >
                  <div className="text-left truncate">
                    <div className="text-[10px] text-teal-300 font-bold uppercase tracking-wider tabular-nums">
                      Gợi ý CDSS ({topDiag.score}%)
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-white truncate">
                      {topDiag.nameVi}
                    </div>
                  </div>

                  <span className="px-2.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold shrink-0 flex items-center gap-1">
                    <span>Xem</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: CDSS OUTPUT ON MOBILE/TABLET */}
          {mobileTab === 'cdss' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-white dark:bg-[#111c2e] p-2 rounded-xl border border-slate-200 dark:border-slate-800 no-print">
                <button
                  type="button"
                  onClick={() => setMobileTab('input')}
                  className="px-2.5 py-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer flex items-center gap-1.5 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Sửa thông số</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileTab('charts')}
                  className="px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer flex items-center gap-1.5 transition-colors"
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>Biểu đồ</span>
                </button>
              </div>

              <CDSSOutput input={input} result={analysisResult} />
            </div>
          )}

          {/* TAB 3: CHARTS ON MOBILE/TABLET */}
          {mobileTab === 'charts' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-white dark:bg-[#111c2e] p-2 rounded-xl border border-slate-200 dark:border-slate-800 no-print">
                <button
                  type="button"
                  onClick={() => setMobileTab('cdss')}
                  className="px-2.5 py-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer flex items-center gap-1.5 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Biện giải CDSS</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileTab('input')}
                  className="px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer flex items-center gap-1.5 transition-colors"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Nhập liệu</span>
                </button>
              </div>

              <CSFCharts input={input} result={analysisResult} />
            </div>
          )}

          {/* TAB 4: GUIDE ON MOBILE/TABLET */}
          {mobileTab === 'guide' && (
            <div className="space-y-4">
              <CSFGuide />
            </div>
          )}
        </div>
      </main>

      {/* 3. FOOTER (Desktop only) */}
      <footer className="hidden lg:block bg-white dark:bg-[#111c2e] border-t border-slate-200 dark:border-slate-800 py-5 mt-10 text-slate-500 dark:text-slate-400 text-xs no-print transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div>
            <p className="font-bold text-slate-700 dark:text-slate-300">
              CDSS Phân Tích Dịch Não Tủy (CSF Decision Support System)
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Cơ sở y lý: EFNS Task Force 2006 · AAFP 2021 · Nature Sci Rep 2023 · Univ of Arizona CSF Algorithm.
            </p>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 text-right">
            <span>Công cụ hỗ trợ tham khảo lâm sàng · Quyết định điều trị thuộc bác sĩ trực tiếp thăm khám</span>
          </div>
        </div>
      </footer>

      {/* 4. PRESETS BOTTOM SHEET / MODAL */}
      <PresetsModal
        isOpen={isPresetsModalOpen}
        onClose={() => setIsPresetsModalOpen(false)}
        onSelect={handleLoadPreset}
        currentId={currentPresetId}
      />
    </div>
  );
}
