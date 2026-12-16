# BetterMe V8 · 8 màn hình tham chiếu

[Hướng dẫn giao việc](../../AGENTS.md) · [Master prompt](../../docs/MASTER_PROMPT_V8.md) · [Kiểm thử](../../docs/QA_CHECKLIST.md)

**Đây là thiết kế đề xuất.** Tám trạng thái hiển thị ở 390 × 844, xuất ảnh 2×. Bước chọn vùng cơ và bảng dụng cụ nằm trong luồng 4 bước. Ảnh 05–08 minh họa sử dụng hằng ngày. Không dùng tệp JPEG của cả màn hình làm nền ứng dụng. Viết các thành phần thật để người dùng đọc, chạm, nhập liệu và đổi cỡ chữ được.

## Chọn mục tiêu và vùng cơ

| [01 · Mục tiêu](01-goals.jpg) | [02 · Nhóm cơ ưu tiên](02-body-focus.jpg) |
| --- | --- |
| ![Bốn thẻ hình và lựa chọn kinh nghiệm](01-goals.jpg) | ![Mặt trước và sau, chọn vai và lưng](02-body-focus.jpg) |
| Bước 1. Chọn một mục tiêu. Tăng cơ mở thêm tùy chọn ưu tiên. | Bảng phụ trong bước 1. Chạm vùng tô đỏ hoặc dùng nút chữ tương đương. |

## Dụng cụ và lịch

| [03 · Phòng gym](03-equipment.jpg) | [04 · Lịch tập](04-schedule.jpg) |
| --- | --- |
| ![Lưới dụng cụ với ba lựa chọn](03-equipment.jpg) | ![T2 T4 T6, mỗi buổi 30 phút](04-schedule.jpg) |
| Bảng phụ trong bước 2. “Xem thêm” mở danh sách còn lại. | Bước 3. Thay đổi ngày và thời lượng độc lập. Tổng cập nhật tại chỗ. |

Tiếp theo là bước 4 về tuổi và điều kiện sức khỏe, rồi kết quả 7 ngày. Xem [đặc tả A4–A5](../../docs/MASTER_PROMPT_V8.md). Hai bước này vẫn cần triển khai dù không có ảnh riêng.

## Hôm nay và ghi hiệp

| [05 · Hôm nay](05-home.jpg) | [06 · Trong buổi tập](06-player.jpg) |
| --- | --- |
| ![Buổi Toàn thân C và nút bắt đầu](05-home.jpg) | ![Ghi hiệp nâng vai và báo đau](06-player.jpg) |
| Một thao tác chính. Chỉ hiện phương án 20 phút nếu khả thi. | Bài thứ 4 trong 5. Dùng poster đúng bài. Giữ nút báo đau trong tầm tay. |

## Ăn uống và tiến độ

| [07 · Dinh dưỡng](07-nutrition.jpg) | [08 · Tuần hiện tại](08-progress.jpg) |
| --- | --- |
| ![Bữa ăn, nước và thao tác thêm món](07-nutrition.jpg) | ![Hai trong ba buổi và nhật ký tuần](08-progress.jpg) |
| Ví dụ có đủ số liệu. Khi chưa ghi món, ưu tiên trạng thái trống và nút thêm. | Tỷ lệ hoàn thành dựa trên lịch, tách biệt số ngày có tập và điểm danh. |

## Cách tái hiện số liệu mẫu

Hồ sơ minh họa là Minh, mới tập, gym có tạ đơn, ghế tập và máy cáp. Mục tiêu tăng cơ, ưu tiên vai và lưng. Mốc của ảnh là trước hoặc trong buổi thứ Sáu 18/12/2026. Lịch theo `engine.js` ở V7 với `days=[0,2,4]`, `min=30`, `focus="v_taper"` và nhật ký rỗng ở lần tạo đầu.

| Ngày | Buổi | Ước tính từ engine | Nhật ký giả lập trong ảnh |
| --- | --- | --- | --- |
| 14/12 | Toàn thân A | 1.669 giây · 5 bài · 8 hiệp | Hoàn thành trong 28 phút |
| 16/12 | Toàn thân B | 1.510 giây · 4 bài · 7 hiệp | Hoàn thành trong 26 phút |
| 18/12 | Toàn thân C | 1.731 giây · 5 bài · 9 hiệp | Chưa hoàn thành |

Ảnh tiến độ minh họa 54 phút, 15 hiệp và 2/3 buổi. 90 phút là tổng thời gian người dùng dành ra. Dữ liệu bữa ăn, mức tạ, số lần, đồng hồ và ngày tháng là ví dụ bố cục, không phải đơn tập, hướng dẫn kỹ thuật hoặc tư vấn dinh dưỡng. Không ghi các giá trị này vào hồ sơ người dùng.

## Tài sản rời để dựng giao diện

- [Bộ ảnh thể thao và bữa ăn](assets/sports-food.jpg) gồm 2 cột × 3 hàng, mỗi ô 512 × 512 px. Đọc từ trái sang phải, lần lượt là tăng cơ, giảm mỡ, sức mạnh, vận động đều, ảnh Home và cơm gà. Cắt theo từng ô trước khi đặt object-fit. Có thể dùng CSS với vùng vuông và background-size 200% 300% ở giai đoạn thử.
- [Minh họa nhóm cơ](assets/body-focus.jpg) thể hiện preset Vai và lưng. Hình minh họa không phải bản đồ giải phẫu. Tạo lớp bấm bằng nút thật, thêm lựa chọn bằng chữ và trạng thái toàn thân không tô đỏ.
- [Bộ 9 biểu tượng SVG](assets/equipment.svg) chứa các symbol có ID từ catalog. Dùng `<svg viewBox="0 0 60 40" aria-hidden="true"><use href="equipment.svg#db"/></svg>` khi tài nguyên nằm cùng thư mục. Phần còn lại dùng tên từ catalog, không đoán tên máy.
- [Poster bài nâng vai](../../apps/local-first/dist/media/lateral/v1/m/poster.webp) lấy từ repo. Khi lập trình, tra đúng media theo ID bài. Các hình thể thao và minh họa cơ thể trong bộ tài sản được tạo bằng AI cho thiết kế này. Giữ file cần dùng ở đường dẫn nội bộ của bản build, không tải từ nhánh GitHub khi chạy app.
