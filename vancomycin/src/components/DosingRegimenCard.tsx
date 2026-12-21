import React, { useState } from 'react';
import {
  Pill,
  Clock,
  Copy,
  Check,
  Table as TableIcon,
  CheckCircle2,
  Filter,
  RotateCcw,
  Droplet,
  ShieldCheck
} from 'lucide-react';
import { InitialDosingResult, InfusionMethod, ClinCalcDosingRegimen } from '../types';

interface DosingRegimenCardProps {
  dosing: InitialDosingResult;
  selectedMethod: InfusionMethod;
  onMethodChange: (method: InfusionMethod) => void;
  weightKg: number;
}

export const DosingRegimenCard: React.FC<DosingRegimenCardProps> = ({
  dosing,
  selectedMethod,
  onMethodChange
}) => {
  const [copied, setCopied] = useState(false);
  const [selectedCustomRegimen, setSelectedCustomRegimen] = useState<ClinCalcDosingRegimen | null>(null);
  const [onlyShowWithinGoal, setOnlyShowWithinGoal] = useState(true);

  // Active regimen values (either custom selected from grid or default recommendation)
  const activeDoseMg = selectedCustomRegimen ? selectedCustomRegimen.doseMg : dosing.maintenanceDoseMg;
  const activeIntervalHours = selectedCustomRegimen ? selectedCustomRegimen.intervalHours : dosing.maintenanceIntervalHours;
  const activeInfusionMinutes = selectedCustomRegimen ? selectedCustomRegimen.infusionMinutes : dosing.maintenanceInfusionMinutes;
  const activeDailyMaintenanceMg = selectedCustomRegimen ? selectedCustomRegimen.dailyDoseMg : dosing.dailyMaintenanceMg;

  const handleCopyPrescription = () => {
    let text = `[CDSS KHUYẾN CÁO VANCOMYCIN]\n`;
    if (dosing.loadingDoseMg > 0) {
      text += `• Liều nạp (Loading): ${dosing.loadingDoseMg} mg (truyền IV tối thiểu ${dosing.loadingInfusionMinutes} phút)\n`;
    }
    if (dosing.maintenanceMethod === 'continuous') {
      text += `• Liều duy trì: Truyền TM liên tục ${dosing.dailyMaintenanceMg} mg/24h (tốc độ ${dosing.continuousRateMgPerHour} mg/h)\n`;
      text += `• Nồng độ mục tiêu Css: 20 - 25 mg/L\n`;
    } else {
      text += `• Liều duy trì: ${activeDoseMg} mg mỗi ${activeIntervalHours} giờ (truyền IV trong ${activeInfusionMinutes} phút)\n`;
      text += `• Tổng liều 24h: ${activeDailyMaintenanceMg} mg/ngày\n`;
      if (selectedCustomRegimen) {
        text += `• Dự đoán PK: Peak ~${selectedCustomRegimen.cPeak} mg/L, Trough ~${selectedCustomRegimen.cTrough} mg/L, AUC24 ~${selectedCustomRegimen.auc24} mg·h/L\n`;
      }
      text += `• Mục tiêu AUC24: 400 - 600 mg·h/L (ASHP 2020)\n`;
    }
    text += `• Căn cứ: ${dosing.recommendationSource}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Dilution recommendation
  const primaryDose = dosing.loadingDoseMg > 0 ? dosing.loadingDoseMg : activeDoseMg;
  const recommendedVolumeMl = Math.max(100, Math.ceil(primaryDose / 5 / 50) * 50); // <= 5mg/ml

  // Filtered dosing grid
  const displayedGrid = React.useMemo(() => {
    if (!dosing.dosingGrid) return [];
    if (onlyShowWithinGoal) {
      return dosing.dosingGrid.filter(r => r.isWithinGoal);
    }
    return dosing.dosingGrid;
  }, [dosing.dosingGrid, onlyShowWithinGoal]);

  return (
    <div className="bg-white dark:bg-[#111c2e] rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-4 sm:p-5 relative overflow-hidden transition-colors">
      {/* Top Banner & Method Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3.5 mb-4 border-b border-slate-100 dark:border-slate-800 gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 border border-teal-100 dark:border-teal-800/70 flex items-center justify-center shrink-0">
            <Pill className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              Phác đồ Vancomycin Khuyến cáo
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Cá thể hóa theo chuẩn ClinCalc &amp; ASHP 2020 (Đích AUC24 = 400 – 600 mg·h/L)
            </p>
          </div>
        </div>

        {/* Method Toggle Buttons */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto shrink-0">
          <div className="flex bg-slate-100 dark:bg-[#0b1120] p-0.5 rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs font-semibold">
            <button
              type="button"
              onClick={() => onMethodChange('intermittent')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                selectedMethod === 'intermittent'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-2xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Ngắt quãng (IIV)
            </button>
            <button
              type="button"
              onClick={() => onMethodChange('continuous')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                selectedMethod === 'continuous'
                  ? 'bg-teal-600 text-white shadow-2xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Liên tục (CIV)
            </button>
          </div>

          {/* Copy Icon Button */}
          <button
            type="button"
            onClick={handleCopyPrescription}
            title="Sao chép y lệnh vào bộ nhớ tạm"
            aria-label="Sao chép y lệnh"
            className="h-8 w-8 text-slate-600 dark:text-slate-400 hover:text-teal-700 dark:hover:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/50 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors flex items-center justify-center cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Primary Dosage Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {/* Loading Dose Card */}
        <div className="p-4 rounded-xl border border-teal-200 dark:border-teal-800/70 bg-teal-50/40 dark:bg-teal-950/20 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
              <span className="font-bold text-teal-800 dark:text-teal-300 uppercase tracking-wide flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                <span>Liều nạp (Loading)</span>
              </span>
              {dosing.loadingDoseMg > 0 && (
                <span className="text-[11px] font-semibold font-mono tabular-nums text-teal-800 dark:text-teal-200 bg-teal-100/90 dark:bg-teal-900/60 px-2 py-0.5 rounded-md whitespace-nowrap">
                  ~{dosing.loadingDoseMgPerKg} mg/kg
                </span>
              )}
            </div>

            {dosing.loadingDoseMg > 0 ? (
              <div className="my-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight font-mono tabular-nums">
                    {dosing.loadingDoseMg.toLocaleString('vi-VN')}
                  </span>
                  <span className="text-base font-bold text-slate-600 dark:text-slate-300">mg</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  {dosing.loadingNote}
                </p>
              </div>
            ) : (
              <div className="my-3 py-2 text-xs text-slate-500 dark:text-slate-400 italic">
                {dosing.loadingNote || 'Không chỉ định liều nạp cho đối tượng này.'}
              </div>
            )}
          </div>

          {dosing.loadingDoseMg > 0 && (
            <div className="pt-2.5 mt-2 border-t border-teal-200/70 dark:border-teal-800/60 flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" /> Thời gian truyền:
              </span>
              <span className="font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 bg-white dark:bg-[#0b1120] px-2 py-0.5 rounded border border-teal-200/80 dark:border-teal-800/70 whitespace-nowrap">
                Tối thiểu {dosing.loadingInfusionMinutes} phút
              </span>
            </div>
          )}
        </div>

        {/* Maintenance Dose Card */}
        <div className="p-4 rounded-xl border border-cyan-200 dark:border-cyan-800/70 bg-cyan-50/40 dark:bg-cyan-950/20 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs mb-1.5 flex-wrap">
              <span className="font-bold text-cyan-900 dark:text-cyan-300 uppercase tracking-wide flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                <span>Liều duy trì</span>
              </span>
              <div className="flex items-center gap-1.5">
                {selectedCustomRegimen && (
                  <button
                    type="button"
                    onClick={() => setSelectedCustomRegimen(null)}
                    title="Khôi phục liều mặc định"
                    className="flex items-center gap-1 text-[10px] text-amber-800 dark:text-amber-200 bg-amber-100 dark:bg-amber-950/70 hover:bg-amber-200 dark:hover:bg-amber-900/80 px-1.5 py-0.5 rounded font-semibold transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> Mặc định
                  </button>
                )}
                <span className="text-[11px] font-semibold font-mono tabular-nums text-cyan-800 dark:text-cyan-200 bg-cyan-100/90 dark:bg-cyan-900/60 px-2 py-0.5 rounded-md whitespace-nowrap">
                  24h: {activeDailyMaintenanceMg.toLocaleString('vi-VN')} mg
                </span>
              </div>
            </div>

            {dosing.maintenanceMethod === 'continuous' ? (
              <div className="my-2">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-3xl font-extrabold text-cyan-950 dark:text-cyan-100 tracking-tight font-mono tabular-nums">
                    {dosing.continuousRateMgPerHour}
                  </span>
                  <span className="text-base font-bold text-slate-700 dark:text-slate-300">mg/giờ</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    ({activeDailyMaintenanceMg} mg/24h)
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  Truyền tĩnh mạch liên tục bằng bơm tiêm điện hoặc máy truyền dịch.
                </p>
              </div>
            ) : (
              <div className="my-2">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight font-mono tabular-nums">
                    {activeDoseMg.toLocaleString('vi-VN')}
                  </span>
                  <span className="text-base font-bold text-slate-600 dark:text-slate-300">mg</span>
                  <span className="text-sm font-bold text-cyan-800 dark:text-cyan-300 ml-0.5">
                    mỗi {activeIntervalHours} giờ
                  </span>
                </div>
                {selectedCustomRegimen && (
                  <span className="inline-block mt-1 text-[10px] font-bold text-teal-800 dark:text-teal-200 bg-teal-100/80 dark:bg-teal-900/60 border border-teal-200 dark:border-teal-800 px-2 py-0.5 rounded">
                    Bác sĩ đã chọn từ bảng phân liều
                  </span>
                )}
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  Chia đều liều ngắt quãng qua đường truyền tĩnh mạch chậm.
                </p>
              </div>
            )}
          </div>

          <div className="pt-2.5 mt-2 border-t border-cyan-200/70 dark:border-cyan-800/60 flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" /> Thời gian truyền:
            </span>
            <span className="font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 bg-white dark:bg-[#0b1120] px-2 py-0.5 rounded border border-cyan-200/80 dark:border-cyan-800/70 whitespace-nowrap">
              {dosing.maintenanceMethod === 'continuous'
                ? 'Liên tục 24/24'
                : `${activeInfusionMinutes} phút mỗi cữ`}
            </span>
          </div>
        </div>
      </div>

      {/* ClinCalc Dosing Regimen Grid Table (Intermittent Mode) */}
      {selectedMethod === 'intermittent' && dosing.dosingGrid && dosing.dosingGrid.length > 0 && (
        <div className="mt-4 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-[#0e1726]">
          {/* Table Header & Controls */}
          <div className="p-3 bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <TableIcon className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                <span>Ma trận Phân liều ClinCalc &amp; PK Quần thể (ASHP 2020)</span>
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
                Matzke: k<sub>e</sub> = {dosing.populationPk?.ke} h⁻¹, t½ = {dosing.populationPk?.halfLifeHours}h, V<sub>d</sub> = {dosing.populationPk?.vdLiters} L ({dosing.populationPk?.vdPerKg} L/kg), CL = {dosing.populationPk?.clLitersPerHour} L/h
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setOnlyShowWithinGoal(!onlyShowWithinGoal)}
                className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                  onlyShowWithinGoal
                    ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-300 dark:border-teal-800 text-teal-800 dark:text-teal-200 font-semibold'
                    : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                <Filter className="w-3 h-3 shrink-0" />
                <span>{onlyShowWithinGoal ? 'Đạt đích (AUC 400–600)' : 'Hiện tất cả liều'}</span>
              </button>
            </div>
          </div>

          {/* Table responsive scroll */}
          <div className="overflow-x-auto max-h-80 overflow-y-auto">
            <table className="w-full text-xs text-left min-w-[680px]">
              <thead className="bg-slate-100 dark:bg-slate-800/95 text-slate-700 dark:text-slate-300 sticky top-0 z-10 border-b border-slate-200 dark:border-slate-700 uppercase font-semibold text-[10px] tracking-wider">
                <tr>
                  <th className="py-2.5 px-3">Liều đơn</th>
                  <th className="py-2.5 px-2.5">Khoảng cách</th>
                  <th className="py-2.5 px-2.5">Truyền</th>
                  <th className="py-2.5 px-2.5">Tổng 24h</th>
                  <th className="py-2.5 px-2.5">Peak (C<sub>max</sub>)</th>
                  <th className="py-2.5 px-2.5">Trough (C<sub>min</sub>)</th>
                  <th className="py-2.5 px-2.5">AUC<sub>24</sub></th>
                  <th className="py-2.5 px-2.5">AUC/MIC</th>
                  <th className="py-2.5 px-3 text-right">Lựa chọn</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {displayedGrid.map((reg, idx) => {
                  const isCurrentActive = selectedCustomRegimen
                    ? (selectedCustomRegimen.doseMg === reg.doseMg && selectedCustomRegimen.intervalHours === reg.intervalHours)
                    : (dosing.maintenanceDoseMg === reg.doseMg && dosing.maintenanceIntervalHours === reg.intervalHours);

                  const isPreferred = reg.isPreferred;

                  return (
                    <tr
                      key={`${reg.doseMg}-${reg.intervalHours}-${idx}`}
                      onClick={() => setSelectedCustomRegimen(reg)}
                      className={`cursor-pointer transition-colors ${
                        isCurrentActive
                          ? 'bg-teal-50/90 dark:bg-teal-950/45 font-semibold text-teal-950 dark:text-teal-100'
                          : isPreferred
                          ? 'bg-amber-50/70 dark:bg-amber-950/25 hover:bg-amber-100/70 dark:hover:bg-amber-950/40 text-slate-900 dark:text-slate-100'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <td className="py-2.5 px-3 font-mono tabular-nums font-bold whitespace-nowrap">
                        {reg.doseMg} mg
                      </td>
                      <td className="py-2.5 px-2.5 whitespace-nowrap">
                        Q{reg.intervalHours}h
                      </td>
                      <td className="py-2.5 px-2.5 font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {reg.infusionMinutes}p
                      </td>
                      <td className="py-2.5 px-2.5 font-mono tabular-nums whitespace-nowrap">
                        {reg.dailyDoseMg} mg
                      </td>
                      <td className="py-2.5 px-2.5 font-mono tabular-nums whitespace-nowrap">
                        {reg.cPeak} mg/L
                      </td>
                      <td className="py-2.5 px-2.5 font-mono tabular-nums whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 ${
                          reg.isHighTroughRisk
                            ? 'text-rose-700 dark:text-rose-400 font-bold'
                            : reg.cTrough < 10
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-emerald-400 font-semibold'
                        }`}>
                          {reg.cTrough} mg/L
                          {reg.isHighTroughRisk && (
                            <span title="Nguy cơ độc tính thận (Trough ≥ 20)" className="text-[10px] px-1 py-0.5 bg-rose-100 dark:bg-rose-950/70 rounded text-rose-800 dark:text-rose-200 font-sans">
                              AKI
                            </span>
                          )}
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 font-mono tabular-nums whitespace-nowrap">
                        <span className={`font-bold ${
                          reg.isWithinGoal ? 'text-emerald-700 dark:text-emerald-400 font-extrabold' : 'text-slate-500 dark:text-slate-400'
                        }`}>
                          {reg.auc24}
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 font-mono tabular-nums whitespace-nowrap">
                        <span className={`px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                          reg.isWithinGoal
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}>
                          {reg.aucMicRatio}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        {isPreferred && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-200/90 dark:bg-amber-900/70 text-amber-950 dark:text-amber-200 mr-1.5">
                            Ưu tiên
                          </span>
                        )}
                        {isCurrentActive ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-teal-600 text-white">
                            <Check className="w-3 h-3" /> Đang dùng
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedCustomRegimen(reg);
                            }}
                            className="px-2 py-0.5 text-[11px] font-semibold rounded border border-slate-300 dark:border-slate-600 hover:border-teal-500 hover:bg-teal-50 dark:hover:bg-teal-950/50 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                          >
                            Chọn
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="p-2.5 bg-slate-50 dark:bg-slate-900/70 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Xanh lá: AUC<sub>24</sub> đạt đích an toàn (400 – 600 mg·h/L).</span>
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>Nhãn Ưu tiên: Chế độ tối ưu ClinCalc cân bằng AUC ~500.</span>
            </span>
          </div>
        </div>
      )}

      {/* Minimalist Administration & Rationale Strip */}
      <div className="mt-4 px-3.5 py-2.5 bg-slate-50 dark:bg-[#0b1120] rounded-xl border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
            <Droplet className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
            <span>Pha loãng:</span>
            <strong className="text-slate-900 dark:text-slate-100 font-mono tabular-nums">≤ 5 mg/mL (≥ {recommendedVolumeMl} mL)</strong>
          </span>
          <span className="text-slate-300 dark:text-slate-700">·</span>
          <span className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
            <Clock className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
            <span>Tốc độ:</span>
            <strong className="text-slate-900 dark:text-slate-100 font-mono tabular-nums">≤ 10 mg/phút (≥ 60 phút/1.000 mg)</strong>
          </span>
        </div>
        <div className="text-slate-500 dark:text-slate-400 font-mono text-[10px]">
          {dosing.recommendationSource}
        </div>
      </div>
    </div>
  );
};
