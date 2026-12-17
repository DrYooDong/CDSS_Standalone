import React, { useState, useRef, useEffect } from 'react';
import {
  FileDown,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  FolderOpen,
  ChevronDown
} from 'lucide-react';
import { GlucoseUnit } from '../types/cdss';
import { SAMPLE_CASES } from '../utils/sampleCases';

interface HeaderProps {
  unit: GlucoseUnit;
  onToggleUnit: () => void;
  onReset: () => void;
  onLoadPreset: (caseId: string) => void;
  onOpenReport: () => void;
  criticalAlertCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  unit,
  onToggleUnit,
  onReset,
  onLoadPreset,
  onOpenReport,
  criticalAlertCount,
}) => {
  const [showPresets, setShowPresets] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowPresets(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="md:sticky md:top-[52px] z-30 bg-white/95 dark:bg-[#111c2e]/95 backdrop-blur text-slate-800 dark:text-white border-b border-slate-200/90 dark:border-slate-800 no-print transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-12 sm:h-13 gap-3">
          {/* Compact Clinical Module Title */}
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <h1 className="font-extrabold text-sm sm:text-[15px] tracking-tight text-slate-900 dark:text-slate-100 truncate">
                DiaCare <span className="text-teal-700 dark:text-teal-400">CDSS</span>
              </h1>
              <span className="hidden lg:inline text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                · Quản lý Insulin &amp; Đường huyết Nội viện · ADA 2026 · JBDS-IP · VADE
              </span>
            </div>
          </div>

          {/* Quick Actions & Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Case Presets Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                title="Tải ca lâm sàng mẫu thực hành"
                aria-label="Tải ca lâm sàng mẫu thực hành"
                onClick={() => setShowPresets(!showPresets)}
                className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition cursor-pointer flex items-center gap-1.5"
              >
                <FolderOpen className="w-3.5 h-3.5 text-amber-500" />
                <span className="hidden sm:inline">Ca mẫu</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>
              {showPresets && (
                <div className="absolute right-0 mt-1.5 w-72 sm:w-80 bg-white dark:bg-[#111c2e] border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl py-1.5 z-50">
                  <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
                    Tải ca lâm sàng thực hành
                  </div>
                  {SAMPLE_CASES.map((sc) => (
                    <button
                      type="button"
                      key={sc.id}
                      onClick={() => {
                        onLoadPreset(sc.id);
                        setShowPresets(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition flex flex-col space-y-0.5 border-b border-slate-100 dark:border-slate-800/70 last:border-0 cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">{sc.title}</span>
                        <span className="text-[10px] font-semibold text-teal-700 dark:text-teal-300 whitespace-nowrap">
                          {sc.badge}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">{sc.subtitle}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Glucose Unit Toggle */}
            <button
              type="button"
              onClick={onToggleUnit}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold font-mono rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-teal-700 dark:text-teal-300 border border-slate-200 dark:border-slate-700 transition cursor-pointer"
              title="Đổi đơn vị đường huyết"
              aria-label="Đổi đơn vị đường huyết"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{unit === 'mg_dl' ? 'mg/dL' : 'mmol/L'}</span>
            </button>

            {/* Critical Alert Indicator (Static, High-Contrast) */}
            {criticalAlertCount > 0 && (
              <div
                className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/70 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800/80 text-xs font-bold tabular-nums"
                title="Số cảnh báo nghiêm trọng"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                <span>{criticalAlertCount} Báo động</span>
              </div>
            )}

            {/* Reset Button */}
            <button
              type="button"
              onClick={onReset}
              className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-700 transition cursor-pointer"
              title="Xóa dữ liệu / Bệnh nhân mới"
              aria-label="Làm mới dữ liệu bệnh nhân"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            {/* Report & PDF Button */}
            <button
              type="button"
              onClick={onOpenReport}
              className="px-2.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition flex items-center gap-1.5 text-xs font-bold cursor-pointer"
              title="Xuất Báo Cáo PDF"
              aria-label="Xuất Báo Cáo PDF"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Xuất PDF</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
