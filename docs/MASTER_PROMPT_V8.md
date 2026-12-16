# BetterMe V8 · Prompt triển khai cho Coding Agent

Bạn là kỹ sư phụ trách ứng dụng mobile web BetterMe. Hãy **sửa ứng dụng hiện có, chạy thử, kiểm tra ảnh chụp và hoàn thiện từng luồng**. Sau khảo sát ngắn, thực hiện tất cả các chặng bên dưới trong cùng nhiệm vụ. Không dừng ở kế hoạch, mockup hoặc một trang demo riêng.

**Đọc cùng** [luồng](USER_FLOW.md) · [quy tắc](BUSINESS_RULES.md) · [giao diện](DESIGN_SYSTEM.md) · [chuyển động](MOTION_GUIDE.md) · [kiểm thử](QA_CHECKLIST.md) · [8 ảnh V8](../referrence/minimal-v8/README.md).

## 1. Kết quả người dùng cần đạt

- Lần đầu mở app, tôi chọn mục tiêu, nơi tập, lịch và trả lời câu hỏi an toàn. Tôi nhìn thấy tuần đầu trước khi lưu bất cứ thay đổi nào.
- Khi quay lại, tôi biết hôm nay làm gì ngay trên màn hình đầu. Nếu đủ điều kiện và có lịch, tôi chạm một lần để tập hoặc tiếp tục đúng hiệp đang dở.
- Trong lúc tập, tôi ghi một hiệp bằng một tay, biết còn bao lâu hết giờ nghỉ, có thể sửa sai và dừng khi cần.
- Sau buổi tập, tôi thấy kết quả thực tế và biết buổi tiếp theo. Dinh dưỡng, tiến độ và tùy chỉnh luôn tìm được nhưng không chiếm chỗ của buổi tập hôm nay.

Ưu tiên theo thứ tự an toàn, toàn vẹn dữ liệu, đúng luồng, khả năng đọc và thao tác, rồi mới đến trang trí. Làm giao diện tiếng Việt, ít chữ, thoáng và dễ dùng trên iPhone.

## 2. Chọn đúng mã nguồn trước khi sửa

