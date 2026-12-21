import React, { useState } from 'react';
import {
  X,
  GraduationCap,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Clock,
  Pill,
  Droplet,
  ShieldAlert
} from 'lucide-react';

interface ClinicalGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ClinicalGuideModal: React.FC<ClinicalGuideModalProps> = ({
  isOpen,
  onClose
}) => {
  const [activeSection, setActiveSection] = useState<'flow' | 'dosing' | 'tdm' | 'infusion' | 'aki'>('flow');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/65 backdrop-blur-xs">
      <div className="bg-white dark:bg-[#111c2e] rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden transition-colors">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-teal-50/70 dark:bg-[#0e1726]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm sm:text-base truncate">
                Hướng dẫn Quản lý Liều Vancomycin cho Bác sĩ mới
              </h3>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                Tổng hợp kiến thức cốt lõi dựa trên ASHP/IDSA 2020, BVĐK Cà Mau &amp; Zhang 2024
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-200/80 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer shrink-0"
            title="Đóng"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 px-4 bg-white dark:bg-[#111c2e] overflow-x-auto text-xs font-semibold no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveSection('flow')}
            className={`py-2.5 px-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeSection === 'flow'
                ? 'border-teal-600 dark:border-teal-400 text-teal-700 dark:text-teal-300'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Quy trình 5 Bước
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('dosing')}
            className={`py-2.5 px-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeSection === 'dosing'
                ? 'border-teal-600 dark:border-teal-400 text-teal-700 dark:text-teal-300'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Pill className="w-3.5 h-3.5" />
            Liều nạp &amp; Duy trì
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('tdm')}
            className={`py-2.5 px-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeSection === 'tdm'
                ? 'border-teal-600 dark:border-teal-400 text-teal-700 dark:text-teal-300'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            Nguyên tắc Vàng TDM
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('infusion')}
            className={`py-2.5 px-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeSection === 'infusion'
                ? 'border-teal-600 dark:border-teal-400 text-teal-700 dark:text-teal-300'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Droplet className="w-3.5 h-3.5" />
            An toàn &amp; Pha truyền
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('aki')}
            className={`py-2.5 px-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeSection === 'aki'
                ? 'border-teal-600 dark:border-teal-400 text-teal-700 dark:text-teal-300'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Độc tính Thận &amp; AKI
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto text-xs text-slate-700 dark:text-slate-300 space-y-4">
          {/* SECTION 1: 5-STEP PROTOCOL */}
          {activeSection === 'flow' && (
            <div className="space-y-3">
              <div className="p-3 bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800/70 rounded-xl">
                <h4 className="font-bold text-sm text-teal-900 dark:text-teal-200 mb-0.5">
                  Quy trình 5 bước thực hành lâm sàng cho Bác sĩ điều trị
                </h4>
                <p className="text-slate-600 dark:text-slate-300">
                  Thực hiện tuần tự để bảo đảm tối ưu hóa diệt khuẩn và giảm thiểu tối đa độc tính thận.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
                {[
                  {
                    step: 1,
                    title: 'Đúng Chỉ Định',
                    body: 'Nhiễm khuẩn nặng nghi ngờ/xác định do MRSA (viêm phổi, nhiễm khuẩn huyết, viêm nội tâm mạc, viêm xương tủy, viêm màng não). Không dùng thường quy cho MSSA.'
                  },
                  {
                    step: 2,
                    title: 'Đánh Giá Thận & Cân Nặng',
                    body: 'Tính CrCl bằng Cockcroft-Gault. Xác định BMI: nếu béo phì (BMI ≥ 30), tính thêm cân nặng hiệu chỉnh (ABW) để ước tính CrCl chuẩn xác.'
                  },
                  {
                    step: 3,
                    title: 'Cho Liều Nạp',
                    body: 'Bệnh nhân nặng, ICU: Liều nạp 20 – 35 mg/kg TBW (tối đa 3000 mg; béo phì 20–25 mg/kg) để đạt nồng độ mục tiêu ngay trong 24–48 giờ đầu.'
                  },
                  {
                    step: 4,
                    title: 'Liều Duy Trì',
                    body: 'Chức năng thận bình thường: 15–20 mg/kg q8–12h hoặc truyền liên tục 30–40 mg/kg/ngày. Suy thận: hiệu chỉnh theo Bảng 2 BVĐK Cà Mau.'
                  },
                  {
                    step: 5,
                    title: 'Lập Lịch TDM',
                    body: 'Lấy mẫu TDM trong 24 – 48h đầu (Bayesian 1 mẫu hoặc 2 mẫu Đỉnh–Đáy). Nhắm mục tiêu AUC24 = 400 – 600 mg·h/L.'
                  }
                ].map((item) => (
                  <div key={item.step} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] space-y-1.5">
                    <span className="w-6 h-6 rounded-md bg-teal-600 text-white font-bold font-mono text-xs flex items-center justify-center">{item.step}</span>
                    <strong className="block text-slate-900 dark:text-slate-100 font-semibold text-xs">{item.title}</strong>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">{item.body}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 2: DOSING PRINCIPLES */}
          {activeSection === 'dosing' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 bg-white dark:bg-[#0b1120] border border-teal-200 dark:border-teal-800/70 rounded-xl space-y-2">
                  <h4 className="font-bold text-teal-900 dark:text-teal-300 text-xs uppercase flex items-center gap-1.5">
                    <Pill className="w-4 h-4 text-teal-600 dark:text-teal-400" /> 1. Liều Nạp (Loading Dose)
                  </h4>
                  <ul className="space-y-1 text-slate-700 dark:text-slate-300 leading-relaxed list-disc list-inside">
                    <li><strong className="text-slate-900 dark:text-slate-100">Mục đích:</strong> Đạt nồng độ hiệu quả trong 24h đầu, tránh dưới ngưỡng điều trị trong giai đoạn nguy kịch.</li>
                    <li><strong className="text-slate-900 dark:text-slate-100">Người lớn thông thường / ICU:</strong> 20 – 35 mg/kg TBW (tính theo cân nặng thực tế).</li>
                    <li><strong className="text-slate-900 dark:text-slate-100">Béo phì (BMI ≥ 30):</strong> 20 – 25 mg/kg TBW (ASHP 2020 Rec 12).</li>
                    <li><strong className="text-slate-900 dark:text-slate-100">Giới hạn trần an toàn:</strong> Cắt liều tối đa tại <strong>3000 mg</strong>.</li>
                    <li><strong className="text-slate-900 dark:text-slate-100">Trẻ em &amp; sơ sinh:</strong> Chưa đủ dữ liệu khuyến cáo liều nạp thường quy ở trẻ không béo phì; trẻ béo phì có thể cân nhắc 20 mg/kg.</li>
                  </ul>
                </div>

                <div className="p-3.5 bg-white dark:bg-[#0b1120] border border-cyan-200 dark:border-cyan-800/70 rounded-xl space-y-2">
                  <h4 className="font-bold text-cyan-900 dark:text-cyan-300 text-xs uppercase flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-cyan-600 dark:text-cyan-400" /> 2. Liều Duy Trì (Maintenance Dose)
                  </h4>
                  <ul className="space-y-1 text-slate-700 dark:text-slate-300 leading-relaxed list-disc list-inside">
                    <li><strong className="text-slate-900 dark:text-slate-100">Thận bình thường:</strong> 15 – 20 mg/kg mỗi 8 – 12 giờ.</li>
                    <li><strong className="text-slate-900 dark:text-slate-100">Tăng thanh thải thận (ARC, eGFR &gt; 130):</strong> Thường cần khoảng cách liều ngắn hơn (mỗi 8 giờ).</li>
                    <li><strong className="text-slate-900 dark:text-slate-100">Béo phì:</strong> Tổng liều duy trì hiếm khi vượt quá <strong>4500 mg/ngày</strong>.</li>
                    <li><strong className="text-slate-900 dark:text-slate-100">Truyền liên tục (CIV):</strong> 30 – 40 mg/kg/24h (tối đa 60 mg/kg/ngày). Mục tiêu Css = 20 – 25 mg/L.</li>
                  </ul>
                </div>
              </div>

              {/* Renal adjustments summary */}
              <div className="p-3 bg-slate-50 dark:bg-[#0b1120] border border-slate-200 dark:border-slate-800 rounded-xl">
                <h4 className="font-bold text-slate-900 dark:text-slate-100 text-xs mb-2">
                  Tóm tắt hiệu chỉnh liều theo chức năng thận (Bảng 2 BVĐK Cà Mau):
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-[11px] font-mono tabular-nums">
                  {[
                    { crcl: 'CrCl > 80', dose: '1235 – 1545 mg/24h', freq: 'Chia q12h', color: 'text-teal-700 dark:text-teal-400' },
                    { crcl: 'CrCl 50 – 70', dose: '770 – 1080 mg/24h', freq: 'Chia q12h / q24h', color: 'text-teal-700 dark:text-teal-400' },
                    { crcl: 'CrCl 30 – 40', dose: '465 – 620 mg/24h', freq: 'Mỗi 24h', color: 'text-teal-700 dark:text-teal-400' },
                    { crcl: 'CrCl 10 – 20', dose: '155 – 310 mg/24h', freq: 'Mỗi 36 – 48h', color: 'text-teal-700 dark:text-teal-400' },
                    { crcl: 'Lọc IHD', dose: '10 mg/kg', freq: 'Sau mỗi buổi lọc', color: 'text-blue-700 dark:text-blue-400' }
                  ].map((b) => (
                    <div key={b.crcl} className="p-2 bg-white dark:bg-[#111c2e] rounded-lg border border-slate-200 dark:border-slate-800">
                      <span className="text-slate-500 dark:text-slate-400 block font-sans">{b.crcl}</span>
                      <strong className={b.color}>{b.dose}</strong>
                      <span className="text-slate-400 dark:text-slate-500 block text-[10px] font-sans">{b.freq}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 3: TDM GOLDEN RULES */}
          {activeSection === 'tdm' && (
            <div className="space-y-3">
              <div className="p-3.5 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/70 rounded-xl text-rose-950 dark:text-rose-100">
                <h4 className="font-bold text-rose-900 dark:text-rose-300 text-xs flex items-center gap-1.5 uppercase mb-1">
                  <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" /> Điểm thay đổi cốt lõi trong hướng dẫn ASHP 2020:
                </h4>
                <p className="leading-relaxed">
                  <strong>KHÔNG CÒN KHUYẾN CÁO</strong> nhắm mục tiêu nồng độ đáy (Trough) 15 – 20 mg/L. Nồng độ đáy 15 – 20 mg/L thường dẫn tới AUC24 vượt 600 mg·h/L và làm tăng nguy cơ tổn thương thận cấp AKI gấp 3–4 lần mà không cải thiện tỷ lệ khỏi bệnh.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 bg-white dark:bg-[#0b1120] border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
                  <h4 className="font-bold text-teal-800 dark:text-teal-300 text-xs">Mục tiêu PK/PD chuẩn:</h4>
                  <ul className="space-y-1.5 text-slate-700 dark:text-slate-300 list-disc list-inside leading-relaxed">
                    <li><strong className="text-slate-900 dark:text-slate-100">Khoảng đích:</strong> AUC24 / MIC = <strong>400 – 600 mg·h/L</strong> (giả định MIC = 1 mg/L).</li>
                    <li><strong className="text-slate-900 dark:text-slate-100">Nếu MIC = 2 mg/L:</strong> Không tăng gấp đôi liều vì AUC24 &gt; 800 mg·h/L gây độc tính thận nặng. Cân nhắc đổi kháng sinh thay thế (Daptomycin, Linezolid).</li>
                    <li><strong className="text-slate-900 dark:text-slate-100">Nếu chỉ đo được Trough:</strong> Khoảng <strong>10 – 15 mg/L</strong> thường tương đương AUC24 &gt; 400 mg·h/L và an toàn hơn cho thận.</li>
                  </ul>
                </div>

                <div className="p-3.5 bg-white dark:bg-[#0b1120] border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
                  <h4 className="font-bold text-teal-800 dark:text-teal-300 text-xs">Cách lấy mẫu TDM 2 điểm:</h4>
                  <ul className="space-y-1.5 text-slate-700 dark:text-slate-300 list-disc list-inside leading-relaxed">
                    <li><strong className="text-slate-900 dark:text-slate-100">Mẫu Đỉnh (C_peak):</strong> Lấy sau khi kết thúc truyền thuốc <strong>1 – 2 giờ</strong> (chờ qua pha phân bố mô).</li>
                    <li><strong className="text-slate-900 dark:text-slate-100">Mẫu Đáy (C_trough):</strong> Lấy trong vòng <strong>30 phút trước liều tiếp theo</strong>.</li>
                    <li><strong className="text-slate-900 dark:text-slate-100">Thời điểm làm TDM:</strong> Sớm trong vòng <strong>24 – 48 giờ</strong> sau khi khởi trị.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 4: INFUSION SAFETY */}
          {activeSection === 'infusion' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 bg-white dark:bg-[#0b1120] border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
                  <h4 className="font-bold text-slate-900 dark:text-slate-100 text-xs flex items-center gap-1.5">
                    <Droplet className="w-4 h-4 text-blue-600 dark:text-blue-400" /> 1. Quy cách Pha loãng
                  </h4>
                  <ul className="space-y-1 text-slate-700 dark:text-slate-300 list-disc list-inside leading-relaxed">
                    <li>Nồng độ dung dịch truyền tối đa: <strong className="text-slate-900 dark:text-slate-100">≤ 5 mg/mL</strong>.</li>
                    <li>Liều 500 mg: Pha trong ít nhất 100 mL dung dịch.</li>
                    <li>Liều 1000 mg: Pha trong ít nhất <strong className="text-slate-900 dark:text-slate-100">200 mL</strong> (NaCl 0.9% hoặc Glucose 5%).</li>
                    <li>Liều 1500 mg: Pha trong ít nhất 300 – 500 mL.</li>
                    <li>Hạn chế dịch: Có thể pha tối đa 10 mg/mL qua tĩnh mạch trung tâm (CVC).</li>
                  </ul>
                </div>

                <div className="p-3.5 bg-white dark:bg-[#0b1120] border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
                  <h4 className="font-bold text-rose-900 dark:text-rose-300 text-xs flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-rose-600 dark:text-rose-400" /> 2. Hội chứng Red Man Syndrome
                  </h4>
                  <ul className="space-y-1 text-slate-700 dark:text-slate-300 list-disc list-inside leading-relaxed">
                    <li><strong className="text-slate-900 dark:text-slate-100">Bản chất:</strong> Phản ứng giải phóng histamin trực tiếp do truyền quá nhanh (không phải dị ứng IgE).</li>
                    <li><strong className="text-slate-900 dark:text-slate-100">Tốc độ an toàn:</strong> <strong>≤ 10 mg/phút</strong> (≥ 60 phút cho mỗi 1000 mg).</li>
                    <li>Liều &gt; 1500 mg hoặc liều nạp cần truyền ít nhất <strong className="text-slate-900 dark:text-slate-100">2 – 3 giờ</strong>.</li>
                    <li><strong className="text-slate-900 dark:text-slate-100">Xử trí:</strong> Tạm ngừng truyền, dùng kháng histamin H1 (Diphenhydramine), sau đó truyền lại giảm 50% tốc độ.</li>
                  </ul>
                </div>
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 rounded-xl text-amber-950 dark:text-amber-100 leading-relaxed">
                <strong className="block font-semibold mb-1">Cảnh báo Tương kỵ đường truyền (ASHP 2020 Rec 7):</strong>
                Vancomycin tương kỵ kết tủa trực tiếp trên cùng đường truyền (Y-site) với hầu hết Beta-lactam phổ rộng: <em>Piperacillin/Tazobactam, Cefepime, Ceftazidime, Ceftriaxone, Imipenem</em> cũng như <em>Furosemide và Propofol</em>. Cần xả đường truyền kỹ hoặc dùng đường truyền độc lập.
              </div>
            </div>
          )}

          {/* SECTION 5: AKI & DRUG INTERACTIONS */}
          {activeSection === 'aki' && (
            <div className="space-y-3">
              <div className="p-3.5 bg-white dark:bg-[#0b1120] border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
                <h4 className="font-bold text-slate-900 dark:text-slate-100 text-xs flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" /> Định nghĩa Tổn thương thận cấp (AKI) theo KDIGO
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-700 dark:text-slate-300">
                  <div className="p-2.5 bg-slate-50 dark:bg-[#111c2e] rounded-lg border border-slate-200 dark:border-slate-800">
                    <strong className="text-slate-900 dark:text-slate-100">Tiêu chuẩn 1:</strong> Creatinin huyết thanh tăng <strong className="text-slate-900 dark:text-slate-100">≥ 0.3 mg/dL</strong> (≥ 26.5 µmol/L) trong vòng 48 giờ.
                  </div>
                  <div className="p-2.5 bg-slate-50 dark:bg-[#111c2e] rounded-lg border border-slate-200 dark:border-slate-800">
                    <strong className="text-slate-900 dark:text-slate-100">Tiêu chuẩn 2:</strong> Creatinin huyết thanh tăng <strong className="text-slate-900 dark:text-slate-100">≥ 50%</strong> (gấp 1.5 lần) so với giá trị nền trong 7 ngày.
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-white dark:bg-[#0b1120] border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
                <h4 className="font-bold text-slate-900 dark:text-slate-100 text-xs">Các thuốc cần lưu ý đặc biệt khi dùng chung:</h4>
                <div className="space-y-1.5 text-slate-700 dark:text-slate-300 leading-relaxed">
                  <p>• <strong className="text-slate-900 dark:text-slate-100">Piperacillin/Tazobactam:</strong> Tăng tỷ lệ AKI rõ rệt so với phối hợp Vancomycin + Cefepime/Meropenem. Cần theo dõi SCr hàng ngày.</p>
                  <p>• <strong className="text-slate-900 dark:text-slate-100">Flucloxacillin:</strong> Thử nghiệm CAMERA2 ghi nhận tăng độc tính thận nghiêm trọng khi phối hợp kéo dài &gt; 7 ngày.</p>
                  <p>• <strong className="text-slate-900 dark:text-slate-100">Aminoglycoside (Amikacin, Gentamicin):</strong> Tác động hiệp đồng gây hoại tử ống thận cấp. Cần giám sát TDM cả hai thuốc.</p>
                  <p>• <strong className="text-slate-900 dark:text-slate-100">Thuốc cản quang tiêm mạch &amp; Thuốc vận mạch:</strong> Làm nặng thêm tình trạng thiếu máu cục bộ tủy thận.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0e1726] flex items-center justify-between">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline">
            Dành cho Bác sĩ &amp; Dược sĩ lâm sàng tham khảo tại giường bệnh
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-teal-600 hover:bg-slate-800 dark:hover:bg-teal-700 rounded-xl transition-colors ml-auto cursor-pointer"
          >
            Đã hiểu &amp; Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
