# Chuyển động và phản hồi

[Thiết kế](DESIGN_SYSTEM.md) · [Luồng](USER_FLOW.md) · [Kiểm thử](QA_CHECKLIST.md)

Phản hồi bắt đầu ngay khi chạm. Người dùng không chờ hiệu ứng kết thúc để chọn bước kế tiếp. Trạng thái ứng dụng quyết định giao diện. Không dùng thời điểm kết thúc animation để ghi dữ liệu hoặc mở khóa quy tắc an toàn.

| Tình huống | Chuyển động đề xuất | Phản hồi khi giảm chuyển động |
| --- | --- | --- |
| Chạm nút | Thu về 0,97 trong 120 ms, nhả về kích thước cũ | Chỉ đổi sắc độ |
| Chọn thẻ | Viền và nền đổi trong 180 ms, giữ nguyên kích thước | Hiện tức thì viền, dấu chọn và trạng thái đọc màn hình |
| Tick ngày | Dấu chọn tăng từ 0,8 đến 1 trong 220 ms, cập nhật ngay tổng tuần | Hiện dấu chọn và tổng mới, không phóng |
| Tiến trình | ScaleX từ giá trị cũ đến mới trong 280 ms, neo bên trái | Hiện ngay giá trị hiện tại, đọc số bước |
| Bước tiếp / lùi | Dịch ngang 14–18 px và tăng độ rõ trong 240–280 ms. Lùi đảo chiều | Đổi nội dung lập tức, focus tiêu đề mới |
| Bảng chọn | Trượt lên 300 ms, nền tối dần. Đóng 200 ms. Cho nút đóng và trả focus | Hiện và ẩn ngay, vẫn giữ giới hạn focus |
| Điều hướng tab | Chỉ báo dịch 180–220 ms, không chạy lại toàn bộ trang | Chỉ đổi biểu tượng và aria-current |
| Ghi hiệp | Nút đang ghi → xác nhận khi lưu thành công → nghỉ hoặc chờ lưu buổi. Tick 200 ms | Hiện chữ “Đã ghi hiệp” và số hiệp mới |
| Đếm giờ | Vòng tiến trình theo thời gian thật. Cập nhật chữ mỗi giây | Đồng hồ chữ. Không đọc to từng giây |
| Tổng kết | Hiện số liệu ngay. Thanh tiến độ đi tới giá trị thật trong 400 ms ở lần mở đầu | Hiện số cuối ngay |

## Gợi ý triển khai

```css
.bm-v8 {
  --tap: 120ms;
  --select: 180ms;
  --step: 260ms;
  --ease: cubic-bezier(.22, .78, .22, 1);
}
.bm-v8 .bm-pressable { transition: transform var(--tap) var(--ease); }
.bm-v8 .bm-pressable:enabled:active { transform: scale(.97); }
.bm-v8 .bm-progress-fill {
  transform-origin: left;
  transform: scaleX(var(--fraction, 0));
  transition: transform var(--step) var(--ease);
}
@media (prefers-reduced-motion: reduce) {
  .bm-v8 .bm-pressable, .bm-v8 .bm-progress-fill { transition: none; }
  .bm-v8 .bm-pressable:enabled:active { transform: none; }
}
```

Ví dụ trên chỉ áp dụng nút và thanh tiến trình. Dùng quy tắc tương đương cho bảng chọn, chuyển bước và animation từ JavaScript. Giới hạn fraction trong 0–1. Tôn trọng thay đổi tùy chọn ngay khi ứng dụng đang mở.

## Trường hợp dễ hỏng

- Bấm liên tục rồi quay lại phải thấy đúng bước và chỉ một bảng. Hủy chuyển động cũ khi thay màn hình. Không để lớp mờ tiếp tục chặn tương tác.
- Không chuyển động khi người dùng nhập số, khi render lại theo nhịp đồng hồ hoặc khi quay lại từ nền. Không dùng thời lượng giả để làm chậm bước tính lịch.
- Giữ kích thước vùng video khi đổi poster và dừng phát khi rời Player. Bảo đảm không có hai bộ đếm chạy cùng lúc.
- Khi ghi thất bại, xung đột, báo đau hoặc có cờ chặn, hiển thị trạng thái chính xác trước mọi phản hồi thành công. Tránh rung, âm thanh tự phát và nhấp nháy.
