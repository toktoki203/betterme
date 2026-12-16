# BetterMe V8 · Giao diện mobile

[Điểm bắt đầu](../AGENTS.md) · [Xem 8 màn hình](../referrence/minimal-v8/README.md)

## Hệ thống phân cấp

Trong 3 giây đầu người dùng nhận ra tên màn hình, thông tin quan trọng nhất và thao tác tiếp theo. Một màu đỏ dành cho nút chính và trạng thái đang chọn. Chỉ báo lỗi thêm chữ và biểu tượng. Chữ ngắn, câu hỏi tự nhiên, dùng “bạn”. Đừng lấp khoảng trắng chỉ vì còn chỗ.

| Vai trò | Giá trị đề xuất | Áp dụng |
| --- | --- | --- |
| Nền, bề mặt | #FFFFFF, #F5F5F7 | Màn chính trắng, nền phụ cho nhóm cần phân biệt |
| Chữ | #151517, #68686F | Tên và số chính, mô tả phụ |
| Nhấn | #E11D38, #FFF1F3 | CTA, dấu chọn, nền chọn. Kiểm tra tương phản trên nền thật |
| Viền | #E9E9ED | Đường phân cách, tăng tương phản nếu viền là tín hiệu duy nhất |
| Kiểu chữ | -apple-system, BlinkMacSystemFont, Inter, system-ui, sans-serif | Cỡ co giãn theo thiết bị, đủ dấu tiếng Việt |
| Tiêu đề | 28–32 px, đậm 700, dòng ≥ 1.15 | Cho xuống dòng, tránh cắt dấu |
| Nội dung | 16–17 px, dòng 1.4 | Trường nhập ≥ 16 px, ghi chú 13–14 px |
| Chỉ số | 32–46 px, chữ số thẳng cột | Cân nặng, năng lượng, đồng hồ |
| Nhịp dọc | 4, 8, 12, 16, 20, 24, 32 px | Lề ngang 20–24 px, cách section 28–32 px |
| Tương tác | Vùng chạm ≥ 44 × 44 px, CTA cao 54–56 px | Bán kính CTA 16 px, ảnh 16–20 px |

Đây là giá trị thiết kế tại cỡ chữ mặc định. Dùng rem và chiều cao tối thiểu khi có chữ. Không ép ứng dụng thành khung điện thoại cao cố định. Mẫu 390 × 844 chỉ là kích thước so sánh.

## Thành phần dùng lại

| Thành phần | Cấu tạo | Trạng thái phải có |
| --- | --- | --- |
| Thanh bước | Quay lại, tên bước, x/4, tiến trình, đóng | Giữ nháp, chuyển focus sang tiêu đề mới |
| Thẻ hình | Ảnh cắt cùng tỉ lệ, nhãn dưới ảnh, radio toàn thẻ | Chọn bằng viền + tick, focus rõ, ảnh thiếu vẫn có chữ |
| Vùng cơ | Minh họa trước/sau và lựa chọn bằng chữ đồng bộ | Thay đổi chỉ trong nháp. Dùng tên nhóm cơ để truy cập mà không cần chạm hình |
| Bảng dụng cụ | Danh mục rút gọn, cuộn xem thêm, nút Xong có số lượng | Mở lại đúng lựa chọn, hủy không thay đổi, báo thiếu dụng cụ |
| Ngày trong tuần | Bảy vùng chạm thứ Hai đến Chủ nhật | Thiết lập dùng checkbox. Lịch xem dùng ngày thật, hôm nay, đã tập và nghỉ phân biệt được |
| Buổi hôm nay | Ảnh ngang, tên buổi, số bài, thời lượng, một CTA | Ảnh lỗi thay bằng poster hoặc nền phẳng, không làm mất nút |
| Ghi hiệp | Video, số hiệp, trường theo loại bài, nút xác nhận | Hợp lệ, đang lưu, nghỉ, hoàn tác, chặn, thử lại |
| Thanh tab | Hôm nay, Tập luyện, Dinh dưỡng, Tiến độ | Cả biểu tượng lẫn nhãn đổi trạng thái, aria-current và focus đúng |

Đặt tên theo chức năng, ví dụ `--bm-accent`, `--bm-surface`, `--bm-hit-size`. Dùng lại token đã có. Chỉ áp CSS của quiz bên trong quiz, tránh thay mọi dialog. Đồng bộ số cột và chiều rộng thanh chỉ báo với số tab thực tế.

## Quy tắc bố cục

- **Ở 320 px** cho hàng lịch tràn riêng ra lề. Bảy vùng 44 px cần ít nhất 308 px. Đặt khoảng trống bên trong vùng chạm. Thẻ dụng cụ có thể xuống 2 cột. Cho nhãn quấn dòng, không thu chữ tới mức khó đọc.
- **Ở 390–430 px** ưu tiên ảnh lớn, một trục đọc. Header gọn. Chỉ hiện CTA cố định khi không che trường nhập. Nút dưới cùng tính cả safe area và chiều cao thanh mini.
- **Khi bàn phím mở** đưa trường đang nhập và lỗi gần nhất vào tầm nhìn. Cho cuộn hết nội dung đến ngay trên CTA. Đóng bảng bằng nút, cử chỉ chỉ bổ sung.
- **Nội dung** dùng “Dùng lịch này”, “Bắt đầu tập”, “Ghi hiệp”, “Xem kết quả”. Đưa diễn giải dài, lịch sử và mã kỹ thuật vào chi tiết. Giữ cảnh báo và trạng thái ghi thất bại trong tầm nhìn.
- **Tài sản** ảnh mẫu dùng để duyệt thẩm mỹ. Khi triển khai, dùng poster đúng bài, nội dung đã kiểm tra và ảnh có quyền sử dụng. Không suy ra kỹ thuật tập hay khẩu phần từ ảnh minh họa.
