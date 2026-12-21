import React, { useState } from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Flame,
  Info,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { PatientProfile, RenalCalculations } from '../types';

interface SafetyAlertsCardProps {
  patient: PatientProfile;
  renal: RenalCalculations;
}

export const SafetyAlertsCard: React.FC<SafetyAlertsCardProps> = ({
  patient,
  renal
}) => {
  const [showGuidelines, setShowGuidelines] = useState(false);

  const riskFactors: { title: string; desc: string; highRisk?: boolean }[] = [];

  if (renal.bmi >= 30) {
    riskFactors.push({
      title: 'Béo phì (BMI ≥ 30)',
      desc: 'Vd không tăng tuyến tính theo cân nặng; nguy cơ tích lũy liều cao hơn.',
      highRisk: true
    });
  }

  if (patient.clinicalSetting === 'icu') {
    riskFactors.push({
      title: 'Bệnh nhân ICU',
      desc: 'CL giảm ~15.5% (Zhang 2024); huyết động và độ lọc cầu thận biến động.',
      highRisk: true
    });
  }

  if (renal.crcl < 50) {
    riskFactors.push({
      title: `Suy giảm thận (CrCl ${renal.crcl} mL/phút)`,
      desc: 'Kéo dài thời gian bán thải vancomycin, bắt buộc giám sát TDM.',
      highRisk: true
    });
  }

  if (patient.concomitantNephrotoxins && patient.concomitantNephrotoxins.length > 0) {
    patient.concomitantNephrotoxins.forEach((drug) => {
      let isHigh = false;
      let desc = 'Tăng gánh nặng lên cầu thận và ống thận.';
      if (drug.includes('Piperacillin/Tazobactam')) {
        isHigh = true;
        desc = 'Tăng tỷ lệ tổn thương thận cấp AKI so với phối hợp Cefepime/Meropenem.';
      } else if (drug.includes('Flucloxacillin')) {
        isHigh = true;
        desc = 'Thử nghiệm CAMERA2 ghi nhận tăng độc tính thận khi phối hợp kéo dài.';
      } else if (drug.includes('Aminoglycoside')) {
        isHigh = true;
        desc = 'Cộng hưởng độc tế bào biểu mô ống thận và hoại tử ống thận cấp.';
      }
      riskFactors.push({
        title: `Phối hợp: ${drug}`,
        desc,
        highRisk: isHigh
      });
    });
  }

  return (
    <div className="bg-white dark:bg-[#111c2e] rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-4 transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/60 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-3.5 h-3.5" />
          </div>
          <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 tracking-tight truncate">
            An toàn &amp; Kiểm soát Nguy cơ AKI
          </h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold tracking-tight whitespace-nowrap ${
            riskFactors.length > 0
              ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/70'
              : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/70'
          }`}>
            {riskFactors.length > 0 ? `${riskFactors.length} yếu tố nguy cơ` : 'Nguy cơ cơ bản'}
          </span>
          <button
            type="button"
            onClick={() => setShowGuidelines(!showGuidelines)}
            className="p-1 text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Xem tiêu chuẩn KDIGO & Ngưỡng độc tính"
            aria-label="Mở rộng tiêu chuẩn KDIGO"
          >
            {showGuidelines ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Identified Risk Factors */}
      {riskFactors.length > 0 ? (
        <div className="space-y-2 mb-2.5">
          {riskFactors.map((r, i) => (
            <div
              key={i}
              className={`p-2.5 rounded-xl border text-xs flex items-start gap-2 transition-colors ${
                r.highRisk
                  ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200/80 dark:border-rose-900/60 text-rose-950 dark:text-rose-100'
                  : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200/80 dark:border-amber-900/60 text-amber-950 dark:text-amber-100'
              }`}
            >
              <AlertTriangle className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                r.highRisk ? 'text-rose-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400'
              }`} />
              <div className="min-w-0 flex-1">
                <span className="font-semibold text-[11px] block">{r.title}</span>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug mt-0.5">{r.desc}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-2.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/60 text-[11px] text-emerald-900 dark:text-emerald-200 flex items-center gap-2 mb-2.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>Chưa ghi nhận yếu tố độc thận phối hợp. Theo dõi SCr định kỳ mỗi 48h.</span>
        </div>
      )}

      {/* Collapsible KDIGO & Threshold Strip */}
      {showGuidelines ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] mt-2 pt-2.5 border-t border-slate-100 dark:border-slate-800">
          <div className="p-2.5 bg-slate-50 dark:bg-[#0b1120] rounded-xl border border-slate-200/70 dark:border-slate-800">
            <strong className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1 mb-1">
              <Info className="w-3 h-3 text-teal-600 dark:text-teal-400 shrink-0" /> Tiêu chuẩn AKI (KDIGO):
            </strong>
            <p className="text-slate-600 dark:text-slate-300 leading-snug">
              SCr tăng <strong className="text-slate-900 dark:text-slate-100">≥ 0.3 mg/dL</strong> (≥ 26.5 µmol/L) trong 48h, hoặc tăng <strong className="text-slate-900 dark:text-slate-100">≥ 50%</strong> so với nền trong 7 ngày.
            </p>
          </div>

          <div className="p-2.5 bg-slate-50 dark:bg-[#0b1120] rounded-xl border border-slate-200/70 dark:border-slate-800">
            <strong className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1 mb-1">
              <Flame className="w-3 h-3 text-rose-500 dark:text-rose-400 shrink-0" /> Ngưỡng độc tính:
            </strong>
            <p className="text-slate-600 dark:text-slate-300 leading-snug">
              Nguy cơ AKI tăng gấp 3–4 lần khi <strong className="text-slate-900 dark:text-slate-100">AUC24 &gt; 600 – 800 mg·h/L</strong> hoặc nồng độ đáy <strong className="text-slate-900 dark:text-slate-100">Trough &gt; 15 – 20 mg/L</strong>.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
          <span className="truncate">Tiêu chuẩn KDIGO: SCr tăng ≥ 0.3 mg/dL hoặc ≥ 50%</span>
          <button
            type="button"
            onClick={() => setShowGuidelines(true)}
            className="text-teal-700 dark:text-teal-400 font-semibold hover:underline shrink-0 cursor-pointer"
          >
            Chi tiết &rarr;
          </button>
        </div>
      )}
    </div>
  );
};
