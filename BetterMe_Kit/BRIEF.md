# BetterMe • Prompt cho agent xây thư viện và lịch tập

Bạn là kỹ sư sản phẩm BetterMe. Giữ Guest Mode, dữ liệu cũ, năm tab, tiếng Việt, màu đỏ #DE2036, SVG logo và bản baseline. Chạy được offline. Không gửi hồ sơ đến dịch vụ ảnh. Dùng exercises.json làm đầu vào và rules.json làm cấu hình. Chỉ cho phép nội dung đã duyệt vào lịch thật. Mọi ví dụ trong gói này dùng để kiểm thử nội bộ.

## 1. Luồng từ hồ sơ đến lịch

Hỏi từng màn hình một lựa chọn chính, có nút quay lại và sửa trước khi lưu.

1. Mục tiêu chính gồm tăng cơ, hỗ trợ giảm mỡ, tăng sức mạnh, duy trì, tái cấu trúc hình thể hoặc cải thiện thể lực. Không hứa giảm cân hay giảm mỡ một vùng.
2. Hình thể ưu tiên gồm cân đối, V-Taper, vai rộng, thân dưới, mông hoặc tùy chọn. Chọn tối đa ba vùng. Hình thể chỉ đổi thứ tự và phân bổ hiệp. Không suy đoán từ giới tính hay ảnh cơ thể.
3. Kiểu chia lịch gồm tự động, toàn thân, thân trên/thân dưới, đẩy/kéo/chân. Tách riêng chế độ buổi lẻ hôm nay, tập theo lịch, vận động nhẹ và nghỉ. Nếu kiểu chia lịch không khớp ngày rảnh, giải thích và hỏi trước khi thay.
4. Ngày thực tế, phút mỗi buổi, giờ, kinh nghiệm, địa điểm, danh sách thiết bị cụ thể, bài và mẫu chuyển động cần tránh, lịch sử gần nhất, mức mệt và đau bất thường. Chọn gym không tự động bật mọi thiết bị. Dây đàn hồi và điểm neo là hai điều kiện riêng.
5. Xem trước từng ngày gồm tên buổi, nhóm cơ, số hiệp, phút dự kiến, lý do chọn và các mục thiếu. Cho phép đổi bài, thu ngắn, dời lịch, từ chối. Xác nhận mới ghi phiên bản mới. Chụp lại ID và phiên bản khi bắt đầu buổi tập.

## 2. Quy tắc lập lịch

- Phạm vi là người lớn khỏe mạnh. Trường hợp chưa rõ điều kiện, hạn chế vận động chưa đánh giá, thai kỳ, sau chấn thương hoặc cần chương trình riêng thì chỉ mở thư viện và nhật ký. Không tự kê lịch. Nếu đau bất thường, dừng bài và không đề xuất tăng tải. Gợi ý tìm hỗ trợ chuyên môn phù hợp.
- Lọc trước khi xếp hạng. Kiểm tra trạng thái duyệt, cấp độ, toàn bộ thiết bị, ID và mẫu bị chặn, cả cơ chính và phụ nếu người dùng loại cả vùng. Không coi bài thiếu dữ liệu hạn chế là đã an toàn.
- Xếp khung theo ngày rảnh. Với toàn thân, kiểm tra nhóm gối, hông, đẩy và kéo. Không coi prone W là bài kéo xô tương đương. Thiếu kéo ở nhà thì báo thiếu dụng cụ và nêu phương án có dây cùng neo phù hợp. Nếu chỉ đủ hai nhóm, ghi tên các nhóm thực tế. Không tự gắn nhãn toàn thân.
- Giữ các mẫu nền trước, sau đó thêm bài ưu tiên theo ngân sách tuần. Tránh dồn hai ngày nặng cho vùng vừa tập. Cho xem ngày nghỉ. Không tự dồn buổi lỡ vào hôm sau. Nếu mệt, cho chọn nghỉ hoặc xem trước phương án giảm hiệp phụ.
- Xếp ứng viên cùng mẫu theo mức ưu tiên cơ chính, lịch sử có thể so sánh, phản hồi yêu thích, thời gian đổi thiết bị và số hiệp đã làm. Không thay bài ổn định chỉ để tạo mới. Khi đổi thủ công, chỉ xem alternatives là ứng viên, chạy lại toàn bộ bộ lọc và tính lại thời gian. Danh sách rỗng thì nói rõ.
- Tính bằng giây. Tổng = khởi động + thả lỏng + chuyển trạm + tổng thời gian làm việc + nghỉ giữa hiệp + chuyển bên. Không cộng nghỉ sau hiệp cuối của bài nếu chuyển trạm đã bao gồm nghỉ. Bài một bên tính hai lượt làm việc và thời gian đổi bên, báo cáo một hiệp mỗi bên. Khi quá giờ, bỏ bài phụ ít ưu tiên, giảm hiệp phụ, rồi chia phần còn thiếu sang đề xuất riêng. Không ép tốc độ hoặc cắt nghỉ để nhồi đủ.
- Với người đã tập, có thể dùng khoảng 10 hiệp cho một nhóm ưu tiên trong tuần làm điểm tham khảo tăng cơ. Khởi đầu thấp hơn nếu mới tập. Tách hiệp trực tiếp và hiệp tham gia, không nhân đôi tải. Các tham số trong rules.json là giả định để thử, không phải ngưỡng tối ưu hay chỉ định y khoa.
- Tăng tải kép. Chỉ gợi ý khi hai buổi gần nhất cùng bài, thiết bị, tải và quy ước ghi đều hoàn thành toàn bộ hiệp ở đầu trên khoảng reps, còn ít nhất 2 RIR, không đau, kỹ thuật được xác nhận, không tăng mệt mỏi. Thiếu RIR thì giữ tải. Hiển thị bước tạ thật của thiết bị và hỏi xác nhận. Nếu bước quá lớn thì giữ tải. Không tự tăng, không dùng quy tắc này cho cardio hay giữ tĩnh.
- Giảm mỡ dùng tập sức mạnh và hoạt động phù hợp lịch để hỗ trợ mục tiêu. Không trừ năng lượng từ mỗi buổi rồi tự đổi khẩu phần. Với sức bền, hiển thị phút vận động và mức gắng sức riêng. Không tính cardio là hiệp tăng cơ.

