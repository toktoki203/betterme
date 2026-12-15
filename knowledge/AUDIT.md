# Ghi chú triển khai 1.7

## Phạm vi

Bản thử trên web, giữ HTML và JavaScript thuần. Không tích hợp Firebase, LLM, thông báo đẩy, HealthKit hay đồng bộ tài khoản. Bộ nhớ localStorage không mã hóa, dùng chung cho cùng nguồn web và hồ sơ trình duyệt. Không dùng trên máy công cộng. Chỉ mở một tab ghi dữ liệu. Xóa dữ liệu trang sẽ mất nhật ký. Không tải thông tin người dùng lên mạng.

src/store.js đọc betterLabV2 trước rồi mới đọc betterLab cùng origin. Giữ nguyên khóa cũ. Bản V1 chỉ có số hiệp nên không thể suy ra số lần hay tải đã tập. Không chuyển dữ liệu qua tên miền. Trước khi mở đồng bộ cần kiểm thử phân quyền theo UID, validation và truy cập chéo tài khoản. Chỉ server được ghi kho chung và tạo đề xuất chính thức.

## Quy tắc thử nghiệm

- src/engine.js chứa catalog nội bộ và các phép tính. 1–3 ngày dùng toàn thân, 4–6 ngày luân phiên thân trên và dưới. Lọc thiết bị, bài loại trừ, xét lịch sử gần nhất và mục tiêu khi có nhiều lựa chọn. Dành 3 hoặc 7 phút chung cho khởi động và thả lỏng, thêm 30 giây mỗi bài, thời gian động tác và nghỉ giữa các hiệp. Giới hạn 2–4 hiệp mỗi bài theo kinh nghiệm. Ngân sách là trần dự kiến. Đây là giả định sản phẩm, chưa kiểm định như giáo án. Hình SVG chỉ minh họa.
- Tải tính bằng tổng kg nhập nhân số lần. Không suy đoán tạ hay thành tích kỷ lục. 7 ngày tính cả hôm nay theo ngày địa phương, lấy trung bình các lần cân trong cửa sổ.
- BMI dùng mét. [Mifflin–St Jeor](https://pubmed.ncbi.nlm.nih.gov/2305711/) dùng cm, kg và năm. Chỉ ước tính trong phạm vi nhập liệu của bản thử. TDEE nhân hệ số trước khi làm tròn. Không cộng năng lượng tập hay tự đặt mức thâm hụt. Ưu tiên kcal nhãn, dự phòng 4P + 4C + 9F. Thiếu một macro thì tổng tương ứng hiển thị dấu gạch.
- Gợi ý trên thiết bị dùng nhật ký, mục tiêu đạm và báo mệt. Không có kho món xác thực hoặc lọc dị ứng. Không đề xuất món cụ thể. Chưa tự động tăng tạ.
- Tăng phiên bản cache trong sw.js khi sửa app. Dùng HTTPS ngoài localhost.

## Nghiệm thu còn mở

Chưa xác minh trên thiết bị iOS, VoiceOver, khóa màn hình thật, nhiều tab, mất quyền lưu trữ hoặc cài đặt PWA trên iPhone. T12, T15, T16 chờ kho món, backend và push. T19, T20 mới một phần. Chưa có điểm tổng hợp.
