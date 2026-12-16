# Luồng sử dụng BetterMe V8

[Điểm bắt đầu](../AGENTS.md) · [Bảng ảnh](../referrence/minimal-v8/README.md) · [Quy tắc](BUSINESS_RULES.md)

## Lần đầu và những lần sau

```mermaid
flowchart TD
  Start[Mở ứng dụng] --> Has{Có hồ sơ?}
  Has -->|Có| Home[Hôm nay]
  Has -->|Chưa| Goal[1 · Mục tiêu và kinh nghiệm]
  Goal -->|Khôi phục| Restore[Xem trước bản sao lưu]
  Restore -->|Đã xác nhận và ghi thành công| Home
  Goal --> Place[2 · Nơi tập]
  Place --> Schedule[3 · Ngày và thời lượng]
  Schedule --> Safety{4 · Tuổi và sức khỏe}
  Safety -->|Chưa đủ điều kiện tuổi| Edit[Thông báo tại bước 4]
  Safety -->|Cần tạm dừng| Pause[Hồ sơ chưa bật tập]
  Pause -->|Đồng ý lưu| Home
  Safety -->|Đủ điều kiện| Check{Đủ lịch hợp lệ?}
  Check -->|Thiếu bài| Place
  Check -->|Có| Preview[Xem trước 7 ngày]
  Preview -->|Chỉnh lịch| Schedule
  Preview -->|Xác nhận và ghi thành công| Home
```

Mục tiêu và kinh nghiệm ở cùng bước. Hai bảng chọn nhóm cơ và dụng cụ chỉ mở khi phù hợp. Xem trước là kết quả. Cả ba đều không tăng mẫu số của tiến trình.

| Điểm chạm | Kết quả được thấy | Nếu đổi ý |
| --- | --- | --- |
| Tăng cơ → Nhóm cơ ưu tiên | Mở hình trước và sau. Chạm vai hoặc lưng chọn cùng preset “Vai và lưng”. Có lựa chọn “Toàn thân” bằng chữ | Đóng bỏ thay đổi trong bảng. Áp dụng quay về bước 1 |
| Phòng gym | Bảng dụng cụ hiển thị các món thường dùng trước, “Xem thêm” mở phần còn lại | Chỉ “Xong” ghi vào nháp. Đổi sang nhà không mang máy gym vào engine |
| Tick T2, T4, T6 và chọn 30 phút | Tổng thời gian dự kiến 90 phút. Nếu thiếu hoặc thừa ngày, hiển thị lỗi gần lịch | Quay lại vẫn giữ lựa chọn |
| Tuổi và sức khỏe | Nút xem lịch chỉ hợp lệ khi đủ tuổi và đã trả lời. Nhánh tạm dừng cho biết có thể xem gì | Không chọn trước câu trả lời khi tạo mới. Giữ mọi cờ chặn còn hiệu lực |
| Xem trước | Một dòng cho mỗi ngày, ngày nghỉ mờ hơn. Mở từng buổi để xem số hiệp và lý do chọn | “Chỉnh lịch” trở về bước 3. Cũng có đường đổi mục tiêu và dụng cụ |
| Lưu | Sau khi ghi thành công mới mở Home | Nếu lỗi, giữ nháp. Nếu xung đột, dừng ghi và cho xử lý dữ liệu |

Khôi phục từ màn đầu luôn cần bước xem trước và xác nhận riêng. Với người dùng cũ, mở thẳng Home. Khi đang có buổi tập, ưu tiên giữ buổi đó trước mọi thay đổi hồ sơ.

## Chọn hành động trên Home

Kiểm tra lần lượt từ trên xuống, lấy hàng đầu tiên khớp. Tính theo ngày địa phương thực tế, không lấy ngày đang xem ở tab Tập luyện.