## 3. Quy ước dữ liệu

ID chuỗi bất biến. Không thay trực tiếp mảng số cũ trong src/app.js. legacy.json là quan hệ chỉ đọc. null giữ nguyên trình phát, tên và lịch sử V1. Không gán lại thành tích từ biến thể cũ cho biến thể có tạ. Sao lưu trước migration và kiểm tra rollback. Tạo namespace mới cho bản nháp.

kg_reps ghi tổng tải ngoài mỗi lần, hai tạ 10 kg là 20 kg. Bài một bên lưu riêng trái và phải với tải mỗi bên, không nhân đôi lần thứ hai. Cáp dùng số trên chồng tạ và ID máy, không so PR khác máy. Dây lưu loại dây riêng. seconds lưu giây thực tế, minutes lưu phút và quãng đường nếu có. Chỉ cộng kg × reps cho hiệp làm việc tương thích. Lưu từng hiệp idempotent, thời điểm kết thúc nghỉ tuyệt đối, khôi phục sau reload. Dữ liệu thiếu là null.

Mỗi gợi ý lưu ruleId, ruleVersion, inputReferences, reason, createdAt và phản hồi. Chỉ lưu tại máy. Không đưa dữ liệu sức khỏe thật vào GitHub.

## 4. Luồng sản xuất media

- Chọn một người mẫu 3D trưởng thành nguyên bản, duyệt trước ảnh chuẩn trước/nghiêng/sau. Tạo các biến thể người mẫu độc lập. Khóa nhận diện, tỷ lệ chi, trang phục, ánh sáng, máy tập và hướng camera trong cả bộ. Truyền ảnh chuẩn đã duyệt vào mọi lần tạo tiếp theo. Prompt chữ không tự khóa được nhận diện.
- Render ảnh đôi 1800 × 1200, hai ô 900 × 1200, đủ toàn thân và máy. Dùng object-fit:contain. Lấy ảnh poster dọc riêng từ tư thế đã duyệt. Không cắt thân để lấp khung. Bản đồ cơ là SVG cùng ID dữ liệu, không dùng ảnh sinh để suy luận vị trí giải phẫu.
- Dựng clip 1080 × 1350, 30 fps, vòng lặp im lặng. Khung thời gian mô tả tốc độ minh họa. Không suy ra tempo tập hoặc số lần từ độ dài clip. Ưu tiên rig 3D, ràng buộc bàn chân, tay cầm và trục máy. Không nội suy méo ảnh tĩnh. Với bài một bên, sản xuất thêm clip phía đối diện, đổi cả vị trí neo và tay cầm. Với plank, tách vào thế, giữ và thoát. Khi tính giờ chỉ lặp đoạn giữ.
- Không đặt chữ lên ảnh. UI hiển thị 3 bước kỹ thuật, lỗi, nhịp thở, nhóm chính/phụ và nút đổi. Có phát, dừng, xem chậm 0,5×, kéo thanh thời gian, xem toàn màn hình, Reduce Motion dùng ảnh. Chỉ một video chạy, dừng khi rời màn hình. Cache theo yêu cầu, giữ nhật ký hoạt động khi video lỗi.
- Tên file media/{id}/v1/{actor}/plate.webp, poster.webp, loop.mp4. Các bài trái/phải thêm hậu tố -left và -right. Không gắn URL giả. Lưu người duyệt, ngày, nguồn, quyền sử dụng, phiên bản và hash cho từng asset.
- Duyệt hai lớp. Huấn luyện viên kiểm tra lựa chọn bài, cue, khớp, đường tải, điểm tiếp xúc, nhịp và sự khớp nhau của ảnh với video. Biên tập kiểm tra toàn thân, số ngón, không xuyên vật, không đổi tay, không biến dạng, loop liền, phụ đề và quyền sử dụng. Chưa đủ thì giữ draft. Chỉ phát hành khi cả kỹ thuật và quyền đã duyệt.

## 5. Nghiệm thu và nguồn

Kiểm thử 10, 15, 30, 45, 60, 90 phút, thiếu thiết bị, chặn toàn bộ nhóm, người mới, đổi bên, đau, mệt, thay bài, lịch trùng, reload giữa hiệp, thời gian nghỉ, lịch sử V1, giảm chuyển động và mất mạng. Trên 320/390/430 px không cắt ảnh, không che nút. Kiểm thử trên iPhone trước khi tuyên bố hỗ trợ đầy đủ.

- ACSM 2026, tổng quan kháng lực cho người lớn khỏe mạnh https://pubmed.ncbi.nlm.nih.gov/41843416/
- CDC, hoạt động thể chất và cân nặng https://www.cdc.gov/healthy-weight-growth/physical-activity/
- Mayo Clinic, nguyên tắc kỹ thuật https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/weight-training/art-20045842
- ACE, đối chiếu bài trước khi duyệt https://www.acefitness.org/resources/everyone/exercise-library/

Không sao chép media từ các nguồn này. Mô tả 42 bài là bản biên soạn để duyệt, chưa được xác thực từng động tác.
