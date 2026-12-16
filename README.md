# BetterMe • Mobile App V2 (Performance Minimalism × Native iOS)

> **Bản web đang chạy:** [BetterMe Local-first v6](apps/local-first/) có quiz tạo lịch 7 ngày, video cho 54 bài và hồ sơ lưu trên máy. PWA dưới đây là bản riêng ở thư mục gốc.


Ứng dụng PWA tiếng Việt tối ưu theo trải nghiệm **Native Mobile Fitness Product** (tham chiếu ngôn ngữ thiết kế của **Fitbod, Hevy, MacroFactor, Apple Health & Gentler Streak**). Chạy hoàn toàn offline trên trình duyệt với **Guest Mode** không cần tài khoản.

Mở qua HTTPS hoặc chạy `python3 -m http.server 8000` rồi truy cập http://localhost:8000.

<img src="Mobile.png" width="340" alt="BetterMe V2 Daily Agenda với lịch tuần, chuỗi điểm danh streak, buổi tập và dinh dưỡng">

## Kiến trúc giao diện & Tính năng V2

1. **Hôm nay — Daily Agenda & Check-in Streak**:
   - Giao diện phẳng phân lớp nhẹ (`#F4F5F7` canvas, `#FFFFFF` surface, `#181A21` carbon, `#DE2036` brand red, xanh lá `#15803D` cho trạng thái hoàn thành), loại bỏ hero banner cồng kềnh để nhìn trọn cả buổi tập, dinh dưỡng, nước uống và cân nặng trên một luồng dọc.
   - **Điểm danh & Chuỗi duy trì (Check-in Streak)**: Thanh theo dõi chuỗi ngày liên tiếp, kỷ lục cá nhân, dải chấm 7 ngày gần nhất và hiệu ứng burst hạt + nảy spring khi bấm điểm danh hoặc hoàn thành hiệp.
2. **Tập luyện — Fitbod Inspired**:
   - Thanh chuyển **Segmented Control** (*Kế hoạch / Thư viện 54 bài*), lịch tuần, dải chip nhanh (*30/45/60 phút · Gym & Máy / Home Workout / Calisthenics · Thiết bị*), sơ đồ giải phẫu trước/sau thu gọn được, danh sách bài đánh số thứ tự và nút **Bắt đầu tập luyện** cố định.
   - **Body Focus 5 bước**: Cá nhân hóa mục tiêu, hình thể (*V-Taper, Vai rộng, Săn chắc cơ, Thể thao, Cân đối, Thân dưới, Mông, Tùy chọn*), chạm chọn tối đa 3 nhóm cơ ưu tiên.
3. **Đang tập luyện — Full-Screen Hevy Flow & Mini-Player**:
   - Màn hình tập toàn màn hình (tạm ẩn tab bar) với bảng nhập trực tiếp một tay (**SET · TRƯỚC · KG · REPS · RIR · ✓**), thêm hiệp tại chỗ, thanh **Rest Timer** nổi (`−15s / +15s / Bỏ qua`) và nút **Thu nhỏ** về **Mini-Player** cố định trên thanh điều hướng để chuyển qua tab khác mà không mất dữ liệu.
4. **Dinh dưỡng — MacroFactor Food Timeline**:
   - Khung tổng kết *Đã ghi nhận / Còn lại* kèm thanh P/C/F gọn, dòng thời gian 4 bữa (*07:30 Sáng · 12:15 Trưa · 15:30 Phụ · 18:45 Tối*), xóa nhanh kèm thanh **Hoàn tác (Undo)**, và khu vực tìm kiếm thực phẩm gợi ý riêng biệt.
5. **Tiến độ (7 / 30 / 90 ngày) & Coach Insight Feed**:
   - Thống kê theo từng section lớn kiểu Apple Health (*Chuỗi duy trì, Xu hướng cân nặng, Khối lượng tập & Vòng eo, Lịch sử buổi tập*).
   - **Coach** hoạt động dạng **Insight Feed** thân thiện, không gây áp lực: tự động điều chỉnh khi báo mệt hoặc mỏi vai sau buổi Push, đánh giá buổi tập vừa xong và kết nối từng gợi ý tới hành động cụ thể trong app.
6. **Asset Library đồng nhất**:
   - 54/54 bài tập dùng chung hệ nhân vật 2D giải phẫu (`src/rig.js` + `media/{id}/v1/m/{loop.mp4, poster.webp, plate.webp}` và biến thể `-left`/`-right` cho 8 bài một bên).

## Kiểm thử & Công cụ

- Kiểm tra dữ liệu kit: `python3 BetterMe_Kit/check.py`
- Kiểm tra unit engine (15 test): `node --test tests/core.cjs`
- Kiểm tra E2E mobile (Playwright + Chromium trên 320–1280px, offline SW, Active Workout, Mini-Player, Streak, Food Undo): chạy server cổng `8150` và chạy `node tests/mobile.cjs`
- Render lại bộ media: `node scripts/render-media.cjs [--force]`

> Không đưa dữ liệu sức khỏe thật lên repo. Nội dung kỹ thuật 54 bài đang ở trạng thái `review_status: "draft"` chờ duyệt chuyên môn trước khi phát hành chính thức.
