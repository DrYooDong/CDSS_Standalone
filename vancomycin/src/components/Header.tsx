import React from 'react';
import {
  FileDown,
  Printer,
  RotateCcw,
  BookOpen,
  GraduationCap,
  Pill,
  Activity
} from 'lucide-react';

export type SampleCaseKey = 'ward_elderly' | 'obese_icu' | 'ckd_camau' | 'ihd';

interface HeaderProps {
  activeTask: 'initial_dosing' | 'tdm_adjustment';
  onTaskChange: (task: 'initial_dosing' | 'tdm_adjustment') => void;
  selectedSample: SampleCaseKey | '';
  onSelectSample: (sample: SampleCaseKey) => void;
  onReset: () => void;
  onExportPdf: () => void;
  onPrint: () => void;
  onOpenGuidelines: () => void;
  onOpenGuide: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTask,
  onTaskChange,
  selectedSample,
  onSelectSample,
  onReset,
  onExportPdf,
  onPrint,
  onOpenGuidelines,
  onOpenGuide
}) => {
  return (
    <header className="lg:sticky lg:top-[52px] z-30 bg-white/95 dark:bg-[#111c2e]/95 backdrop-blur border-b border-slate-200/90 dark:border-slate-800 no-print transition-colors">
      {/* Row 1: Title & Consolidated Clinical Action Cluster */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 min-h-12 py-2 flex flex-wrap items-center justify-between gap-2.5">
        <div className="min-w-0 flex items-baseline gap-2">
          <h1 className="text-sm sm:text-[15px] font-extrabold text-slate-900 dark:text-slate-100 tracking-tight whitespace-nowrap">
            Vancomycin <span className="text-teal-700 dark:text-teal-400">CDSS</span>
          </h1>
          <span className="hidden xl:inline text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
            · ASHP/IDSA 2020 · BVĐK Cà Mau · Hiệu chỉnh suy thận, béo phì &amp; TDM AUC24/MIC
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap justify-end">
          {/* Quick Sample Case Selector */}
          <select
            value={selectedSample}
            onChange={(e) => {
              const val = e.target.value as SampleCaseKey | '';
              if (val) onSelectSample(val);
            }}
            aria-label="Chọn ca lâm sàng mẫu"
            className="h-8 px-2.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400 cursor-pointer max-w-[185px] sm:max-w-[230px] truncate"
          >
            <option value="" className="bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200">
              Ca lâm sàng mẫu...
            </option>
            <option value="ward_elderly" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">
              1. Nội khoa (CrCl ~50)
            </option>
            <option value="obese_icu" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">
              2. Béo phì 108kg ICU (Zhang 2024)
            </option>
            <option value="ckd_camau" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">
              3. Suy thận CrCl 32 (Bảng Cà Mau)
            </option>
            <option value="ihd" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">
              4. Chạy thận chu kỳ (IHD)
            </option>
          </select>

          <button
            type="button"
            onClick={onOpenGuide}
            title="Cẩm nang hướng dẫn cho Bác sĩ mới"
            aria-label="Cẩm nang hướng dẫn"
            className="h-8 px-2.5 text-teal-800 dark:text-teal-200 bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/70 rounded-lg border border-teal-200 dark:border-teal-800/70 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap"
          >
            <GraduationCap className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
            <span className="hidden md:inline">Cẩm nang</span>
          </button>

          <button
            type="button"
            onClick={onOpenGuidelines}
            title="Tra cứu Bảng liều & Tài liệu gốc"
            aria-label="Tra cứu tài liệu"
            className="h-8 px-2.5 text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400 shrink-0" />
            <span className="hidden lg:inline">Tài liệu</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            title="Làm mới thông tin / Đặt lại"
            aria-label="Làm mới thông tin"
            className="h-8 w-8 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border border-slate-200/90 dark:border-slate-700 transition-colors cursor-pointer flex items-center justify-center shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onPrint}
            title="In phiếu lâm sàng (A4)"
            aria-label="In phiếu lâm sàng"
            className="hidden sm:flex h-8 px-2.5 text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer items-center gap-1.5 text-xs font-semibold whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400 shrink-0" />
            <span className="hidden md:inline">In A4</span>
          </button>

          <button
            type="button"
            onClick={onExportPdf}
            title="Xuất báo cáo PDF nhanh"
            aria-label="Xuất báo cáo PDF"
            className="h-8 px-2.5 text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-bold whitespace-nowrap"
          >
            <FileDown className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Xuất PDF</span>
          </button>
        </div>
      </div>

      {/* Row 2: Unified Clinical Workflow Tabs (Desktop/Tablet) */}
      <div className="hidden md:block border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-[#0e1726]/80">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 flex items-center gap-1 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => onTaskChange('initial_dosing')}
            className={`px-3.5 py-2.5 text-xs font-bold border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTask === 'initial_dosing'
                ? 'border-teal-600 dark:border-teal-400 text-teal-800 dark:text-teal-300'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Pill className="w-3.5 h-3.5 shrink-0" />
            <span>1. Tính Liều Khởi Đầu (Initial Dosing)</span>
          </button>
          <button
            type="button"
            onClick={() => onTaskChange('tdm_adjustment')}
            className={`px-3.5 py-2.5 text-xs font-bold border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTask === 'tdm_adjustment'
                ? 'border-teal-600 dark:border-teal-400 text-teal-800 dark:text-teal-300'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5 shrink-0" />
            <span>2. Chỉnh Liều TDM (AUC24 / MIC)</span>
          </button>
        </div>
      </div>
    </header>
  );
};
