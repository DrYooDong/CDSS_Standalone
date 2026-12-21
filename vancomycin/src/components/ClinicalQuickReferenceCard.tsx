import React, { useState } from 'react';
import {
  BookOpen,
  Clock,
  Droplets,
  AlertCircle,
  Check,
  Shield
} from 'lucide-react';

export const ClinicalQuickReferenceCard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'infusion' | 'tdm' | 'incompat'>('infusion');

  return (
    <div className="bg-white dark:bg-[#111c2e] rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-4 transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 border border-teal-100 dark:border-teal-800/70 flex items-center justify-center shrink-0">
            <BookOpen className="w-3.5 h-3.5" />
          </div>
          <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 tracking-tight truncate">
            Tra cứu Quy chuẩn Thực hành
          </h2>
        </div>
        <span className="text-[10px] font-semibold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-md border border-teal-200/60 dark:border-teal-800/70 whitespace-nowrap">
          ASHP / Dược thư
        </span>
      </div>

      {/* Mini Tabs */}
      <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-[#0b1120] p-0.5 rounded-lg mb-2.5 text-[11px] font-medium border border-slate-200/70 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setActiveTab('infusion')}
          className={`py-1 rounded-md transition-colors text-center cursor-pointer ${
            activeTab === 'infusion'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-2xs font-semibold'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          Pha &amp; Tốc độ
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('tdm')}
          className={`py-1 rounded-md transition-colors text-center cursor-pointer ${
            activeTab === 'tdm'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-2xs font-semibold'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          Lấy mẫu TDM
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('incompat')}
          className={`py-1 rounded-md transition-colors text-center cursor-pointer ${
            activeTab === 'incompat'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-2xs font-semibold'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          Tương kỵ Y-site
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'infusion' && (
        <div className="space-y-2 text-[11px] text-slate-600 dark:text-slate-300">
          <div className="p-2.5 bg-slate-50 dark:bg-[#0b1120] rounded-lg border border-slate-200/70 dark:border-slate-800">
            <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100 mb-0.5">
              <Droplets className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
              <span>Nồng độ pha tối đa:</span>
            </div>
            <p className="leading-relaxed">
              • Ngoại vi: <strong className="text-slate-900 dark:text-slate-100">≤ 5 mg/mL</strong> (pha 1g trong tối thiểu 200mL NaCl 0.9% hoặc D5W).<br />
              • Tĩnh mạch trung tâm: có thể đến <strong className="text-slate-900 dark:text-slate-100">10 mg/mL</strong> khi hạn chế dịch.
            </p>
          </div>

          <div className="p-2.5 bg-slate-50 dark:bg-[#0b1120] rounded-lg border border-slate-200/70 dark:border-slate-800">
            <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100 mb-0.5">
              <Clock className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
              <span>Thời gian truyền tối thiểu:</span>
            </div>
            <p className="leading-relaxed">
              • <strong className="text-slate-900 dark:text-slate-100">Tốc độ ≤ 10 mg/phút</strong> (truyền ít nhất 60 phút cho mỗi 1.000 mg; liều 1.5g truyền ≥ 90–120 phút).<br />
              • Tránh truyền nhanh gây phản ứng phản vệ giả (<strong className="text-slate-900 dark:text-slate-100">Hội chứng Red Man</strong>).
            </p>
          </div>
        </div>
      )}

      {activeTab === 'tdm' && (
        <div className="space-y-2 text-[11px] text-slate-600 dark:text-slate-300">
          <div className="p-2.5 bg-slate-50 dark:bg-[#0b1120] rounded-lg border border-slate-200/70 dark:border-slate-800">
            <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100 mb-0.5">
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Thời điểm lấy mẫu Đáy (C_trough):</span>
            </div>
            <p className="leading-relaxed">
              • Trong vòng <strong className="text-slate-900 dark:text-slate-100">30 phút trước liều thứ 4 hoặc 5</strong> (khi đã đạt trạng thái cân bằng Css).<br />
              • Bệnh nhân suy thận nặng: lấy mẫu trước liều thứ 2 hoặc thứ 3.
            </p>
          </div>

          <div className="p-2.5 bg-slate-50 dark:bg-[#0b1120] rounded-lg border border-slate-200/70 dark:border-slate-800">
            <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100 mb-0.5">
              <Check className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
              <span>Lấy mẫu Đỉnh (C_peak) nếu tính 2 điểm:</span>
            </div>
            <p className="leading-relaxed">
              • Lấy sau khi kết thúc truyền <strong className="text-slate-900 dark:text-slate-100">1 đến 2 giờ</strong> (chờ pha phân bố kết thúc hoàn toàn).
            </p>
          </div>
        </div>
      )}

      {activeTab === 'incompat' && (
        <div className="space-y-2 text-[11px] text-slate-600 dark:text-slate-300">
          <div className="p-2.5 bg-rose-50/70 dark:bg-rose-950/30 rounded-lg border border-rose-200/80 dark:border-rose-900/60">
            <div className="flex items-center gap-1.5 font-semibold text-rose-900 dark:text-rose-200 mb-0.5">
              <AlertCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>Không truyền chung đường (Y-site):</span>
            </div>
            <p className="leading-relaxed text-rose-800 dark:text-rose-200">
              Nguy cơ kết tủa ngay lập tức khi gặp: <strong>Piperacillin/Tazobactam</strong>, <strong>Heparin</strong>, <strong>Cefepime</strong>, <strong>Furosemide</strong>, <strong>Phenobarbital</strong>, <strong>Propofol</strong>.
            </p>
          </div>

          <div className="p-2.5 bg-slate-50 dark:bg-[#0b1120] rounded-lg border border-slate-200/70 dark:border-slate-800">
            <p className="leading-relaxed">
              Luôn tráng đường truyền bằng <strong className="text-slate-900 dark:text-slate-100">NaCl 0.9%</strong> trước và sau khi tiêm truyền ngắt quãng.
            </p>
          </div>
        </div>
      )}

      {/* Bottom Checklist strip */}
      <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500">
        <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300 font-medium">
          <Shield className="w-3 h-3 text-teal-600 dark:text-teal-400 shrink-0" />
          Dung môi tương thích: NaCl 0.9%, D5W
        </span>
        <span>BVĐK Cà Mau / ASHP</span>
      </div>
    </div>
  );
};
