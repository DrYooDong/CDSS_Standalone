/**
 * HepaCDSS DILI & Protocols Tab Component (Consolidated & Streamlined)
 * Tích hợp Phác đồ Xử trí Thuốc Lao (ATS & Bộ Y Tế), Thang điểm RUCAM 2016, và 6 Cây Quyết Định Lâm Sàng ACG 2024.
 */

import React, { useState } from 'react';
import {
  HepaAnalysisResult,
  HepaInputData,
  RucamAssessmentInput,
  DecisionNode,
} from '../types';
import { COMMON_DILI_DRUGS, DiliEngine } from '../engine/dili';
import { DECISION_TREES } from '../data/decisionTrees';
import {
  ShieldAlert,
  Pill,
  CheckCircle2,
  GitBranch,
  ChevronRight,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';

interface DiliProtocolsTabProps {
  result: HepaAnalysisResult;
  input: HepaInputData;
}

const RUCAM_CATEGORY_VI: Record<string, string> = {
  highly_probable: 'RẤT CÓ KHẢ NĂNG',
  probable: 'CÓ KHẢ NĂNG',
  possible: 'CÓ THỂ',
  unlikely: 'ÍT KHẢ NĂNG',
  excluded: 'LOẠI TRỪ',
};

const HBV_RISK_VI: Record<string, string> = {
  high: 'NGUY CƠ CAO',
  moderate: 'NGUY CƠ TRUNG BÌNH',
  low: 'NGUY CƠ THẤP',
};

const FIELD_CLASS =
  'w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500 focus:outline-none transition-colors';

export const DiliProtocolsTab: React.FC<DiliProtocolsTabProps> = ({ result, input }) => {
  const [subTab, setSubTab] = useState<'tb' | 'rucam' | 'trees' | 'safety'>('tb');

  const [rucamInput, setRucamInput] = useState<RucamAssessmentInput>({
    drugName: 'Amoxicillin-Clavulanate (Augmentin)',
    injuryType: result.rRatio > 5 ? 'hepatocellular' : 'cholestatic_or_mixed',
    timeToOnsetDays: 21,
    hasPriorExposure: false,
    courseAfterStoppingPercentDrop: 60,
    patientAge: input.age,
    hasAlcoholOrPregnancyRisk: (input.alcoholGramsPerWeek || 0) > 140 || !!input.isPregnancyThirdTrimester,
    concomitantDrugsCount: 0,
    otherCausesExcludedLevel: 'complete',
    previousLiverToxClass: 'A',
    rechallengeResult: 'not_done',
  });

  const rucamResult = DiliEngine.evaluateRucam(rucamInput);

  const tbDecision = DiliEngine.evaluateAntiTbDili({
    alt: input.alt,
    ast: input.ast,
    altUln: input.altUln || 33,
    astUln: input.astUln || 33,
    totalBiliMgDl: result.normalizedValues.totalBilirubinMgDl,
    hasSymptoms: false,
    isRechallengePhase: false,
    isSevereTbCase: true,
  });

  const [hbsAgStatus, setHbsAgStatus] = useState<boolean>(true);
  const [antiHbcStatus, setAntiHbcStatus] = useState<boolean>(true);
  const [chemoCategory, setChemoCategory] = useState<
    | 'anti_cd20_rituximab'
    | 'high_dose_corticoid'
    | 'anthracycline_chemo'
    | 'anti_tnf_biologic'
  >('anti_cd20_rituximab');

  const hbvReactivation = DiliEngine.evaluateHbvReactivation({
    isHbsAgPositive: hbsAgStatus,
    isAntiHbcPositive: antiHbcStatus,
    drugCategory: chemoCategory,
  });

  const [selectedTreeId, setSelectedTreeId] = useState<string>('tree-transaminases');
  const currentTree = DECISION_TREES.find(t => t.id === selectedTreeId) || DECISION_TREES[0];
  const [selectedNodeId, setSelectedNodeId] = useState<string>(currentTree.rootId);

  const handleSelectTree = (treeId: string) => {
    setSelectedTreeId(treeId);
    const tree = DECISION_TREES.find(t => t.id === treeId) || DECISION_TREES[0];
    setSelectedNodeId(tree.rootId);
  };

  const handleSelectNode = (nodeId: string) => {
    setSelectedNodeId(nodeId);
  };

  const handleResetToRoot = () => {
    setSelectedNodeId(currentTree.rootId);
  };

  const currentNode: DecisionNode =
    currentTree.nodes[selectedNodeId] || currentTree.nodes[currentTree.rootId];

  return (
    <div className="space-y-4">
      {/* THANH ĐIỀU HƯỚNG PHỤ */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2.5">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-bold overflow-x-auto scrollbar-none max-w-full">
          {[
            { id: 'tb', label: 'Phác Đồ Thuốc Lao', icon: Pill },
            { id: 'rucam', label: 'Thang Điểm RUCAM', icon: ShieldAlert },
            { id: 'trees', label: 'Lưu Đồ ACG (6 Cây)', icon: GitBranch },
            { id: 'safety', label: 'Statin & HBV', icon: CheckCircle2 },
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id as any)}
                className={`px-2.5 py-1.5 rounded-md transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  subTab === tab.id
                    ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium hidden sm:inline whitespace-nowrap">
          ATS / Bộ Y Tế &amp; ACG 2024
        </span>
      </div>

      {/* 1. PHÁC ĐỒ THUỐC LAO */}
      {subTab === 'tb' && (
        <div className="space-y-3">
          {/* Banner quyết định tức thời */}
          <div
            className={`p-3.5 rounded-xl border shadow-2xs transition-colors ${
              tbDecision.action === 'stop_all_immediately'
                ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800/80 text-rose-950 dark:text-rose-100'
                : tbDecision.action === 'rechallenge_ready'
                ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-800/80 text-emerald-950 dark:text-emerald-100'
                : 'bg-amber-50 dark:bg-amber-950/35 border-amber-300 dark:border-amber-800/80 text-amber-950 dark:text-amber-100'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <Pill
                className={`w-5 h-5 shrink-0 mt-0.5 ${
                  tbDecision.action === 'stop_all_immediately'
                    ? 'text-rose-600 dark:text-rose-400'
                    : tbDecision.action === 'rechallenge_ready'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              />
              <div className="space-y-1 text-xs min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded whitespace-nowrap ${
                      tbDecision.action === 'stop_all_immediately'
                        ? 'bg-rose-600 text-white'
                        : tbDecision.action === 'rechallenge_ready'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-amber-600 text-white'
                    }`}
                  >
                    {tbDecision.action === 'stop_all_immediately'
                      ? 'CHỈ ĐỊNH DỪNG THUỐC'
                      : tbDecision.action === 'rechallenge_ready'
                      ? 'SẴN SÀNG THỬ LẠI'
                      : 'THEO DÕI SÁT'}
                  </span>
                  <h4 className="font-bold text-slate-900 dark:text-slate-100">{tbDecision.title}</h4>
                </div>
                <p className="font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                  {tbDecision.severityReason}
                </p>
                {tbDecision.temporaryBridgeRegimen && (
                  <div className="font-bold pt-0.5 text-rose-900 dark:text-rose-300 leading-relaxed">
                    <span className="underline">Phác đồ bắc cầu:</span> {tbDecision.temporaryBridgeRegimen}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Phác đồ thay thế tạm thời & Quy trình tái sử dụng */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-4 bg-white dark:bg-[#111c2e] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-2.5">
              <span className="font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide block">
                Phác Đồ Cầu Nối Ít Độc Gan (Bridging)
              </span>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Áp dụng khi lao nặng/tiến triển mà phải dừng INH, RIF, PZA:
              </p>
              <div className="p-3 bg-slate-50 dark:bg-slate-900/70 rounded-lg border border-slate-200 dark:border-slate-800 font-mono text-slate-800 dark:text-slate-100 space-y-1">
                <div className="font-bold text-teal-800 dark:text-teal-300">• Levofloxacin (hoặc Moxifloxacin)</div>
                <div className="font-bold text-teal-800 dark:text-teal-300">• Ethambutol (E)</div>
                <div className="font-bold text-teal-800 dark:text-teal-300">• Amikacin (hoặc Streptomycin tiêm)</div>
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block italic">
                Duy trì đến khi men gan hạ về &lt; 2 lần ULN trước khi thử lại thuốc.
              </span>
            </div>

            <div className="p-4 bg-white dark:bg-[#111c2e] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-2.5">
              <span className="font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide block">
                Quy Trình Tái Sử Dụng Tuần Tự (Rechallenge)
              </span>
              <div className="space-y-2 text-slate-700 dark:text-slate-300">
                <div className="p-2.5 bg-slate-50 dark:bg-slate-900/70 rounded-lg border border-slate-200 dark:border-slate-800">
                  <strong className="text-slate-900 dark:text-slate-100">Bước 1: Rifampicin (R)</strong>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                    Ít gây hoại tử tế bào gan nhất. Khởi đầu liều chuẩn, thử men gan sau 3–7 ngày.
                  </p>
                </div>
                <div className="p-2.5 bg-slate-50 dark:bg-slate-900/70 rounded-lg border border-slate-200 dark:border-slate-800">
                  <strong className="text-slate-900 dark:text-slate-100">Bước 2: Isoniazid (H)</strong>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                    Thêm INH nếu R dung nạp tốt sau 1 tuần. Kiểm tra lại men gan sau 3–7 ngày.
                  </p>
                </div>
                <div className="p-2.5 bg-slate-50 dark:bg-slate-900/70 rounded-lg border border-slate-200 dark:border-slate-800">
                  <strong className="text-slate-900 dark:text-slate-100">Bước 3: Pyrazinamide (Z)</strong>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                    Độc gan cao nhất. Tránh tái sử dụng nếu đã viêm gan nặng hoặc chỉ dùng khi bắt buộc.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. THANG ĐIỂM RUCAM 2016 */}
      {subTab === 'rucam' && (
        <div className="bg-white dark:bg-[#111c2e] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-2xs p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                Thang Điểm RUCAM 2016 — Quan Hệ Nhân Quả DILI
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-300">
                Điểm: {rucamResult.totalScore}
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded text-white whitespace-nowrap ${
                  rucamResult.totalScore > 8
                    ? 'bg-rose-600'
                    : rucamResult.totalScore >= 6
                    ? 'bg-amber-600'
                    : rucamResult.totalScore >= 3
                    ? 'bg-teal-600'
                    : 'bg-slate-500'
                }`}
              >
                {RUCAM_CATEGORY_VI[rucamResult.category || 'unlikely'] || (rucamResult.category || 'unlikely').toUpperCase()}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-200 block">Thuốc nghi ngờ:</label>
              <select
                value={rucamInput.drugName}
                onChange={e => setRucamInput({ ...rucamInput, drugName: e.target.value })}
                className={FIELD_CLASS}
              >
                {COMMON_DILI_DRUGS.map((d, i) => (
                  <option key={i} value={d.name}>
                    {d.name} (LiverTox {d.liverToxClass} — {d.typicalPattern})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-200 block">
                Thời gian khởi phát sau dùng thuốc (ngày):
              </label>
              <input
                type="number"
                value={rucamInput.timeToOnsetDays}
                onChange={e => setRucamInput({ ...rucamInput, timeToOnsetDays: Number(e.target.value) || 0 })}
                className={`${FIELD_CLASS} font-mono font-semibold`}
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-200 block">
                Mức độ giảm men sau khi ngừng thuốc (%):
              </label>
              <select
                value={rucamInput.courseAfterStoppingPercentDrop}
                onChange={e =>
                  setRucamInput({ ...rucamInput, courseAfterStoppingPercentDrop: Number(e.target.value) })
                }
                className={FIELD_CLASS}
              >
                <option value={60}>Giảm &gt; 50% trong 8 ngày (Tế bào gan) (+3đ)</option>
                <option value={40}>Giảm 50% trong 30 ngày (+2đ)</option>
                <option value={10}>Không giảm hoặc tiếp tục tăng (-2đ)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-200 block">
                Loại trừ nguyên nhân không do thuốc (A, B, C, CMV...):
              </label>
              <select
                value={rucamInput.otherCausesExcludedLevel}
                onChange={e =>
                  setRucamInput({ ...rucamInput, otherCausesExcludedLevel: e.target.value as any })
                }
                className={FIELD_CLASS}
              >
                <option value="complete">Đã loại trừ đầy đủ (Nhóm 1 + Nhóm 2) (+2đ)</option>
                <option value="partial">Loại trừ một phần (+1đ)</option>
                <option value="none">Chưa khảo sát (0đ)</option>
              </select>
            </div>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-lg border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 space-y-1">
            <span className="font-bold text-slate-900 dark:text-slate-100 block">Kết luận nhân quả RUCAM:</span>
            <p className="leading-relaxed font-semibold text-slate-800 dark:text-slate-100">
              {rucamResult.categoryLabelVi}
            </p>
            <p className="text-[11px] text-teal-800 dark:text-teal-300 font-medium">{rucamResult.recommendation}</p>
          </div>
        </div>
      )}

      {/* 3. LƯU ĐỒ XỬ TRÍ ACG (6 CÂY QUYẾT ĐỊNH) */}
      {subTab === 'trees' && (
        <div className="bg-white dark:bg-[#111c2e] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-2xs p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <div className="flex items-center gap-2 flex-1 min-w-[200px]">
              <GitBranch className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
              <select
                value={selectedTreeId}
                onChange={e => handleSelectTree(e.target.value)}
                className={`${FIELD_CLASS} font-bold`}
              >
                {DECISION_TREES.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={handleResetToRoot}
              className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-bold transition flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Về gốc</span>
            </button>
          </div>

          <div className="p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 text-xs space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">{currentNode.label}</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 uppercase">
                {currentNode.category}
              </span>
            </div>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{currentNode.description}</p>

            {currentNode.immediateOrders && currentNode.immediateOrders.length > 0 && (
              <div className="bg-white dark:bg-[#111c2e] p-3 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1.5">
                <span className="font-bold text-teal-800 dark:text-teal-300 uppercase text-[10px] tracking-wide block">
                  Chỉ định xét nghiệm &amp; can thiệp ngay:
                </span>
                {currentNode.immediateOrders.map((ord, i) => (
                  <div key={i} className="flex items-start gap-1.5 text-slate-700 dark:text-slate-300 leading-relaxed">
                    <span className="text-teal-600 dark:text-teal-400 font-bold">•</span>
                    <span>{ord}</span>
                  </div>
                ))}
              </div>
            )}

            {currentNode.childrenIds && currentNode.childrenIds.length > 0 && (
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <span className="font-bold text-slate-800 dark:text-slate-200 text-[11px] block">
                  Chọn nhánh diễn tiến tiếp theo:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {currentNode.childrenIds.map(childId => {
                    const childNode = currentTree.nodes[childId];
                    if (!childNode) return null;
                    return (
                      <button
                        key={childId}
                        type="button"
                        onClick={() => handleSelectNode(childId)}
                        className="p-2.5 text-left bg-white dark:bg-[#111c2e] hover:bg-teal-50 dark:hover:bg-teal-950/40 border border-slate-200 dark:border-slate-700 hover:border-teal-400 dark:hover:border-teal-600 rounded-lg transition flex items-center justify-between gap-2 group cursor-pointer"
                      >
                        <span className="font-semibold text-slate-800 dark:text-slate-100 group-hover:text-teal-800 dark:group-hover:text-teal-300">
                          {childNode.label}
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-teal-600 dark:group-hover:text-teal-400 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. AN TOÀN STATIN & NGUY CƠ TÁI HOẠT HBV */}
      {subTab === 'safety' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-4 bg-white dark:bg-[#111c2e] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-2.5">
            <span className="font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
              <span>An Toàn Statin Khi Men Gan Tăng (BSG 2018)</span>
            </span>
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/35 rounded-lg border border-emerald-200 dark:border-emerald-800/80 text-emerald-950 dark:text-emerald-100 space-y-1">
              <span className="font-bold block">ALT/AST &lt; 3× ULN:</span>
              <p className="leading-relaxed text-slate-700 dark:text-slate-300">
                Hoàn toàn an toàn để khởi đầu hoặc tiếp tục điều trị Statin. Không tự ý ngưng thuốc làm tăng biến cố tim mạch.
              </p>
            </div>
            <div className="p-3 bg-amber-50 dark:bg-amber-950/35 rounded-lg border border-amber-200 dark:border-amber-800/80 text-amber-950 dark:text-amber-100 space-y-1">
              <span className="font-bold block">ALT/AST 3 – 5× ULN:</span>
              <p className="leading-relaxed text-slate-700 dark:text-slate-300">
                Kiểm tra lại sau 2 tuần. Nếu vẫn cao, giảm liều Statin hoặc tạm ngưng và khảo sát nguyên nhân khác.
              </p>
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-[#111c2e] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-2.5">
            <span className="font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>Nguy Cơ Tái Hoạt HBV (EASL / AASLD)</span>
            </span>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-4 text-slate-700 dark:text-slate-200">
                <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hbsAgStatus}
                    onChange={e => setHbsAgStatus(e.target.checked)}
                    className="w-4 h-4 accent-teal-600 rounded"
                  />
                  <span>HBsAg (+)</span>
                </label>
                <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={antiHbcStatus}
                    onChange={e => setAntiHbcStatus(e.target.checked)}
                    className="w-4 h-4 accent-teal-600 rounded"
                  />
                  <span>Anti-HBc (+)</span>
                </label>
              </div>

              <select
                value={chemoCategory}
                onChange={e => setChemoCategory(e.target.value as any)}
                className={FIELD_CLASS}
              >
                <option value="anti_cd20_rituximab">Kháng thể Anti-CD20 (Rituximab, Ofatumumab)</option>
                <option value="high_dose_corticoid">Corticosteroid liều cao (&gt; 20mg Prednisone &gt; 4 tuần)</option>
                <option value="anthracycline_chemo">Hóa trị Anthracycline (Doxorubicin, Epirubicin)</option>
                <option value="anti_tnf_biologic">Thuốc ức chế TNF sinh học (Infliximab, Adalimumab)</option>
              </select>
            </div>

            <div
              className={`p-3 rounded-lg border text-xs space-y-1 ${
                hbvReactivation.riskLevel === 'high'
                  ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800/80 text-rose-950 dark:text-rose-100'
                  : 'bg-amber-50 dark:bg-amber-950/35 border-amber-300 dark:border-amber-800/80 text-amber-950 dark:text-amber-100'
              }`}
            >
              <div className="font-bold">
                Phân tầng: {HBV_RISK_VI[hbvReactivation.riskLevel || 'low'] || 'NGUY CƠ THẤP'} (
                {hbvReactivation.riskPercentDescription})
              </div>
              <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed">
                {hbvReactivation.durationInstruction}
              </p>
              <p className="text-[11px] font-semibold text-teal-800 dark:text-teal-300">
                Thuốc dự phòng: {hbvReactivation.recommendedAgent}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
