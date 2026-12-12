# Danh mục Mã ICD-10 Chỉ định Các Nhóm Thuốc Nguy cơ Xuất toán BHYT

> **Phạm vi tài liệu:** Hệ thống hóa toàn bộ căn cứ pháp lý, điều kiện thanh toán và bảng tra cứu mã ICD-10 chuẩn hóa cho các nhóm thuốc dễ bị Bảo hiểm Xã hội xuất toán nhất trong thực hành lâm sàng, giúp bác sĩ chủ động kê đơn và bổ sung đầy đủ mã bệnh chính, mã bệnh kèm theo trên hồ sơ bệnh án.

Chi phí thuốc luôn chiếm tỷ trọng lớn nhất trong tổng chi phí khám bệnh, chữa bệnh bảo hiểm y tế tại các cơ sở khám chữa bệnh. Trong quá trình giám định chi phí y tế, cơ quan Bảo hiểm Xã hội thường xuyên xuất toán hoặc từ chối thanh toán đối với các chỉ định thuốc không đáp ứng quy định về điều kiện thanh toán, phân hạng cơ sở y tế, hoặc thiếu mã chẩn đoán bệnh tương ứng theo Bảng phân loại quốc tế về bệnh tật ICD-10.

---

## 1. Khung Pháp lý và Nguyên tắc Kê đơn Thuốc Thanh toán BHYT

### 1.1. Bốn căn cứ hợp pháp để Quỹ BHYT thanh toán chi phí thuốc

Theo quy định tại **Khoản 2 Điều 3 Thông tư số 20/2022/TT-BYT** ngày 31/12/2022 của Bộ Y tế (thay thế Thông tư số 30/2018/TT-BYT), Quỹ bảo hiểm y tế thanh toán chi phí thuốc khi chỉ định của người hành nghề phù hợp với chỉ định của **một trong bốn tài liệu pháp lý** sau:

1. Tờ hướng dẫn sử dụng thuốc kèm theo hồ sơ đăng ký thuốc đã được Bộ Y tế cấp phép.
2. Tờ hướng dẫn sử dụng thuốc biệt dược gốc, sinh phẩm tham chiếu đã được Bộ Y tế cấp phép.
3. Hướng dẫn chẩn đoán và điều trị do Bộ Y tế ban hành.
4. Dược thư Quốc gia Việt Nam phiên bản mới nhất.

### 1.2. Quy định về gắn mã ICD-10 chính và bệnh kèm theo

Căn cứ **Thông tư số 06/2026/TT-BYT** quy định về mã hóa bệnh tật theo ICD-10, **Quyết định số 1849/2026/QĐ-BYT** và **Thông tư số 26/2025/TT-BYT** về kê đơn thuốc ngoại trú, mọi y lệnh thuốc phải có chẩn đoán bệnh lý tương ứng ghi trên đơn thuốc hoặc hồ sơ bệnh án. Trường hợp người bệnh mắc bệnh lý đa tạng hoặc có đợt cấp/biến chứng, bác sĩ bắt buộc phải mã hóa đầy đủ cả **Mã bệnh chính** (`MA_BENH`) và các **Mã bệnh kèm theo** (`MA_BENH_KT`) trên bảng dữ liệu XML 2 và 3 gửi Cổng giám định BHYT.

> **Cảnh báo giám định:** Cơ quan Bảo hiểm Xã hội sẽ từ chối thanh toán nếu thuốc được chỉ định đúng với tình trạng lâm sàng thực tế nhưng trên hệ thống dữ liệu lại hoàn toàn thiếu mã ICD-10 đại diện cho bệnh lý đó.

---

## 2. Nhóm Thuốc Ức chế Bơm Proton (PPI) và Chống Loét Dạ dày - Tá tràng

Nhóm thuốc ức chế bơm proton (PPI) gồm các hoạt chất **Omeprazol, Esomeprazol, Pantoprazol, Rabeprazol, Lansoprazol** là nhóm thuốc bị rà soát và xuất toán với tần suất rất cao do chỉ định rộng rãi nhưng thiếu mã bệnh dạ dày đi kèm hoặc kê sai dạng bào chế (tiêm/uống).