| Điều kiện | Hành động chính | Phần hiển thị thêm |
| --- | --- | --- |
| Kho dữ liệu bị lỗi hoặc có xung đột | Xử lý dữ liệu | Cho phép sao lưu phần còn giữ được, ngăn ghi tiếp |
| Cờ chặn an toàn | Xem lưu ý | Không có lối khởi động hoặc tiếp tục buổi |
| Đủ hiệp, chưa lưu buổi | Lưu buổi tập | Cho hoàn tác hiệp cuối |
| Có buổi đang dở | Tiếp tục | Tên bài, số hiệp đã ghi. Nếu đang nghỉ, trở về đúng đồng hồ |
| Đã hoàn thành buổi theo lịch | Xem kết quả | Thời gian, số hiệp và buổi tiếp theo |
| Nghỉ theo lịch | Xem lịch tuần | Không nhắc tập bù hay xem là thất bại |
| Hôm nay có kế hoạch hợp lệ | Bắt đầu tập | “Chỉ có 20 phút?” nếu có thể rút gọn |
| Thiếu bài hoặc thiết bị | Chỉnh lịch | Nêu một nguyên nhân và cho sửa đúng nơi |

Người tập bỏ lỡ buổi cũ vẫn nhìn thấy trạng thái hôm nay. Lời mời sắp lại là thao tác phụ và luôn có bước duyệt. Không gộp hai buổi tự động.

## Trong và sau buổi

```mermaid
flowchart TD
  Ready[Buổi hợp lệ] --> Player[Hiệp hiện tại]
  Player -->|Báo đau| Hold[Tạm dừng an toàn]
  Player -->|Tạm dừng| Paused[Tạm dừng tự chọn]
  Paused -->|Đủ điều kiện| Player
  Player -->|Ghi thành công| Last{Còn hiệp?}
  Last -->|Có| Rest[Nghỉ]
  Rest -->|Hết giờ hoặc bỏ qua| Player
  Rest -->|Hoàn tác| Player
  Last -->|Không| Final[Chờ lưu buổi]
  Final -->|Hoàn tác| Player
  Final -->|Ghi thành công| Summary[Tổng kết]
  Player -->|Xác nhận kết thúc sớm| Early[Lưu một phần hoặc bỏ qua]
  Early --> Home[Hôm nay]
  Summary --> Home
```

Nếu lưu thất bại, không giả định đã chuyển trạng thái. Hiển thị đường thử lại và tránh nhân đôi dữ liệu. Nếu cờ an toàn bật trong khi thao tác, ưu tiên tạm dừng ngay.

## Chuyển từ 5 tab sang 4 tab

| Tính năng cũ | Đường vào V8 | Điểm kiểm tra |
| --- | --- | --- |
| Hồ sơ và dữ liệu máy | Avatar → Hồ sơ / Sao lưu và khôi phục | Khôi phục vẫn có ở lần mở đầu |
| Lịch tuần và tùy chỉnh | Lịch trên Home → Tập luyện → Kế hoạch | Trở về Home thấy hôm nay |
| Body Focus, lịch nâng cao và dụng cụ | Tập luyện → Kế hoạch → Tùy chỉnh | Giữ khả năng điều chỉnh sâu của bản cũ |
| Thư viện, lọc cơ, bài lẻ | Tập luyện → Thư viện | Giữ tìm kiếm và quy tắc an toàn |
| Báo mệt hoặc mỏi vai | Tập luyện → Kế hoạch → Tình trạng hôm nay | Có hoàn tác. Phân biệt với báo đau |
| Đề xuất Coach | Một gợi ý trong màn liên quan, xem thêm qua Hồ sơ → Gợi ý | Bỏ qua và xem lại được |
| Giải thích chu kỳ, RIR và phiên bản kế hoạch | Tiến độ → Chi tiết kế hoạch | Không mất dữ liệu lịch sử |
| Nước, món ăn và gợi ý | Dinh dưỡng → Hôm nay | Thêm nhanh, tổng đúng theo ngày |
| Nhật ký, số đo, điểm danh và nhận xét | Tiến độ → Tuần hoặc lịch sử | Tách ngày điểm danh và ngày tập |

Giữ thanh mini khi rời buổi sang tab phụ. Khi có cảnh báo, thanh mini chỉ dẫn tới lưu ý. Trên Home và màn Player tránh lặp hai nút tiếp tục.
