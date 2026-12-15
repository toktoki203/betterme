# BetterMe • Mobile Lab 1.7 preview

Ứng dụng web tiếng Việt cho một người dùng trên một trình duyệt. Mở trang qua HTTPS hoặc chạy `python3 -m http.server 8000` rồi truy cập http://localhost:8000. Không cần cài thư viện để dùng app. Đợi tải xong lần đầu trước khi thử ngoại tuyến.

<img src="Mobile.png" width="340" alt="Màn hình hôm nay với lịch tuần, buổi tập và tổng dinh dưỡng">

1. Chọn **Tiếp tục với tư cách khách**. Vào **Hồ sơ** để chọn ngày, quỹ thời gian, thiết bị, bài cần tránh và mục tiêu. Xem trước rồi xác nhận.
2. Trong **Tập luyện**, xem từng động tác và chạm bản đồ cơ. Thay bài khi có phương án cùng nhóm cơ phù hợp.
3. Trong **Hôm nay**, bắt đầu buổi tập, chỉnh số lần hoặc giây trước khi lưu từng hiệp. Nghỉ giữa hiệp có thể kéo dài hoặc bỏ qua.
4. Nhập dữ liệu trên 100 g theo nhãn trong **Dinh dưỡng**. Tên món gần đây mở lại biểu mẫu để chỉnh khẩu phần. Không dùng danh sách này để xác định dị ứng.
5. Xem **Tiến độ** và **Coach** để kiểm tra lịch sử và gợi ý theo quy tắc.

[Đối chiếu V1](baseline/index.html) · [Bản gốc](https://github.com/toktoki203/betterme/tree/45c1003) · [Quy tắc và giới hạn](knowledge/AUDIT.md)

Chạy `node --test tests/core.cjs`. Kiểm tra giao diện với Playwright và Chromium theo hướng dẫn trong tests/mobile.cjs. Không đưa dữ liệu sức khỏe thật lên repo.