### 2.1. Điều kiện thanh toán BHYT chi tiết cho nhóm PPI

Căn cứ **Phụ lục I ban hành kèm theo Thông tư 20/2022/TT-BYT**, quy định điều kiện thanh toán cho nhóm PPI được phân biệt rõ theo đường dùng:

- **Dạng uống:** Quỹ BHYT thanh toán theo chỉ định trong tờ hướng dẫn sử dụng thuốc kèm theo hồ sơ đăng ký thuốc đã được cấp phép hoặc Hướng dẫn chẩn đoán và điều trị của Bộ Y tế.
- **Dạng tiêm (Omeprazol, Esomeprazol, Pantoprazol, Rabeprazol):** Quỹ BHYT thanh toán theo chỉ định trong tờ hướng dẫn sử dụng thuốc kèm theo hồ sơ đăng ký thuốc đã được cấp phép **VÀ** chỉ định dự phòng loét dạ dày - tá tràng, xuất huyết tiêu hóa tại dạ dày, tá tràng do stress ở bệnh nhân hồi sức tích cực (ICU).

### 2.2. Bảng mã ICD-10 bắt buộc cho chỉ định PPI

Khi chỉ định thuốc PPI để điều trị bệnh lý tiêu hóa hoặc dự phòng tổn thương niêm mạc dạ dày khi kê kèm thuốc NSAID, Corticoid hay thuốc chống đông, bác sĩ phải bổ sung một trong các mã ICD-10 sau vào trường mã bệnh kèm theo:

| Mã ICD-10 | Tên bệnh / Tình trạng lâm sàng chuẩn hóa | Phạm vi áp dụng & Ghi chú |
| :--- | :--- | :--- |
| `K25` | Loét dạ dày (`K25.0` đến `K25.9`) | Điều trị loét dạ dày cấp hoặc mạn tính, có hoặc không có xuất huyết |
| `K26` | Loét tá tràng (`K26.0` đến `K26.9`) | Điều trị loét tá tràng cấp hoặc mạn tính, có hoặc không có xuất huyết |
| `K27` | Loét dạ dày - tá tràng, vị trí không xác định | Áp dụng khi chưa xác định cụ thể vị trí loét trên nội soi |
| `K29` | Viêm dạ dày và tá tràng | Bao gồm `K29.3` (Viêm dạ dày nông mạn), `K29.5` (Viêm dạ dày mạn không xác định), `K29.7` (Viêm dạ dày không xác định) |
| `K21` | Bệnh trào ngược dạ dày - thực quản | Bao gồm `K21.0` (Có viêm thực quản) và `K21.9` (Không kèm viêm thực quản) |
| `K92.2` | Xuất huyết tiêu hóa, không xác định | Áp dụng cho PPI tiêm truyền cấp cứu/hồi sức xuất huyết tiêu hóa |
| `Z92.2` | Tiền sử bản thân dùng thuốc điều trị kéo dài | Mã bổ sung ghi nhận khi dùng PPI dự phòng do kê NSAID/Corticoid kéo dài |

---

## 3. Nhóm Thuốc Bảo vệ Tế bào Gan và Hỗ trợ Chức năng Gan

Các thuốc hỗ trợ gan như **Silymarin (Silygamma)**, **L-Ornithin L-Aspartat**, **Ursodeoxycholic acid** thường bị xuất toán khi bác sĩ kê đơn cho bệnh nhân có men gan tăng nhưng trên dữ liệu XML lại chỉ ghi các mã bệnh tim mạch, đái tháo đường hoặc tiêu hóa đơn thuần.

### 3.1. Điều kiện thanh toán BHYT theo Thông tư 20/2022/TT-BYT

- **Silymarin (Silygamma):** Thanh toán điều trị hỗ trợ trong viêm gan mạn tính, xơ gan và tổn thương gan do nhiễm độc (không sử dụng cho tổn thương gan cấp tính hoặc nhiễm độc gan cấp).
- **L-Ornithin L-Aspartat (Dạng tiêm):** Quỹ BHYT chỉ thanh toán điều trị suy gan từ độ 2 trở lên, tiền hôn mê gan, hôn mê gan.
- **Ursodeoxycholic acid:** Thanh toán điều trị bệnh gan mật mạn tính (xơ gan ứ mật nguyên phát, sỏi mật cholesterol).

