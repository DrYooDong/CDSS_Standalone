# Danh mục Mã ICD-10 Chỉ định Dịch vụ Kỹ thuật Cận lâm sàng Thường gặp

> **Phạm vi tài liệu:** Hệ thống hóa danh mục mã ICD-10 (Bảng phân loại quốc tế về bệnh tật và nguyên nhân tử vong phiên bản thứ 10) tương ứng với các chỉ định Dịch vụ Kỹ thuật Cận lâm sàng (CLS) thường gặp tại các cơ sở khám bệnh, chữa bệnh.
>
> **Căn cứ pháp lý BHYT:** Thông tư 06/2026/TT-BYT, Quyết định 1849/2026/QĐ-BYT, Thông tư 39/2024/TT-BYT, Thông tư 35/2016/TT-BYT, Thông tư 50/2017/TT-BYT, Quyết định 3176/QĐ-BYT và Quyết định 1740/QĐ-BYT năm 2026 của Bộ Y tế.

Tài liệu đóng vai trò cẩm nang tra cứu lâm sàng và giám định chi phí, giúp bác sĩ điều trị chủ động kê khai đầy đủ **Mã bệnh chính** và **Mã bệnh kèm theo** trên hồ sơ bệnh án (HSBA) và dữ liệu chuẩn đầu ra XML, ngăn ngừa triệt để các lỗi xuất toán BHYT do *"Chẩn đoán mã bệnh không phù hợp với dịch vụ kỹ thuật chỉ định"* hoặc *"Thiếu mã bệnh kèm theo chứng minh nhu cầu dịch vụ"*.

---

## 1. Khung Pháp lý và Nguyên tắc Mã hóa ICD-10 trong Chỉ định Cận lâm sàng

Căn cứ Hướng dẫn kỹ thuật mã hóa bệnh tật ban hành kèm theo **Quyết định 1849/2026/QĐ-BYT** và **Thông tư 06/2026/TT-BYT** của Bộ Y tế, việc ghi nhận thông tin chẩn đoán và gắn mã ICD-10 để bảo vệ quyền lợi thanh toán BHYT tuân thủ 03 nguyên tắc cốt lõi sau:

### Nguyên tắc 1: Căn cứ lâm sàng và tính logic của quá trình khám chữa bệnh

Mã bệnh chính (`MA_BENH_CHINH`) và mã bệnh kèm theo (`MA_BENH_KT`) là căn cứ duy nhất để Hệ thống thông tin giám định BHYT tự động kiểm tra tính hợp lý của chỉ định cận lâm sàng. Theo quy định tại **Mục 4.1 Phụ lục 2 Quyết định 1849/2026/QĐ-BYT**, các chẩn đoán nghi ngờ, chẩn đoán theo dõi hoặc chẩn đoán phân biệt dù bị loại trừ khi ra viện vẫn làm căn cứ hợp lệ để chứng minh nhu cầu thực hiện dịch vụ kỹ thuật. Những thông tin này bắt buộc phải được ghi nhận tại trường `CHAN_DOAN_VAO` hoặc `CHAN_DOAN_RV` theo định dạng dữ liệu chuẩn **Quyết định 3176/QĐ-BYT**.

### Nguyên tắc 2: Phân định vai trò Mã bệnh chính và Mã bệnh kèm theo

- **Bệnh chính (`MA_BENH_CHINH`):** Là bệnh hoặc tình trạng bệnh lý đòi hỏi nhiều nguồn lực y tế nhất (chi phí, nhân lực, dịch vụ) trong đợt khám chữa bệnh. Cơ sở y tế chỉ được ghi duy nhất **01 mã bệnh chính**. Một số mã bệnh đặc thù (như mã dấu sao `*`, dải mã nguyên nhân bên ngoài `V01-Y98`, mã tác nhân vi khuẩn `B95-B98`, hoặc mã kháng thuốc `U82-U85`) **không bao giờ** được phép sử dụng làm mã bệnh chính.
- **Bệnh kèm theo (`MA_BENH_KT`):** Là các bệnh lý đồng mắc cùng tồn tại hoặc phát sinh trong đợt điều trị có ảnh hưởng trực tiếp đến việc chỉ định thêm các xét nghiệm, chẩn đoán hình ảnh. Hệ thống dữ liệu BHYT cho phép ghi tối đa **12 mã bệnh kèm theo** (phân cách bằng dấu chấm phẩy `;`). Việc thiếu mã bệnh kèm theo là nguyên nhân hàng đầu khiến các chỉ định CLS bị cơ quan BHYT xuất toán.

