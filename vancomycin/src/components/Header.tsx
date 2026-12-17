import React from 'react';
import {
  FileDown,
  Printer,
  RotateCcw,
  BookOpen,
  Sparkles,
  GraduationCap
} from 'lucide-react';

interface HeaderProps {
  onReset: () => void;
  onLoadSample: () => void;
  onExportPdf: () => void;
  onPrint: () => void;
  onOpenGuidelines: () => void;
  onOpenGuide: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onReset,
  onLoadSample,
  onExportPdf,
  onPrint,
  onOpenGuidelines,
  onOpenGuide
}) => {
  return (
    <header className="lg:sticky lg:top-[52px] z-30 bg-white/95 dark:bg-[#111c2e]/95 backdrop-blur border-b border-slate-200/90 dark:border-slate-800 no-print transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-12 sm:h-13 flex items-center justify-between gap-3">
        {/* Compact Module Context Title */}
        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <h1 className="text-sm sm:text-[15px] font-extrabold text-slate-900 dark:text-slate-100 tracking-tight truncate">
              Vancomycin <span className="text-teal-700 dark:text-teal-400">CDSS</span>
            </h1>
            <span className="hidden lg:inline text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
              · ASHP/IDSA 2020 · BVĐK Cà Mau · Hiệu chỉnh suy thận, béo phì &amp; TDM AUC24/MIC
            </span>
          </div>
        </div>

        {/* Clean Action Cluster (Clear labels on desktop, compact icons on mobile) */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenGuide}
            title="Cẩm nang hướng dẫn cho Bác sĩ mới"
            aria-label="Cẩm nang hướng dẫn"
            className="px-2.5 py-1.5 text-teal-800 dark:text-teal-200 bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/70 rounded-lg border border-teal-200 dark:border-teal-800/70 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
          >
            <GraduationCap className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
            <span className="hidden md:inline">Cẩm nang</span>
          </button>

          <button
            type="button"
            onClick={onOpenGuidelines}
            title="Tra cứu Bảng liều & Tài liệu gốc"
            aria-label="Tra cứu tài liệu"
            className="px-2.5 py-1.5 text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
          >
            <BookOpen className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
            <span className="hidden lg:inline">Tài liệu</span>
          </button>

          <button
            type="button"
            onClick={onLoadSample}
            title="Nạp ca lâm sàng mẫu"
            aria-label="Ca lâm sàng mẫu"
            className="p-2 md:px-2.5 md:py-1.5 text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span className="hidden xl:inline">Ca mẫu</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            title="Làm mới thông tin / Đặt lại"
            aria-label="Làm mới thông tin"
            className="p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border border-slate-200/90 dark:border-slate-700 transition-colors cursor-pointer flex items-center justify-center"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onPrint}
            title="In phiếu lâm sàng (A4)"
            aria-label="In phiếu lâm sàng"
            className="hidden sm:flex px-2.5 py-1.5 text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer items-center gap-1.5 text-xs font-semibold"
          >
            <Printer className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
            <span className="hidden md:inline">In A4</span>
          </button>

          <button
            type="button"
            onClick={onExportPdf}
            title="Xuất báo cáo PDF nhanh"
            aria-label="Xuất báo cáo PDF"
            className="px-2.5 py-1.5 text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-bold"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Xuất PDF</span>
          </button>
        </div>
      </div>
    </header>
  );
};