### 3.2. Bảng tổng hợp mã ICD-10 hợp lệ cho nhóm Thuốc Bảo vệ Gan

| Nhóm bệnh lý Gan | Mã ICD-10 | Tên bệnh chuẩn hóa theo ICD-10 |
| :--- | :--- | :--- |
| Viêm gan virus mạn | `B18.0` | Viêm gan virus B mạn tính có đồng nhiễm viêm gan virus D |
| Viêm gan virus mạn | `B18.1` | Viêm gan virus B mạn tính không có đồng nhiễm viêm gan virus D |
| Viêm gan virus mạn | `B18.2` | Viêm gan virus C mạn tính |
| Viêm gan virus mạn | `B18.9` | Viêm gan virus mạn tính, không xác định |
| Bệnh gan do rượu | `K70.0` | Gan nhiễm mỡ do rượu |
| Bệnh gan do rượu | `K70.1` | Viêm gan do rượu |
| Bệnh gan do rượu | `K70.3` | Xơ gan do rượu |
| Bệnh gan nhiễm độc | `K71.0 - K71.9` | Bệnh gan nhiễm độc (do thuốc, hóa chất, độc tố) |
| Viêm gan mạn & Xơ gan | `K73.0` | Viêm gan mạn tính kéo dài, không phân loại nơi khác |
| Viêm gan mạn & Xơ gan | `K73.2` | Viêm gan mạn hoạt động, không phân loại nơi khác |
| Viêm gan mạn & Xơ gan | `K73.9` | Viêm gan mạn tính, không xác định |
| Viêm gan mạn & Xơ gan | `K74.0` | Xơ hóa gan |
| Viêm gan mạn & Xơ gan | `K74.6` | Xơ gan khác và không xác định |
| Viêm gan mạn & Xơ gan | `K75.4` | Viêm gan tự miễn |
| Gan nhiễm mỡ & Tổn thương khác | `K76.0` | Gan (biến đổi) nhiễm mỡ, không phân loại nơi khác |
| Suy gan nặng (L-Ornithin tiêm) | `K72.0` | Suy gan cấp và bán cấp (phải ghi rõ suy gan độ 2 trở lên) |

---

## 4. Nhóm Thuốc Tác động Hệ Thần kinh, Tuần hoàn Não và Co cứng Cơ

Thuốc bổ não, tuần hoàn não và thuốc điều trị bệnh lý thần kinh bị khống chế điều kiện thanh toán khắt khe về **tỷ lệ chi trả (50%)**, phân hạng bệnh viện và chẩn đoán lâm sàng giai đoạn cấp tính.

### 4.1. Điều kiện thanh toán BHYT chi tiết (Thông tư 20/2022/TT-BYT)

| Tên hoạt chất | Đường dùng | Tỷ lệ & Điều kiện thanh toán BHYT |
| :--- | :--- | :--- |
| Peptid (Cerebrolysin concentrate) | Tiêm | Thanh toán **50%** chỉ trong 04 trường hợp: (1) Đột quỵ cấp tính; (2) Sau chấn thương sọ não; (3) Sau phẫu thuật chấn thương sọ não; (4) Sau phẫu thuật thần kinh sọ não. |
| Citicolin | Tiêm | Thanh toán **50%** trong 04 trường hợp cấp tính tương tự Cerebrolysin. **Dạng uống không được Quỹ BHYT thanh toán.** |
| Piracetam | Tiêm truyền | Quỹ BHYT chỉ thanh toán trong điều trị giật rung cơ có nguồn gốc vỏ não (Myoclonus). |
| Vinpocetin | Tiêm / Uống | Quỹ BHYT thanh toán trong điều trị triệu chứng thần kinh của sa sút trí tuệ do nguyên nhân mạch. |
| Tolperison | Uống | Quỹ BHYT chỉ thanh toán điều trị co cứng cơ sau đột quỵ. |
| Ginkgo biloba | Uống | Quỹ BHYT thanh toán điều trị: Đau do viêm động mạch; rối loạn thị giác (bệnh võng mạc tiểu đường); tai mũi họng (chóng mặt, ù tai, giảm thính lực); rối loạn tuần hoàn thần kinh cảm giác do thiếu máu cục bộ; hội chứng Raynaud. |
| Galantamin | Uống / Tiêm | **Uống:** Sa sút trí tuệ nhẹ đến trung bình trong Alzheimer. **Tiêm:** Bệnh lý thần kinh ngoại vi liên quan rối loạn vận động nội trú; liệt vận động sau bệnh tủy; mất vận động sau đột quỵ; liệt ruột/bàng quang sau mổ. |