### Nguyên tắc 3: Áp dụng dải mã triệu chứng (Chương XVIII) và yếu tố tiếp cận y tế (Chương XXI)

Trong trường hợp bệnh nhân mới vào viện hoặc chưa có chẩn đoán xác định tên bệnh cụ thể, bác sĩ lâm sàng phải khai thác các mã thuộc **Chương XVIII** (Triệu chứng, dấu hiệu và bất thường lâm sàng/cận lâm sàng `R00-R99`) hoặc **Chương XXI** (Các yếu tố ảnh hưởng đến tình trạng sức khỏe `Z00-Z99`) để làm mã chẩn đoán kèm theo hoặc triệu chứng chỉ định.

> **Ví dụ lâm sàng:** Khi bệnh nhân sốt chưa rõ nguyên nhân, việc đăng ký mã `R50` (Sốt không rõ nguyên nhân) hoặc `R72` (Bất thường về bạch cầu) sẽ bảo vệ tính hợp lý cho y lệnh xét nghiệm Công thức máu, CRP hoặc Procalcitonin.

---

## 2. Bảng Tra cứu Mã ICD-10 Chỉ định Xét nghiệm Huyết học và Đông máu

Xét nghiệm Huyết học và Đông máu đòi hỏi các mã bệnh lý về dòng tế bào máu, hội chứng xuất huyết hoặc phản ứng nhiễm trùng hệ thống để chứng minh tính cần thiết về mặt chuyên môn.

| Tên Dịch vụ Kỹ thuật CLS | Mục đích Chuyên môn & Điều kiện Thanh toán BHYT | Mã ICD-10 Gợi ý Bổ sung vào HSBA (`MA_BENH_KT`) |
| :--- | :--- | :--- |
| Tổng phân tích tế bào máu ngoại vi (máy đếm tự động laser / nhuộm tiêu bản) | Đánh giá tình trạng thiếu máu, nhiễm trùng, suy tủy, hoặc rối loạn dòng bạch cầu/tiểu cầu. Theo Thông tư 35/2016/TT-BYT, hệ thống tự động hoàn toàn nhuộm tiêu bản thanh toán 01 lần/đợt khi có nghi ngờ bất thường tế bào. | `D50` đến `D53`: Thiếu máu do dinh dưỡng; `D56`: Thalassemia; `D61.9`: Suy tủy xương không xác định; `D64.9`: Thiếu máu không đặc hiệu; `D69.3`: Giảm tiểu cầu miễn dịch nguyên phát; `D69.5`: Giảm tiểu cầu thứ phát; `R72`: Bất thường về bạch cầu; `A41.9`: Nhiễm trùng huyết không xác định |
| Định lượng Ferritin / Sắt huyết thanh | Chẩn đoán phân biệt thiếu máu thiếu sắt với thiếu máu trong bệnh mạn tính, theo dõi rối loạn chuyển hóa sắt. | `D50.0`: Thiếu máu thiếu sắt thứ phát do mất máu; `D50.9`: Thiếu máu thiếu sắt không xác định; `E83.1`: Rối loạn chuyển hóa sắt (Bệnh nhiễm sắc tố sắt); `N18.5`: Suy thận mạn giai đoạn 5 (có dùng Erythropoietin) |
| Thời gian Prothrombin (PT/TQ) & APTT (TCK) | Đánh giá chức năng đông máu ngoại sinh và nội sinh, theo dõi điều trị thuốc chống đông, chuẩn bị phẫu thuật/thủ thuật, hoặc rà soát nguy cơ chảy máu. | `D65`: Đông máu nội mạch rải rác (DIC); `D68.0`: Bệnh Von Willebrand; `D68.2`: Thiếu hụt di truyền yếu tố đông máu khác; `D68.3`: Rối loạn đông máu do chất chống đông trong máu; `K74.6`: Xơ gan khác và không xác định; `K72.0`: Suy gan cấp và bán cấp; `Z92.1`: Tiền sử dùng thuốc chống đông kéo dài |
| Định lượng Fibrinogen / D-Dimer | Chẩn đoán hội chứng tiêu fibrin, tắc mạch huyết khối, nghi ngờ thuyên tắc phổi hoặc đông máu nội mạch rải rác. | `D65`: Đông máu nội mạch rải rác (Hội chứng tiêu fibrin); `I26.9`: Thuyên tắc mạch phổi không có tim phổi cấp; `I80.2`: Viêm tĩnh mạch và huyết khối tĩnh mạch sâu chi dưới; `I63.9`: Nhồi máu não không xác định; `R57.2`: Sốc nhiễm khuẩn |
| Định nhóm máu hệ ABO / Rh(D) | Xác định nhóm máu chuẩn bị truyền máu hoặc phẫu thuật cấp cứu. **Lưu ý:** Nếu bệnh nhân không phẫu thuật hoặc không truyền máu, chỉ định này dễ bị xuất toán. | `D64.9`: Thiếu máu nặng có chỉ định truyền máu; `K92.2`: Xuất huyết tiêu hóa không xác định; `T07`: Đa chấn thương không xác định; `Z52.0`: Người hiến máu |

