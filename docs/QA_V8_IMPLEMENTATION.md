# BetterMe V8 Minimal · Bàn giao và QA

- Nhánh làm việc: `feature/betterme-v8-minimal`, gốc `5d28d5cd9bc7cc96f4939c72280cf46ab3d6757a` (nhánh `docs/betterme-v8-handoff`, PR #2).
- Giao diện: `apps/local-first/dist`. Màu đỏ, 4 tab, ảnh từ bộ tài sản của PR; không đưa ảnh chụp nguyên màn hình vào giao diện. Không đổi engine, catalog, IndexedDB, version/state, backup schema, app gốc, hay thêm backend. Không merge hay thay bản công khai.
- Chạy: `cd apps/local-first && node --test attendance.test.cjs tests/*.cjs`. Chạy thử riêng: `python3 -m http.server 8000 --directory dist`. Khi tự thử, chọn hồ sơ mới hoặc một origin thử nghiệm; không dùng bản sao lưu thật. Bản source phát hành không chứa fixture đã nạp hay ngày giả lập.

## Thay đổi theo chặng

| Chặng | Đã triển khai |
|---|---|
| A · Tạo lịch | 4 bước và màn kết quả. Mục tiêu có hình, chọn vai/lưng qua bản đồ trước/sau và nút chữ, dụng cụ có bảng xác nhận/hủy riêng, chọn riêng 2–4 ngày và 20/30/45 phút. Tuổi và câu hỏi an toàn ở bước cuối. Kế hoạch 7 ngày từ engine trước khi ghi. |
| B · Hôm nay | Lịch ngang và một CTA theo trạng thái. Hôm nay độc lập ngày đang xem ở tab Tập luyện. Xem và xác nhận buổi rút gọn riêng cho hôm nay, không sửa lịch tuần. Không tự chuyển, gộp hoặc tăng tải vì lỡ buổi. |
| C · Player | Video đúng bài và hướng dẫn chữ; nút tăng/giảm và hoàn thành một tay; kiểm tra đầu vào, khóa ghi trùng, nghỉ +15 giây, bỏ nghỉ, hoàn tác; báo đau, tạm dừng, lưu và tổng kết. |
| D · Dinh dưỡng và Tiến độ | Nhật ký đúng ngày; hiển thị phần thiếu thay vì suy số; nước và thao tác thêm nhanh. Tuần/tháng, số ngày tập riêng điểm danh, tỷ lệ lịch loại buổi thêm/trùng; giấu tỷ lệ nếu không có mẫu số đáng tin. |

### Coach chuyển đi đâu?

- Hôm nay → Điểm danh và gợi ý: một gợi ý theo quy tắc và dữ liệu hiện có. Chỉ ghi phản hồi khi người dùng bấm.
- Avatar → Gợi ý & tùy chỉnh: xem tiếp, bỏ qua, xem lại, báo mệt, điều chỉnh vai, truy cập lịch sử kế hoạch.
- Tập luyện → Kế hoạch / Thư viện: lịch, thiết bị, tìm/lọc bài và tùy chỉnh. Tiến độ → Nhận xét & lịch sử kế hoạch: nhận xét sau buổi, chu kỳ và kế hoạch đã lưu.
- Avatar → Sao lưu & khôi phục; người mới vào được khôi phục ngay ở bước mục tiêu.

## Bằng chứng và trạng thái

- Nền PR #2: **26/26** test Node. Sau tích hợp: **40/40**. Kiểm thử Node gồm lưu/khôi phục, ngoại lệ ghi, lặp thao tác, tình trạng an toàn và phạm vi ngày/dụng cụ; không thay cho test thiết bị thật.
- Chromium cloud: dữ liệu test riêng, ngày địa phương mô phỏng **18/12/2026**, ảnh chụp sau ở khung **390 × 844**, đối chiếu 5 màn có sẵn ở baseline. Kiểm tra ngang màn lịch ở ba khung đặt **320, 390, 430 CSS px**; vùng nội dung Chromium đo lần lượt 305 (thanh cuộn desktop), 390, 430 và khớp scrollWidth. Không diễn giải là Safari iPhone thật.
- Hồ sơ mẫu bằng tay: tăng cơ → chạm vai → tạ đơn + ghế + máy cáp → T4/T6/CN, 30 phút. Tuổi 17 bị chặn. Tuần xem trước có 3 buổi 26/29/28 phút và 4 ngày nghỉ; xác nhận mới mở Home. Hồ sơ mô phỏng có 553 kcal, 750 ml, 2/3 buổi = 67%, 54 phút, 15 hiệp, 2 ngày tập.
- Ảnh 01–08 tương ứng tài liệu, thêm 09 kết quả quiz, 10 giờ nghỉ, 11 tổng kết, 12 chặn an toàn. Ảnh `truoc-*` là baseline từ cùng fixture riêng, không phải ảnh thiết kế.

| QA | Kết quả có bằng chứng | Giới hạn/việc còn lại |
|---|---|---|
| A01 | Browser: tự vào mục tiêu, thấy nút khôi phục; hồ sơ có sẵn vào Home. | — |
| A02 | Browser: thấy 1/4 đến kết quả; chạm vai và Áp dụng; Node kiểm tra reset preset. | Tổ hợp bàn phím/VoiceOver chưa đủ. |
| A03 | Browser: gym rỗng báo lỗi; chọn đúng 3 dụng cụ. Node kiểm tra ID và đổi môi trường. | Không thử từng thiết bị còn lại bằng tay. |
| A04 | Browser: đổi T2 sang CN không đổi 30 phút; 3 buổi/90 phút. Node kiểm tra ngày hợp lệ và biên. | Chưa lặp mọi cấu hình ở mọi kích thước. |
| A05 | Browser: 17 chặn, 30 và tên mặc định lưu. Node kiểm tra ranh tuổi, tên/backup. | Chưa lặp tất cả bằng UI. |
| A06 | Browser: hồ sơ báo đau không có nút chạy/tiếp tục, nút mở cảnh báo. Node kiểm tra khóa và hồ sơ tạm dừng. | Chưa thử toàn bộ đường vào với VoiceOver. |
| A07 | Browser: 7 ngày, đúng 3 buổi ≤30 phút, chỉ lưu khi xác nhận. Node kiểm tra chống ghi đúp. | Chưa mở từng ngày bằng tay. |
| A08 | Node: dữ liệu cũ, bảo toàn lịch sử và lựa chọn. | Chưa chạy toàn bộ fixture V7/5 ngày bằng browser. |
| B01 | Browser: Home mới, có hồ sơ, đang tập, đã xong và chặn đau. | Chưa đo tất cả trạng thái ở ba chiều rộng. |
| B02 | Browser: xem ứng viên 18 phút rồi giữ buổi gốc 29 phút. Node kiểm tra xác nhận, revision, nửa đêm, buổi đang dở. | Chưa chạy hết buổi rút gọn vừa xác nhận bằng tay. |
| B03 | Browser: 4 tab, avatar mở Coach và sao lưu; Tập luyện giữ lối Kế hoạch/Thư viện. | Chưa thử từng đường tắt/keyboard. |
| B04 | Node: tính đề xuất lúc xem không ghi mới. | Bỏ qua → reload → mở lại chưa chạy trọn trên UI. |
| C01 | Browser: ghi 3 hiệp hợp lệ từ vị trí 6/9 tới 9/9. Node: ghi đúp, giá trị sai, hai bên, kg/RIR thiếu. | Chưa nhập từng loại giây/phút bằng tay. |
| C02 | Node: đường media đúng bài, video và nội dung chữ, không tự bật. | Chưa gây lỗi mạng video hoặc đổi bài bằng tay trong lượt Chromium. |
| C03 | Browser: nghỉ, cộng 15 giây, bỏ nghỉ và sang đúng hiệp; Node: hết nghỉ không tự ghi. | Chưa mô phỏng nền/foreground iOS thật. |
| C04 | Browser: mở lại đúng bài và hiệp của hồ sơ tạm dừng, hồ sơ báo đau bị chặn. Node: biên thời gian/ghi lỗi. | Chưa ép lỗi ghi trên Chromium. |
| C05 | Browser: tổng kết đã lưu 9/9 và Home tăng ngày tập. Node: giữ trạng thái và phân loại attendance. | Bỏ qua/dừng sớm chưa chạy hết bằng tay. |
| D01 | Browser: tổng 553 kcal, 750 ml và cảnh báo món thiếu macro. Node: lọc theo ngày và thiếu macro. | Chưa thử UI sửa/xóa và đổi ngày. |
| D02 | Browser: 2/3, 67%, 54 phút, 15 hiệp, không lấy điểm danh làm ngày tập. Node: ngày theo lịch, buổi trùng/thêm, nửa đêm và lịch nhập nhằng. | — |
| D03 | Browser: đường sao lưu/khôi phục có thể mở; Node: mã hóa/giải mã và guard xung đột/revision. | Chưa chạy hai tab, hết dung lượng và khôi phục đủ vòng trên Chromium. |
| D04 | Browser: kiểm tra lịch ba bề rộng, đối chiếu những ảnh ở 390. | Bàn phím iOS, chữ lớn, landscape và kiểm tra 44 px trên mọi điều khiển chưa hoàn tất. |
| D05 | Native radio/checkbox/dialog, focus và CSS giảm chuyển động. | Chưa nghiệm thu VoiceOver/WebKit/đổi cài đặt giảm chuyển động khi chạy. |
| D06 | Đã xem 8 màn, chụp 8 ảnh chính + 4 trạng thái + 5 ảnh trước. | Ảnh là fixture, không phải dữ liệu hay giao diện trên thiết bị thật. |

Không đo thời gian thực của người dùng, không tuyên bố đạt mốc 90 giây. Video và nội dung tập chưa được duyệt chuyên môn. **Không coi bộ QA trên là duyệt phát hành.**