Repo [toktoki203/betterme](https://github.com/toktoki203/betterme). Phạm vi là `apps/local-first/`. PWA ở thư mục gốc là bản khác. Các ảnh V7 nằm trong [referrence/onboarding-v7](https://github.com/toktoki203/betterme/tree/b0fa8c267a452824778577ca134f871150bd63ed/referrence/onboarding-v7). Dùng ảnh để so sánh trước và sau, không dùng ảnh chụp làm giao diện bấm.

1. Đọc hướng dẫn repo, kiểm tra cây làm việc, HEAD, nhánh chính, trạng thái [PR #1](https://github.com/toktoki203/betterme/pull/1) và nguồn triển khai. Tại lúc viết, `main` ở `b8ea933` còn V7 ở `feature/onboarding-v7-calendar`, commit `b0fa8c2`. Kiểm tra lại trước khi làm, kể cả trường hợp squash merge.
2. Ưu tiên HEAD mới nhất chứa cả lịch tick ngày V7 và bộ tài liệu V8 này. Nếu main đã có cả hai, dùng main mới nhất. Nếu tài liệu nằm ở một nhánh riêng, tạo nhánh triển khai từ nhánh đó và đối chiếu thay đổi mới ở main/V7 trước khi tích hợp. Khi chỉ có bản prompt rời, đọc lại trạng thái PR #1 và chọn bản chứa V7 mới nhất. Không lùi về commit ví dụ hoặc làm mất tài liệu. Dùng nhánh triển khai riêng `feature/betterme-v8-minimal` khi có thể. Không reset, force push, ghi đè thay đổi của người khác hoặc tự merge PR #1.
3. Chạy ứng dụng và test nền, chụp ảnh trước khi sửa. Ghi ngắn gọn commit gốc, đường dẫn app, vị trí lưu dữ liệu và lỗi có sẵn. Sau đó triển khai ngay. Nếu công cụ thiếu quyền Git, tiếp tục trên bản làm việc đã có và xuất diff.
4. Giữ kiến trúc HTML, CSS, JavaScript và IndexedDB. Tái sử dụng engine, catalog, video, poster và logo hiện có. Không chuyển framework, thêm tài khoản, Firebase, telemetry, dịch vụ AI hay quyền thông báo vào đợt này.

### Điểm vào cần đối chiếu với HEAD

| Tệp dưới apps/local-first | Trách nhiệm |
| --- | --- |
| dist/index.html, dist/src/guest.js | Khởi động, nạp script và CSS, header, dialog, cache phiên bản |
| dist/src/local-ui.js | quickSetup, quizIdentity, quizPlan, quickPreview, confirmQuick, hồ sơ và backup |
| dist/src/app.js | render, tabs, go, home, compactWorkoutCard, sessionMini, training, coachPage, advice, nutrition, progress |
| dist/src/app.js | workoutHold, start, startSingle, work, logger, complete, tick, undoSet, finish, reportWorkoutPain |
| dist/src/ui.css | Bố cục, trạng thái, điều hướng, chuyển động và vùng an toàn |
| dist/src/engine.js, dist/src/attendance.js, dist/src/local-db.js | Nguồn quy tắc lịch, ghi nhận hoạt động và hợp đồng lưu trữ. Đọc trước khi chỉnh giao diện |
| tests/, attendance.test.cjs | Giữ kiểm thử hành vi cũ, bổ sung kiểm thử V8 |

## 3. Chặng A · Tạo lịch trong 4 bước và 1 màn hình kết quả

Người chưa có hồ sơ vào thẳng lựa chọn mục tiêu, có liên kết nhỏ “Khôi phục bản sao lưu”. Không thêm màn chào bắt buộc. Dùng tiến trình 1/4 đến 4/4. Màn kết quả ghi “Kế hoạch của bạn”. Hiển thị nút Quay lại, giữ toàn bộ bản nháp trong bộ nhớ khi quay lại. Khi chỉnh hồ sơ, điền sẵn lựa chọn hiện tại, không âm thầm thay cấu hình nâng cao.

### A1 · Bạn muốn đạt điều gì?

Bốn thẻ có hình theo lưới 2 × 2. Mỗi thẻ gồm một poster phù hợp, tên ngắn và dấu chọn. Dùng radio thật, toàn thẻ chạm được. Dưới thẻ là một hàng chọn “Mới tập / Tập lại / Tập đều”. Không tự chuyển trang khi vừa chọn mục tiêu.

- Vận động đều → `fitness`.
- Tăng cơ → `hypertrophy`. Chỉ lúc này hiện “Toàn thân / Vai và lưng”, tương ứng `balanced / v_taper`. Giữ tương thích với khóa `shoulders` hiện có. Đổi mục tiêu phải xóa ưu tiên không còn phù hợp. Mở [màn chọn vùng cơ](../referrence/minimal-v8/02-body-focus.jpg) ngay trong A1 như một bảng tùy chọn. Không thêm bước bắt buộc.
- Tăng sức mạnh → `strength`.
- Giảm mỡ → `fat_loss`. Không tự áp mức cắt calo.

Giữ lựa chọn kinh nghiệm gốc khi quay lại. Dùng ánh xạ mức tập hiện có. Không tự đặt hệ số tải mới cho người tập lại.

### A2 · Bạn tập ở đâu?

Ba lựa chọn có hình “Ở nhà không tạ”, “Ở nhà có tạ đơn”, “Phòng gym”. Chọn gym mở bảng chọn dụng cụ từ dưới lên. Dùng ảnh hoặc biểu tượng nhất quán, lưới 3 cột nếu đủ chỗ, 2 cột khi chữ dài. Nút “Xong · 3 dụng cụ” phản ánh số lượng thật. Cho sửa lại, hủy để khôi phục lựa chọn trước và trả focus đúng chỗ.

Chỉ gửi các ID dụng cụ thực sự được chọn. Không tự gán toàn bộ gym nếu bỏ trống. Chuyển sang ở nhà phải dùng đúng bộ dụng cụ ở nhà. Trường hợp không đủ bài, giải thích ngắn và cho chỉnh dụng cụ hoặc thời lượng.

### A3 · Bạn rảnh ngày nào?

Một hàng T2 đến CN theo thứ tự Việt Nam. Ở 320 px, dùng cả chiều ngang cho 7 ô với vùng chạm liền kề và khoảng cách chỉ ở phần hiển thị. Chạm để bật hoặc bỏ, có dấu tick và trạng thái đọc màn hình. Chọn 2–4 ngày riêng biệt. Thời lượng độc lập 20, 30 hoặc 45 phút. Gợi ý ban đầu cho hồ sơ mới là T2, T4, T6 và 30 phút. Luôn cho sửa.

Hiện trực tiếp “3 buổi · 90 phút/tuần” dưới nhãn “Thời gian dự kiến”. Đây là tổng thời gian người dùng dành ra. Trên kế hoạch hiển thị thời lượng thực tế từ engine, có thể ngắn hơn. Không âm thầm đổi thứ hoặc làm tròn lịch về preset cũ.

### A4 · Trước khi lên lịch

Tuổi là số nguyên theo giới hạn hiện hành 18–120. Tên hiển thị tùy chọn. Vì V7 yêu cầu tên khác rỗng, ghi rõ “Để trống để dùng tên Bạn”, chuẩn hóa tên mặc định ở lớp giao diện trước khi gọi validator, dùng tiêu đề “Hôm nay” với tên mặc định. Không ghi đè tên cũ khi người dùng chỉ sửa lịch. Không nới lỏng kiểm tra bản sao lưu.

Giữ đầy đủ câu hỏi về đau bất thường, chấn thương, mang thai hoặc hạn chế vận động. Không chọn sẵn câu trả lời. Nếu có, chưa chắc hoặc đang có cờ chặn, giữ nhánh tạm dừng, cho lưu hồ sơ chưa bật tập khi hợp lệ. Không để người dùng đi vòng qua bài lẻ, Coach, nút tiếp tục hoặc thanh mini. Thu gọn phần trang trí trước khi rút gọn cảnh báo.

### A5 · Kế hoạch của bạn

Một dòng mục tiêu, một dòng số buổi và thời lượng, lịch 7 ngày từ ngày hiện tại theo giờ máy. Ngày tập có tên buổi, số phút và nút mở danh sách bài cùng số hiệp. Ngày nghỉ hiển thị gọn. Nếu có dữ liệu, giải thích bằng một câu cụ thể lấy từ lịch thật. Không tuyên bố tăng ưu tiên nhóm cơ nếu không có căn cứ.

Nút chính “Dùng lịch này”, liên kết phụ “Chỉnh lịch”. Chỉ ghi kế hoạch khi xác nhận. Xem trước, hủy hoặc quay lại không tạo phiên bản kế hoạch mới. Không lưu lịch rỗng, vượt thời lượng hoặc thiếu buổi. Giữ thông báo nội dung thử nghiệm. Qua nửa đêm hoặc khi phiên bản dữ liệu thay đổi, kiểm tra lại trước khi ghi. Chạm hai lần chỉ được tạo một bản.

## 4. Chặng B · Hôm nay và điều hướng

Chỉ có 4 tab “Hôm nay · Tập luyện · Dinh dưỡng · Tiến độ”. Rà cả mảng tab, icon, hàm render, mọi điểm gọi go, chỉ báo CSS đang chia 5, vị trí focus và thanh mini. Hồ sơ, sao lưu, khôi phục đi qua avatar. Người chưa có hồ sơ vẫn vào được khôi phục.

Màn Hôm nay xếp từ trên xuống theo ngày và avatar, lịch tuần ngang, một vùng nổi bật cho buổi tập, số liệu gọn, tối đa một gợi ý Coach hữu ích. Đưa nút chính lên trên nếp gấp ở 390 × 844 khi cỡ chữ mặc định. Tránh hai nút đỏ cạnh tranh. Không nhân đôi lịch, streak hoặc thông báo lưu trên máy.

| Trạng thái, xét từ trên xuống | Thông tin và hành động |
| --- | --- |
| Bị chặn vì an toàn | Nêu lý do, “Xem lưu ý”. Không cho bắt đầu hay tiếp tục |
| Đang tập hoặc tạm dừng hợp lệ | Đúng bài và số hiệp đã ghi, “Tiếp tục”. Nếu đã đủ hiệp, “Lưu buổi tập” |
| Đã hoàn thành hôm nay | Kết quả từ log, “Xem kết quả” |
| Ngày nghỉ | Ngày tập tiếp theo, “Xem lịch tuần” |
| Có buổi hợp lệ | Tên, số phút, số bài, “Bắt đầu tập” |
| Không đủ bài phù hợp | Lý do ngắn, “Chỉnh lịch” |

Xem một ngày khác trong tab Tập luyện không được thay đổi buổi hôm nay. Nếu bỏ lỡ buổi, cho chủ động sắp lại, không cộng dồn. “Chỉ có 20 phút” là tác vụ phụ trước khi bắt đầu. Tạo bản xem trước riêng bằng engine cho hôm nay, áp dụng sau xác nhận, không đổi lịch tuần hoặc thay buổi đang diễn ra. Nếu không có phương án hợp lệ, giữ lịch cũ.

### Di chuyển Coach mà không mất chức năng

- Hôm nay có gợi ý theo tình trạng thực tế, báo mệt và tùy chỉnh nhanh.
- Tập luyện giữ Kế hoạch, Thư viện, tìm kiếm, lọc cơ, đổi bài, chỉnh dụng cụ, Body Focus, cờ mỏi vai và tùy chọn nâng cao.
- Dinh dưỡng có gợi ý theo nhật ký hiện có. Tiến độ có đánh giá sau buổi, lịch sử kế hoạch và thông tin chu kỳ.
- Trước khi bỏ tab Coach, lập bảng chức năng cũ → vị trí mới và kiểm tra từng đường đi. Giữ “Bỏ qua”, “Xem lại” và lịch sử phản hồi. Tránh tạo gợi ý trùng khi render. Không trình bày mã quy tắc cho người dùng phổ thông.

## 5. Chặng C · Tập, nghỉ và hoàn thành

- Player ưu tiên video hoặc poster, tên bài, “Hiệp 2/3”, đúng trường nhập cho kg + lần, số lần, giây hoặc phút. Giữ thông tin từng bên và RIR nếu bài cần. Hướng dẫn chi tiết mở theo yêu cầu. Nếu video lỗi, vẫn có hướng dẫn chữ và thao tác ghi hiệp.
- Nút chính “Hoàn thành hiệp” nằm trong tầm ngón cái. Khi giá trị hiện tại hợp lệ, một chạm ghi đúng một hiệp. Chặn chạm lặp, giá trị sai và trạng thái đang ghi. Cho hoàn tác. “Báo đau” và “Tạm dừng” luôn dễ tìm.
- Nghỉ hiển thị đếm ngược theo mốc thời gian, bài tiếp theo, +15 giây, bỏ qua và hoàn tác. Khi quay lại từ nền, tính lại thời gian còn lại. Hết giờ không được tự ghi hiệp kế tiếp.
- Giữ đúng buổi, thứ tự và số hiệp sau khi đóng, tải lại hoặc tiếp tục. Không tạo buổi mới khi buổi cũ còn dở. Phân biệt hoàn thành, kết thúc một phần và bỏ qua. Chỉ hiện thành công sau khi lưu được. Khi lỗi lưu, cho thử lại an toàn.
- Tổng kết ngắn gồm thời gian thực tế, số hiệp đã ghi, một nhận xét có dữ liệu và buổi kế tiếp nếu biết. Không bịa thành tích, calo hoặc kỷ lục.

## 6. Chặng D · Dinh dưỡng và tiến độ

Dinh dưỡng mở bằng nhật ký hôm nay, hành động “Thêm món”, lượng nước và thao tác thêm nhanh. Giữ đường ghi, sửa hoặc xóa hiện có. Chỉ đưa số liệu có nguồn, ghi rõ đơn vị và ước tính. Khi chưa ghi, hiển thị trạng thái trống. Không đặt mục tiêu dinh dưỡng tự động cho dữ liệu thiếu.

Tiến độ ưu tiên tuần hiện tại, số ngày đã tập, lịch sử và xu hướng có đủ dữ liệu. Giữ lối vào ghi cân nặng, vòng eo, điểm danh và đánh giá sau buổi. Phân biệt điểm danh thủ công và buổi hoàn thành. Chỉ dùng log hợp lệ để ghi thành tích tập. Không lấy chuỗi điểm danh làm số ngày tập. Nếu lịch thay đổi giữa tuần, không hiển thị tỷ lệ thiếu căn cứ. Ngày nghỉ theo lịch không gắn nhãn thất bại.

## 7. Quy tắc thị giác và chuyển động áp dụng mọi chặng

- Nền trắng, chữ chính #151517, nền phụ #F5F5F7, chữ phụ #68686F. Dùng đỏ thương hiệu #E11D38 cho hành động chính và trạng thái chọn. Kiểm tra tương phản ở trạng thái thực tế, kể cả chữ trên ảnh.
- Dùng phông hệ thống hỗ trợ tiếng Việt. Tiêu đề 28–32 px, nội dung 16 px, phụ 13–14 px. Lề 20–24 px, có thể giảm ở 320 px. Khoảng cách nhóm 28–32 px, trong nhóm 12–16 px. Vùng chạm ít nhất 44 × 44 px, CTA 54–56 px. Khi thiếu chỗ, đổi cách xếp hoặc cuộn thay vì cắt chữ.
- Mỗi màn hình có một hành động chính rõ nhất. Ưu tiên dòng thông tin và khoảng trắng. Tránh thẻ lồng nhau, bóng dày, gradient trang trí, emoji, câu chào dài, số liệu giả và ảnh chụp làm nút. Dùng poster có sẵn, có trạng thái dự phòng khi thiếu ảnh.
- Nhấn scale 0.97 trong 120 ms, đổi lựa chọn 180 ms, tick 220 ms, chuyển bước đúng chiều 240–280 ms, bảng chọn 300 ms. Chuyển động phản ánh hành động thật, không tạo màn chờ giả. Tôn trọng prefers-reduced-motion, không khóa thao tác để chờ chuyển động.
- Chú ý safe area, chiều cao động, bàn phím số, cỡ chữ lớn, VoiceOver, thứ tự focus, nhãn và trạng thái chọn. Đóng bảng phải trả focus về nút đã mở. Không dựa riêng vào màu sắc hoặc thao tác vuốt.

## 8. Nghiệm thu và bàn giao

Chạy từ thư mục ứng dụng. Dùng cổng khả dụng nếu 8000 đang bận.

```bash
cd apps/local-first
node --test attendance.test.cjs tests/*.cjs
python3 -m http.server 8000 --directory dist
```

Chạy test nền và sau thay đổi. Bổ sung test tự động cho các quy tắc có thể kiểm chứng. Nếu test cũ phụ thuộc chuỗi HTML hoặc tên hàm thay đổi, cập nhật cách lấy phần tử, giữ nguyên ý nghĩa kiểm tra. Không bỏ test để có báo cáo xanh. Với bản tải thiếu media, ghi rõ test bị chặn và kiểm lại trên checkout đủ tệp khi có thể.

| Ca thử | Kết quả phải quan sát được |
| --- | --- |
| Hồ sơ mới 30 tuổi, tăng cơ, mới tập, gym, tạ đơn + ghế + máy cáp, T4/T6/CN, 30 phút | Quay lại không mất lựa chọn. Đủ 3 buổi hợp lệ, mỗi buổi ≤ 1.800 giây, đúng dụng cụ. Sau xác nhận và tải lại, ngày lưu [2,4,6] |
| Thử 1 hoặc 5 ngày, gym rỗng, đổi gym sang ở nhà | Có lỗi sửa được, không lưu sai, không kéo theo máy gym |
| Tuổi 17, tuổi 18, bỏ trống tên, đã có tên cũ | Chặn dưới tuổi, xử lý tên theo A4, backup đọc lại được |
| Có hoặc chưa chắc, báo đau khi đang tập | Không phát sinh hiệp mới, không thể bắt đầu hoặc tiếp tục qua bất kỳ lối nào bị chặn |
| Hôm nay khác ngày đang xem, lịch nghỉ, bỏ lỡ, hoàn tất, rút còn 20 phút | Đúng hành động theo trạng thái, lịch gốc còn nguyên khi hủy hoặc chỉ rút gọn hôm nay |
| Chạm đúp, nghỉ, hoàn tác, tải lại, kết thúc sớm | Không nhân đôi, không mất hiệp, đúng trạng thái nhật ký và thống kê |
| Chỉ điểm danh, chưa có bữa ăn, chưa có lịch sử, từ chối gợi ý | Không tăng số buổi, không hiện số giả, không lặp đề xuất đã bỏ qua |
| Dữ liệu V7, sao lưu/khôi phục, lỗi ghi, xung đột hai tab, qua nửa đêm | Không mất nhật ký, không ghi đè âm thầm, không báo lưu thành công giả |

Dùng dữ liệu giả lập riêng. Kiểm tra tối thiểu 320 × 568, 390 × 844 và 430 × 932 bằng trình duyệt có sẵn. Thử chữ lớn và giảm chuyển động. Chụp và tự xem ảnh trước/sau ở 390 px cho mục tiêu, dụng cụ, lịch, kế hoạch, Home, Player, giờ nghỉ, tổng kết, dinh dưỡng và tiến độ. Sửa tràn ngang, CTA che nội dung, dấu tiếng Việt bị cắt và nút không hoạt động trước khi bàn giao. Nêu rõ đâu là giả lập, đâu là thiết bị thật.

Bàn giao bằng tiếng Việt gồm nhánh và commit gốc, diff hoặc danh sách tệp đã sửa, lệnh chạy, ảnh trước/sau, bảng vị trí mới của Coach, kết quả từng nhóm test và giới hạn còn lại. Đánh dấu từng chặng đã xong, chưa xong hoặc bị chặn. Nếu môi trường cho phép, tạo các commit cục bộ nhỏ theo chặng. Chỉ push, mở PR, merge hoặc deploy khi người dùng đã cho phép hành động tương ứng.

Mục tiêu dùng thử là người mới tự tạo lịch trong khoảng 90 giây, người quay lại bắt đầu tập bằng một chạm khi hợp lệ. Chỉ báo thời gian hoàn thành hoặc tỷ lệ chuyển đổi nếu có phép đo thật.
