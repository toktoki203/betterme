# Kiểm thử nghiệm thu BetterMe V8

Đây là kịch bản cho bản triển khai tương lai. Chỉ đánh dấu đạt sau khi thực sự chạy. Đọc [luồng](USER_FLOW.md), [quy tắc](BUSINESS_RULES.md) và [ảnh đối chiếu](../referrence/minimal-v8/README.md).

## Chuẩn bị

- Chạy trước và sau thay đổi từ `apps/local-first` bằng `node --test attendance.test.cjs tests/*.cjs`. Dùng checkout đủ media cho bộ kiểm thử tài sản. Đối chiếu cả log lỗi có sẵn. Không bỏ bài kiểm thử cũ để đạt số đẹp.
- Chạy `python3 -m http.server 8000 --directory dist` trong cùng thư mục. Tạo hồ sơ trình duyệt thử nghiệm riêng, không dùng dữ liệu cá nhân. Ghi lại phiên bản, trình duyệt, thiết bị, múi giờ, SHA gốc và SHA kiểm thử.
- Dùng fixture có ngày cố định trong test thay vì sửa đồng hồ máy hay ghi cứng ngày vào sản phẩm. Tuần mẫu là 14–20/12/2026. Hồ sơ Minh 30 tuổi, tăng cơ, ưu tiên vai và lưng, mới tập, gym, db + bench + cable, ngày [0,2,4], 30 phút. Khi cần bắt đầu buổi mẫu, chọn ngày thử thứ Sáu 18/12. Không lấy các số mẫu làm kết quả bắt buộc cho engine phiên bản mới.
- Chạy trên 320 × 568, 390 × 844 và 430 × 932. Thử Chromium và WebKit khi có, Safari iPhone thật nếu có thiết bị. Báo đúng loại môi trường.

## A · Thiết lập

- [ ] **A01** Người mới thấy bước mục tiêu và đường khôi phục. Người có hồ sơ vào thẳng Home.
- [ ] **A02** Có 4 bước và kết quả. Chọn Tăng cơ → Vai và lưng → Áp dụng. Đổi sang Sức mạnh phải bỏ preset trước. Đóng bảng không áp nháp.
- [ ] **A03** Chọn gym, bỏ trống, thử xác nhận. Sau đó chọn 3 dụng cụ, quay lại, chuyển nhà, kiểm tra không phát sinh máy gym. “Xem thêm” phải tới được mọi ID trong danh mục chọn.
- [ ] **A04** Thử 1, 2, 3, 4, 5 ngày và biên Chủ nhật. Xác nhận chỉ 2–4 ngày riêng biệt. Đổi 20/30/45 phút không đổi ngày. Quay lại còn đúng lựa chọn.
- [ ] **A05** Chặn tuổi 17, 18,5 và 121. Chấp nhận 18 và 120 nếu hợp lệ. Kiểm tra tên mặc định, tên có dấu, tên cũ, chuỗi nhập không hợp lệ và đọc lại sau backup.
- [ ] **A06** Câu hỏi sức khỏe chưa trả lời, trả lời cần tạm dừng và hồ sơ đang có cờ chặn. Không được tạo lối tập qua thư viện, Coach, thanh mini hay tiếp tục.
- [ ] **A07** Xem 7 ngày, mở từng buổi. Kiểm tra số hiệp, thiết bị, giới hạn giây. Xem hoặc hủy không ghi. Chạm xác nhận hai lần chỉ tạo một phiên bản.
- [ ] **A08** Thử bản sao lưu cũ, lịch nâng cao 5 ngày và hồ sơ không có identity. Các lịch cũ không bị reset về mặc định khi chỉ mở màn chỉnh.

## B · Hôm nay và điều hướng