### 4.2. Bảng mã ICD-10 chuẩn hóa cho nhóm Thuốc Thần kinh - Bổ não

| Hoạt chất thuốc | Mã ICD-10 Bắt buộc | Tên chẩn đoán ICD-10 tương ứng |
| :--- | :--- | :--- |
| Cerebrolysin / Citicolin (Tiêm) | `I63` | Nhồi máu não (Đột quỵ não cấp tính) (`I63.0` đến `I63.9`) |
| Cerebrolysin / Citicolin (Tiêm) | `I61` | Xuất huyết não (`I61.0` đến `I61.9`) |
| Cerebrolysin / Citicolin (Tiêm) | `S06` | Chấn thương nội sọ / Chấn thương sọ não (`S06.0` đến `S06.9`) |
| Cerebrolysin / Citicolin (Tiêm) | `Z98.8` | Tình trạng sau phẫu thuật thần kinh sọ não |
| Piracetam (Tiêm truyền) | `G25.3` | Giật rung cơ (Myoclonus có nguồn gốc vỏ não) |
| Vinpocetin | `F01` | Sa sút trí tuệ do nguyên nhân mạch (`F01.0` đến `F01.9`) |
| Tolperison | `I69` | Di chứng của bệnh mạch máu não kèm co cứng cơ (`I69.0` đến `I69.8`) |
| Tolperison | `G81.1` | Liệt nửa người dạng co cứng |
| Ginkgo Biloba | `I73.9` / `I73.0` | Bệnh mạch máu ngoại vi không xác định / Hội chứng Raynaud |
| Ginkgo Biloba | `H36.0*` | Bệnh lý võng mạc do đái tháo đường |
| Ginkgo Biloba | `H81.1` / `H81.3` | Chóng mặt kịch phát lành tính / Rối loạn tiền đình ngoại biên khác |
| Ginkgo Biloba | `H93.1` | Ù tai |

---

## 5. Nhóm Thuốc Điều trị Đái tháo đường và Hạ Lipid máu

Thuốc nội tiết, chuyển hóa có các quy định khống chế về tỷ lệ thanh toán theo độ tuổi, chỉ số cận lâm sàng và các bệnh lý tim mạch kết hợp.

### 5.1. Thuốc Đái tháo đường nhóm SGLT2i, GLP-1 và Insulin Analog

- **Dapagliflozin / Empagliflozin (SGLT2i):** Quỹ BHYT thanh toán **70%** cho bệnh nhân đái tháo đường týp 2 (`E11`).
- **Liraglutide (GLP-1 receptor agonist):** Quỹ BHYT thanh toán **30%** cho bệnh nhân đái tháo đường týp 2 (`E11`) đáp ứng đồng thời **03 tiêu chuẩn**:
  1. Trên 40 tuổi, BMI > 23, mắc đái tháo đường týp 2 có bệnh lý tim mạch (`I25`, `I50`) hoặc tăng huyết áp (`I10`).
  2. Không kiểm soát được đường huyết (`HbA1c > 9%`) trong thời gian dài.
  3. Suy thận vừa (`CrCl: 30–59 mL/phút`) hoặc suy thận nặng (`CrCl < 30 mL/phút`) không dùng được nhóm SGLT2i.

### 5.2. Thuốc Hạ Lipid máu (Statin và Fibrat)

