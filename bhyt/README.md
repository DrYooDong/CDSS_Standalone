# Ứng dụng Web & Tiện ích Mở rộng Tra cứu ICD-10 & Tiền kiểm BHYT

Công cụ hỗ trợ bác sĩ lâm sàng, dược sĩ và cán bộ giám định BHYT tra cứu 2 chiều mã ICD-10 phục vụ chỉ định **Thuốc** và **Dịch vụ Kỹ thuật Cận lâm sàng (CLS)**, đồng thời **tiền kiểm y lệnh** trước khi ký/trích xuất XML.

- **Đối chiếu 100% tài liệu gốc:** Toàn bộ 94 nhóm mục (44 nhóm Thuốc + 50 nhóm DVKT CLS) với 501 liên kết mã ICD-10 và 245 đoạn trích dẫn được kiểm định tự động khớp nguyên văn từng dòng với 03 tài liệu gốc đã chuẩn hóa:
  - `01-icd10-can-lam-sang-thuong-gap.md` (*TL 01 · Cận lâm sàng Thường gặp*)
  - `02-icd10-thuoc-nguy-co-xuat-toan-bhyt.md` (*TL 02 · Thuốc Nguy cơ Xuất toán*)
  - `03-icd10-cls-nang-cao-va-thuoc-dac-thu.md` (*TL 03 · CLS Nâng cao & Thuốc Đặc thù*)
- **Chạy 100% Offline:** Không cần máy chủ, không gửi dữ liệu bệnh nhân ra ngoài internet.

---

## 1. Cách sử dụng Web App (100% Offline)

- **Cách nhanh nhất (không cần cài đặt):** Mở trực tiếp file `dist-web/index.html` bằng Chrome, Edge hoặc trình duyệt bất kỳ.
- **Hoặc chạy qua local server:**
  ```powershell
  npm run serve
  ```
  Sau đó mở trình duyệt tại `http://127.0.0.1:4173`.

---

## 2. Cách cài đặt Chrome / Edge Extension (Side Panel cạnh Bệnh án điện tử)

1. Mở trình duyệt **Google Chrome** hoặc **Microsoft Edge**.
2. Truy cập địa chỉ `chrome://extensions/` (hoặc `edge://extensions/`).
3. Bật chế độ **Developer mode** (Chế độ dành cho nhà phát triển) ở góc trên.
4. Bấm **Load unpacked** (Tải tiện ích đã giải nén) và chọn thư mục:
   ```
   d:\Apps\App_BHYT\dist-extension
   ```
5. Ghim biểu tượng **ICD-10 BHYT** lên thanh công cụ trình duyệt:
   - Bấm vào biểu tượng (hoặc nhấn phím tắt **`Alt+B`**) để mở **Side Panel** song song bên phải màn hình phần mềm Bệnh án điện tử / Web HIS.
   - **Menu chuột phải đa tác vụ trên Web HIS:** Bôi đen nội dung trên HIS → Chuột phải → **ICD-10 & Tiền kiểm BHYT**:
     - *Tra cứu 2 chiều* tên thuốc, CLS hoặc mã ICD-10.
     - *Đưa mã ICD-10 vào Tiền kiểm* (hỗ trợ bôi đen cả chuỗi `I10;E78.5;M47.8` hoặc đoạn chẩn đoán).
     - *Thêm Thuốc / CLS vào Tiền kiểm* để cộng dồn nhanh vào đơn đang rà soát.
   - **Quét nhanh trang HIS (Opt-in 100% cục bộ):** Nhấn **`Alt+Shift+B`**, bấm nút **`⚡ Quét HIS`** trên Side Panel, hoặc chuột phải trang HIS → *"Quét nhanh mã ICD-10 & Y lệnh trên trang HIS này"* để tự động bóc tách `MA_BENH_CHINH`, `MA_BENH_KT` và Thuốc/CLS (hỗ trợ cả form nhập liệu & iframe cùng nguồn).
   - **Điền ngược `MA_BENH_KT` vào HIS:** Sau khi bổ sung mã bảo vệ trên Side Panel, bấm **`↳ Điền vào HIS`** để đẩy thẳng chuỗi chuẩn XML (`E78.5;K29.5`) vào ô đang chọn trên Web HIS (tự động sao chép clipboard nếu chưa chọn ô).
   - **Tự động lưu nháp & huy hiệu cảnh báo:** Đơn đang kiểm tra được lưu cục bộ không bị mất khi đóng/mở Side Panel; biểu tượng Extension trên thanh công cụ hiển thị trực tiếp số cảnh báo đỏ/vàng hoặc `OK`.

---

## 3. Tính năng chính

1. **Tra cứu 2 chiều (`Thuốc & CLS ↔ Mã ICD-10`):**
   - Tìm không dấu theo tên hoạt chất, biệt dược, tên xét nghiệm/CĐHA, tỷ lệ thanh toán (`50%`, `70%`, `30%`) hoặc mã ICD-10.
   - Chế độ tra ngược theo mã ICD-10 (VD: `I50.9`, `M47`, `K74.6`, `J02`) hiển thị rõ: **Thuốc phù hợp**, **CLS phù hợp**, và **Cảnh báo loại trừ / nguy cơ xuất toán**.
   - Mỗi mã ICD-10 và điều kiện thanh toán đều có nút **Đối chiếu nguồn** mở ngăn đọc tài liệu chuẩn Web (bảng biểu định dạng đẹp, tô sáng đúng dòng trích dẫn; có nút chuyển sang chế độ **Xem số dòng** nguyên văn).
2. **Tiền kiểm Y lệnh BHYT (`MA_BENH_CHINH` + `MA_BENH_KT` + Đơn thuốc/CLS):**
   - Kiểm tra tự động mã bị cấm làm bệnh chính (`*`, `V01-Y98`, `B95-B98`, `U82-U85`) và giới hạn tối đa **12 mã** bệnh kèm theo.
   - Phát hiện xung đột chỉ định đồng thời (`Procalcitonin + CRP`, `Lập trình máy tạo nhịp + ECG`, `NSAIDs + K29 chưa kèm PPI`).
   - Phát hiện **thiếu mã ICD-10 bảo vệ** (kèm nút 1-click bổ sung vào `MA_BENH_KT` và copy chuỗi chuẩn XML ngăn cách bằng `;`), **dính mã loại trừ**, và nhắc **checklist hội chẩn / cận lâm sàng bắt buộc**.
3. **Kho Tài liệu Gốc & Nạp thêm quy định sau này:**
   - **Nạp nhanh trực tiếp trên giao diện (Tab "Tài liệu gốc"):** Tải file `.md` (bảng Tab hoặc `|`) hoặc `.json` chuẩn hóa (có sẵn nút tải file JSON mẫu) — lưu hoàn toàn offline trên trình duyệt.
   - **Cập nhật vĩnh viễn vào bản đóng gói:** Bổ sung file `.md` vào `data/sources-manifest.json`, cập nhật `data/catalog-cls.json` / `data/catalog-drugs.json`, rồi chạy:
     ```powershell
     npm run build
     ```
     Lệnh này tự động chạy kiểm định đối chiếu từng dòng (`npm run verify`), chạy bộ test logic (`npm run test`), và đóng gói lại cả `dist-web/` lẫn `dist-extension/`.
