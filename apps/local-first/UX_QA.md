# BetterMe V8 · Cửa sổ và thao tác trên điện thoại

## Thư viện động tác

| Trước | Sau | Chế độ tối |
| --- | --- | --- |
| ![Thư viện cũ](tests/ux-screens/lib-before.png) | ![Tìm và lọc ở đầu trang](tests/ux-screens/lib-after.png) | ![Thư viện khi bật giao diện tối](tests/ux-screens/lib-dark.png) |

Tìm theo tên bài hoặc nhóm cơ. Chọn nơi tập và nhóm cơ độc lập. Chạm **Bản đồ cơ** để chọn trực tiếp. Mỗi trang có tối đa 5 bài. Bộ chọn trang cho phép nhảy đến bất kỳ trang nào trong 54 bài. Xóa bộ lọc sẽ đưa bạn về đầu danh sách.

## Kế hoạch cá nhân

| Trước | Sau |
| --- | --- |
| ![Biểu mẫu dài](tests/ux-screens/config-before.png) | ![Năm nhóm thiết lập và nút xem trước](tests/ux-screens/config-after.png) |

Chỉ mở một nhóm thiết lập mỗi lần. Khi chọn dụng cụ hoặc bài cần tránh ở nhiều trang, các ô chọn vẫn thuộc cùng một biểu mẫu. **Xem trước lịch** hiển thị từng ngày tập. **Chỉnh lại** đưa người dùng về vị trí vừa sửa. **Lưu lịch** mới tạo phiên bản kế hoạch.

## Đo cuộn

Tính một lượt vuốt xuống bằng 60% chiều cao vùng đọc. Trừ thanh điều hướng cố định hoặc tiêu đề cửa sổ ghim trên cùng. Dùng vùng cuộn riêng của câu hỏi và bảng chọn dụng cụ. Làm tròn lên sau khi chia số pixel cần cuộn cho độ dài một lượt vuốt.

Số lượt cho một màn hoặc một trang kết quả, theo Chromium ở cỡ chữ mặc định. Mốc trước là `4a48620`. Cùng hồ sơ thử nghiệm, cùng ngày và kích thước cửa sổ.

| Màn hình | 320 × 568 | 390 × 844 | 430 × 932 |
| --- | --- | --- | --- |
| Thư viện | 21 → 2 | 13 → 1 | 11 → 0 |
| Tập luyện | 4 → 2 | 2 → 1 | 2 → 0 |
| Kế hoạch cá nhân | 3 → 1 | 1 → 0 | 1 → 0 |
| Dụng cụ mở rộng | 4 → 3 | 1 → 1 | 1 → 0 |

Ở 320 × 568, quãng cuộn thư viện giảm từ 6.066 xuống 350 px trên trang đầu. Xem toàn bộ thư viện vẫn cần chuyển trang. Không giới hạn cử chỉ hay cắt nội dung khi người dùng tăng cỡ chữ.

## Kết quả thử nghiệm

40 kiểm thử nền đạt. Đã chạy 47 trạng thái × 3 kích thước × 2 giao diện × 2 trình duyệt, tổng cộng 564 lượt. Mọi trạng thái đã đo đều cần tối đa 3 lượt vuốt. Bộ thử không phát hiện tràn ngang, vùng chạm dưới ngưỡng đã kiểm tra hay vi phạm màu chữ do axe-core báo cáo.

| Trình duyệt mô phỏng | Thư viện 320 px | Thư viện 390 px | Thư viện 430 px |
| --- | --- | --- | --- |
| Chromium 133 | 350 px · 2 lượt | 78 px · 1 lượt | 0 px · 0 lượt |
| WebKit 26.5 | 366 px · 2 lượt | 94 px · 1 lượt | 12 px · 1 lượt |

## Chuyển động và màu sắc

- Mở cửa sổ trong 225 ms, thay nội dung trong 135 ms, đóng trong 165 ms. Kéo ngắn ở tay nắm sẽ trả cửa sổ về vị trí ban đầu. Kéo xuống quá 75 px để đóng.
- Nút đóng và Escape chỉ đóng lớp trên cùng. Khi bật giảm chuyển động, thao tác hoàn tất ngay. Kiểm thử trường hợp đang đóng cửa sổ A thì mở cửa sổ B.
- Kiểm tra nút và vùng chạm của nhãn gắn với trường nhập từ 44 × 44 CSS px. Giữ chỉ báo bàn phím và trạng thái đã chọn. Nút chính dùng chữ trắng trên đỏ đậm. Nhãn nhỏ có màu riêng cho nền tối. Màu trắng trên #BE1532 đạt 6,28:1. Nhãn #505767 trên #EEF0F4 đạt 6,35:1. Nhãn #C4CAD6 trên #30323D đạt 7,74:1.
- Dùng quy tắc `color-contrast` của axe-core. Kiểm tra thủ công thêm chữ đè trên ảnh, lớp nền trong suốt và trạng thái nhấn. Kết quả tự động chỉ bao gồm các cặp màu công cụ xác định được.

## Chạy lại

Chạy từ `apps/local-first` với Node.js, Playwright 1.62.1, axe-core 4.10.3 và trình duyệt cục bộ. Các gói đo giao diện chỉ dùng trong máy kiểm thử. Ứng dụng không tải chúng. Mỗi lần chạy tạo hồ sơ thử riêng trong trình duyệt.

```sh
node --test attendance.test.cjs tests/*.cjs
python3 -m http.server 8191 --bind 127.0.0.1 --directory dist
```

Trong terminal thứ hai, tại cùng thư mục, nếu chưa có các gói kiểm thử thì cài vào thư mục tạm.

```sh
QA_DIR=$(mktemp -d)
npm install --prefix "$QA_DIR" playwright@1.62.1 axe-core@4.10.3
"$QA_DIR/node_modules/.bin/playwright" install chromium webkit
NODE_PATH="$QA_DIR/node_modules" node tests/ux-mobile.js
NODE_PATH="$QA_DIR/node_modules" BROWSER=webkit node tests/ux-mobile.js
```

Mỗi dòng kết quả ghi kích thước, giao diện, trạng thái, số px cần cuộn và số lượt ước tính. Bộ thử bao gồm 30 bản ghi mẫu cho mỗi loại nhật ký, kiểm tra danh sách qua nhiều trang, lọc kết hợp, xem lại lịch và các mục trong buổi tập.

Trước khi phát hành, thử lại trên iPhone thật với Safari và chế độ thêm vào Màn hình chính, bàn phím mở, cỡ chữ lớn, VoiceOver và vùng an toàn ở mép dưới. Độ dài mỗi lần vuốt thực tế tùy vào người dùng.