Các Statin (**Atorvastatin, Rosuvastatin, Simvastatin**) và Fibrat (**Fenofibrat, Gemfibrozil**) thường bị xuất toán khi kê đơn cho bệnh nhân Tăng huyết áp (`I10`) nhưng dữ liệu XML lại bỏ sót mã Rối loạn lipid máu đi kèm.

| Nhóm thuốc / Mục tiêu | Mã ICD-10 Bắt buộc / Ưu tiên | Tên bệnh lý theo ICD-10 |
| :--- | :--- | :--- |
| Statin / Fibrat | `E78.0` | Tăng cholesterol máu thuần túy |
| Statin / Fibrat | `E78.1` | Tăng glycerid máu thuần túy |
| Statin / Fibrat | `E78.2` | Tăng lipid máu hỗn hợp |
| Statin / Fibrat | `E78.5` | Rối loạn lipid máu, không xác định |
| Phòng ngừa thứ phát | `I25.1` / `I25.9` | Bệnh tim thiếu máu cục bộ mạn (Bệnh mạch vành) |
| Phòng ngừa thứ phát | `I69.3` | Di chứng nhồi máu não |

---

## 6. Nhóm Kháng sinh Phổ rộng Yêu cầu Hội chẩn (Ký hiệu Dấu `*`)

Kháng sinh thuộc danh mục hạn chế sử dụng bắt buộc phải tuân thủ quy trình Quản lý sử dụng kháng sinh (AMS) của Bộ Y tế và có **Biên bản hội chẩn** trước khi chỉ định.

### 6.1. Quy định thanh toán BHYT đối với Kháng sinh Dấu `*`

Căn cứ **Khoản 7 Điều 5 Thông tư 20/2022/TT-BYT**, các thuốc kháng sinh có ký hiệu dấu `*` (**Meropenem, Imipenem+cilastatin, Ertapenem, Doripenem, Colistin, Linezolid, Teicoplanin, Vancomycin**) chỉ được Quỹ BHYT thanh toán khi:

1. Có **Biên bản hội chẩn** phê duyệt trước khi sử dụng (trừ trường hợp cấp cứu khẩn cấp phải hoàn thiện thủ tục hội chẩn trong vòng 24 giờ).
2. Chỉ định phù hợp với tình trạng nhiễm trùng nặng hoặc vi khuẩn kháng thuốc.

### 6.2. Mã ICD-10 tương ứng cho chỉ định Kháng sinh Phổ rộng

| Tình trạng Lâm sàng Nhiễm trùng | Mã ICD-10 chuẩn | Tên bệnh chi tiết theo ICD-10 |
| :--- | :--- | :--- |
| Nhiễm trùng huyết | `A41.0 - A41.9` | Nhiễm trùng huyết do Tụ cầu, Gram âm, hoặc không xác định |
| Sốc nhiễm khuẩn | `R57.2` | Sốc nhiễm khuẩn |
| Viêm phổi nặng / Cấp cứu | `J15.0 - J15.9` | Viêm phổi do vi khuẩn (Klebsiella, Pseudomonas, Tụ cầu...) |
| Nhiễm trùng tiết niệu phức tạp | `N39.0` | Nhiễm khuẩn hệ tiết niệu, vị trí không xác định |
| Nhiễm trùng vết mổ / Vùng bụng | `T81.4` | Nhiễm trùng sau thủ thuật / Phẫu thuật |
| Nhiễm trùng vết mổ / Vùng bụng | `K65.0` | Viêm phúc mạc cấp |

---

## 7. Nhóm Thuốc Khác có Tỷ lệ và Điều kiện Thanh toán Đặc biệt

### 7.1. Albumin (Dung dịch tiêm truyền)

- **Điều kiện BHYT:** Quỹ BHYT thanh toán **70%** trong trường hợp: Nồng độ Albumin máu ≤ 2.5 g/dL **HOẶC** Sốc **HOẶC** Hội chứng suy hô hấp tiến triển (ARDS).
- **Mã ICD-10 phù hợp:** `E88.0` (Rối loạn chuyển hóa plasma protein), `K74.6` (Xơ gan có cổ trướng nặng), `N04` (Hội chứng thận hư), `R57.0` / `R57.1` (Sốc).