---

## 3. Bảng Tra cứu Mã ICD-10 Chỉ định Xét nghiệm Sinh hóa và Dấu ấn Sinh học

Các xét nghiệm sinh hóa máu thường bị giám định BHYT kiểm tra chặt chẽ về điều kiện thanh toán theo **Thông tư 39/2024/TT-BYT**, **Thông tư 50/2017/TT-BYT** và các Hướng dẫn chẩn đoán chuyên môn như **Quyết định 1740/QĐ-BYT** năm 2026.

| Tên Dịch vụ Kỹ thuật CLS | Mức khống chế & Điều kiện BHYT (TT 39/2024 & TT 50/2017) | Mã ICD-10 Chuẩn để Bảo vệ Chỉ định |
| :--- | :--- | :--- |
| Định lượng Procalcitonin (PCT) | Thanh toán khi có tình trạng nhiễm trùng nặng với SOFA ≥ 2 hoặc Lactat máu > 1 mmol/L, hoặc thỏa mãn 2/3 tiêu chuẩn qSOFA (Nhịp thở ≥ 22 lần/phút, HA tâm thu ≤ 100 mmHg, Glasgow < 15). Tần suất: Sốc nhiễm trùng tối đa 01 lần/24h; Nhiễm trùng nặng tối đa 01 lần/48h. Không thanh toán đồng thời với CRP trừ trường hợp đặc biệt. | `R57.2`: Sốc nhiễm khuẩn; `A41.5`: Nhiễm trùng huyết do vi trùng Gram âm khác; `A41.9`: Nhiễm trùng huyết không xác định; `J15.9`: Viêm phổi do vi khuẩn không xác định; `N17.9`: Suy thận cấp không xác định; `D76.2`: Hội chứng thực bào tế bào máu liên quan nhiễm trùng |
| Định lượng CRP / CRP-hs | Chẩn đoán nhiễm trùng (viêm phổi, viêm ruột, viêm tụy, xơ gan, nhiễm trùng sau mổ) hoặc đánh giá nguy cơ mạch vành (đối với CRP-hs). | `J18.9`: Viêm phổi không xác định; `K85.9`: Viêm tụy cấp không xác định; `K52.9`: Viêm dạ dày ruột không nhiễm trùng; `I25.1`: Bệnh tim do xơ vữa động mạch; `M06.9`: Viêm khớp dạng thấp không xác định |
| Định lượng HbA1c [Máu] | Theo Thông tư 39/2024/TT-BYT, thanh toán định kỳ tối thiểu sau mỗi 90 ± 3 ngày để đánh giá kết quả điều trị đái tháo đường. Đái tháo đường thai kỳ dùng Insulin làm mỗi 30 ngày. | `E11.9`: Đái tháo đường týp 2 chưa có biến chứng; `E10.9`: Đái tháo đường týp 1 chưa có biến chứng; `O24.4`: Đái tháo đường xuất hiện trong thai kỳ |
| Định lượng AST (SGOT) / ALT (SGPT) / GGT | Đánh giá hoại tử tế bào gan và tổn thương đường mật. Theo Quyết định 1740/QĐ-BYT năm 2026, ngưỡng ULN ALT chuẩn là 30 U/L ở nam và 19 U/L ở nữ. Diễn tiến men gan tăng kéo dài > 6 tháng là căn cứ xác định viêm gan mạn. | `B18.1`: Viêm gan virus B mạn không có tác nhân delta; `B18.2`: Viêm gan virus C mạn tính; `K70.3`: Xơ gan do rượu; `K71.6`: Bệnh gan nhiễm độc có tổn thương gan khác; `K76.0`: Gan nhiễm mỡ không phân loại nơi khác |
| Định lượng Ure / Creatinin / Điện giải đồ | Đánh giá chức năng lọc của thận và rối loạn thăng bằng điện giải kiềm toan. | `N17.0`: Suy thận cấp có hoại tử ống thận; `N18.5`: Suy thận mạn giai đoạn 5; `I10`: Bệnh lý tăng huyết áp; `E87.6`: Hạ kali máu; `E87.1`: Giảm áp suất thẩm thấu và giảm Na máu |
| Định lượng BNP / NT-proBNP | Chẩn đoán và theo dõi suy tim. Theo Thông tư 35/2016/TT-BYT, BNP thanh toán theo giá BNP khi bệnh nhân suy thận, thanh toán theo NT-proBNP khi không suy thận. | `I50.0`: Suy tim sung huyết; `I50.9`: Suy tim không xác định; `I25.5`: Bệnh cơ tim thiếu máu cục bộ; `N18.9`: Bệnh thận mạn không xác định |
| Định lượng Troponin I / Troponin T (hoặc hs-Troponin) | Chẩn đoán hội chứng mạch vành cấp, nhồi máu cơ tim cấp hoặc viêm cơ tim. | `I21.9`: Nhồi máu cơ tim cấp không xác định; `I20.0`: Đau thắt ngực không ổn định; `I40.9`: Viêm cơ tim cấp không xác định |
| Các dấu ấn chỉ điểm khối u (CEA, AFP, CA 125, CA 19-9, CA 15-3, PSA) | Theo Thông tư 35/2016/TT-BYT và Thông tư 50/2017/TT-BYT, chỉ thanh toán khi nghi ngờ u hoặc theo dõi tái phát/di căn ung thư đã xác định. Không thanh toán tầm soát đại trà khi không có triệu chứng hay u nền. | `C22.0`: Ung thư biểu mô tế bào gan (AFP, PIVKA II); `C50.9`: Ung thư vú (CA 15-3, CEA); `C56`: Ung thư buồng trứng (CA 125); `C25.9`: Ung thư tụy (CA 19-9); `C16.9`: Ung thư dạ dày (CA 72-4, CEA); `C61`: Ung thư tuyến tiền liệt (PSA) |

