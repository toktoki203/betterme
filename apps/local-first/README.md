# BetterMe · Hồ sơ trên máy (onboarding v7)

Bản phát triển từ [BetterMe Local-first v6](https://betterme-local-first.tedros-mind-6467.chatgpt.site). Bản này có quiz 6 bước và màn hình xác nhận, lịch 7 ngày xem trước, video cho 54 bài và hướng dẫn bằng chữ. Nhật ký và hồ sơ lưu trong IndexedDB của trình duyệt; không có máy chủ tài khoản. Các video và hướng dẫn vẫn là nội dung thử nghiệm, chưa duyệt chuyên môn.

- Chạy từ thư mục này: `python3 -m http.server 8000 --directory dist`, rồi mở `http://localhost:8000`.
- Kiểm thử: `node --test attendance.test.cjs tests/*.cjs`.
- Đường dẫn và trình duyệt khác không chia sẻ dữ liệu. Dùng mục **Dữ liệu máy** để sao lưu JSON trước khi chuyển, không đưa file sao lưu lên GitHub.

Bản PWA có sẵn ở thư mục gốc vẫn được giữ nguyên. Không có cấu hình triển khai của môi trường lưu trữ hay dữ liệu hồ sơ thật trong bản đồng bộ.

## Onboarding v7

[Ảnh và kịch bản thử trên điện thoại](../../referrence/onboarding-v7/README.md). Phần thay đổi áp dụng cho `dist` trong thư mục này. Bản đã triển khai có thể khác nhánh phát triển.
