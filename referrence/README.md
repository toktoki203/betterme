# BetterMe • Ba luồng cần tinh chỉnh trên mobile

Đối chiếu [BetterMe V2 tại 6abd7c8](https://github.com/toktoki203/betterme/tree/6abd7c8). Ba bản phác thảo dưới đây dành riêng cho BetterMe. Dữ liệu minh họa, chưa kết nối với app. Các liên kết ở từng mục dẫn tới hướng dẫn của sản phẩm tham khảo.

| 01 · Đổi lịch | 02 · Ghi hiệp | 03 · Chép bữa |
|---|---|---|
| [![Đổi riêng ngày đã chọn](plan.svg)](plan.svg) | [![Ghi hiệp và nghỉ](sets.svg)](sets.svg) | [![Chọn món để chép](meal.svg)](meal.svg) |

**Ưu tiên triển khai 01 → 02 → 03.** Làm rõ thay đổi lịch trước vì nó ảnh hưởng kế hoạch ngày khác. Tiếp theo giảm thao tác lặp khi tập và khi ghi bữa ăn. Giữ năm tab V2, không thêm trang dashboard.

## 01 · Đổi thời lượng riêng một buổi

[Fitbod — Customizing Today’s Workout](https://help.fitbod.me/hc/en-us/articles/38318585683991-Customizing-Today-s-Workout) cho người dùng điều chỉnh thời lượng và thiết bị trong buổi hôm nay. Áp dụng vào **Tập luyện → Kế hoạch → chạm thời lượng**.

- Trong [app.js](../src/app.js), `setQuickMin()` thêm bản ghi vào `state.plans` với `dateKey()`. Màn hình `training()` lại dựng lịch theo `selected`. Khi xem ngày khác, người dùng cần biết chính xác ngày nào sẽ đổi.
- Mở bảng chọn từ dưới lên. Đặt ngày và tên buổi ở đầu, tiếp đến các mốc thời gian phù hợp với bộ lập lịch. Hiển thị thay đổi số bài, bài giữ và bài bỏ. Nút cuối ghi rõ ngày áp dụng. Tách chỉnh mặc định sang cài đặt lịch.
- Dùng cùng hàm lập kế hoạch cho xem trước và lưu. Thử lựa chọn chỉ cập nhật bản nháp. Lưu ngoại lệ theo ngày và ID kế hoạch gốc. Buổi đã bắt đầu giữ nguyên danh sách và kết quả. Nếu thời gian không đủ, báo lý do và cho chọn lại.

**Nghiệm thu** — Chọn ngày mai, đổi 45 → 30 rồi vuốt đóng. Cả hai ngày vẫn 45 phút. Mở lại và xác nhận, tải lại trang, chỉ ngày mai còn 30 phút. Số bài và tên bài phải khớp bản xem trước.

## 02 · Ghi hiệp bằng một tay

[Hevy — Workout Settings](https://help.hevyapp.com/hc/en-us/articles/33882110558743-Workout-Settings-Preferences-Timer-Warm-up-calculator-Plate-Calculator-Smart-Superset-Scrolling) là mẫu cho bộ đếm nghỉ theo bài. Áp dụng vào **Đang tập → Hoàn thành hiệp → Nghỉ**.

- V2 đã có bảng nhập, bộ đếm và thanh thu nhỏ. Giữ tên bài, chỉ số buổi tập và bảng hiệp trên cùng một trục dọc. Trên màn hình hẹp, đưa RIR vào phần chi tiết từng hiệp. Đừng xóa giá trị RIR khi đổi chế độ. Dùng dấu ✓ kèm nền xanh cho hiệp đã xong.
- Trong `renderActiveOverlay()`, đặt nút Kỹ thuật cạnh mục tiêu, mở minh họa từ media hiện có. Với bài tính giờ, thay cột kg và lần bằng thời gian. Khi bàn phím mở, cuộn dòng đang nhập lên trên thanh nghỉ.
- Phân biệt Thu nhỏ với Tạm dừng. Thời gian đã tập khi tạm dừng lấy mốc `paused` thay cho giờ hiện tại, trừ tổng thời gian tạm dừng trước đó. Thanh thu nhỏ và màn hình đầy đủ đọc chung một đồng hồ. Hoàn tác phục hồi đúng hiệp vừa ghi.

**Nghiệm thu** — Gõ 30 kg × 10, chạm Xong hai lần nhanh. Chỉ ghi một kết quả. Cộng 15 giây, thu nhỏ, chuyển tab và quay lại. Đồng hồ không khởi động lại. Tạm dừng 20 giây, thời gian đã tập không tăng. Thử thêm với bàn phím ở chiều rộng 320 px.

## 03 · Chép bữa thường ăn

[MacroFactor — Copy and Paste](https://help.macrofactorapp.com/en/articles/95-copy-and-paste) hỗ trợ chép thực phẩm vào mốc khác trong nhật ký. BetterMe có thể giữ bốn bữa quen thuộc và bỏ bước quản lý clipboard.

- V2 đã có `nutrition()` và `add()` cho từng món. Thêm **Chép từ hôm qua** trong menu của từng bữa. Ghi rõ ngày nguồn, bữa đích và danh sách món. Tách vùng chọn món khỏi vùng chỉnh gram. Tính lại tổng trước khi lưu.
- Lưu từng món bằng ID mới, cùng một ID nhóm thao tác. Giữ nguyên dữ liệu nguồn. Hoàn tác chỉ xóa nhóm vừa chép. Nếu hôm qua trống, mở tìm kiếm hoặc chọn ngày khác. Với món thiếu macros, ghi “Chưa có dữ liệu” thay vì tự điền số 0.

**Nghiệm thu** — Chọn hai món 250 và 150 kcal, bỏ chọn món 120 kcal. Tổng tăng đúng 400 kcal. Nếu bữa đích đã có 100 kcal, sau khi chép là 500 kcal, hoàn tác về 100 kcal. Tải lại trang và đối chiếu cả hai ngày.

## Quy chuẩn chung khi triển khai

- Dùng [ui.css](../src/ui.css), giữ đỏ #DE2036 cho thao tác chính, nền trắng, chữ #181A21, lề 16–22 px. Dùng khoảng trắng và đường phân cách giữa hàng. Ưu tiên một hành động chính trên mỗi màn hình.
- Mục tiêu vùng chạm 44 × 44 CSS px kể cả khi icon nhỏ hơn. Giữ khoảng an toàn dưới cùng. Cho phép đóng bằng nút và vuốt. Trả focus về nút đã mở bảng. Khi bật giảm chuyển động, bỏ hiệu ứng dịch chuyển.
- Chạy lại [kiểm thử nghiệp vụ](../tests/core.cjs) và [kiểm thử mobile](../tests/mobile.cjs) sau khi triển khai. Kiểm tra thêm Safari iPhone và PWA đã cài, cả khi offline. Các tình huống trên là tiêu chí đề xuất, chưa phải kết quả chạy thử.


## [Thử 6 màn hình và đọc prompt cải tiến](ui-lab/README.md)

![Onboarding BetterMe](ui-lab/onboarding.jpg)

![Bài tập, Tiến độ và Coach](ui-lab/daily.jpg)
