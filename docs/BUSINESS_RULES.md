# BetterMe V8 · Quy tắc và hợp đồng dữ liệu

[Điểm bắt đầu](../AGENTS.md) · [Luồng](USER_FLOW.md) · [Kiểm thử](QA_CHECKLIST.md)

Mốc đối chiếu là Local-first V7 ở `b0fa8c2`. Các mục có chữ “V8” là yêu cầu triển khai. Đọc mã đang chạy trước khi dựa vào tên hàm. Tất cả đường dẫn ngắn trong tài liệu này đều tính từ `apps/local-first/dist/src/`.

## Hồ sơ, kế hoạch và lưu trữ

| Đối tượng | Điều kiện cần giữ |
| --- | --- |
| Tuổi và tên | `quizIdentity` và `local-db.validate` yêu cầu số nguyên 18–120. Tên được chuẩn hóa, dài 1–40, không có ký tự đánh dấu bị cấm. V8 cho để trống tên mới với giá trị hiển thị mặc định “Bạn”, không tự thay tên cũ |
| Mục tiêu | Đúng khóa `fitness`, `hypertrophy`, `strength`, `fat_loss`. Ánh xạ lựa chọn `shoulders` sang `hypertrophy` và `v_taper`. Hai vùng chọn trên ảnh là một preset. Không thêm cơ ưu tiên tùy ý vào lịch chuẩn |
| Kinh nghiệm | Giữ nguyên lựa chọn gốc trong nháp. V7 đang ánh xạ `new` và `returning` sang “Mới tập”, `regular` sang “Trung cấp”. Nếu lưu thêm lựa chọn gốc, dùng trường tùy chọn tương thích hồ sơ cũ. Không suy ngược lịch sử người tập nếu thiếu trường |
| Thiết bị | Dùng ID ở catalog `dist/content/v1/catalog.js`. Chỉ lấy danh mục hợp lệ, bỏ trùng. Gym cần ít nhất một ID. Lấy danh sách mặc định làm nguồn hiển thị, không coi mọi thiết bị là đã chọn |
| Thiết lập nhanh | 2–4 ngày nguyên riêng biệt, sắp xếp theo thứ, T2 = 0 đến CN = 6. Thời lượng 20, 30, 45 phút. Giới hạn này chỉ cho quiz nhanh, không cắt lịch nâng cao 5 ngày hiện hữu |
| Thời lượng | Dự kiến tuần = số ngày × số phút đã chọn. Thời lượng buổi = làm tròn lên từ giây thực tế chia 60. So giới hạn bằng giây trước khi làm tròn. Không nhầm với thời gian tập thực đo |
| Xem trước | Lập 7 ngày từ ngày hiện tại bằng hàm ngày địa phương. Mỗi ngày tập có ít nhất một bài, đủ dụng cụ, không bị chặn, thời lượng dương và không vượt giới hạn. Không tự bỏ ngày để ra lịch hợp lệ |
| Xác nhận | `confirmQuick` phải giữ lịch sử, chỉ tạo một phiên bản sau khi hợp lệ. Nhánh lưu hồ sơ tạm dừng vẫn giữ cờ. Kiểm tra ngày, ID kế hoạch, trạng thái buổi hiện tại và phiên bản kho trước khi ghi |

Không dùng dữ liệu bài tập để suy đoán tình trạng sức khỏe. Tôn trọng các quy tắc đã có trong `engine.js`. Không tự điều chỉnh tải, số hiệp hay dinh dưỡng để khớp hình mẫu.

## Nguồn sự thật khi tập

