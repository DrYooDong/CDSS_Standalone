import React from 'react';
import { LayoutDashboard, Sparkles, BookOpen, FileText } from 'lucide-react';

export type ActiveTab = 'dashboard' | 'special' | 'guidelines' | 'report';

interface BottomNavProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  criticalAlertCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onChangeTab,
  criticalAlertCount,
}) => {
  const tabs = [
    {
      id: 'dashboard' as ActiveTab,
      label: 'Điều trị',
      icon: LayoutDashboard,
      badge: criticalAlertCount > 0 ? criticalAlertCount : undefined
    },
    { id: 'special' as ActiveTab, label: 'Tình huống', icon: Sparkles },
    { id: 'guidelines' as ActiveTab, label: 'Hướng dẫn', icon: BookOpen },
    { id: 'report' as ActiveTab, label: 'Báo cáo', icon: FileText },
  ];

  return (
    <nav className="md:hidden bg-white dark:bg-[#111c2e] border-b border-slate-200 dark:border-slate-800 px-2 py-1.5 no-print" aria-label="DiaCare Mobile Tabs">
      <div className="grid grid-cols-4 gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200/80 dark:border-slate-800">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => onChangeTab(tab.id)}
              className={`min-h-[44px] relative flex flex-col items-center justify-center gap-0.5 py-1 px-1 rounded-lg transition cursor-pointer ${
                isActive
                  ? 'bg-teal-600 text-white font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
              }`}
            >
              <div className="relative flex items-center justify-center">
                <Icon className="w-4 h-4" />
                {tab.badge && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 bg-red-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center tabular-nums">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] leading-tight truncate max-w-full">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
