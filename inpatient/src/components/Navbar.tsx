import React from 'react';
import { TabType } from '../types/clinical';
import {
  Stethoscope,
  GitFork,
  Search,
  MessageSquareText
} from 'lucide-react';

interface NavbarProps {
  currentTab: TabType;
  onSelectTab: (tab: TabType) => void;
  onOpenSearch: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  onOpenSearch
}) => {
  return (
    <header className="md:sticky md:top-[52px] z-30 bg-white/95 dark:bg-[#111c2e]/95 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-800 no-print transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-12 sm:h-13 gap-3">
          {/* Compact Clinical Title */}
          <button
            type="button"
            className="text-left min-w-0 cursor-pointer"
            onClick={() => onSelectTab('history-taking')}
          >
            <div className="flex items-baseline gap-2">
              <span className="font-extrabold text-sm sm:text-[15px] text-slate-900 dark:text-slate-100 tracking-tight truncate">
                Khám Lâm Sàng <span className="text-teal-700 dark:text-teal-400">Nội Trú</span>
              </span>
              <span className="hidden xl:inline text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                · Bates’ Pocket Guide · Macleod’s Clinical Examination
              </span>
            </div>
          </button>

          {/* Center Navigation Tabs (Clean Clinical Labels, No Brackets) */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100 dark:bg-slate-900/90 p-1 rounded-xl border border-slate-200/90 dark:border-slate-800" aria-label="Điều hướng khám lâm sàng">
            <button
              type="button"
              onClick={() => onSelectTab('history-taking')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                currentTab === 'history-taking'
                  ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-2xs font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <MessageSquareText className="w-3.5 h-3.5" />
              <span>Hỏi Bệnh</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('examination')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                currentTab === 'examination'
                  ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-2xs font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Stethoscope className="w-3.5 h-3.5" />
              <span>Các Bước Khám</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('approach')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                currentTab === 'approach'
                  ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-2xs font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <GitFork className="w-3.5 h-3.5" />
              <span>Tiếp Cận Triệu Chứng</span>
            </button>
          </nav>

          {/* Right Quick Search Button (Theme handled by Shell Navbar) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer flex items-center gap-1.5"
              title="Tra cứu nhanh dấu hiệu, triệu chứng"
              aria-label="Tra cứu nhanh"
            >
              <Search className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              <span className="hidden sm:inline">Tra cứu</span>
            </button>
          </div>
        </div>

        {/* Mobile Segmented Navigation */}
        <div className="md:hidden grid grid-cols-3 gap-1 py-1.5 border-t border-slate-100 dark:border-slate-800 text-xs">
          <button
            type="button"
            onClick={() => onSelectTab('history-taking')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 py-1 px-1 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'history-taking'
                ? 'bg-teal-600 text-white font-bold'
                : 'text-slate-600 dark:text-slate-400 font-medium'
            }`}
          >
            <MessageSquareText className="w-4 h-4" />
            <span className="text-[10px]">Hỏi Bệnh</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('examination')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 py-1 px-1 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'examination'
                ? 'bg-teal-600 text-white font-bold'
                : 'text-slate-600 dark:text-slate-400 font-medium'
            }`}
          >
            <Stethoscope className="w-4 h-4" />
            <span className="text-[10px]">Khám</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('approach')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 py-1 px-1 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'approach'
                ? 'bg-teal-600 text-white font-bold'
                : 'text-slate-600 dark:text-slate-400 font-medium'
            }`}
          >
            <GitFork className="w-4 h-4" />
            <span className="text-[10px]">Tiếp Cận</span>
          </button>
        </div>
      </div>
    </header>
  );
};

