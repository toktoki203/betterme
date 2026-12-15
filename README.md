# BetterMe • Mobile Lab V2 (Body Focus & Adaptive Workout Engine)

Ứng dụng web PWA tiếng Việt chạy hoàn toàn offline cho một người dùng trên trình duyệt (hỗ trợ **Guest Mode** không cần tài khoản). Mở trang qua HTTPS hoặc chạy `python3 -m http.server 8000` rồi truy cập http://localhost:8000.

<img src="Mobile.png" width="340" alt="Màn hình hôm nay với lịch tuần, buổi tập và tổng dinh dưỡng">

## Tính năng chính

1. **Body Focus 5 bước — Cá nhân hóa hình thể**: Chọn mục tiêu (*Tăng cơ, Giảm mỡ, Tái cấu trúc hình thể, Tăng sức mạnh, Duy trì, Thể lực*), chọn dáng hình thể (*V-Taper, Vai rộng, Săn chắc cơ, Thể thao, Cân đối, Thân dưới, Mông, Tùy chọn*), chạm trực tiếp vào bản đồ cơ để ưu tiên tối đa 3 nhóm (`★★★`).
2. **3 môi trường tập & Bộ lọc thiết bị chi tiết**: Chuyển nhanh giữa **Gym & Máy**, **Home Workout** và **Calisthenics** (`src/library.js` gồm 54 bài chuẩn hóa: 42 bài từ `BetterMe_Kit` + 12 bài Gym/Calisthenics cho V-Taper). Tách riêng dây đàn hồi với điểm neo ngang/cao; tự động cảnh báo nếu thiếu bài kéo ở nhà.
3. **Lịch mẫu V-Taper 5 ngày & Rút gọn thời lượng thông minh**: Tích hợp lịch *Upper A / Lower A / Pull / Push / Lower B + Vai*, chu kỳ 8 tuần (RIR 1–3) và tùy chọn dời vai giữa Thứ 7 sang Thứ 4 khi vai còn mỏi. Hỗ trợ thu gọn quỹ thời gian (`60′ → 30′`) mà vẫn bảo toàn nhóm cơ ưu tiên.
4. **Nhân vật 2D dạng người & Trình phát chi tiết bài tập**: Rig khung xương SVG (`src/rig.js`) và bộ asset đầy đủ cho toàn bộ 54 bài tại `media/{id}/v1/m/` (`loop.mp4` 1080×1350 30 FPS 4s, `poster.webp` 1080×1350, `plate.webp` 1800×1200; có thêm biến thể `-left`/`-right` cho các bài một bên). Hỗ trợ Phát/Dừng, xem chậm `0.5×`, thanh tua `0–4s`, đảo bên Trái/Phải, Toàn màn hình và chế độ Reduce Motion.
5. **Ghi nhận hiệp, Double Progression & Coach Review**: Ghi `kg / reps / RIR` (lưu riêng hai bên cho bài một bên, idempotent khi reload giữa hiệp nghỉ), gợi ý tăng tải kép (*Giữ tạ / Xác nhận / Cân nhắc tăng*, không tự tăng) và **BetterMe Coach** tổng kết khối lượng tuần theo từng nhóm cơ ưu tiên.
6. **Dinh dưỡng & Tiến độ**: Theo dõi năng lượng, P/C/F theo nhãn 100 g, ước tính BMI/REE/TDEE, nhật ký nước và biểu đồ cân nặng 7/30 ngày.

## Tài liệu & Kiểm thử

- [BetterMe_Kit](BetterMe_Kit/BRIEF.md) · [Studio tra cứu prompt](BetterMe_Kit/BetterMe_Studio.html) · [Đối chiếu V1](baseline/index.html) · [Quy tắc & giới hạn](knowledge/AUDIT.md)
- Kiểm tra dữ liệu kit: `python3 BetterMe_Kit/check.py`
- Kiểm tra unit engine (14 test): `node --test tests/core.cjs`
- Kiểm tra E2E mobile (Playwright + Chromium): chạy server tại cổng `8150` và chạy `node tests/mobile.cjs`
- Render lại toàn bộ asset video/ảnh: `node scripts/render-media.cjs [--force]`

> Không đưa dữ liệu sức khỏe thật lên repo. Nội dung 54 bài và bộ media đang ở trạng thái `review_status: "draft"` chờ duyệt chuyên môn trước khi phát hành chính thức.