---

## 4. Bảng Tra cứu Mã ICD-10 Chỉ định Xét nghiệm Vi sinh và Sinh học Phân tử

Xét nghiệm vi sinh và sinh học phân tử có chi phí cao nên luôn thuộc nhóm đối tượng trọng điểm trong các đợt giám định chuyên đề BHYT.

| Tên Dịch vụ Kỹ thuật CLS | Mốc thời gian & Quy định Thanh toán BHYT (TT 39/2024/TT-BYT) | Mã ICD-10 Bắt buộc Kèm theo (`MA_BENH_KT`) |
| :--- | :--- | :--- |
| HBV đo tải lượng Real-time PCR | Được bác sĩ đơn vị điều trị viêm gan chỉ định. Thanh toán lần đầu; khi đang điều trị thanh toán mốc tuần thứ 12, 24, 48, sau đó định kỳ mỗi 24–48 tuần hoặc khi ALT tăng không rõ nguyên nhân / nghi ngờ bùng phát virus. | `B18.0`: Viêm gan virus B mạn có đồng nhiễm delta; `B18.1`: Viêm gan virus B mạn không có đồng nhiễm delta; `B18.19`: Viêm gan virus B mạn tính giai đoạn khác/không xác định; `K74.0`: Xơ hóa gan |
| HCV đo tải lượng Real-time PCR | Thanh toán lần đầu; khi điều trị thanh toán lần 2 tại tuần thứ 12 sau khi kết thúc phác đồ điều trị để xác định đáp ứng vi sinh bền vững (SVR). | `B18.2`: Viêm gan virus C mạn tính; `K74.6`: Xơ gan khác và không xác định |
| Cấy máu và định danh vi khuẩn / Kháng sinh đồ | Chỉ định khi nghi ngờ nhiễm khuẩn huyết, sốc nhiễm trùng, sốt kéo dài không rõ nguyên nhân. | `A41.9`: Nhiễm trùng huyết không xác định; `R57.2`: Sốc nhiễm khuẩn; `R50.9`: Sốt không xác định |
| Clostridium difficile nuôi cấy / Test nhanh miễn dịch | Thanh toán cho người bị tiêu chảy nghi ngờ nhiễm C. difficile sau đợt điều trị kháng sinh kéo dài. | `A04.7`: Viêm đại tràng do Clostridium difficile; `K52.9`: Viêm dạ dày ruột không nhiễm trùng; `Y40`: Tác dụng phụ của kháng sinh trong điều trị |
| Helicobacter pylori nuôi cấy & Kháng sinh đồ | Chỉ định sau khi điều trị phác đồ kháng sinh trên 15 ngày nhưng H. pylori vẫn dương tính dai dẳng. | `K25.9`: Loét dạ dày không xác định; `K26.9`: Loét tá tràng không xác định; `K29.5`: Viêm dạ dày mạn không xác định |

