import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  Search,
  Table2,
  AlertTriangle,
  Filter,
  Pill,
  Info,
  Sparkles,
  CheckCircle2,
  BookOpen,
  Layers,
  Copy,
  Check,
  ShieldAlert,
  ArrowUpDown,
  Bug,
  Plus,
  Ban,
  ChevronDown,
  ChevronUp,
  Minimize2,
  Maximize2,
  Zap
} from 'lucide-react';
import { Language } from '../types';
import { ANTIBIOTICS } from '../data/antibiotics';
import {
  SPECTRUM_TABLES,
  SPECTRUM_LEGEND,
  SPECTRUM_QUADRILATERAL,
  SPECTRUM_GAP_RULES,
  SPECTRUM_LEVEL_RANK,
  PATHOGEN_GUIDES,
  QUICK_SPECTRUM_PRESETS,
  DRUG_CLASS_CATEGORIES,
  SpectrumCell,
  SpectrumColumnGroup,
  SpectrumLevel,
  SpectrumRow,
  SpectrumTableDef,
  SpectrumTableId,
  DrugClassCategory,
  PathogenGuideCategory,
  PathogenGuideItem,
  QuickSpectrumPreset
} from '../data/antibioticSpectrum';

interface AntibioticSpectrumModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onSelectDrug?: (drugId: string) => void;
  activeDrugId?: string;
}

type SpectrumTabId = SpectrumTableId | 'pathogens' | 'gaps';
type MinActivityFilter = 'none' | '+++' | '++' | '+';

/** Strip Vietnamese diacritics & normalize for fast, forgiving clinical search */
function normalizeText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

function getCellBadgeClasses(cell: SpectrumCell): string {
  switch (cell.level) {
    case '+++':
      return 'bg-emerald-600 text-white border-emerald-700 shadow-2xs';
    case '++':
      return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    case '+':
      return 'bg-amber-100 text-amber-900 border-amber-300';
    case '+/-':
      return 'bg-orange-50 text-orange-800 border-orange-300';
    case '0':
      return cell.emphasis
        ? 'bg-rose-50 text-rose-700 border-rose-300 font-black ring-1 ring-rose-200'
        : 'bg-slate-100 text-slate-400 border-slate-200';
  }
}

function getGroupHeaderColor(group?: SpectrumColumnGroup): string {
  switch (group) {
    case 'gram_pos':
      return 'bg-indigo-50/90 text-indigo-900 border-b-indigo-200';
    case 'gram_neg':
      return 'bg-rose-50/90 text-rose-900 border-b-rose-200';
    case 'anaerobe':
      return 'bg-amber-50/90 text-amber-900 border-b-amber-200';
    case 'atypical':
      return 'bg-teal-50/90 text-teal-900 border-b-teal-200';
    case 'ambler_a':
      return 'bg-sky-50/95 text-sky-900 border-b-sky-200';
    case 'ambler_b':
      return 'bg-rose-100/80 text-rose-950 border-b-rose-300';
    case 'ambler_c':
      return 'bg-amber-50/95 text-amber-900 border-b-amber-200';
    case 'ambler_d':
      return 'bg-purple-50/95 text-purple-900 border-b-purple-200';
    default:
      return 'bg-slate-50 text-slate-800 border-b-slate-200';
  }
}

function meetsMinLevel(level: SpectrumLevel, min: MinActivityFilter): boolean {
  if (min === 'none') return true;
  return SPECTRUM_LEVEL_RANK[level] >= SPECTRUM_LEVEL_RANK[min];
}

function rowMatchesQuery(row: SpectrumRow, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  if (normalizeText(row.name).includes(normalizedQuery)) return true;
  if (row.representatives && normalizeText(row.representatives).includes(normalizedQuery)) return true;
  if (row.clinicalNote && normalizeText(row.clinicalNote).includes(normalizedQuery)) return true;
  if (row.keywords && row.keywords.some((k) => normalizeText(k).includes(normalizedQuery))) return true;
  return Object.values(row.cells).some(
    (cell) => cell.note && normalizeText(cell.note).includes(normalizedQuery)
  );
}

function pathogenMatchesQuery(item: PathogenGuideItem, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  if (normalizeText(item.name).includes(normalizedQuery)) return true;
  if (item.subtitle && normalizeText(item.subtitle).includes(normalizedQuery)) return true;
  if (item.keywords && item.keywords.some((k) => normalizeText(k).includes(normalizedQuery))) return true;
  if (item.clinicalPearlVi && normalizeText(item.clinicalPearlVi).includes(normalizedQuery)) return true;
  if (item.firstLine.some((d) => normalizeText(d.label).includes(normalizedQuery) || (d.note && normalizeText(d.note).includes(normalizedQuery)))) {
    return true;
  }
  if (item.alternative.some((d) => normalizeText(d.label).includes(normalizedQuery) || (d.note && normalizeText(d.note).includes(normalizedQuery)))) {
    return true;
  }
  if (item.intrinsicResistance.some((r) => normalizeText(r).includes(normalizedQuery))) {
    return true;
  }
  return false;
}

const ANAEROBE_COL_IDS = new Set(['anaerobe', 'anaerobe_gut', 'bfrag']);

