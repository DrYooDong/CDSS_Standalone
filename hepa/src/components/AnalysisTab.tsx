/**
 * HepaCDSS Analysis Tab Component (Streamlined & Consolidated)
 * Tích hợp Phân tích tổn thương tế bào gan, Tỷ số sinh hóa và Động học men gan (Kinetics).
 */

import React, { useState } from 'react';
import { HepaAnalysisResult, TimePointLab } from '../types';
import { HepaKineticsEngine } from '../engine/kinetics';
import {
  AlertTriangle,
  CheckCircle2,
  FileCheck2,
  Stethoscope,
  Info,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  Clock,
  Calendar,
  Plus,
  Trash2,
  Zap,
  Activity,
} from 'lucide-react';

interface AnalysisTabProps {
  result: HepaAnalysisResult;
  currentLab: {
    alt: number;
    ast: number;
    alp?: number;
    ggt?: number;
    totalBilirubin: number;
    inr?: number;
  };
  onNavigateToScores: () => void;
  onNavigateToProtocols: () => void;
}

const SEVERITY_LABEL_VI: Record<string, string> = {
  normal: 'BÌNH THƯỜNG',
  mild: 'TĂNG NHẸ',
  moderate: 'TRUNG BÌNH',
  severe: 'TĂNG NẶNG',
  massive: 'KHỔNG LỒ',
};

const LIKELIHOOD_LABEL_VI: Record<string, string> = {
  very_high: 'Rất cao',
  high: 'Cao',
  moderate: 'Trung bình',
  low: 'Thấp',
};

const FIB4_RISK_VI: Record<string, string> = {
  low: 'Thấp',
  indeterminate: 'Trung gian',
  intermediate: 'Trung gian',
  high: 'Cao',
};

