/**
 * HepaCDSS Scores Tab Component (Streamlined & Professional)
 * Bảng tổng hợp thang điểm tiên lượng & phân tầng nguy cơ y khoa:
 * Child-Pugh, MELD/MELD-Na/MELD 3.0, FIB-4, APRI, NFS, Maddrey DF, Lille Model, King's College & Rumack-Matthew.
 */

import React, { useState } from 'react';
import { HepaAnalysisResult, HepaInputData } from '../types';
import {
  TrendingUp,
  AlertCircle,
  Pill,
  Award,
  Heart,
  Droplets,
  FileText,
} from 'lucide-react';

interface ScoresTabProps {
  result: HepaAnalysisResult;
  input: HepaInputData;
}

const FIB4_RISK_LABEL_VI: Record<string, string> = {
  low: 'NGUY CƠ THẤP',
  indeterminate: 'NGUY CƠ TRUNG GIAN',
  intermediate: 'NGUY CƠ TRUNG GIAN',
  high: 'NGUY CƠ CAO',
};

export const ScoresTab: React.FC<ScoresTabProps> = ({ result }) => {
  const { childPugh, meld, maddrey, lille, kingsCollege, rumackMatthew, fib4, apri, nfs } = result;
  const [filterCategory, setFilterCategory] = useState<'all' | 'cirrhosis' | 'fibrosis' | 'acute'>('all');

  const showCirrhosis = filterCategory === 'all' || filterCategory === 'cirrhosis';
  const showFibrosis = filterCategory === 'all' || filterCategory === 'fibrosis';
  const showAcute = filterCategory === 'all' || filterCategory === 'acute';

  return (
    <div className="space-y-4">
      {/* THANH LỌC PHÂN LOẠI THANG ĐIỂM */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2.5">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 text-xs overflow-x-auto scrollbar-none max-w-full">
          {[
            { id: 'all', label: 'Tất Cả' },
            { id: 'cirrhosis', label: 'Xơ Gan & Tử Vong' },
            { id: 'fibrosis', label: 'Xơ Hóa Sớm (FIB-4)' },
            { id: 'acute', label: 'Cấp Cứu & Rượu' },
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterCategory(tab.id as any)}
              className={`px-2.5 py-1 rounded-md font-bold transition whitespace-nowrap cursor-pointer ${
                filterCategory === tab.id
                  ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium hidden sm:inline whitespace-nowrap">
          EASL 2024 / ACG / AASLD
        </span>
      </div>

      {/* 1. XƠ GAN: CHILD-TURCOTTE-PUGH (CTP) */}
      {showCirrhosis && (
        <div className="bg-white dark:bg-[#111c2e] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-2xs p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                Child-Turcotte-Pugh (CTP) — Tiên Lượng Xơ Gan
              </h3>
            </div>
            {childPugh && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate-600 dark:text-slate-300 font-semibold">
                  {childPugh.score} điểm
                </span>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded text-white whitespace-nowrap ${
                    childPugh.grade === 'A'
                      ? 'bg-emerald-600'
                      : childPugh.grade === 'B'
                      ? 'bg-amber-600'
                      : 'bg-rose-600'
                  }`}
                >
                  HẠNG {childPugh.grade}
                </span>
              </div>
            )}
          </div>

          {childPugh ? (
            <div className="space-y-3">
              {/* Thành phần điểm */}
              <div className="grid grid-cols-5 gap-1.5 text-center text-xs">
                {[
                  { label: 'Bili', val: childPugh.breakdown.bilirubinPoints },
                  { label: 'Albumin', val: childPugh.breakdown.albuminPoints },
                  { label: 'INR', val: childPugh.breakdown.inrPoints },
                  { label: 'Cổ trướng', val: childPugh.breakdown.ascitesPoints },
                  { label: 'Não gan', val: childPugh.breakdown.encephalopathyPoints },
                ].map(item => (
                  <div
                    key={item.label}
                    className="p-2 bg-slate-50 dark:bg-slate-900/70 rounded-lg border border-slate-200/80 dark:border-slate-800"
                  >
                    <span className="text-slate-500 dark:text-slate-400 block text-[10px] uppercase font-bold truncate">
                      {item.label}
                    </span>
                    <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{item.val}đ</span>
                  </div>
                ))}
              </div>

              {/* Sống còn & Hiệu chỉnh thuốc */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 bg-indigo-50/70 dark:bg-indigo-950/35 rounded-lg border border-indigo-200/80 dark:border-indigo-800/70 space-y-1">
                  <span className="font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <span>Sống còn &amp; Phẫu thuật:</span>
                  </span>
                  <p className="text-slate-700 dark:text-slate-300">
                    Sống còn 1 năm: <strong className="font-mono">{childPugh.oneYearSurvivalPercent}%</strong> · 2 năm:{' '}
                    <strong className="font-mono">{childPugh.twoYearSurvivalPercent}%</strong>
                  </p>
                  <p className="text-rose-700 dark:text-rose-300 font-semibold">
                    Tử vong phẫu thuật bụng: {childPugh.surgicalMortalityRisk}
                  </p>
                </div>

                <div className="p-3 bg-amber-50/70 dark:bg-amber-950/35 rounded-lg border border-amber-200/80 dark:border-amber-800/70 space-y-1">
                  <span className="font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                    <Pill className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>Hiệu chỉnh Dược lâm sàng:</span>
                  </span>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{childPugh.drugDosingNote}</p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400 dark:text-slate-500 italic py-1">
              Cần nhập Albumin và INR để tính điểm Child-Pugh.
            </p>
          )}
        </div>
      )}

      {/* 2. MELD / MELD-NA / MELD 3.0 */}
      {showCirrhosis && (
        <div className="bg-white dark:bg-[#111c2e] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-2xs p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                MELD / MELD-Na / MELD 3.0 — Tử Vong 90 Ngày
              </h3>
            </div>
            {meld && (
              <span className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400 whitespace-nowrap">
                Tử vong 90 ngày: {meld.threeMonthMortalityPercent}%
              </span>
            )}
          </div>

          {meld ? (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="p-2.5 bg-slate-50 dark:bg-slate-900/70 rounded-lg border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase block">
                    MELD Gốc
                  </span>
                  <div className="text-xl font-extrabold font-mono text-slate-900 dark:text-slate-100 mt-0.5">
                    {meld.meldOriginal}
                  </div>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500">Bili + INR + Cr</span>
                </div>
                <div className="p-2.5 bg-teal-50/70 dark:bg-teal-950/35 rounded-lg border border-teal-200 dark:border-teal-800/70">
                  <span className="text-[10px] font-bold text-teal-800 dark:text-teal-300 uppercase block">
                    MELD-Na
                  </span>
                  <div className="text-xl font-extrabold font-mono text-teal-700 dark:text-teal-300 mt-0.5">
                    {meld.meldNa ?? '—'}
                  </div>
                  <span className="text-[10px] text-teal-700/80 dark:text-teal-400/80">Thêm Natri (Na⁺)</span>
                </div>
                <div className="p-2.5 bg-indigo-50/70 dark:bg-indigo-950/35 rounded-lg border border-indigo-200 dark:border-indigo-800/70">
                  <span className="text-[10px] font-bold text-indigo-800 dark:text-indigo-300 uppercase block">
                    MELD 3.0
                  </span>
                  <div className="text-xl font-extrabold font-mono text-indigo-700 dark:text-indigo-300 mt-0.5">
                    {meld.meld30 ?? '—'}
                  </div>
                  <span className="text-[10px] text-indigo-700/80 dark:text-indigo-400/80">Thêm Alb &amp; Giới</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-lg border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 space-y-2">
                <p className="leading-relaxed">{meld.interpretation}</p>
                {meld.transplantListingRecommended && (
                  <div className="p-2 bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 rounded-lg text-rose-900 dark:text-rose-200 font-bold flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                    <span>Đạt tiêu chuẩn xem xét danh sách chờ ghép gan (MELD ≥ 15)</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400 dark:text-slate-500 italic py-1">
              Cần nhập Creatinine máu (ở mục Xét nghiệm chuyên khoa) và INR để tính điểm MELD.
            </p>
          )}
        </div>
      )}

      {/* 3. XƠ HÓA KHÔNG XÂM LẤN: FIB-4, NFS & APRI */}
      {showFibrosis && (
        <div className="bg-white dark:bg-[#111c2e] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-2xs p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                Lượng Giá Xơ Hóa Gan: FIB-4, NFS &amp; APRI
              </h3>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold whitespace-nowrap">
              Tầm soát F3–F4
            </span>
          </div>

          {fib4 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
              {/* FIB-4 */}
              <div className="p-3 bg-teal-50/55 dark:bg-teal-950/30 rounded-lg border border-teal-200 dark:border-teal-800/70 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-teal-900 dark:text-teal-200">Điểm FIB-4</span>
                  <span className="text-lg font-extrabold font-mono text-teal-700 dark:text-teal-300">
                    {fib4.score}
                  </span>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded inline-block ${
                    fib4.riskCategory === 'low'
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                      : fib4.riskCategory === 'high'
                      ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                      : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                  }`}
                >
                  {FIB4_RISK_LABEL_VI[fib4.riskCategory] || fib4.riskCategory.toUpperCase()}
                </span>
                <p className="font-semibold text-slate-800 dark:text-slate-100 text-[11px]">{fib4.stageDescription}</p>
                <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed pt-1.5 border-t border-teal-200/70 dark:border-teal-800/60">
                  <strong>Xử trí:</strong> {fib4.recommendation}
                </p>
              </div>

              {/* NFS */}
              {nfs ? (
                <div className="p-3 bg-indigo-50/55 dark:bg-indigo-950/30 rounded-lg border border-indigo-200 dark:border-indigo-800/70 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-indigo-900 dark:text-indigo-200">Điểm NFS</span>
                    <span className="text-lg font-extrabold font-mono text-indigo-700 dark:text-indigo-300">
                      {nfs.score}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded inline-block bg-indigo-100 dark:bg-indigo-950/70 text-indigo-800 dark:text-indigo-300">
                    {nfs.stage}
                  </span>
                  <p className="font-semibold text-slate-800 dark:text-slate-100 text-[11px]">{nfs.stageDescription}</p>
                  <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed pt-1.5 border-t border-indigo-200/70 dark:border-indigo-800/60">
                    Phối hợp Tuổi, BMI, ĐTĐ, AST/ALT, TC, Albumin (BSG 2018).
                  </p>
                </div>
              ) : (
                <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-lg border border-slate-200 dark:border-slate-800 text-center text-slate-500 dark:text-slate-400 flex flex-col justify-center gap-1">
                  <span className="font-bold text-slate-700 dark:text-slate-200 text-xs">Điểm NFS</span>
                  <span className="text-[11px]">Cần nhập thêm BMI và Albumin.</span>
                </div>
              )}

              {/* APRI */}
              {apri && (
                <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 dark:text-slate-100">Chỉ số APRI</span>
                    <span className="text-lg font-extrabold font-mono text-slate-800 dark:text-slate-100">
                      {apri.score}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono block">
                    (AST / ULN) / TC × 100
                  </span>
                  <p className="font-semibold text-slate-800 dark:text-slate-100 text-[11px]">{apri.stageDescription}</p>
                  <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed pt-1.5 border-t border-slate-200 dark:border-slate-700/70">
                    {apri.recommendation}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-400 dark:text-slate-500 italic py-1">
              Cần nhập Tiểu cầu máu để tính toán FIB-4 và APRI.
            </p>
          )}
        </div>
      )}

      {/* 4. CẤP CỨU & VIÊM GAN RƯỢU: MADDREY DF, LILLE, PARACETAMOL */}
      {showAcute && (
        <div className="bg-white dark:bg-[#111c2e] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-2xs p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <Droplets className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                Viêm Gan Do Rượu (Maddrey DF &amp; Lille) &amp; Suy Gan Cấp
              </h3>
            </div>
            {maddrey && (
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded text-white whitespace-nowrap ${
                  maddrey.isSevere ? 'bg-rose-600' : 'bg-emerald-600'
                }`}
              >
                Maddrey DF = {maddrey.dfScore} ({maddrey.isSevere ? 'NẶNG: CORTICOID' : 'NHẸ/VỪA'})
              </span>
            )}
          </div>

          <div className="space-y-2.5 text-xs">
            {maddrey ? (
              <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-lg border border-slate-200 dark:border-slate-800">
                <span className="font-bold text-slate-800 dark:text-slate-100 block mb-1">
                  Chỉ định Corticosteroid:
                </span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{maddrey.clinicalRecommendation}</p>
              </div>
            ) : (
              <p className="text-xs text-slate-400 dark:text-slate-500 italic py-1">
                Chưa đủ dữ liệu tiêu thụ rượu hoặc INR để đánh giá Maddrey DF.
              </p>
            )}

            {lille && (
              <div
                className={`p-3 rounded-lg border ${
                  lille.isResponder
                    ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800/80 text-emerald-950 dark:text-emerald-100'
                    : 'bg-rose-50 dark:bg-rose-950/35 border-rose-200 dark:border-rose-800/80 text-rose-950 dark:text-rose-100'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span>Đáp ứng Ngày 7 (Lille Model): {lille.score}</span>
                  <span className="text-[10px] uppercase font-extrabold">
                    {lille.isResponder ? 'ĐÁP ỨNG TỐT' : 'KHÔNG ĐÁP ỨNG'}
                  </span>
                </div>
                <p className="text-[11px] mt-1 leading-relaxed text-slate-700 dark:text-slate-300">
                  {lille.recommendation}
                </p>
              </div>
            )}

            {(kingsCollege?.criteriaMet || rumackMatthew) && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800/80 rounded-lg space-y-2 text-rose-950 dark:text-rose-100">
                {kingsCollege?.criteriaMet && (
                  <div>
                    <span className="font-bold text-rose-900 dark:text-rose-200 block">
                      ĐẠT TIÊU CHUẨN GHÉP GAN KING&apos;S COLLEGE
                    </span>
                    <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed mt-0.5">
                      {kingsCollege.recommendation}
                    </p>
                  </div>
                )}
                {rumackMatthew && (
                  <div className="pt-1.5 border-t border-rose-200 dark:border-rose-800/60">
                    <span className="font-bold text-purple-900 dark:text-purple-200 block">
                      Ngộ độc Paracetamol ({rumackMatthew.toxicityRisk.toUpperCase()}) — Chỉ định truyền NAC 21h
                    </span>
                    <p className="text-[11px] text-slate-700 dark:text-slate-300 mt-0.5">
                      Nồng độ: <strong className="font-mono">{rumackMatthew.paracetamolLevelMcgMl} mcg/mL</strong> tại giờ{' '}
                      <strong className="font-mono">{rumackMatthew.hoursSinceIngestion}</strong>.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