export const AntibioticSpectrumModal: React.FC<AntibioticSpectrumModalProps> = ({
  isOpen,
  onClose,
  language,
  onSelectDrug,
  activeDrugId
}) => {
  const [activeTab, setActiveTab] = useState<SpectrumTabId>('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedColIds, setSelectedColIds] = useState<string[]>([]);
  const [minActivity, setMinActivity] = useState<MinActivityFilter>('none');
  const [matchMode, setMatchMode] = useState<'and' | 'or'>('and');
  const [sortByFocus, setSortByFocus] = useState<boolean>(false);
  const [selectedClassCat, setSelectedClassCat] = useState<DrugClassCategory | 'all'>('all');
  const [pathogenCat, setPathogenCat] = useState<PathogenGuideCategory | 'all'>('all');
  const [pinnedRowIds, setPinnedRowIds] = useState<string[]>([]);
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
  const [compactMode, setCompactMode] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const isEn = language === 'en';
  const normalizedQuery = useMemo(() => normalizeText(searchTerm), [searchTerm]);

  // Close modal with Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const drugNameMap = useMemo(() => {
    const map = new Map<string, string>();
    ANTIBIOTICS.forEach((d) => map.set(d.id, d.name));
    return map;
  }, []);

  const activeDrugName = activeDrugId ? drugNameMap.get(activeDrugId) : undefined;

  const currentTable: SpectrumTableDef | null = useMemo(
    () => SPECTRUM_TABLES.find((t) => t.id === activeTab) || null,
    [activeTab]
  );

  // Live match counts across all tabs when searching
  const tabMatchCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    SPECTRUM_TABLES.forEach((tbl) => {
      counts[tbl.id] = normalizedQuery
        ? tbl.rows.filter((r) => rowMatchesQuery(r, normalizedQuery)).length
        : tbl.rows.length;
    });
    counts.pathogens = normalizedQuery
      ? PATHOGEN_GUIDES.filter((p) => pathogenMatchesQuery(p, normalizedQuery)).length
      : PATHOGEN_GUIDES.length;
    counts.gaps = normalizedQuery
      ? SPECTRUM_GAP_RULES.filter(
          (g) =>
            normalizeText(g.titleVi).includes(normalizedQuery) ||
            normalizeText(g.titleEn).includes(normalizedQuery) ||
            normalizeText(g.summaryVi).includes(normalizedQuery) ||
            normalizeText(g.tag).includes(normalizedQuery) ||
            g.highlights.some((h) => normalizeText(h).includes(normalizedQuery))
        ).length
      : SPECTRUM_GAP_RULES.length;
    return counts;
  }, [normalizedQuery]);

  const filteredRows = useMemo(() => {
    if (!currentTable) return [];
    let rows = currentTable.rows.filter((row) => {
      if (currentTable.hasClassFilter && selectedClassCat !== 'all' && row.classCategory !== selectedClassCat) {
        return false;
      }
      if (selectedColIds.length > 0 && minActivity !== 'none') {
        const checks = selectedColIds.map((colId) => {
          const cell = row.cells[colId];
          return cell ? meetsMinLevel(cell.level, minActivity) : false;
        });
        const pass = matchMode === 'and' ? checks.every(Boolean) : checks.some(Boolean);
        if (!pass) return false;
      }
      return rowMatchesQuery(row, normalizedQuery);
    });

    if (sortByFocus && selectedColIds.length > 0) {
      rows = [...rows].sort((a, b) => {
        const scoreA = selectedColIds.reduce(
          (sum, id) => sum + SPECTRUM_LEVEL_RANK[a.cells[id]?.level || '0'],
          0
        );
        const scoreB = selectedColIds.reduce(
          (sum, id) => sum + SPECTRUM_LEVEL_RANK[b.cells[id]?.level || '0'],
          0
        );
        return scoreB - scoreA;
      });
    }
    return rows;
  }, [
    currentTable,
    selectedClassCat,
    selectedColIds,
    minActivity,
    matchMode,
    normalizedQuery,
    sortByFocus
  ]);

  const filteredPathogens = useMemo(() => {
    return PATHOGEN_GUIDES.filter((p) => {
      if (pathogenCat !== 'all' && p.category !== pathogenCat) return false;
      return pathogenMatchesQuery(p, normalizedQuery);
    });
  }, [pathogenCat, normalizedQuery]);

  const filteredGapRules = useMemo(() => {
    if (!normalizedQuery) return SPECTRUM_GAP_RULES;
    return SPECTRUM_GAP_RULES.filter(
      (g) =>
        normalizeText(g.titleVi).includes(normalizedQuery) ||
        normalizeText(g.titleEn).includes(normalizedQuery) ||
        normalizeText(g.summaryVi).includes(normalizedQuery) ||
        normalizeText(g.tag).includes(normalizedQuery) ||
        g.highlights.some((h) => normalizeText(h).includes(normalizedQuery))
    );
  }, [normalizedQuery]);

  // Combo Regimen Simulator calculation for pinned rows in the current table
  const pinnedRows = useMemo(() => {
    if (!currentTable || pinnedRowIds.length === 0) return [];
    return pinnedRowIds
      .map((id) => currentTable.rows.find((r) => r.id === id))
      .filter((r): r is SpectrumRow => Boolean(r));
  }, [currentTable, pinnedRowIds]);

  const comboAnalysis = useMemo(() => {
    if (!currentTable || pinnedRows.length === 0) return null;
    const combinedCells: Record<string, SpectrumLevel> = {};
    const coveredCols: string[] = [];
    const gapCols: string[] = [];

    currentTable.columns.forEach((col) => {
      let bestLevel: SpectrumLevel = '0';
      pinnedRows.forEach((row) => {
        const lvl = row.cells[col.id]?.level || '0';
        if (SPECTRUM_LEVEL_RANK[lvl] > SPECTRUM_LEVEL_RANK[bestLevel]) {
          bestLevel = lvl;
        }
      });
      combinedCells[col.id] = bestLevel;
      if (SPECTRUM_LEVEL_RANK[bestLevel] >= SPECTRUM_LEVEL_RANK['++']) {
        coveredCols.push(col.label);
      } else if (SPECTRUM_LEVEL_RANK[bestLevel] <= SPECTRUM_LEVEL_RANK['+/-']) {
        gapCols.push(col.label);
      }
    });

    // AMS Redundant Anaerobic Coverage Detection
    let strongAnaerobeCount = 0;
    const anaerobeCol = currentTable.columns.find((col) => ANAEROBE_COL_IDS.has(col.id));
    if (anaerobeCol) {
      strongAnaerobeCount = pinnedRows.filter(
        (r) => SPECTRUM_LEVEL_RANK[r.cells[anaerobeCol.id]?.level || '0'] >= SPECTRUM_LEVEL_RANK['++']
      ).length;
    }

    return {
      combinedCells,
      coveredCols,
      gapCols,
      hasDoubleAnaerobic: strongAnaerobeCount >= 2
    };
  }, [currentTable, pinnedRows]);

  const handleTabChange = (tabId: SpectrumTabId) => {
    setActiveTab(tabId);
    setSelectedColIds([]);
    setMinActivity('none');
    setSortByFocus(false);
    setPinnedRowIds([]);
    setExpandedRowId(null);
    setSelectedClassCat('all');
  };

  const handleColumnClick = (colId: string) => {
    setSelectedColIds((prev) => {
      if (prev.includes(colId)) {
        const next = prev.filter((id) => id !== colId);
        if (next.length === 0) {
          setMinActivity('none');
          setSortByFocus(false);
        }
        return next;
      }
      if (prev.length === 0) {
        setMinActivity('++');
        setSortByFocus(true);
      }
      return [...prev, colId];
    });
  };

  const handleApplyPreset = (preset: QuickSpectrumPreset) => {
    setActiveTab(preset.targetTab);
    setSearchTerm('');
    setSelectedClassCat('all');
    setPinnedRowIds([]);
    setExpandedRowId(null);
    setSelectedColIds(preset.colIds);
    setMinActivity(preset.minLevel);
    setMatchMode(preset.matchMode);
    setSortByFocus(true);
  };

  const handleTogglePinRow = (rowId: string) => {
    setPinnedRowIds((prev) => {
      if (prev.includes(rowId)) {
        return prev.filter((id) => id !== rowId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), rowId];
      }
      return [...prev, rowId];
    });
  };

  const handleCopyText = (id: string, text: string) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      // ignore clipboard errors in restricted environments
    }
  };

  const handleLookupActiveDrug = () => {
    if (!activeDrugName) return;
    // Strip slash or parenthetical parts for broader hit
    const clean = activeDrugName.split('/')[0].split('(')[0].trim();
    setActiveTab('overview');
    setSelectedColIds([]);
    setMinActivity('none');
    setSelectedClassCat('all');
    setSearchTerm(clean);
  };

  const handleCopyComboSummary = () => {
    if (!comboAnalysis || !currentTable) return;
    const drugList = pinnedRows
      .map((r) => (r.representatives ? `${r.name} (${r.representatives})` : r.name))
      .join(' + ');
    const lines = [
      `PHỔ KHÁNG SINH PHÁC ĐỒ PHỐI HỢP: ${drugList}`,
      `• Phủ tốt (+++/++): ${comboAnalysis.coveredCols.length > 0 ? comboAnalysis.coveredCols.join(', ') : 'Không có'}`,
      `• Lỗ hổng còn lại (0/+/-): ${comboAnalysis.gapCols.length > 0 ? comboAnalysis.gapCols.join(', ') : 'Không có'}`
    ];
    if (comboAnalysis.hasDoubleAnaerobic) {
      lines.push('• Cảnh báo AMS: Trùng lặp phổ kỵ khí (Double Anaerobic Coverage) — cân nhắc tối ưu phác đồ.');
    }
    handleCopyText('combo', lines.join('\n'));
  };

  const handleJumpToPathogenMatrix = (pathogenId: string) => {
    const map: Record<string, { tab: SpectrumTableId; col: string }> = {
      'path-mssa': { tab: 'gram_pos', col: 'mssa' },
      'path-mrsa': { tab: 'gram_pos', col: 'mrsa' },
      'path-efaecalis': { tab: 'gram_pos', col: 'efaecalis' },
      'path-vre': { tab: 'gram_pos', col: 'efaecium' },
      'path-strep-pneumo': { tab: 'gram_pos', col: 'strep' },
      'path-pa': { tab: 'gram_neg', col: 'pa' },
      'path-ab': { tab: 'gram_neg', col: 'ab' },
      'path-esbl': { tab: 'gram_neg', col: 'esbl' },
      'path-cre': { tab: 'mdr_ambler', col: 'mbl' },
      'path-steno': { tab: 'gram_neg', col: 'steno' },
      'path-anaerobe': { tab: 'anaerobe_atypical', col: 'bfrag' },
      'path-atypical': { tab: 'anaerobe_atypical', col: 'atypical' }
    };
    const target = map[pathogenId];
    if (!target) return;
    setActiveTab(target.tab);
    setSearchTerm('');
    setSelectedColIds([target.col]);
    setMinActivity('++');
    setSortByFocus(true);
    setPinnedRowIds([]);
  };

  if (!isOpen) return null;

  const otherTabsWithMatches = normalizedQuery
    ? [
        ...SPECTRUM_TABLES.map((t) => ({
          id: t.id as SpectrumTabId,
          label: isEn ? t.tabLabelEn : t.tabLabelVi,
          count: tabMatchCounts[t.id] || 0
        })),
        {
          id: 'pathogens' as SpectrumTabId,
          label: isEn ? 'By Pathogen' : 'Tra Theo Tác Nhân',
          count: tabMatchCounts.pathogens || 0
        },
        {
          id: 'gaps' as SpectrumTabId,
          label: isEn ? '7 Spectrum Gaps' : '7 Lỗ Hổng Phổ',
          count: tabMatchCounts.gaps || 0
        }
      ].filter((t) => t.id !== activeTab && t.count > 0)
    : [];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Interactive Antibiotic Spectrum Atlas' : 'Bảng Tra Cứu Phổ Kháng Sinh Nâng Cao'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl w-full max-w-[97vw] xl:max-w-[1440px] border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
        {/* 1. HEADER */}
        <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 px-4 sm:px-6 py-3.5 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center shrink-0">
              <Table2 className="w-5 h-5 text-teal-300" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight truncate">
                  {isEn ? 'Interactive Antibiotic Spectrum Atlas' : 'Bảng Tra Cứu Phổ Kháng Sinh Toàn Diện'}
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-500/20 text-teal-200 border border-teal-400/30">
                  IDSA 2024 • Ambler A–D • BVBND • CLSI
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-300 truncate mt-0.5">
                {isEn
                  ? '24-Class Matrix • Novel β-Lactams (Ambler) • Reverse Pathogen Lookup • Multi-Drug Combo Simulator'
                  : 'Ma trận 24 nhóm KS • β-Lactam mới (Ambler) • Tra ngược 12 tác nhân • Mô phỏng ghép phác đồ & 7 lỗ hổng phổ'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeDrugName && (
              <button
                type="button"
                onClick={handleLookupActiveDrug}
                className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-teal-500/20 hover:bg-teal-500/35 border border-teal-400/40 text-teal-100 text-[11px] font-bold transition-colors cursor-pointer"
                title={isEn ? 'Search current dosing drug in spectrum table' : 'Tìm nhanh phổ của thuốc đang tính liều'}
              >
                <Pill className="w-3.5 h-3.5 text-teal-300" />
                <span>{isEn ? 'Current:' : 'Đang tính liều:'} {activeDrugName}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
              aria-label="Đóng (Esc)"
              title="Đóng (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 2. GLOBAL SEARCH + QUICK CLINICAL PRESETS */}
        <div className="bg-slate-50 border-b border-slate-200 px-3 sm:px-5 py-2.5 space-y-2 shrink-0">
          <div className="flex flex-col lg:flex-row lg:items-center gap-2">
            {/* Diacritic-Insensitive Global Search */}
            <div className="relative flex-1 max-w-xl">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={
                  isEn
                    ? 'Global search: drug, pathogen, enzyme or pitfall (e.g. Meropenem, MBL, MRSA, 3P, Fosfomycin)...'
                    : 'Tìm nhanh không dấu: kháng sinh, vi khuẩn, men đề kháng (vd: Meropenem, ky khi, MBL, MRSA, 3P, Fosfomycin)...'
                }
                className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-9 py-1.5 text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500 shadow-2xs"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Xóa tìm kiếm"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Quick Clinical Presets Strip */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wide text-slate-500 shrink-0">
                <Zap className="w-3 h-3 text-amber-500" />
                {isEn ? 'Quick Filter:' : 'Lọc nhanh:'}
              </span>
              {QUICK_SPECTRUM_PRESETS.map((preset) => {
                const isActive =
                  activeTab === preset.targetTab &&
                  selectedColIds.length === preset.colIds.length &&
                  preset.colIds.every((id) => selectedColIds.includes(id)) &&
                  minActivity === preset.minLevel;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer border ${
                      isActive
                        ? 'bg-teal-600 text-white border-teal-700 shadow-2xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-teal-400 hover:text-teal-800 hover:bg-teal-50/60'
                    }`}
                  >
                    {isEn ? preset.labelEn : preset.labelVi}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation Tabs with Live Cross-Tab Match Counts */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pt-0.5">
            {SPECTRUM_TABLES.map((tbl, idx) => {
              const active = activeTab === tbl.id;
              const matchCount = tabMatchCounts[tbl.id] ?? tbl.rows.length;
              const hasSearchHit = Boolean(normalizedQuery && matchCount > 0);
              return (
                <React.Fragment key={tbl.id}>
                  <button
                    type="button"
                    onClick={() => handleTabChange(tbl.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                      active
                        ? 'bg-teal-600 text-white shadow-xs'
                        : hasSearchHit
                        ? 'bg-teal-50 text-teal-900 border border-teal-300 hover:bg-teal-100'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span>{isEn ? tbl.tabLabelEn : tbl.tabLabelVi}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                        active
                          ? 'bg-white/20 text-white'
                          : hasSearchHit
                          ? 'bg-teal-600 text-white'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {matchCount}
                    </span>
                  </button>
                  {/* Put Reverse Pathogen Lookup tab right after Overview & Ambler */}
                  {idx === 1 && (
                    <button
                      type="button"
                      onClick={() => handleTabChange('pathogens')}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                        activeTab === 'pathogens'
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : normalizedQuery && (tabMatchCounts.pathogens || 0) > 0
                          ? 'bg-indigo-50 text-indigo-900 border border-indigo-300 hover:bg-indigo-100'
                          : 'bg-indigo-50/70 text-indigo-800 border border-indigo-200 hover:bg-indigo-100'
                      }`}
                    >
                      <Bug className="w-3.5 h-3.5" />
                      <span>{isEn ? 'By Pathogen' : 'Tra Theo Tác Nhân'}</span>
                      <span
                        className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                          activeTab === 'pathogens'
                            ? 'bg-white/20 text-white'
                            : normalizedQuery && (tabMatchCounts.pathogens || 0) > 0
                            ? 'bg-indigo-600 text-white'
                            : 'bg-indigo-100 text-indigo-700'
                        }`}
                      >
                        {tabMatchCounts.pathogens}
                      </span>
                    </button>
                  )}
                </React.Fragment>
              );
            })}

            <button
              type="button"
              onClick={() => handleTabChange('gaps')}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'gaps'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : normalizedQuery && (tabMatchCounts.gaps || 0) > 0
                  ? 'bg-rose-100 text-rose-900 border border-rose-300'
                  : 'bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{isEn ? '7 Spectrum Gaps' : '7 Lỗ Hổng Phổ'}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                  activeTab === 'gaps' ? 'bg-white/20 text-white' : 'bg-rose-100 text-rose-700'
                }`}
              >
                {tabMatchCounts.gaps}
              </span>
            </button>
          </div>
        </div>

        {/* 3. CONTEXTUAL MATRIX TOOLBAR (Multi-Pathogen Intersection + Class Filter + Legend) */}
        {currentTable && (
          <div className="px-3 sm:px-5 py-2.5 bg-white border-b border-slate-200 space-y-2 shrink-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {/* Left: Class filter (for Overview) OR Active Multi-Column Filter Bar */}
              <div className="flex flex-wrap items-center gap-1.5">
                {currentTable.hasClassFilter && (
                  <div className="flex flex-wrap items-center gap-1 mr-1">
                    <button
                      type="button"
                      onClick={() => setSelectedClassCat('all')}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                        selectedClassCat === 'all'
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {isEn ? 'All Classes' : 'Tất cả nhóm'}
                    </button>
                    {DRUG_CLASS_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedClassCat(cat.id)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                          selectedClassCat === cat.id
                            ? 'bg-teal-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {isEn ? cat.labelEn : cat.labelVi}
                      </button>
                    ))}
                  </div>
                )}

                {selectedColIds.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-1.5 bg-teal-50 border border-teal-200 rounded-xl px-2.5 py-1 text-xs">
                    <Filter className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                    <div className="flex flex-wrap items-center gap-1">
                      {selectedColIds.map((colId) => {
                        const col = currentTable.columns.find((c) => c.id === colId);
                        if (!col) return null;
                        return (
                          <span
                            key={colId}
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-teal-600 text-white text-[10px] font-extrabold"
                          >
                            {col.label}
                            <button
                              type="button"
                              onClick={() => handleColumnClick(colId)}
                              className="hover:text-teal-200 cursor-pointer"
                              aria-label={`Bỏ chọn ${col.label}`}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        );
                      })}
                    </div>

                    {/* Min Activity Threshold */}
                    <div className="inline-flex items-center bg-white rounded-lg border border-teal-200 p-0.5 text-[10px] font-bold">
                      {(
                        [
                          { val: '+++', label: 'Chỉ +++' },
                          { val: '++', label: '+++/++' },
                          { val: '+', label: 'Từ +' },
                          { val: 'none', label: isEn ? 'All' : 'Tất cả' }
                        ] as { val: MinActivityFilter; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() => setMinActivity(opt.val)}
                          className={`px-1.5 py-0.5 rounded-md transition-colors cursor-pointer ${
                            minActivity === opt.val
                              ? 'bg-emerald-600 text-white'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {/* AND / OR Toggle when >= 2 columns selected */}
                    {selectedColIds.length >= 2 && (
                      <div className="inline-flex items-center bg-white rounded-lg border border-teal-200 p-0.5 text-[10px] font-bold">
                        <button
                          type="button"
                          onClick={() => setMatchMode('and')}
                          className={`px-1.5 py-0.5 rounded-md cursor-pointer ${
                            matchMode === 'and' ? 'bg-slate-900 text-white' : 'text-slate-600'
                          }`}
                          title="Kháng sinh phải phủ đồng thời TẤT CẢ các tác nhân đã chọn"
                        >
                          {isEn ? 'ALL (AND)' : 'Phủ HẾT (VÀ)'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setMatchMode('or')}
                          className={`px-1.5 py-0.5 rounded-md cursor-pointer ${
                            matchMode === 'or' ? 'bg-slate-900 text-white' : 'text-slate-600'
                          }`}
                          title="Kháng sinh phủ ít nhất 1 trong các tác nhân đã chọn"
                        >
                          {isEn ? 'ANY (OR)' : 'Bất kỳ (HOẶC)'}
                        </button>
                      </div>
                    )}

                    {/* Sort by Activity */}
                    <button
                      type="button"
                      onClick={() => setSortByFocus(!sortByFocus)}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold border cursor-pointer ${
                        sortByFocus
                          ? 'bg-indigo-600 text-white border-indigo-700'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                      title={isEn ? 'Sort drugs by strongest activity' : 'Sắp xếp thuốc có hoạt tính mạnh nhất lên đầu'}
                    >
                      <ArrowUpDown className="w-3 h-3" />
                      <span>{isEn ? 'Rank' : 'Xếp mạnh nhất'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedColIds([]);
                        setMinActivity('none');
                        setSortByFocus(false);
                      }}
                      className="text-[11px] font-bold text-teal-800 hover:text-rose-700 underline ml-0.5 cursor-pointer"
                    >
                      {isEn ? 'Clear' : 'Bỏ lọc'}
                    </button>
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    <span>
                      {isEn
                        ? 'Tip: Click 1 or more pathogen headers to intersect coverage, or pin 2–3 rows to simulate a combo regimen.'
                        : 'Mẹo: Bấm chọn 1 hoặc nhiều cột vi khuẩn để lọc giao phổ, hoặc bấm "+ Ghép" trên 2–3 hàng để mô phỏng phác đồ phối hợp.'}
                    </span>
                  </div>
                )}
              </div>

              {/* Right: Compact Density Toggle */}
              <button
                type="button"
                onClick={() => setCompactMode(!compactMode)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer shrink-0"
                title={isEn ? 'Toggle compact cell view' : 'Chuyển chế độ xem gọn / chi tiết'}
              >
                {compactMode ? <Maximize2 className="w-3 h-3" /> : <Minimize2 className="w-3 h-3" />}
                <span>{compactMode ? (isEn ? 'Detailed' : 'Hiện ghi chú ô') : (isEn ? 'Compact' : 'Thu gọn ô')}</span>
              </button>
            </div>

            {/* Compact Legend */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] pt-1.5 border-t border-slate-100">
              <span className="font-extrabold text-slate-600 uppercase tracking-wide text-[10px]">
                {isEn ? 'Legend:' : 'Quy ước:'}
              </span>
              {SPECTRUM_LEGEND.map((item) => (
                <div key={item.level} className="inline-flex items-center gap-1.5">
                  <span
                    className={`inline-flex items-center justify-center min-w-[26px] px-1.5 py-0.2 rounded-md border text-[10px] font-extrabold ${getCellBadgeClasses(
                      { level: item.level }
                    )}`}
                  >
                    {item.level}
                  </span>
                  <span className="text-slate-600 font-medium">
                    {isEn ? item.labelEn : item.labelVi}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. MAIN SCROLLABLE BODY */}
        <div className="flex-1 overflow-auto cockpit-dock-scroll bg-slate-50/70">
          {currentTable ? (
            <div className="p-3 sm:p-4 space-y-3">
              {/* COMBO REGIMEN COVERAGE SIMULATOR (When 1-3 rows pinned) */}
              {comboAnalysis && pinnedRows.length > 0 && (
                <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950 text-white rounded-2xl border border-teal-500/40 p-3.5 sm:p-4 shadow-lg animate-fadeIn">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-teal-500/20 border border-teal-400/30 text-teal-200 text-xs font-extrabold">
                        <Layers className="w-3.5 h-3.5" />
                        {isEn ? 'Combo Regimen Simulator' : 'Mô Phỏng Phổ Phác Đồ Phối Hợp'} ({pinnedRows.length}/3)
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {pinnedRows.map((row, i) => (
                          <React.Fragment key={row.id}>
                            {i > 0 && <span className="text-teal-400 font-black text-xs">+</span>}
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/10 border border-white/15 text-xs font-bold">
                              <span>{row.name}</span>
                              <button
                                type="button"
                                onClick={() => handleTogglePinRow(row.id)}
                                className="text-slate-300 hover:text-rose-300 cursor-pointer"
                                aria-label={`Bỏ ${row.name}`}
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          </React.Fragment>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleCopyComboSummary}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-[11px] font-bold transition-colors cursor-pointer"
                      >
                        {copiedId === 'combo' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedId === 'combo' ? (isEn ? 'Copied' : 'Đã chép') : (isEn ? 'Copy Summary' : 'Sao chép phổ')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPinnedRowIds([])}
                        className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 text-[11px] font-bold transition-colors cursor-pointer"
                      >
                        {isEn ? 'Clear' : 'Xóa hết'}
                      </button>
                    </div>
                  </div>

                  {/* Combined Coverage Strip */}
                  <div className="overflow-x-auto pb-1">
                    <div className="inline-flex gap-1.5 min-w-full">
                      {currentTable.columns.map((col) => {
                        const lvl = comboAnalysis.combinedCells[col.id];
                        return (
                          <div
                            key={col.id}
                            className="flex-1 min-w-[92px] rounded-xl bg-white/5 border border-white/10 px-2 py-1.5 text-center"
                          >
                            <div className="text-[10px] font-bold text-slate-300 truncate" title={col.label}>
                              {col.label}
                            </div>
                            <div className="mt-1">
                              <span
                                className={`inline-flex items-center justify-center min-w-[34px] px-2 py-0.5 rounded-md border text-[11px] font-extrabold leading-none ${getCellBadgeClasses(
                                  { level: lvl, emphasis: lvl === '0' }
                                )}`}
                              >
                                {lvl}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Coverage Gaps & AMS Warnings */}
                  <div className="mt-2.5 pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="text-emerald-300 font-semibold">
                        ✓ {isEn ? 'Covered (+++/++):' : 'Phủ tốt:'}{' '}
                        <strong className="text-white">
                          {comboAnalysis.coveredCols.length > 0 ? comboAnalysis.coveredCols.join(', ') : '—'}
                        </strong>
                      </span>
                      {comboAnalysis.gapCols.length > 0 && (
                        <span className="text-rose-300 font-semibold">
                          ⚠ {isEn ? 'Remaining gaps:' : 'Lỗ hổng còn trống:'}{' '}
                          <strong className="text-rose-100">{comboAnalysis.gapCols.join(', ')}</strong>
                        </span>
                      )}
                    </div>

                    {comboAnalysis.hasDoubleAnaerobic && (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-200 font-bold">
                        <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {isEn
                            ? 'AMS Alert: Redundant Double Anaerobic Coverage detected!'
                            : 'Cảnh báo AMS: Trùng lặp phổ kỵ khí (Double Anaerobic) — cân nhắc bỏ thuốc kỵ khí dư!'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Table Header Info */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                    {isEn ? currentTable.titleEn : currentTable.titleVi}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {isEn ? currentTable.subtitleEn : currentTable.subtitleVi}
                  </p>
                </div>
                <span className="text-[11px] font-bold text-slate-600 bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-2xs">
                  {filteredRows.length} / {currentTable.rows.length}{' '}
                  {isEn ? 'antibiotics' : 'nhóm / kháng sinh'}
                </span>
              </div>

              {/* Matrix Table */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-x-auto">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th
                        scope="col"
                        className="sticky left-0 z-20 bg-slate-900 text-white text-left px-3 py-2.5 font-extrabold min-w-[230px] sm:min-w-[270px] border-r border-slate-700"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span>{isEn ? 'Antibiotic / Class' : 'Nhóm / Kháng sinh đại diện'}</span>
                          <span className="text-[10px] font-semibold text-teal-300">
                            {isEn ? '+ Pin to compare' : '+ Ghép phác đồ'}
                          </span>
                        </div>
                      </th>
                      {currentTable.columns.map((col) => {
                        const isFocused = selectedColIds.includes(col.id);
                        return (
                          <th
                            key={col.id}
                            scope="col"
                            onClick={() => handleColumnClick(col.id)}
                            className={`px-2 py-2.5 text-center border-r border-slate-200/80 min-w-[90px] max-w-[140px] cursor-pointer select-none transition-colors ${
                              isFocused
                                ? 'bg-teal-600 text-white ring-2 ring-inset ring-teal-300'
                                : `${getGroupHeaderColor(col.group)} hover:brightness-95`
                            }`}
                            title={
                              isEn
                                ? `Click to toggle filter on ${col.label}`
                                : `Bấm để chọn/bỏ chọn lọc theo ${col.label} (chọn được nhiều cột)`
                            }
                          >
                            <div className="font-extrabold leading-tight text-[11px] flex items-center justify-center gap-1">
                              <span>{col.label}</span>
                              {isFocused && <Check className="w-3 h-3 shrink-0" />}
                            </div>
                            {col.subLabel && (
                              <div
                                className={`text-[10px] font-medium italic mt-0.5 leading-tight ${
                                  isFocused ? 'text-teal-100' : 'opacity-75'
                                }`}
                              >
                                {col.subLabel}
                              </div>
                            )}
                          </th>
                        );
                      })}
                      {currentTable.hasClinicalNoteCol && (
                        <th
                          scope="col"
                          className="bg-slate-100 text-slate-800 text-left px-3 py-2.5 font-extrabold min-w-[250px]"
                        >
                          {isEn ? 'Key Clinical Note' : 'Ghi chú lâm sàng quan trọng'}
                        </th>
                      )}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-200/80">
                    {filteredRows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={
                            currentTable.columns.length +
                            1 +
                            (currentTable.hasClinicalNoteCol ? 1 : 0)
                          }
                          className="py-10 px-4 text-center text-slate-500"
                        >
                          <Info className="w-6 h-6 mx-auto mb-1.5 text-slate-400" />
                          <p className="font-bold text-slate-700">
                            {isEn
                              ? 'No matching antibiotics found in this table.'
                              : 'Không tìm thấy kháng sinh phù hợp trong bảng này.'}
                          </p>
                          {otherTabsWithMatches.length > 0 && (
                            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
                              <span className="text-[11px] text-slate-500">
                                {isEn ? 'Found matches in:' : 'Tìm thấy kết quả ở:'}
                              </span>
                              {otherTabsWithMatches.map((t) => (
                                <button
                                  key={t.id}
                                  type="button"
                                  onClick={() => handleTabChange(t.id)}
                                  className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-600 hover:text-white text-[11px] font-bold transition-colors cursor-pointer"
                                >
                                  {t.label} ({t.count})
                                </button>
                              ))}
                            </div>
                          )}
                        </td>
                      </tr>
                    ) : (
                      filteredRows.map((row, idx) => {
                        const isPinned = pinnedRowIds.includes(row.id);
                        const isExpanded = expandedRowId === row.id;
                        const isActiveDrugRow = Boolean(
                          activeDrugId && row.linkedDrugIds?.includes(activeDrugId)
                        );
                        const totalCols =
                          currentTable.columns.length +
                          1 +
                          (currentTable.hasClinicalNoteCol ? 1 : 0);

                        return (
                          <React.Fragment key={row.id}>
                            <tr
                              className={`group transition-colors ${
                                isPinned
                                  ? 'bg-teal-50/70'
                                  : isActiveDrugRow
                                  ? 'bg-amber-50/50'
                                  : idx % 2 === 0
                                  ? 'bg-white'
                                  : 'bg-slate-50/40'
                              } hover:bg-teal-50/50`}
                            >
                              {/* Sticky Antibiotic Column */}
                              <td
                                className={`sticky left-0 z-10 px-3 py-2.5 border-r border-slate-200 align-top ${
                                  isPinned
                                    ? 'bg-teal-50'
                                    : isActiveDrugRow
                                    ? 'bg-amber-50/80'
                                    : 'bg-white'
                                } group-hover:bg-teal-50/80`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedRowId(isExpanded ? null : row.id)
                                    }
                                    className="text-left flex-1 min-w-0 cursor-pointer group/title"
                                    title={isEn ? 'Click to inspect spectrum breakdown' : 'Bấm để xem tóm tắt phổ & ghi chú'}
                                  >
                                    <div className="font-extrabold text-slate-900 leading-snug flex items-center gap-1 group-hover/title:text-teal-700">
                                      <span>{row.name}</span>
                                      {isExpanded ? (
                                        <ChevronUp className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                                      ) : (
                                        <ChevronDown className="w-3.5 h-3.5 text-slate-400 opacity-0 group-hover:opacity-100 shrink-0 transition-opacity" />
                                      )}
                                    </div>
                                    {row.representatives && (
                                      <div className="text-[11px] italic text-slate-500 mt-0.5 leading-snug">
                                        {row.representatives}
                                      </div>
                                    )}
                                  </button>

                                  {/* Pin for Combo Simulator */}
                                  <button
                                    type="button"
                                    onClick={() => handleTogglePinRow(row.id)}
                                    className={`shrink-0 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold border transition-colors cursor-pointer ${
                                      isPinned
                                        ? 'bg-teal-600 text-white border-teal-700'
                                        : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-300'
                                    }`}
                                    title={
                                      isPinned
                                        ? 'Bỏ khỏi bộ mô phỏng phác đồ'
                                        : 'Thêm vào bộ mô phỏng phác đồ phối hợp (tối đa 3 thuốc)'
                                    }
                                  >
                                    {isPinned ? <Check className="w-2.5 h-2.5" /> : <Plus className="w-2.5 h-2.5" />}
                                    <span>{isPinned ? (isEn ? 'Pinned' : 'Đã ghép') : (isEn ? 'Pin' : 'Ghép')}</span>
                                  </button>
                                </div>

                                {/* 1-Click Linked Dosing Pills */}
                                {onSelectDrug && row.linkedDrugIds && row.linkedDrugIds.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-1.5">
                                    {row.linkedDrugIds.map((drugId) => {
                                      const dName = drugNameMap.get(drugId);
                                      if (!dName) return null;
                                      const isCurrent = drugId === activeDrugId;
                                      return (
                                        <button
                                          key={drugId}
                                          type="button"
                                          onClick={() => {
                                            onSelectDrug(drugId);
                                            onClose();
                                          }}
                                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold border transition-colors cursor-pointer ${
                                            isCurrent
                                              ? 'bg-amber-100 text-amber-900 border-amber-400 hover:bg-amber-600 hover:text-white'
                                              : 'bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-600 hover:text-white hover:border-teal-600'
                                          }`}
                                          title={`Xem liều & hiệu chỉnh thận của ${dName}`}
                                        >
                                          <Pill className="w-2.5 h-2.5" />
                                          <span>{dName}</span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}
                              </td>

                              {/* Activity Cells */}
                              {currentTable.columns.map((col) => {
                                const cell = row.cells[col.id] || { level: '0' as SpectrumLevel };
                                const isFocused = selectedColIds.includes(col.id);
                                return (
                                  <td
                                    key={col.id}
                                    className={`px-1.5 py-2 text-center border-r border-slate-100 align-middle transition-colors ${
                                      isFocused ? 'bg-teal-50/90' : ''
                                    }`}
                                    title={cell.note ? `${col.label}: ${cell.level} (${cell.note})` : `${col.label}: ${cell.level}`}
                                  >
                                    <div className="flex flex-col items-center justify-center gap-0.5">
                                      <span
                                        className={`inline-flex items-center justify-center min-w-[34px] px-2 py-0.5 rounded-md border text-[11px] font-extrabold leading-none ${getCellBadgeClasses(
                                          cell
                                        )}`}
                                      >
                                        {cell.level}
                                      </span>
                                      {!compactMode && cell.note && (
                                        <span className="text-[10px] leading-tight text-slate-600 font-medium max-w-[130px] break-words">
                                          {cell.note}
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                );
                              })}

                              {/* Optional Clinical Note Column */}
                              {currentTable.hasClinicalNoteCol && (
                                <td className="px-3 py-2 text-[11px] text-slate-700 leading-relaxed align-top">
                                  {row.clinicalNote}
                                </td>
                              )}
                            </tr>

                            {/* Expandable Row Clinical Breakdown */}
                            {isExpanded && (
                              <tr className="bg-slate-50/95">
                                <td colSpan={totalCols} className="px-4 py-3 border-b border-teal-200">
                                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                                    <div className="space-y-2 flex-1">
                                      {row.clinicalNote && (
                                        <div className="text-xs text-slate-800 bg-white border border-slate-200 rounded-xl p-2.5 leading-relaxed">
                                          <span className="font-extrabold text-teal-800 mr-1.5">
                                            {isEn ? 'Clinical Pearl:' : 'Lưu ý lâm sàng:'}
                                          </span>
                                          {row.clinicalNote}
                                        </div>
                                      )}
                                      <div className="flex flex-wrap gap-2 text-[11px]">
                                        {/* Strong targets */}
                                        <div className="flex flex-wrap items-center gap-1">
                                          <span className="font-extrabold text-emerald-700">
                                            +++ ({isEn ? 'Strong' : 'Ưu tiên'}):
                                          </span>
                                          {currentTable.columns
                                            .filter((col) => row.cells[col.id]?.level === '+++')
                                            .map((col) => (
                                              <span
                                                key={col.id}
                                                className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 font-bold"
                                              >
                                                {col.label}
                                                {row.cells[col.id]?.note ? ` (${row.cells[col.id]?.note})` : ''}
                                              </span>
                                            ))}
                                          {currentTable.columns.every((col) => row.cells[col.id]?.level !== '+++') && (
                                            <span className="text-slate-400 italic">—</span>
                                          )}
                                        </div>

                                        {/* Zero / Intrinsic resistance */}
                                        <div className="flex flex-wrap items-center gap-1">
                                          <span className="font-extrabold text-rose-700">
                                            0 ({isEn ? 'No activity' : 'Không phủ'}):
                                          </span>
                                          {currentTable.columns
                                            .filter((col) => (row.cells[col.id]?.level || '0') === '0')
                                            .map((col) => (
                                              <span
                                                key={col.id}
                                                className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200 font-semibold"
                                              >
                                                {col.label}
                                              </span>
                                            ))}
                                        </div>
                                      </div>
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        const strong = currentTable.columns
                                          .filter((col) => SPECTRUM_LEVEL_RANK[row.cells[col.id]?.level || '0'] >= 3)
                                          .map((col) => `${col.label} (${row.cells[col.id]?.level})`)
                                          .join(', ');
                                        const gaps = currentTable.columns
                                          .filter((col) => (row.cells[col.id]?.level || '0') === '0')
                                          .map((col) => col.label)
                                          .join(', ');
                                        handleCopyText(
                                          row.id,
                                          `${row.name}${row.representatives ? ` (${row.representatives})` : ''}\n• Phủ tốt: ${strong || '—'}\n• Không phủ: ${gaps || '—'}${row.clinicalNote ? `\n• Lưu ý: ${row.clinicalNote}` : ''}`
                                        );
                                      }}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-[11px] font-bold shrink-0 cursor-pointer self-start"
                                    >
                                      {copiedId === row.id ? (
                                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                                      ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                      )}
                                      <span>{copiedId === row.id ? 'Đã sao chép' : 'Sao chép phổ'}</span>
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activeTab === 'pathogens' ? (
            /* ============================================================================
             * TAB TRA NGƯỢC THEO 12 TÁC NHÂN VI SINH (BẢNG 3 pho-ks.md)
             * ============================================================================ */
            <div className="p-3 sm:p-5 max-w-7xl mx-auto space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                    {isEn
                      ? 'Table 3: Reverse Lookup by Clinical Pathogen (First-Line vs Alternative vs Intrinsic Resistance)'
                      : 'Bảng 3: Tra Cứu Phổ Kháng Khuẩn Theo 12 Tác Nhân Vi Sinh Lâm Sàng'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {isEn
                      ? 'Click any highlighted antibiotic pill to jump directly to renal dosing calculations.'
                      : 'Bấm trực tiếp vào tên kháng sinh có biểu tượng viên thuốc để mở nhanh mục tính liều & hiệu chỉnh thận.'}
                  </p>
                </div>

                {/* Category Filter Pills */}
                <div className="flex flex-wrap items-center gap-1">
                  {(
                    [
                      { id: 'all', vi: 'Tất cả (12)', en: 'All (12)' },
                      { id: 'gram_pos', vi: 'Gram (+)', en: 'Gram (+)' },
                      { id: 'gram_neg', vi: 'Gram (-)', en: 'Gram (-)' },
                      { id: 'mdr', vi: 'Đa kháng (MDR)', en: 'MDR' },
                      { id: 'anaerobe_atypical', vi: 'Kỵ khí & KĐH', en: 'Anaerobe / Atypical' }
                    ] as { id: PathogenGuideCategory | 'all'; vi: string; en: string }[]
                  ).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setPathogenCat(cat.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                        pathogenCat === cat.id
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {isEn ? cat.en : cat.vi}
                    </button>
                  ))}
                </div>
              </div>

              {filteredPathogens.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
                  <Info className="w-6 h-6 mx-auto mb-1.5 text-slate-400" />
                  <p className="font-bold text-slate-700">
                    {isEn ? 'No matching pathogens found.' : 'Không tìm thấy tác nhân phù hợp.'}
                  </p>
                  {otherTabsWithMatches.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
                      {otherTabsWithMatches.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => handleTabChange(t.id)}
                          className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-600 hover:text-white text-[11px] font-bold cursor-pointer"
                        >
                          {t.label} ({t.count})
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                  {filteredPathogens.map((item) => {
                    const catBadge: Record<PathogenGuideCategory, { label: string; cls: string }> = {
                      gram_pos: { label: 'Gram (+)', cls: 'bg-indigo-100 text-indigo-800' },
                      gram_neg: { label: 'Gram (-)', cls: 'bg-rose-100 text-rose-800' },
                      mdr: { label: 'Đa kháng MDR', cls: 'bg-purple-100 text-purple-800' },
                      anaerobe_atypical: { label: 'Kỵ khí / KĐH', cls: 'bg-amber-100 text-amber-900' }
                    };

                    return (
                      <div
                        key={item.id}
                        className="bg-white rounded-2xl border border-slate-200 shadow-2xs hover:shadow-md hover:border-teal-300 transition-all overflow-hidden flex flex-col"
                      >
                        {/* Card Header */}
                        <div className="px-4 py-3 bg-slate-50/90 border-b border-slate-200 flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="text-sm font-extrabold text-slate-900">{item.name}</h4>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${catBadge[item.category].cls}`}>
                                {catBadge[item.category].label}
                              </span>
                            </div>
                            {item.subtitle && (
                              <p className="text-[11px] italic text-slate-500 mt-0.5">{item.subtitle}</p>
                            )}
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleJumpToPathogenMatrix(item.id)}
                              className="px-2 py-1 rounded-lg bg-white border border-slate-200 hover:border-teal-400 hover:text-teal-700 text-[10px] font-bold text-slate-600 transition-colors cursor-pointer"
                              title="Mở trên bảng ma trận"
                            >
                              {isEn ? 'Matrix' : 'Xem ma trận'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const text = [
                                  `TÁC NHÂN: ${item.name}${item.subtitle ? ` (${item.subtitle})` : ''}`,
                                  `• Ưu tiên hàng đầu: ${item.firstLine.map((d) => d.label + (d.note ? ` [${d.note}]` : '')).join(', ')}`,
                                  `• Thay thế / Đề kháng: ${item.alternative.map((d) => d.label + (d.note ? ` [${d.note}]` : '')).join(', ')}`,
                                  `• Kháng tự nhiên / Tránh dùng: ${item.intrinsicResistance.join(', ')}`
                                ].join('\n');
                                handleCopyText(item.id, text);
                              }}
                              className="p-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-500 cursor-pointer"
                              title="Sao chép phác đồ"
                            >
                              {copiedId === item.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Card Body: 3 Tiers */}
                        <div className="p-3.5 space-y-2.5 flex-1">
                          {/* First-line */}
                          <div>
                            <div className="text-[10px] font-extrabold uppercase tracking-wide text-emerald-700 mb-1 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              {isEn ? 'First-Line Regimens' : 'Kháng Sinh Ưu Tiên Hàng Đầu (First-line)'}
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {item.firstLine.map((chip, idx) => {
                                const clickable = Boolean(onSelectDrug && chip.drugId && drugNameMap.has(chip.drugId));
                                return clickable ? (
                                  <button
                                    key={idx}
                                    type="button"
                                    onClick={() => {
                                      onSelectDrug!(chip.drugId!);
                                      onClose();
                                    }}
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-2xs transition-colors cursor-pointer"
                                    title={`Mở tính liều ${chip.label}`}
                                  >
                                    <Pill className="w-3 h-3" />
                                    <span>{chip.label}</span>
                                    {chip.note && (
                                      <span className="text-[9px] font-semibold bg-white/20 px-1 rounded">
                                        {chip.note}
                                      </span>
                                    )}
                                  </button>
                                ) : (
                                  <span
                                    key={idx}
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold bg-emerald-50 text-emerald-900 border border-emerald-200"
                                  >
                                    <span>{chip.label}</span>
                                    {chip.note && (
                                      <span className="text-[9px] font-semibold text-emerald-700 italic">
                                        ({chip.note})
                                      </span>
                                    )}
                                  </span>
                                );
                              })}
                            </div>
                          </div>

                          {/* Alternative */}
                          <div>
                            <div className="text-[10px] font-extrabold uppercase tracking-wide text-sky-700 mb-1">
                              {isEn ? 'Alternatives / Resistant Cases' : 'Kháng Sinh Thay Thế / Trường Hợp Đề Kháng'}
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {item.alternative.map((chip, idx) => {
                                const clickable = Boolean(onSelectDrug && chip.drugId && drugNameMap.has(chip.drugId));
                                return clickable ? (
                                  <button
                                    key={idx}
                                    type="button"
                                    onClick={() => {
                                      onSelectDrug!(chip.drugId!);
                                      onClose();
                                    }}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold bg-sky-50 text-sky-900 border border-sky-200 hover:bg-sky-600 hover:text-white hover:border-sky-600 transition-colors cursor-pointer"
                                    title={`Mở tính liều ${chip.label}`}
                                  >
                                    <Pill className="w-2.5 h-2.5" />
                                    <span>{chip.label}</span>
                                    {chip.note && (
                                      <span className="text-[9px] opacity-80 italic">({chip.note})</span>
                                    )}
                                  </button>
                                ) : (
                                  <span
                                    key={idx}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200"
                                  >
                                    <span>{chip.label}</span>
                                    {chip.note && (
                                      <span className="text-[9px] text-slate-500 italic">({chip.note})</span>
                                    )}
                                  </span>
                                );
                              })}
                            </div>
                          </div>

                          {/* Intrinsic Resistance */}
                          <div>
                            <div className="text-[10px] font-extrabold uppercase tracking-wide text-rose-700 mb-1 flex items-center gap-1">
                              <Ban className="w-3 h-3" />
                              {isEn ? 'No Activity / Intrinsic Resistance' : 'Không Có Tác Động (Đề Kháng Tự Nhiên)'}
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {item.intrinsicResistance.map((r, idx) => (
                                <span
                                  key={idx}
                                  className="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-rose-50 text-rose-800 border border-rose-200"
                                >
                                  {r}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Clinical Pearl Footer */}
                        {(item.clinicalPearlVi || item.clinicalPearlEn) && (
                          <div className="px-3.5 py-2 bg-amber-50/70 border-t border-amber-100 text-[11px] text-amber-950 leading-relaxed">
                            <span className="font-extrabold text-amber-800 mr-1">💡</span>
                            {isEn ? item.clinicalPearlEn || item.clinicalPearlVi : item.clinicalPearlVi}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            /* ============================================================================
             * TAB 7 LỖ HỔNG PHỔ & NGUYÊN TẮC LÂM SÀNG (CLINICAL PITFALLS)
             * ============================================================================ */
            <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-5">
              {/* Tứ giác phổ kháng khuẩn (Clickable!) */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-teal-600" />
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                      {isEn
                        ? 'The Antibiotic Spectrum Quadrilateral (Click to Open Table)'
                        : '"Tứ Giác Phổ Kháng Khuẩn" Trong Thực Hành Lâm Sàng'}
                    </h3>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 hidden sm:inline">
                    {isEn ? 'Click a quadrant to inspect details' : 'Bấm từng nhóm để mở bảng chi tiết'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {SPECTRUM_QUADRILATERAL.map((q) => {
                    const targetMap: Record<string, SpectrumTabId> = {
                      gram_pos: 'gram_pos',
                      gram_neg: 'gram_neg',
                      anaerobe: 'anaerobe_atypical',
                      atypical: 'anaerobe_atypical'
                    };
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => handleTabChange(targetMap[q.id] || 'overview')}
                        className={`rounded-xl border p-3 text-left transition-transform hover:-translate-y-0.5 hover:shadow-xs cursor-pointer ${q.colorClass}`}
                      >
                        <div className="text-xs font-extrabold">
                          {isEn ? q.titleEn : q.titleVi}
                        </div>
                        <div className="text-[11px] opacity-85 mt-1 leading-snug">
                          {q.examples}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 7 Clinical Pitfalls & Spectrum Gaps */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-rose-600" />
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                    {isEn
                      ? '7 Essential Clinical Spectrum Gaps & Pitfalls'
                      : '7 "Lỗ Hổng Phổ" (Clinical Pitfalls) Và Quy Luật Lâm Sàng Cần Nhớ'}
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {filteredGapRules.map((rule) => {
                    const accentStyles: Record<typeof rule.accent, string> = {
                      rose: 'border-l-rose-500 bg-rose-50/40',
                      amber: 'border-l-amber-500 bg-amber-50/40',
                      sky: 'border-l-sky-500 bg-sky-50/40',
                      purple: 'border-l-purple-500 bg-purple-50/40',
                      teal: 'border-l-teal-500 bg-teal-50/40',
                      orange: 'border-l-orange-500 bg-orange-50/40',
                      indigo: 'border-l-indigo-500 bg-indigo-50/40'
                    };
                    const badgeStyles: Record<typeof rule.accent, string> = {
                      rose: 'bg-rose-100 text-rose-800',
                      amber: 'bg-amber-100 text-amber-800',
                      sky: 'bg-sky-100 text-sky-800',
                      purple: 'bg-purple-100 text-purple-800',
                      teal: 'bg-teal-100 text-teal-800',
                      orange: 'bg-orange-100 text-orange-800',
                      indigo: 'bg-indigo-100 text-indigo-800'
                    };

                    return (
                      <div
                        key={rule.id}
                        className={`bg-white rounded-xl border border-slate-200 border-l-4 p-4 shadow-2xs ${accentStyles[rule.accent]}`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-lg bg-slate-900 text-white text-xs font-black flex items-center justify-center shrink-0">
                              {rule.id}
                            </span>
                            <h4 className="text-sm font-extrabold text-slate-900">
                              {isEn ? rule.titleEn : rule.titleVi}
                            </h4>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${badgeStyles[rule.accent]}`}
                          >
                            {rule.tag}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed mb-2.5">
                          {isEn ? rule.summaryEn : rule.summaryVi}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {rule.highlights.map((h, i) => (
                            <span
                              key={i}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-slate-800"
                            >
                              <CheckCircle2 className="w-3 h-3 text-teal-600 shrink-0" />
                              <span>{h}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 5. FOOTER */}
        <div className="px-4 sm:px-6 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 shrink-0">
          <span>
            {isEn
              ? 'Sources: IDSA 2024 AMR Guidance, ESCMID, Antibiotics Basics for Clinicians, HTD (BVBND) & CLSI.'
              : 'Nguồn tham chiếu: IDSA 2024 AMR Guidance, ESCMID, Sổ tay kháng sinh lâm sàng, BV Bệnh Nhiệt Đới & chuẩn CLSI.'}
          </span>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline text-[10px] text-slate-400">
              {isEn ? 'Press Esc to close' : 'Nhấn Esc để đóng'}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {isEn ? 'Close' : 'Đóng'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
