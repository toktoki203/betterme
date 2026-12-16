# BetterMe · Hướng dẫn cho Coding Agent

Tài liệu này áp dụng khi sửa **BetterMe Local-first** trong [apps/local-first](apps/local-first/README.md). Ứng dụng ở thư mục gốc là một sản phẩm chạy riêng. Kiểm tra đúng đường dẫn trước khi sửa. Làm đúng phạm vi yêu cầu hiện tại của người dùng. Chỉ đọc bộ hướng dẫn không đồng nghĩa với yêu cầu triển khai toàn bộ V8.

## Bắt đầu trong 3 phút

1. Kiểm tra nhánh, HEAD và thay đổi chưa commit. Nếu nhánh hiện tại chứa tài liệu này và có bộ chọn ngày V7, giữ chính HEAD đó làm gốc để tạo nhánh triển khai. Đừng checkout ngược về V6 hoặc V7 làm mất tài liệu.
2. Đọc [nhiệm vụ V8](docs/MASTER_PROMPT_V8.md), [luồng sử dụng](docs/USER_FLOW.md) và [quy tắc dữ liệu](docs/BUSINESS_RULES.md). Xem [8 ảnh](referrence/minimal-v8/README.md) ở kích thước điện thoại, sau đó đối chiếu [giao diện](docs/DESIGN_SYSTEM.md) và [chuyển động](docs/MOTION_GUIDE.md).
3. Từ thư mục gốc, chạy kiểm thử nền trong một terminal, mở server trong terminal khác. Giữ cùng origin khi so dữ liệu cũ và mới.

```bash
cd apps/local-first
node --test attendance.test.cjs tests/*.cjs
```

```bash
python3 -m http.server 8000 --directory apps/local-first/dist
```

Mở [localhost](http://localhost:8000/) bằng hồ sơ thử nghiệm. Kiểm tra bản sao lưu trước khi thử khôi phục. Đối chiếu [QA](docs/QA_CHECKLIST.md) sau mỗi thay đổi.

## Nguyên tắc làm việc

- V8 là mục tiêu thiết kế. Những ảnh tham chiếu chỉ mô tả giao diện dự kiến. Trạng thái thực lấy từ mã và dữ liệu của ứng dụng.
- Trên mỗi màn hình, người dùng phải nhận ra ngay hành động chính. Giữ thao tác an toàn dễ tìm ở mọi trạng thái. Đưa cài đặt chuyên sâu vào ngữ cảnh thích hợp.
- Giữ mã nguồn cũ còn dùng được, kiểm tra quy tắc tại engine. Thay đổi UX không được làm sai ngày, số hiệp, thời lượng, trang thiết bị, ghi nhận tiến độ hoặc phục hồi dữ liệu.
- Phạm vi giao diện chính gồm `dist/src/local-ui.js`, `dist/src/app.js`, `dist/src/ui.css` và `dist/index.html` dưới `apps/local-first/`. Rà thứ tự nạp của `guest.js`. Không đổi công nghệ, thêm backend, cài SDK theo dõi hay đưa hồ sơ thật lên GitHub.
- Ảnh xung đột với dữ liệu hoặc quy tắc an toàn thì giữ quy tắc, điều chỉnh giao diện và nêu lý do. Không tái dùng ảnh chụp nguyên màn hình như thành phần giao diện.
- Với nhiệm vụ triển khai, thực hiện từng chặng, chạy thử, xem ảnh sau sửa, khắc phục lỗi trong phạm vi rồi báo kết quả. Tách lỗi đã có từ trước, lỗi mới và phần chưa kiểm tra. Không tự merge hoặc triển khai site nếu chưa được giao.

## Câu giao việc khi muốn triển khai đủ V8

> Triển khai BetterMe V8 trong apps/local-first theo docs/MASTER_PROMPT_V8.md. Giữ nhánh chứa bộ tài liệu này làm nền. Đối chiếu 8 ảnh trong referrence/minimal-v8, làm đủ các chặng A–D, kiểm thử theo docs/QA_CHECKLIST.md và bàn giao diff cùng ảnh trước/sau. Không merge hoặc deploy.