export const AnalysisTab: React.FC<AnalysisTabProps> = ({
  result,
  currentLab,
  onNavigateToScores,
  onNavigateToProtocols,
}) => {
  const [subView, setSubView] = useState<'pattern' | 'kinetics'>('pattern');

  const [points, setPoints] = useState<TimePointLab[]>([
    {
      id: 'd0',
      dayLabel: 'D0 (Vào viện)',
      timestamp: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
      alt: Math.max(Math.round(currentLab.alt * 1.8), 120),
      ast: Math.max(Math.round(currentLab.ast * 2.1), 150),
      alp: currentLab.alp,
      totalBilirubin: Math.max(Math.round(currentLab.totalBilirubin * 0.8), 20),
      inr: currentLab.inr ? Number((currentLab.inr * 1.2).toFixed(1)) : 1.3,
    },
    {
      id: 'd1',
      dayLabel: 'D1 (24 giờ)',
      timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
      alt: Math.max(Math.round(currentLab.alt * 1.3), 90),
      ast: Math.max(Math.round(currentLab.ast * 1.4), 100),
      alp: currentLab.alp,
      totalBilirubin: currentLab.totalBilirubin,
      inr: currentLab.inr ?? 1.1,
    },
    {
      id: 'd2',
      dayLabel: 'D2 (Hiện tại)',
      timestamp: new Date().toISOString(),
      alt: currentLab.alt,
      ast: currentLab.ast,
      alp: currentLab.alp,
      totalBilirubin: currentLab.totalBilirubin,
      inr: currentLab.inr,
    },
  ]);

  const [newLabel, setNewLabel] = useState('');
  const [newAlt, setNewAlt] = useState('');
  const [newAst, setNewAst] = useState('');
  const [newBili, setNewBili] = useState('');
  const [newInr, setNewInr] = useState('');

  const kineticsAnalysis = HepaKineticsEngine.analyzeKinetics(points);

  const handleAddPoint = () => {
    if (!newLabel || !newAlt || !newAst) return;
    const newPoint: TimePointLab = {
      id: `pt-${Date.now()}`,
      dayLabel: newLabel,
      timestamp: new Date().toISOString(),
      alt: Number(newAlt) || 0,
      ast: Number(newAst) || 0,
      totalBilirubin: Number(newBili) || 15,
      inr: newInr ? Number(newInr) : undefined,
    };
    setPoints(prev => [...prev, newPoint]);
    setNewLabel('');
    setNewAlt('');
    setNewAst('');
    setNewBili('');
    setNewInr('');
  };

  const handleRemovePoint = (id: string) => {
    if (points.length <= 2) return;
    setPoints(points.filter(p => p.id !== id));
  };

  const loadScenario = (type: 'shock' | 'failure' | 'biliary') => {
    if (type === 'shock') {
      setPoints([
        { id: '1', dayLabel: 'D0 (Vào viện sau sốc)', timestamp: '2026-10-20T08:00:00Z', alt: 8200, ast: 12500, alp: 130, totalBilirubin: 38, inr: 2.1 },
        { id: '2', dayLabel: 'D1 (24h sau bù dịch)', timestamp: '2026-10-21T08:00:00Z', alt: 3600, ast: 4100, alp: 135, totalBilirubin: 35, inr: 1.6 },
        { id: '3', dayLabel: 'D2 (48h phục hồi)', timestamp: '2026-10-22T08:00:00Z', alt: 1400, ast: 1200, alp: 125, totalBilirubin: 28, inr: 1.2 },
      ]);
    } else if (type === 'failure') {
      setPoints([
        { id: '1', dayLabel: 'D0 (Khởi phát nặng)', timestamp: '2026-10-20T08:00:00Z', alt: 5600, ast: 4800, alp: 120, totalBilirubin: 45, inr: 1.3 },
        { id: '2', dayLabel: 'D2 (Men tụt, Bili vọt)', timestamp: '2026-10-22T08:00:00Z', alt: 1200, ast: 950, alp: 140, totalBilirubin: 145, inr: 2.9 },
      ]);
    } else if (type === 'biliary') {
      setPoints([
        { id: '1', dayLabel: 'D0 (Sỏi kẹt OMC sớm)', timestamp: '2026-10-20T08:00:00Z', alt: 680, ast: 590, alp: 180, totalBilirubin: 40, inr: 1.0 },
        { id: '2', dayLabel: 'D2 (Ứ mật tăng ưu thế)', timestamp: '2026-10-22T08:00:00Z', alt: 140, ast: 110, alp: 520, totalBilirubin: 120, inr: 1.1 },
      ]);
    }
  };

  const getPatternBadge = (pattern: string) => {
    switch (pattern) {
      case 'hepatocellular':
        return {
          label: 'Tế bào gan',
          color: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/80',
        };
      case 'cholestatic':
        return {
          label: 'Ứ mật',
          color: 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/80',
        };
      case 'mixed':
        return {
          label: 'Hỗn hợp',
          color: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/80',
        };
      case 'isolated_hyperbilirubinemia':
        return {
          label: 'Tăng Bili đơn độc',
          color: 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800/80',
        };
      default:
        return {
          label: 'Bình thường',
          color: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/80',
        };
    }
  };

  const getTierBanner = (tier: string) => {
    if (tier === 'emergency_transplant') {
      return {
        bg: 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800/80 text-rose-950 dark:text-rose-100',
        badge: 'bg-rose-600 text-white',
        tag: 'CẤP CỨU GAN MẬT',
        icon: <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />,
        title: 'CẤP CỨU HỒI SỨC GAN MẬT / XEM XÉT GHÉP GAN',
        desc: 'Bệnh nhân có dấu hiệu suy gan cấp (ALF), tổn thương khổng lồ hoặc dương tính Định luật Hy.',
      };
    }
    if (tier === 'specialist') {
      return {
        bg: 'bg-amber-50 dark:bg-amber-950/35 border-amber-300 dark:border-amber-800/80 text-amber-950 dark:text-amber-100',
        badge: 'bg-amber-600 text-white',
        tag: 'CHUYÊN KHOA',
        icon: <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />,
        title: 'CHUYỂN TUYẾN CHUYÊN KHOA TIÊU HÓA – GAN MẬT',
        desc: 'Tổn thương gan mức vừa-nặng, hội chứng ứ mật hoặc xơ gan tiến triển cần can thiệp chuyên sâu.',
      };
    }
    return {
      bg: 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-800/80 text-emerald-950 dark:text-emerald-100',
      badge: 'bg-emerald-600 text-white',
      tag: 'TUYẾN CƠ SỞ',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />,
      title: 'QUẢN LÝ & THEO DÕI TẠI TUYẾN CƠ SỞ / NGOẠI TRÚ',
      desc: 'Bất thường nhẹ hoặc nguy cơ xơ hóa thấp. Kiểm soát chuyển hóa, lối sống và hẹn tái khám.',
    };
  };

  const tierInfo = getTierBanner(result.referralTier);
  const patternInfo = getPatternBadge(result.pattern);

  return (
    <div className="space-y-4">
      {/* 1. BANNER PHÂN TẦNG NGUY CƠ */}
      <div className={`p-3.5 rounded-xl border ${tierInfo.bg} shadow-2xs flex items-start gap-3 transition-colors`}>
        {tierInfo.icon}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded tracking-wide whitespace-nowrap ${tierInfo.badge}`}>
              {tierInfo.tag}
            </span>
            <h3 className="text-xs sm:text-[13px] font-bold leading-snug">{tierInfo.title}</h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{tierInfo.desc}</p>
        </div>
      </div>

      {/* 2. CẢNH BÁO RED FLAGS (NẾU CÓ) */}
      {result.redFlags.length > 0 && (
        <div className="space-y-2">
          {result.redFlags.map(rf => (
            <div
              key={rf.id}
              className={`p-3 rounded-xl border shadow-2xs flex items-start gap-2.5 transition-colors ${
                rf.severity === 'emergency'
                  ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800/80 text-rose-950 dark:text-rose-100'
                  : 'bg-amber-50 dark:bg-amber-950/35 border-amber-300 dark:border-amber-800/80 text-amber-950 dark:text-amber-100'
              }`}
            >
              <AlertTriangle
                className={`w-4 h-4 shrink-0 mt-0.5 ${
                  rf.severity === 'emergency'
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              />
              <div className="text-xs space-y-1 min-w-0">
                <span className="font-bold uppercase tracking-wide block">{rf.title}</span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{rf.description}</p>
                <div
                  className={`text-[11px] font-bold ${
                    rf.severity === 'emergency'
                      ? 'text-rose-800 dark:text-rose-300'
                      : 'text-amber-900 dark:text-amber-300'
                  }`}
                >
                  <span className="underline">Xử trí:</span> {rf.immediateAction}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. 4 CHỈ SỐ CỐT LÕI (HIGH-DENSITY KPI GRID) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {/* Chỉ số R */}
        <div className="bg-white dark:bg-[#111c2e] p-3 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
            Chỉ số R
          </span>
          <div className="flex flex-wrap items-baseline gap-1.5 mt-1">
            <span className="text-2xl font-extrabold font-mono text-slate-900 dark:text-slate-100">
              {result.rRatio}
            </span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border whitespace-nowrap ${patternInfo.color}`}>
              {patternInfo.label}
            </span>
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-1">
            {result.rRatio >= 5 ? 'R ≥ 5 (Tế bào)' : result.rRatio <= 2 ? 'R ≤ 2 (Ứ mật)' : '2 < R < 5 (Hỗn hợp)'}
          </span>
        </div>

        {/* De Ritis */}
        <div className="bg-white dark:bg-[#111c2e] p-3 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
            De Ritis (AST/ALT)
          </span>
          <div className="flex flex-wrap items-baseline gap-1.5 mt-1">
            <span className="text-2xl font-extrabold font-mono text-slate-900 dark:text-slate-100">
              {result.deRitisRatio}
            </span>
            <span
              className={`text-[10px] font-bold px-1.5 py-0.5 rounded whitespace-nowrap ${
                result.deRitisRatio >= 2.0
                  ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                  : result.deRitisRatio > 1.0
                  ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                  : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
              }`}
            >
              {result.deRitisRatio >= 2.0 ? 'Gợi ý rượu' : result.deRitisRatio > 1.0 ? 'Nghi xơ gan' : '< 1.0'}
            </span>
          </div>
          <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 block mt-1">
            AST {currentLab.ast} / ALT {currentLab.alt}
          </span>
        </div>

        {/* Mức độ tăng men */}
        <div className="bg-white dark:bg-[#111c2e] p-3 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
            Mức Độ Tăng Men
          </span>
          <div className="flex items-center mt-1.5">
            <span
              className={`text-[11px] px-2 py-0.5 rounded font-extrabold tracking-wide whitespace-nowrap ${
                result.severity === 'massive'
                  ? 'bg-purple-700 text-white'
                  : result.severity === 'severe'
                  ? 'bg-rose-600 text-white'
                  : result.severity === 'moderate'
                  ? 'bg-amber-500 text-white'
                  : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
              }`}
            >
              {SEVERITY_LABEL_VI[result.severity] || result.severity.toUpperCase()}
            </span>
          </div>
          <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 block mt-1.5">
            ALT {result.altMultiples}× · AST {result.astMultiples}×
          </span>
        </div>

        {/* Chức năng tổng hợp & Xơ hóa */}
        <div className="bg-white dark:bg-[#111c2e] p-3 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
            Xơ Hóa &amp; Tổng Hợp
          </span>
          <div className="flex flex-wrap items-baseline gap-1.5 mt-1">
            <span className="text-xl font-extrabold font-mono text-teal-700 dark:text-teal-400">
              {result.fib4?.score ?? `${result.normalizedValues.totalBilirubinMgDl}`}
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold whitespace-nowrap">
              {result.fib4
                ? `FIB-4 (${FIB4_RISK_VI[result.fib4.riskCategory] || result.fib4.riskCategory})`
                : 'mg/dL Bili'}
            </span>
          </div>
          <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 block mt-1 truncate">
            INR {currentLab.inr ?? '—'} · Alb {result.normalizedValues.albuminGDl ?? '—'} g/dL
          </span>
        </div>
      </div>

      {/* 4. CHUYỂN ĐỔI CHẾ ĐỘ XEM: TỔN THƯƠNG vs ĐỘNG HỌC */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2.5">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 text-xs overflow-x-auto scrollbar-none max-w-full">
          <button
            type="button"
            onClick={() => setSubView('pattern')}
            className={`px-3 py-1.5 rounded-md font-bold transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              subView === 'pattern'
                ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5 shrink-0" />
            <span>Tiếp Cận Tổn Thương &amp; Chẩn Đoán</span>
          </button>

          <button
            type="button"
            onClick={() => setSubView('kinetics')}
            className={`px-3 py-1.5 rounded-md font-bold transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              subView === 'kinetics'
                ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>Động Học Men Gan (Kinetics)</span>
          </button>
        </div>

        <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium hidden sm:inline whitespace-nowrap">
          {subView === 'pattern' ? 'ACG 2024 & WHO' : 'Theo dõi chuỗi D0 – D2'}
        </span>
      </div>

      {/* SUB-VIEW 1: TIẾP CẬN TỔN THƯƠNG */}
      {subView === 'pattern' && (
        <div className="space-y-4">
          {/* Nhận định sinh hóa */}
          <div className="bg-slate-50 dark:bg-[#111c2e] p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 uppercase tracking-wide">
              <Info className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
              <span>Tóm Tắt Sinh Lý Bệnh &amp; Tỷ Số</span>
            </h4>
            <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1.5 leading-relaxed">
              <p>• <strong className="text-slate-900 dark:text-slate-100">Kiểu tổn thương:</strong> {result.patternDescription}</p>
              <p>• <strong className="text-slate-900 dark:text-slate-100">Động học De Ritis:</strong> {result.deRitisInterpretation}</p>
              {result.astLdhInterpretation && (
                <p className="text-rose-800 dark:text-rose-300 font-semibold">
                  • <strong>AST/LDH:</strong> {result.astLdhInterpretation}
                </p>
              )}
              {result.wilsonRatioAlpBili && (
                <p>
                  • <strong className="text-slate-900 dark:text-slate-100">ALP/Bilirubin:</strong> {result.wilsonRatioAlpBili} (Bình thường &gt; 4.0)
                </p>
              )}
              <p>
                • <strong className="text-slate-900 dark:text-slate-100">Bilirubin toàn phần:</strong>{' '}
                <span className="font-mono font-semibold">{result.normalizedValues.totalBilirubinMgDl} mg/dL</span> (
                <span className="font-mono">{result.normalizedValues.totalBilirubinUmolL} µmol/L</span>).
                {result.conjugatedPercent !== undefined && ` Trực tiếp: ${result.conjugatedPercent}%.`}
              </p>
            </div>
          </div>

          {/* Chẩn đoán phân biệt */}
          <div className="bg-white dark:bg-[#111c2e] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-2xs p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <Stethoscope className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wide truncate">
                  Chẩn Đoán Phân Biệt Theo Xác Suất Lâm Sàng
                </h3>
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold whitespace-nowrap">
                {result.differentialDiagnoses.length} bệnh cảnh
              </span>
            </div>

            {result.differentialDiagnoses.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 italic py-3 text-center">
                Các chỉ số sinh hóa gan hiện nằm trong khoảng bình thường hoặc biến thiên tối thiểu.
              </p>
            ) : (
              <div className="space-y-2.5">
                {result.differentialDiagnoses.map((diff, index) => {
                  const isVeryHigh = diff.likelihood === 'very_high';
                  const isHigh = diff.likelihood === 'high';
                  return (
                    <div
                      key={index}
                      className={`p-3 rounded-lg border transition text-xs ${
                        isVeryHigh
                          ? 'bg-teal-50/60 dark:bg-teal-950/30 border-teal-300 dark:border-teal-800/80'
                          : isHigh
                          ? 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700/80'
                          : 'bg-white dark:bg-slate-900/30 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center text-[10px] font-bold shrink-0">
                            {index + 1}
                          </span>
                          <h4 className="font-bold text-slate-900 dark:text-slate-100">{diff.disease}</h4>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded whitespace-nowrap shrink-0 ${
                            isVeryHigh
                              ? 'bg-teal-600 text-white'
                              : isHigh
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {LIKELIHOOD_LABEL_VI[diff.likelihood] || diff.likelihood}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">{diff.clues}</p>
                      <div className="mt-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/60 flex items-start gap-1.5 text-teal-900 dark:text-teal-300 font-medium">
                        <FileCheck2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-slate-800 dark:text-slate-100">Xét nghiệm kế tiếp:</strong>{' '}
                          {diff.confirmingTests}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Lộ trình can thiệp ACG & WHO */}
          <div className="bg-white dark:bg-[#111c2e] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-2xs p-4 space-y-2.5">
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 uppercase tracking-wide border-b border-slate-100 dark:border-slate-800 pb-2">
              <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
              <span>Khuyến Cáo Lộ Trình Can Thiệp (ACG &amp; WHO)</span>
            </h3>
            <div className="space-y-2">
              {result.stepByStepRecommendations.map((rec, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 p-2.5 bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 rounded-lg text-xs text-slate-800 dark:text-slate-200"
                >
                  <span className="w-4 h-4 rounded-full bg-teal-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <p className="leading-relaxed">{rec}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 2: ĐỘNG HỌC MEN GAN (KINETICS) */}
      {subView === 'kinetics' && (
        <div className="space-y-4">
          {/* Nạp mẫu nhanh */}
          <div className="bg-slate-50 dark:bg-[#111c2e] p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
              <span className="font-bold text-slate-800 dark:text-slate-100">Kịch bản động học điển hình:</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => loadScenario('shock')}
                className="px-2.5 py-1 rounded-md bg-teal-100 dark:bg-teal-950/60 hover:bg-teal-200 dark:hover:bg-teal-900/70 text-teal-900 dark:text-teal-200 border border-teal-200/80 dark:border-teal-800 font-semibold transition text-[11px] whitespace-nowrap cursor-pointer"
              >
                Gan sốc (-50%)
              </button>
              <button
                type="button"
                onClick={() => loadScenario('failure')}
                className="px-2.5 py-1 rounded-md bg-rose-100 dark:bg-rose-950/60 hover:bg-rose-200 dark:hover:bg-rose-900/70 text-rose-900 dark:text-rose-200 border border-rose-200/80 dark:border-rose-800 font-semibold transition text-[11px] whitespace-nowrap cursor-pointer"
              >
                Phân ly suy gan
              </button>
              <button
                type="button"
                onClick={() => loadScenario('biliary')}
                className="px-2.5 py-1 rounded-md bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 dark:hover:bg-amber-900/70 text-amber-900 dark:text-amber-200 border border-amber-200/80 dark:border-amber-800 font-semibold transition text-[11px] whitespace-nowrap cursor-pointer"
              >
                Sỏi OMC kẹt
              </button>
            </div>
          </div>

          {/* Kết luận nhận diện động học */}
          {kineticsAnalysis && (
            <div
              className={`p-3.5 rounded-xl border shadow-2xs space-y-1 transition-colors ${
                kineticsAnalysis.isDissociationAlert
                  ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800/80 text-rose-950 dark:text-rose-100'
                  : kineticsAnalysis.pattern === 'rapid_halving_ischemic'
                  ? 'bg-teal-50 dark:bg-teal-950/35 border-teal-300 dark:border-teal-800/80 text-teal-950 dark:text-teal-100'
                  : 'bg-indigo-50 dark:bg-indigo-950/35 border-indigo-300 dark:border-indigo-800/80 text-indigo-950 dark:text-indigo-100'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {kineticsAnalysis.isDissociationAlert ? (
                  <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                ) : (
                  <Activity className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                )}
                <div className="text-xs space-y-1">
                  <h4 className="font-bold uppercase tracking-wide">{kineticsAnalysis.title}</h4>
                  <p className="font-semibold text-slate-800 dark:text-slate-100">{kineticsAnalysis.summary}</p>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {kineticsAnalysis.clinicalImplication}
                  </p>
                  {kineticsAnalysis.estimatedAltHalfLifeHours && (
                    <div className="text-[11px] font-semibold text-teal-800 dark:text-teal-300 pt-1 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        Thời gian bán hủy t½ của ALT ước tính: ~{kineticsAnalysis.estimatedAltHalfLifeHours} giờ (Bình thường ~47h).
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Bảng chuỗi số liệu */}
          <div className="bg-white dark:bg-[#111c2e] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-2xs overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>Chuỗi Mốc Xét Nghiệm ({points.length} mốc)</span>
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-bold">
                    <th className="py-2 px-3">Mốc</th>
                    <th className="py-2 px-2.5">ALT</th>
                    <th className="py-2 px-2.5">AST</th>
                    <th className="py-2 px-2.5">De Ritis</th>
                    <th className="py-2 px-2.5">ALP</th>
                    <th className="py-2 px-2.5">Bilirubin TP</th>
                    <th className="py-2 px-2.5">INR</th>
                    <th className="py-2 px-2 text-center">Xóa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-medium">
                  {points.map(pt => {
                    const deRitis = Number((pt.ast / (pt.alt || 1)).toFixed(2));
                    return (
                      <tr key={pt.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                        <td className="py-2 px-3 font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">{pt.dayLabel}</td>
                        <td className="py-2 px-2.5 font-mono font-bold text-rose-600 dark:text-rose-400">{pt.alt}</td>
                        <td className="py-2 px-2.5 font-mono font-bold text-amber-600 dark:text-amber-400">{pt.ast}</td>
                        <td className="py-2 px-2.5 font-mono font-bold">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] ${
                              deRitis >= 2
                                ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            {deRitis}
                          </span>
                        </td>
                        <td className="py-2 px-2.5 font-mono text-teal-700 dark:text-teal-400">{pt.alp ?? '—'}</td>
                        <td className="py-2 px-2.5 font-mono font-bold text-slate-800 dark:text-slate-100">{pt.totalBilirubin}</td>
                        <td className="py-2 px-2.5 font-mono font-bold text-indigo-700 dark:text-indigo-300">{pt.inr ?? '—'}</td>
                        <td className="py-2 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemovePoint(pt.id)}
                            disabled={points.length <= 2}
                            className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 disabled:opacity-30 disabled:cursor-not-allowed p-1 cursor-pointer"
                            title="Xóa mốc"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Form thêm mốc mới */}
            <div className="p-3 bg-slate-50/80 dark:bg-slate-900/60 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2">
              <input
                type="text"
                placeholder="vd: D3 (72h)"
                value={newLabel}
                onChange={e => setNewLabel(e.target.value)}
                className="px-2.5 py-1.5 text-xs font-medium border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 w-28 focus:ring-2 focus:ring-teal-500/40 focus:outline-none"
              />
              <input
                type="number"
                placeholder="ALT"
                value={newAlt}
                onChange={e => setNewAlt(e.target.value)}
                className="px-2.5 py-1.5 text-xs font-bold font-mono border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 w-20 focus:ring-2 focus:ring-teal-500/40 focus:outline-none"
              />
              <input
                type="number"
                placeholder="AST"
                value={newAst}
                onChange={e => setNewAst(e.target.value)}
                className="px-2.5 py-1.5 text-xs font-bold font-mono border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 w-20 focus:ring-2 focus:ring-teal-500/40 focus:outline-none"
              />
              <input
                type="number"
                placeholder="Bili (µmol)"
                value={newBili}
                onChange={e => setNewBili(e.target.value)}
                className="px-2.5 py-1.5 text-xs font-semibold font-mono border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 w-24 focus:ring-2 focus:ring-teal-500/40 focus:outline-none"
              />
              <input
                type="number"
                step="0.1"
                placeholder="INR"
                value={newInr}
                onChange={e => setNewInr(e.target.value)}
                className="px-2.5 py-1.5 text-xs font-semibold font-mono border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 w-16 focus:ring-2 focus:ring-teal-500/40 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddPoint}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition shadow-2xs whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm Mốc</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. NÚT CHUYỂN NHANH */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
        <button
          type="button"
          onClick={onNavigateToScores}
          className="p-3 bg-indigo-50/80 dark:bg-indigo-950/35 hover:bg-indigo-100/80 dark:hover:bg-indigo-950/55 border border-indigo-200 dark:border-indigo-800/80 rounded-xl flex items-center justify-between gap-2 text-indigo-900 dark:text-indigo-200 transition text-xs font-bold cursor-pointer"
        >
          <div className="flex items-center gap-2 min-w-0">
            <TrendingUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span className="truncate">Thang Điểm Tiên Lượng (Child-Pugh, MELD, FIB-4)</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={onNavigateToProtocols}
          className="p-3 bg-rose-50/80 dark:bg-rose-950/35 hover:bg-rose-100/80 dark:hover:bg-rose-950/55 border border-rose-200 dark:border-rose-800/80 rounded-xl flex items-center justify-between gap-2 text-rose-900 dark:text-rose-200 transition text-xs font-bold cursor-pointer"
        >
          <div className="flex items-center gap-2 min-w-0">
            <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            <span className="truncate">DILI &amp; Phác Đồ Xử Trí (Thuốc Lao &amp; RUCAM)</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
        </button>
      </div>
    </div>
  );
};