- **Ưu tiên an toàn.** `workoutHold`, cờ đặc biệt của hồ sơ, trạng thái báo đau và cờ chặn của engine áp dụng qua mọi đường vào có liên quan. Không mở buổi khác, tự xóa cờ hay ghi tiếp hiệp vừa báo đau. Giữ kết quả đã có và nói rõ nếu chưa lưu được trạng thái tạm dừng.
- **Buổi hiện tại.** Giữ `state.active.id`, ngày kế hoạch, hàng đợi, kết quả, thời điểm bắt đầu và tổng thời gian tạm dừng. Số hiệp thực hiện bằng số bản ghi hợp lệ, không vượt độ dài hàng đợi. Mở lại phải khôi phục đúng bài và hiệp.
- **Chỉ hôm nay, V8.** Với buổi chưa bắt đầu dài hơn 20 phút, lập ứng viên 20 phút bằng cùng engine, ngày và thiết bị. Kiểm tra ràng buộc, cho xem thay đổi, chỉ dùng ứng viên sau xác nhận. Lưu đúng hàng đợi đã duyệt vào buổi mới, không sửa hồ sơ gốc. Hủy, sang ngày khác, thay lịch hoặc đổi trạng thái phải xác thực lại. Không có lịch hợp lệ thì báo ngắn gọn và giữ bản gốc.
- **Đổi bài.** Dùng `replaceCandidatesV2` và cơ chế thay bài hiện hữu. Không thay hiệp đã ghi. Nếu không có lựa chọn, giải thích thay vì chèn một bài ngẫu nhiên. Kiểm tra thời lượng sau đổi.
- **Ghi hiệp.** Hiện trường thích hợp theo `logging_type`. Phân biệt số lần, giây, phút và kg. Không dùng 0 thay cho giá trị thiếu. Kiểm tra theo trường và khóa nút khi ghi. Chạm lặp cùng vị trí hàng đợi không được tạo hai kết quả.
- **Nghỉ.** Dùng mốc kết thúc tuyệt đối, cập nhật lại khi quay về ứng dụng, cho +15 giây, bỏ qua, hoàn tác. Hết nghỉ chỉ mở hiệp kế. Khi đủ hiệp, ưu tiên màn chờ lưu buổi.
- **Kết thúc.** `completed` là buổi hoàn thành, `partially_completed` là buổi dừng sớm có dữ liệu, `skipped` khi bỏ qua chưa có hiệp. Cho xác nhận kết thúc sớm. Chỉ đóng buổi và hiển thị thành công khi ghi đã thành công.

## Ngày tập, tiến độ và dinh dưỡng

| Chỉ số | Cách tính và trường hợp thiếu dữ liệu |
| --- | --- |
| Ngày tập trong tuần | Dùng `BM_ATTENDANCE.isTraining` và `summarize`. Đếm ngày tập hợp lệ, phân biệt ngày hoàn thành và ngày trong lịch. Hai buổi cùng ngày là một ngày tập |
| Đã hoàn thành theo lịch | Đếm buổi chính hợp lệ theo khóa ngày lịch, loại buổi thêm và dữ liệu trùng. Tử và mẫu phải cùng tuần, cùng phạm vi kế hoạch. Lịch đổi giữa tuần cần dùng phiên bản hiệu lực từng ngày. Nếu không xác định được mẫu số, chỉ hiện số thực tế |
| Tỷ lệ tuần | Khi có mẫu số dương, hiển thị phần trăm làm tròn. Hai trong ba buổi cho 67%. Không dùng số lần điểm danh làm tử số |
| Duy trì thói quen | Chuỗi hiện có gồm điểm danh hoặc ngày tập. Đặt tên phân biệt với chuỗi tập. Không xem ngày nghỉ theo lịch là buổi bỏ lỡ |
| Dinh dưỡng và nước | Lọc theo ngày địa phương đúng trường của từng nhật ký. Cộng số liệu có nguồn, hiển thị đơn vị. Đổi ml sang l bằng chia 1.000. Không hiện đủ macro hoặc ảnh món nếu thiếu dữ liệu. Không tự suy số theo ảnh |
| Coach | Chỉ giải thích điều suy được từ engine hoặc nhật ký. Giữ ID quy tắc và tham chiếu trong dữ liệu. Chống ghi trùng khi render. Tôn trọng bỏ qua và xem lại. Không phát sinh ghi ngoài ý muốn khi xem thử lịch |

## Bảo toàn dữ liệu

Giữ trạng thái phiên bản 2, định dạng `betterme-local-v1`, schema backup 1 và giới hạn tệp 8 MiB hiện tại. Dùng `BM_LOCAL.decode/encode` và repository IndexedDB. Không tự ghi đè dữ liệu khi tab khác đã thay đổi revision. Với lỗi lưu, cho sao lưu nháp hoặc thử lại, tránh thay đổi giao diện như thể đã thành công. Mở ứng dụng từ origin khác sẽ không tự nhìn thấy kho cũ. Không sao chép hồ sơ thật vào test, ảnh chụp hoặc Git.