---

## 5. Bảng Tra cứu Mã ICD-10 Chỉ định Chẩn đoán Hình ảnh và Thăm dò Chức năng

Chẩn đoán hình ảnh cao cấp (như CT-Scanner đa dãy, MRI, PET/CT) quy định điều kiện chặt chẽ về phân hạng bệnh viện và phê duyệt hội chẩn theo **Thông tư 35/2016/TT-BYT** và **Thông tư 39/2018/TT-BYT**.

| Nhóm Kỹ thuật Chẩn đoán Hình ảnh | Điều kiện Phê duyệt & Quy định BHYT | Mã ICD-10 Phù hợp Chỉ định trên HSBA |
| :--- | :--- | :--- |
| Siêu âm Doppler màu tim / Mạch máu | Đánh giá bệnh lý van tim, suy tim, phình tắc mạch máu. Thanh toán 01 lần đối với hệ thống mạch máu đối xứng hai bên. | `I05.0`: Hẹp van hai lá do thấp; `I34.0`: Hở van hai lá không do thấp; `I50.9`: Suy tim không xác định; `I70.2`: Xơ vữa động mạch chi dưới; `I80.2`: Viêm tắc tĩnh mạch sâu |
| Chụp X-quang số hóa (1 phim / 2 phim) | Chẩn đoán bệnh lý hô hấp, xương khớp, bụng cấp. Mỗi tư thế chụp áp dụng cho 01 vị trí giải phẫu. | `J18.0`: Viêm phế quản phổi không xác định; `M47.8`: Thoái hóa cột sống khác; `S52.5`: Gãy đầu dưới xương quay; `K56.6`: Tắc ruột khác và không xác định |
| Chụp CT-Scanner từ 1 đến 32 dãy | Cần Giám đốc cơ sở y tế phê duyệt danh mục chỉ định hoặc hội chẩn trước khi thực hiện. | `S06.9`: Tổn thương nội sọ không xác định (Chấn thương sọ não); `I63.9`: Nhồi máu não không xác định; `K85.9`: Viêm tụy cấp không xác định; `R10.0`: Bụng cấp |
| Chụp CT-Scanner 64 dãy đến 128 dãy / 256 dãy | Thanh toán theo giá kỹ thuật khi chụp hệ động mạch (não, vành, chủ, tạng, chi), tưới máu não, hoặc đánh giá ung thư/đa chấn thương. Trường hợp khác chỉ thanh toán bằng giá CT 1–32 dãy. | `I20.0`: Đau thắt ngực không ổn định (Chụp động mạch vành); `I71.0`: Tách động mạch chủ ngực bụng; `C34.9`: Ung thư phế quản phổi không xác định (Đánh giá di căn); `T07`: Đa chấn thương |
| Chụp Cộng hưởng từ (MRI) | Cần phê duyệt hội chẩn hoặc đúng danh mục chỉ định kỹ thuật được BHXH chấp thuận. | `G35`: Xơ cứng rải rác; `M50.1`: Bệnh đĩa đệm cột sống cổ có bệnh rễ thần kinh; `M51.1`: Bệnh đĩa đệm cột sống thắt lưng có bệnh rễ thần kinh; `C71.9`: U ác của não không xác định |
| Chụp PET/CT | Chỉ thanh toán cho bệnh nhân ung thư đã chẩn đoán xác định để phân giai đoạn, phát hiện tái phát/di căn hoặc đánh giá đáp ứng điều trị (tối đa 01–02 lần/12 tháng). | `C34`: Ung thư phổi không tế bào nhỏ; `C18`: Ung thư đại tràng; `C50`: Ung thư vú; `C81` đến `C85`: U lympho ác tính (Lymphoma) |
| Điện tâm đồ (ECG) / Điện não đồ (EEG) | Thăm dò nhịp tim và sóng điện não đồ trong động kinh hoặc biến cố mạch máu não. | `I48.9`: Rung nhĩ và cuồng động nhĩ không xác định; `I49.9`: Loạn nhịp tim không xác định; `G40.9`: Động kinh không xác định |
| Nội soi Dạ dày - Tá tràng / Đại tràng | Chẩn đoán loét, xuất huyết tiêu hóa, polyp hoặc nghi ngờ ung thư đường tiêu hóa. | `K25.9`: Loét dạ dày; `K26.9`: Loét tá tràng; `K92.2`: Xuất huyết tiêu hóa không xác định; `K63.5`: Polyp đại tràng |

