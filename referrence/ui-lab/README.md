# BetterMe · Thử nghiệm sáu màn hình

![Chào mừng, chọn mục tiêu và nhóm cơ](onboarding.jpg)

![Chi tiết bài tập, Tiến độ và Coach](daily.jpg)

Mở **demo.html** trong trình duyệt sau khi tải thư mục cùng hai ảnh JPG. Chọn **Vùng chạm** để thấy các nút khả dụng. Trước / Sau là điều khiển xem mẫu. Thứ tự sáu ảnh không thay cho điều hướng của app. Đây là mô phỏng cục bộ bằng ảnh tạo với AI. Lựa chọn chỉ tồn tại trong phiên. Vùng cơ, video, số đo và biểu đồ là minh họa tĩnh. Không dùng minh họa để huấn luyện kỹ thuật.

## Thử với người dùng trước khi sửa

Đưa điện thoại cho người thử, để tắt Vùng chạm. Không hướng dẫn nút nào cần bấm. Ghi lại lần chạm đầu, thao tác quay lại, chỗ cần trợ giúp và lời người dùng. Tách hạn chế của ảnh tĩnh khỏi lỗi điều hướng.

| Tác vụ | Quan sát để quyết định |
|---|---|
| Vào xem một bài khi chưa muốn thiết lập | Nếu phải hỏi sự khác biệt giữa hai nút, thử cặp nhãn “Tạo lịch cá nhân” và “Xem bài tập mẫu”. |
| Chọn Tăng cơ, ưu tiên vai, lưng, ngực rồi đổi ngực thành đùi | Người dùng có nhận ra danh sách sửa được và tự bỏ một nhóm trước khi thêm nhóm thứ tư? |
| Thêm Kéo cáp ngồi, thử thêm lần nữa | Phản hồi trùng phải rõ. Kiểm tra người dùng có biết bài đã được thêm vào đâu. |
| Tìm lần cân gần nhất và khoảng thời gian đang xem | Nếu nhầm 69,4 kg là trung bình, thêm nhãn “Gần nhất” cùng ngày. |
| Xem đề xuất rút ngắn buổi, sau đó giữ lịch cũ | Hỏi người dùng lịch ngày mai có bị đổi không. Nếu chưa rõ, đưa phạm vi “Chỉ hôm nay” lên trước nút xác nhận. |

## Prompt triển khai cho coding agent

> Mở nhánh hiện tại của toktoki203/betterme, đọc README gốc, src/app.js, src/ui.css, src/engine.js, src/store.js và hai ảnh ở thư mục này. Đối chiếu với các hàm hiện có trước khi sửa. Giữ JavaScript thuần, chế độ khách, nhật ký cũ, khả năng offline và thanh điều hướng năm tab. Triển khai từng luồng bằng HTML/CSS thực, dùng ảnh làm tham chiếu bố cục. Không nhúng ảnh màn hình vào app, không vẽ lại thanh trạng thái iPhone hoặc thanh home. Giữ màu #DE2036 cho hành động chính, khoảng trắng, tiêu đề đậm, đường chia mảnh, ảnh thể thao đen trắng. Chỉ dùng ảnh đã được duyệt. Mỗi màn hình có một hành động chính và hỗ trợ chữ lớn, vùng chạm tối thiểu 44 × 44 CSS px, safe area, giảm chuyển động.
>
> 1. Chào mừng chỉ hiện lần đầu. Nút “Tạo lịch cá nhân” vào wizard, “Xem bài tập mẫu” vào thư viện khách. Trên máy thấp, co ảnh để cả hai nút dễ tìm. Không chặn người quay lại có buổi đang tập.
> 2. Trong bodyFocusWizard, dùng radio toàn hàng cho mục tiêu chính. Ánh xạ nhãn sang giá trị engine thực sự hỗ trợ. Giữ nháp khi quay lại. Lấy số bước từ luồng thật. Thứ tự ảnh chỉ là ý tưởng, cần giữ các bước thiết bị, thời gian và xác nhận.
> 3. Bản đồ cơ trước/sau dùng vùng chạm SVG kèm danh sách chữ tương đương. Chip có nút bỏ, đếm số nhóm đã chọn trên 3, không tự xóa nhóm cũ. Đồng bộ lựa chọn hai mặt. Chưa xác nhận thì chưa ghi lịch.
> 4. Trong demo và mountPlayer, dùng video theo ID bài và ảnh thay thế offline. Thanh tua lấy thời lượng thật. Mở từ thư viện thì cho thêm bài vào buổi đã chọn, mở từ buổi đang tập thì quay về hiệp hiện tại. Chặn lần nhấn trùng. Không lấy hướng dẫn kỹ thuật từ chữ trên mockup.
> 5. Trong progress, hiển thị phép đo gần nhất và ngày đo. Bộ lọc 7/30/90 ngày cập nhật cả biểu đồ và thống kê. Không tự điền số 0 cho ngày thiếu. Không có dữ liệu thì mời ghi lần đầu. Một số đo chỉ hiện một điểm. Giữ tab bar ở Tiến độ và Coach.
> 6. Trong coachPage và respond, thu ảnh xuống tối đa khoảng 1/4 chiều cao màn hình nếu nút bị đẩy xuống. Đưa thay đổi cụ thể và lý do lên trước. “Xem thay đổi” chỉ mở bản nháp. Dùng quy tắc tại ../README.md để áp dụng riêng một ngày. Từ chối không đổi lịch. Không rút ngắn buổi đang tập hoặc đề xuất rút ngắn ngày nghỉ.
>
> Bổ sung kiểm thử cho các nhánh trên. Chạy bộ test hiện có và đối chiếu giao diện ở 320, 390, 430 px, kiểm tra khi font tăng và mất mạng. Bàn giao ảnh thật trước/sau, danh sách thay đổi và kết quả test. Ghi rõ giới hạn nếu chưa thử Safari trên iPhone. Không cấu hình Firebase hay đổi framework trong đợt UI này.