### 7.2. Diacerein (Thuốc chống viêm điều trị khớp)

- **Điều kiện BHYT:** Quỹ BHYT chỉ thanh toán điều trị Thoái hóa khớp hông hoặc Thoái hóa khớp gối.
- **Mã ICD-10 hợp lệ:** `M16` (Thoái hóa khớp hông: `M16.0` đến `M16.9`) và `M17` (Thoái hóa khớp gối: `M17.0` đến `M17.9`). **Xuất toán 100% nếu kê cho Thoái hóa cột sống (`M47`).**

### 7.3. Alpha Chymotrypsin (Dạng uống)

- **Điều kiện BHYT:** Quỹ BHYT thanh toán trong điều trị phù nề sau phẫu thuật, chấn thương, bỏng. **Không thanh toán dạng tiêm.**
- **Mã ICD-10 hợp lệ:** `T14.1` (Vết thương hở), `T14.2` (Gãy xương), `T30` (Bỏng), `Z98.8` (Tình trạng sau phẫu thuật). **Xuất toán nếu kê cho Viêm họng (`J02`) hoặc Viêm phế quản (`J40`).**

### 7.4. Glutathion (Dạng tiêm)

- **Điều kiện BHYT:** Quỹ BHYT thanh toán **50%** cho bệnh nhân sau xạ trị, bệnh nhân điều trị ung thư bằng Cisplatin hoặc Carboplatin.
- **Mã ICD-10 hợp lệ:** Các mã U ác tính từ `C00` đến `C97` kết hợp mã liệu pháp hóa chất/xạ trị `Z51.0` / `Z51.1`.

---

## 8. Quy trình Kiểm soát Kê đơn và Mẫu Giải trình Thuốc Chuẩn

### 8.1. Quy trình 4 bước kiểm soát y lệnh thuốc trên phần mềm HIS/XML

1. **Bước 1 (Cấu hình HIS):** Cài đặt cảnh báo khóa cứng trên phần mềm HIS. Bắt buộc nhập mã bệnh kèm theo tương ứng (VD: bắt buộc nhập mã `B18`/`K76` mới cho phép chỉ định Silygamma; bắt buộc nhập mã `M16`/`M17` mới kê được Diacerein).
2. **Bước 2 (Kiểm tra cận lâm sàng):** Rà soát các chỉ số sinh hóa bắt buộc (Albumin ≤ 2.5 g/dL; HbA1c, BMI, CrCl đối với Liraglutide) trước khi ký duyệt đơn.
3. **Bước 3 (Kiểm tra thủ tục):** Đảm bảo Biên bản hội chẩn đối với Kháng sinh Dấu `*` được ký điện tử và lưu trữ đầy đủ trước khi xuất khoa Dược.
4. **Bước 4 (Tiền kiểm XML):** Chạy phần mềm tự động kiểm tra đối chiếu giữa Cột tên thuốc và Cột danh sách mã ICD-10 trước khi trích xuất dữ liệu Bảng 2 và Bảng 3 gửi Cổng giám định BHYT.

### 8.2. Mẫu văn bản giải trình xuất toán chi phí thuốc chuẩn

Mẫu câu giải trình chuẩn hóa dùng dán trực tiếp vào cột giải trình trên file Excel giám định BHYT:

> "[TÊN THUỐC]: Kê đơn điều trị bệnh kèm theo [TÊN BỆNH / MÃ ICD-10 KÈM THEO] ghi nhận trên HSBA/Đơn thuốc, phù hợp với Tờ HDSD được Bộ Y tế cấp phép và Thông tư 20/2022/TT-BYT; dùng đúng liều lượng và số lượng thực tế."

**Ví dụ giải trình cụ thể cho Silygamma:**

> "Silygamma (Silymarin): Chỉ định điều trị hỗ trợ bệnh kèm theo Viêm gan mạn tính (Mã ICD-10: B18.19) có ghi nhận trên hồ sơ bệnh án và phiếu khám, phù hợp Tờ hướng dẫn sử dụng thuốc và Thông tư 20/2022/TT-BYT; đúng liều dùng và số lượng."