---

## 6. Sổ tay Kiểm soát Lỗi Mã hóa ICD-10 dành cho Bác sĩ Lâm sàng

Để bảo vệ 100% chi phí cận lâm sàng khi giám định BHYT điện tử trên Cổng dữ liệu BHXH Việt Nam, bác sĩ điều trị và nhân viên nhập liệu y tế cần tuân thủ **Quy trình kiểm soát 4 bước** trước khi ký phát y lệnh:

### Bước 1: Đối chiếu Tên Dịch vụ Kỹ thuật với Tên Bệnh lý tương ứng

Trước khi chỉ định một xét nghiệm chuyên sâu hoặc chẩn đoán hình ảnh đắt tiền, bác sĩ phải rà soát: *"Bệnh nhân này có mã ICD-10 nào thể hiện tổn thương của cơ quan tương ứng hay chưa?"*. Nếu chưa có, bắt buộc phải bổ sung mã bệnh kèm theo (`MA_BENH_KT`).

### Bước 2: Chuẩn hóa bộ mã trên Phần mềm Quản lý Bệnh viện (HIS)

- Không ghi mã bệnh lý chung chung (3 ký tự) khi đã có mã chi tiết (4 hoặc 5 ký tự) theo quy định tại Phụ lục ban hành kèm theo **Thông tư 06/2026/TT-BYT**.
- Trường hợp bệnh nhân mắc bệnh mạn tính điều trị ngoại trú dài ngày theo Phụ lục I **Thông tư 25/2025/TT-BYT**, phải chọn đúng mã loại hình KCB (`MA_LOAI_KCB = 05` hoặc `08`) theo **Quyết định 1804/QĐ-BYT** năm 2026.

### Bước 3: Đảm bảo khoảng cách thời gian chỉ định (Tần suất)

- **Với HbA1c:** Kiểm tra khoảng cách xét nghiệm trước đó đã đủ `90 ± 3 ngày` hay chưa (ĐTĐ thai kỳ dùng Insulin mỗi 30 ngày).
- **Với HBV/HCV PCR:** Kiểm tra bệnh nhân đang ở mốc tuần điều trị nào (tuần 12, 24, 48) hoặc có ghi nhận ALT tăng bùng phát trong tờ điều trị hay không.
- **Với Procalcitonin:** Kiểm tra khoảng cách 24h (sốc nhiễm trùng) hoặc 48h (nhiễm trùng nặng) và xác nhận không làm đồng thời với CRP.

### Bước 4: Mẫu câu giải trình Excel chuẩn khi gặp cảnh báo giám định

Khi cơ quan BHYT gửi danh sách cảnh báo hoặc từ chối thanh toán trên file Excel, bác sĩ hoặc cán bộ tổng hợp sử dụng mẫu giải trình ngắn gọn, bám sát văn bản pháp quy sau:

> "Bệnh nhân chẩn đoán chính [Mã ICD-10 chính], bổ sung mã bệnh kèm theo [Mã ICD-10 kèm theo] phản ánh đúng tình trạng lâm sàng và cận lâm sàng ghi nhận trên HSBA; chỉ định [Tên DVKT CLS] hoàn toàn phù hợp với điều kiện thanh toán tại [Thông tư 39/2024/TT-BYT / Thông tư 35/2016/TT-BYT / Quyết định 1740/QĐ-BYT]. Đề nghị cơ quan BHXH xem xét chấp nhận thanh toán."