## Prompt hình ảnh gốc để tạo biến thể

Mỗi lần chỉ thay một biến, chẳng hạn tỷ lệ ảnh Coach hoặc nhãn nút vào app. Ghép đoạn chung với một trong hai đoạn sau.

Create one wide high fidelity mobile UI design proof, aspect ratio 3:2 landscape. THREE distinct equally wide full-height iOS app screens, aligned side-by-side on a pale neutral gray field, very narrow gutters. No hardware, no device frames, no shadows, no headings outside screens. Each white screen edge to edge, fills height, rounded corners, has tiny iOS 9:41 status bar, home indicator, realistic large readable native SF Pro typography and correct Vietnamese accents. Original BetterMe premium sports product, editorial photography or professional grayscale sports anatomy and precise brand crimson #DE2036, black charcoal text, lots of whitespace, thin rules, a single solid red button above bottom safe area. No gradients, no floating boxes or bento cards, no glow. Use minimal text, exactly the supplied Vietnamese. 

### Onboarding
Onboarding flow. LEFT: top small red italic bold wordmark BetterMe, then large dramatic black and white editorial photo of athletic adult Vietnamese woman in black training top in profile tying her hair in a gym, window light, fills top half and cropped artfully. White bottom area title “Tập theo cách của bạn” on 2 lines, subtitle “Lịch tập vừa với thời gian của bạn.” big CTA “Bắt đầu”, text link “Dùng thử ngay”. CENTER: top back chevron and thin linear progress 1/5, large “Bạn muốn tập để làm gì?” then 4 plain list rows with fine black line icons on left and radio circles on right. “Tăng sức mạnh” selected red, “Tăng cơ”, “Giảm mỡ”, “Duy trì thể lực”. Large CTA “Tiếp tục”. RIGHT: top back chevron and thin linear progress 2/5. Title “Nhóm cơ ưu tiên”, “Chọn tối đa 3 nhóm”. Hero illustration of realistic grayscale muscle anatomy adult male wearing dark compression shorts, front and back side by side, neutral white background, highlight shoulders and upper back in red. Selected chips “Vai ×” “Lưng ×”. CTA “Tiếp tục”.

### Sử dụng hằng ngày
Daily use screens after onboarding. LEFT: back chevron, title “Kéo cáp ngồi”, large crisp black and white medical sports illustration adult athletic male in gym shorts and shoes seated performing seated cable row profile, cable horizontal, highlight upper back red. Below scrub line with play icon. “Lưng · Máy cáp”, 2 short lines “Giữ thân ổn định.” “Kéo tay cầm về phía bụng.” Bottom button “Thêm vào buổi tập”. CENTER: large title “Tiến độ”. slim segmented selector “7 ngày   30 ngày   90 ngày” 30 selected. Label “Cân nặng” bold large “69,4 kg”, thin clear trending gently downward red line chart with only subtle horizontal rules and sparse day ticks, white background, generously spaced. Lower list “Buổi tập” with “12” at right, “Vòng eo” with “78 cm” at right. Bottom button “Ghi số đo”. RIGHT: large title “Coach”, wide cinematic black and white gym photo of Vietnamese adult female athlete in black training shirt seated resting on bench. Small red label “HÔM NAY”. Bold title “Bạn có 30 phút?” Supporting text “Giữ bài chính, bớt một bài phụ.” simple comparison row “45 phút → 30 phút” then “5 bài → 4 bài”. Bottom CTA “Xem thay đổi”, secondary link “Giữ lịch cũ”.