- [ ] **B01** Mỗi trạng thái trong bảng Home có đúng hành động chính. Ngày xem ở Tập luyện không thay buổi hôm nay. Không quảng bá tập khi bị chặn hoặc nghỉ.
- [ ] **B02** Từ Home khi có lịch hợp lệ, một chạm mở ngay bài đầu. Bỏ lỡ buổi trước không làm tăng tải tự động. Rút còn 20 phút phải duyệt trước, không đổi các ngày còn lại. Thử cả trường hợp không có phương án.
- [ ] **B03** Có 4 tab, chỉ báo khớp cả tab cuối. Thử từng lối vào Coach cũ theo bảng chuyển vị trí. Không có tab ẩn nhận focus hoặc lối gọi chỉ số 4 không hợp lệ.
- [ ] **B04** Bỏ qua gợi ý, đổi tab, tải lại rồi mở lịch sử. Không nhân đôi hoặc tự chấp nhận gợi ý cũ. Không có nút giả.

## C · Buổi tập

- [ ] **C01** Một chạm ghi một hiệp khi hợp lệ. Thử hai lần nhanh, giá trị sai, hai bên, kg, số lần, giây, phút. Kiểm tra count, results và queue.
- [ ] **C02** Lỗi tải video vẫn xem được hướng dẫn và ghi hiệp. Đổi bài phải đúng dụng cụ và không sửa kết quả đã ghi.
- [ ] **C03** Nghỉ, cộng 15 giây, bỏ qua, đưa ứng dụng ra nền, quay lại. Hết giờ không tự ghi hiệp. Hoàn tác cả khi nghỉ và khi vừa đủ hiệp.
- [ ] **C04** Tạm dừng, đóng rồi mở lại, tải lại tab, tiếp tục đúng vị trí. Báo đau giữa buổi không ghi thêm hiệp. Lỗi lưu khi báo đau vẫn có cảnh báo.
- [ ] **C05** Thử lưu buổi đầy đủ, dừng sớm có hiệp, bỏ qua không hiệp và buổi thêm. Kiểm tra từng trạng thái trên Home, nhật ký và Tiến độ.

## D · Dữ liệu và chất lượng giao diện

- [ ] **D01** Thêm món, chỉnh dữ liệu, thêm 250 ml, qua ngày mới và kiểm tra tổng. Thiếu macro phải có trạng thái thiếu. Không dùng số liệu ảnh mẫu cho hồ sơ trống.
- [ ] **D02** Một lần điểm danh, hai buổi trong cùng ngày, buổi qua nửa đêm, ngày nghỉ và đổi lịch giữa tuần. Kiểm tra ngày tập khác với số buổi và tỷ lệ theo lịch.
- [ ] **D03** Xuất JSON, nhập lại, hủy khôi phục, nhập tệp lỗi và xung đột hai tab. Thử kho hết chỗ hoặc giả lập write thất bại. Không làm mất dữ liệu đã lưu hoặc báo thành công sai.
- [ ] **D04** Đọc được chữ tiếng Việt ở cỡ lớn, không tràn ngang. Vùng chạm ≥ 44 px. Khi bàn phím mở, thông báo lỗi, CTA cuối và trường nhập không che nhau.
- [ ] **D05** Dùng bàn phím, đọc màn hình và giảm chuyển động. Dấu chọn có nhãn, đóng bảng trả focus. Không ép chuyển động hoặc đọc đồng hồ mỗi giây.
- [ ] **D06** Chụp 8 góc nhìn tương ứng thư mục tham chiếu và các màn xem trước, nghỉ, tổng kết. So hành động chính, độ thoáng, khả năng đọc và dữ liệu. Không yêu cầu khớp từng pixel nếu làm giảm khả năng sử dụng.

## Bàn giao

Điền một dòng cho mỗi ca, gồm ID, phiên bản, môi trường, kết quả đạt / lỗi / chưa chạy / bị chặn, bằng chứng và cách tái hiện. Lỗi chặn an toàn, mất dữ liệu, sai buổi, ghi trùng hoặc hỏng khôi phục phải được nêu riêng trước khi đề nghị phát hành.

Đo thời gian tạo lịch từ lúc thấy mục tiêu đến khi Home mở sau xác nhận. Mốc 90 giây là mục tiêu thử nghiệm. Chỉ báo thời gian thực đo, cỡ mẫu và tỷ lệ hoàn tất khi có dữ liệu. Tách thời gian test tự động khỏi trải nghiệm người thật.
