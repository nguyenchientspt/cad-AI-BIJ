# public/cad.html — Dynamic Input: gõ lệnh ngay tại con trỏ chuột (như AutoCAD)
- **Gõ bất kỳ phím nào khi chuột trên bản vẽ**: ô lệnh nổi hiện ngay tại con trỏ và đi theo con trỏ (giống Dynamic Input của AutoCAD). Enter chạy lệnh, Esc hủy, Space kết thúc nhập như dòng lệnh gốc; dòng lệnh dưới cùng vẫn dùng song song.
- **Prompt hiện tại con trỏ**: khi lệnh đang hỏi ("Chỉ điểm đầu:", "Tâm:", "Bán kính:"...) thì câu hỏi hiển thị ngay trong ô tại con trỏ; chuột vẫn click chọn điểm được như cũ (ô không chắn chuột).
- **Tọa độ tự điền live**: ở bước chọn điểm, ô tự hiện tọa độ theo vị trí chuột và cập nhật liên tục — đến khi bạn gõ đè bằng số; gõ "x,y" rồi Enter để chỉ điểm bằng bàn phím.
- **Gợi ý tên lệnh**: gõ vài chữ cái hiện danh sách (lệnh dựng sẵn + lệnh C:xxx từ LISP đã nạp, có nhãn nguồn), ↑↓ di chuyển, Tab hoàn tất tên, Enter chọn mục đang sáng.
- **Lịch sử lệnh**: ↑↓ (khi ô trống) gọi lại lệnh/giá trị vừa gõ, dùng được ở cả ô DYN và dòng lệnh dưới.
- **Con trỏ chữ thập xuyên màn hình** tại vị trí chuột (đậm hơn khi lệnh đang chờ nhập), pointer-events của ô không cản click chọn đối tượng/điểm.
- **Nút ⌨ DYN** trên thanh công cụ bật/tắt (mặc định bật trên desktop, tắt trên thiết bị cảm ứng; ghi nhớ theo trình duyệt — localStorage `cadsim_dyn`).
- Tự nhả focus khỏi dòng lệnh dưới sau khi lệnh chạy xong để phím gõ tiếp theo mở ô DYN (chỉ khi DYN đang bật).
- Sửa lỗi sẵn có: selector CSS `#htaFab[hidden]` trong file cũ bị lỗi chính tả (thiếu "[h") khiến quy tắc ẩn nút "Mở lại giao diện" vô hiệu.

# v3.4.7
- **Hàng nhập chat gọn hơn — chọn model xuống chung hàng "Lưu lịch sử"**:
  - Ô chọn nhà cung cấp + model + nút ↻ không còn chiếm riêng một hàng dưới ô nhập nữa mà được gộp vào hàng cuối cùng của khung nhập, nằm giữa ô "Lưu lịch sử" và cụm nút Đính kèm/Gửi (đúng như vùng bạn khoanh đỏ trên ảnh).
  - Chữ "Lưu nội dung chat vào lịch sử" rút gọn thành "Lưu lịch sử" (giữ nguyên ý nghĩa, có chú thích khi rê chuột); select model nhỏ gọn (chữ 13px, cao bằng nút). Trên điện thoại, hàng chọn model tự xuống thành một dòng riêng full-width, chữ 16px để Safari không tự phóng trang.
- **Khung trái có mục "⚙ Cài đặt" thu gọn được**:
  - Lịch sử hội thoại và phần Hạn mức & mức sử dụng được chuyển vào trong mục "⚙ Cài đặt" bên khung trái; bấm vào để mở / thu gọn (mũi tên quay theo trạng thái).
  - Trạng thái mở/đóng được ghi nhớ trong trình duyệt (localStorage). Mặc định đang thu gọn để khung trái chỉ còn nút tạo chat mới và nút Cài đặt — muốn mở lại chỉ cần bấm ⚙ Cài đặt.

# v3.4.6
- **Giao diện mobile gọn — vùng Chat AI rộng hơn hẳn trên điện thoại**:
  - Chọn **nhà cung cấp + model** được dời từ thanh tiêu đề xuống **ngay dưới ô nhập chat** (cùng hàng nút Đính kèm/Gửi) — thanh trên cùng chỉ còn tiêu đề, nhả ra một hàng màn hình cho nội dung chat; hàng chọn model co giãn full-width trên mobile, chữ 16px để iPhone không tự phóng màn hình khi bấm vào.
  - Ô nhập chat cao hơn (96px), vùng tin nhắn và khung "Chat AI" bớt đệm lề, đơn vị `100dvh` tận dụng hết chiều cao màn hình (kể cả khi thanh địa chỉ ẩn/hiện), tab Chat/Code gọn lại, ảnh xem trước (chip đính kèm và ảnh trong tin nhắn) to hơn trên mobile.
- **Xem trước tệp ảnh đã lưu trong hội thoại**:
  - Ảnh đính kèm được đồng bộ lên Dropbox nay hiển thị **thumbnail ngay trong bong bóng tin nhắn** (bấm để phóng to, dùng trình xem ảnh có sẵn) thay vì chỉ có link chữ; ảnh tải về qua proxy `/api/dropbox/files/:id` có sẵn, link tải file giữ nguyên.
  - Tệp ảnh lưu kho R2 cũ (nếu có) cũng xem trước tương tự qua `/api/attachments/:id`; ảnh lỗi/không tải được thì tự ẩn thumbnail, chỉ còn link tải.

# v3.4.5
- **Ảnh đính kèm được giữ nguyên trong hội thoại — AI nhìn lại ảnh ở mọi lượt, bạn cũng xem lại được ảnh trong khung chat**:
  - Mỗi ảnh gửi đi được trình duyệt tự tạo thêm **bản nén gọn** (JPEG ≤ 1024px, dưới 1MB) lưu vào bảng `chat_images` trong D1 ngay khi tin nhắn được lưu thành công (giữ tối đa 12 ảnh mới nhất mỗi hội thoại; ảnh gốc chất lượng đầy đủ vẫn gửi cho AI ở lượt hiện tại như cũ).
  - Máy chủ tự chèn **khối ảnh đã gửi** vào ngữ cảnh ở **mọi lượt sau** (đặt ngay sau khối tệp cố định, vị trí bất biến để Prompt Caching không trượt) kèm nhãn tên ảnh — AI nhìn trực tiếp nội dung ảnh thay vì chỉ đọc ghi chú văn bản; hết cảnh DeepSeek không hỗ trợ ảnh thì tự bỏ khối này.
  - Khi mở lại hội thoại, các ảnh đã gửi được **vẽ lại trong bong bóng tin nhắn** (bấm vào ảnh để xem phóng to như ảnh vừa gửi) — trước đây chỉ có link chữ không bấm được.
  - Xóa hội thoại hoặc sửa/điếng lại tin nhắn sẽ dọn ảnh tương ứng trong `chat_images`; tắt "Lưu nội dung chat" thì không lưu ảnh.
  - Ghi chú "### 👁️ Ghi nhớ nội dung ảnh:" của v3.4.4 vẫn giữ làm lớp nhớ dự phòng khi ảnh vượt quá 12 ảnh được giữ.

# v3.4.4
- **AI nhớ được mọi thứ bạn đã gửi — tệp, nội dung dán dài, ảnh — xuyên suốt hội thoại**:
  - *Tệp văn bản / LISP*: máy chủ tự đọc lại toàn bộ tệp đã gửi trong lịch sử (SQLite D1) và truyền cho AI ở **mọi lượt**, kể cả khi bạn không đính kèm lại hoặc mở hội thoại trên máy khác (trước đây AI chỉ thấy ghi chú "đã gửi ở lượt trước" và yêu cầu đính kèm lại). Trùng tên thì giữ bản mới gửi nhất.
  - *Nội dung dán dài* (≥20.000 ký tự tự đóng gói thành `Noi_dung_chat_dai.txt`): nay được **lưu vào lịch sử** thay vì bỏ qua — máy chủ tự khôi phục cho AI ở các lượt sau. Bỏ ép tắt "Lưu nội dung chat" và bỏ yêu cầu kết nối Dropbox cho nội dung dán (chỉ file thật mới cần Dropbox để sao lưu).
  - *Ảnh*: thêm quy tắc bắt AI viết mục "### 👁️ Ghi nhớ nội dung ảnh:" mô tả chi tiết ảnh vào đầu câu trả lời — mô tả được lưu trong lịch sử nên ở các câu hỏi sau (hoặc máy khác) AI vẫn nhớ nội dung ảnh mà không cần gửi lại ảnh gốc.
- **Tệp thành khối ngữ cảnh cố định + cache TTL 1 giờ**: toàn bộ tệp (mới gửi + tự khôi phục) được đặt thành một khối `system` cố định ngay sau quy tắc hệ thống, trước các quy tắc động — vị trí bất biến giữa các lượt giúp Anthropic Prompt Caching trúng, đọc lại tệp với giá ~0,1× thay vì trả giá đầy đủ + phụ phí 1,25× mỗi lượt. Khối tệp được đánh dấu cache `ttl: "1h"` (nghỉ quá 5 phút vẫn còn cache); nếu API từ chối TTL, máy chủ tự hạ về cache 5 phút, không báo lỗi. Tách quy tắc chế độ (Viết code/Giải thích/ảnh/trích đoạn) thành nhóm động đặt sau khối tệp để không phá cache khi đổi chế độ.
- **Tính chi phí cache chính xác**: phân biệt cache ghi TTL 1 giờ (2× giá input) và 5 phút (1,25×) theo chi tiết `usage.cache_creation`; thống kê ngày/tháng và hạn mức USD phản ánh đúng số thật.
- `UPDATE.bat`: cảnh báo khi thư mục `moi` chưa phải bản v3.4.4 (tránh deploy nhầm bản cũ), báo lỗi rõ khi thiếu thư mục `moi`, thông báo phiên bản đúng; giữ nguyên logic copy `moi` → `src`/`public` + deploy.

# v3.4.0
- **Xử lý nền trên máy chủ**: AI vẫn trả lời và lưu kết quả khi bạn đóng tab, tắt màn hình, tắt máy hay mất mạng. Kết quả hiện lại khi bạn mở web (có thông báo; nếu chat không lưu lịch sử thì hiện hộp thoại kết quả). Bấm Dừng sẽ hủy tác vụ và ngắt cuộc gọi AI đang chạy. Cần bật bằng `BAT_CHE_DO_NEN.bat` một lần (tạo hàng đợi Cloudflare Queues); chưa bật thì web chạy như cũ.
- Khi đang trả lời chỉ hiện một dòng chữ nhỏ nhấp nháy "đang trả lời…"; bỏ khung tiến độ lớn (chỉ còn khi xử lý file lớn theo từng phần).
- Nút **🔔 Báo khi xong**: thông báo "✓ Đã trả lời xong", tiếng bíp và thông báo hệ thống/tiêu đề tab khi bạn đang ở nơi khác.
- Tệp đính kèm hiển thị gọn như một thẻ file (tên, loại · dung lượng), không còn khung xem trước nội dung; trong tin nhắn đã gửi cũng chỉ hiện thẻ file.
- Bấm vào ảnh (trước hoặc sau khi gửi) để xem phóng to đúng ảnh đã gửi cho AI.

# v3.3.0
- Ô nhập tin nhắn tự giãn cao khi gõ nhiều dòng hoặc khi đính kèm tệp (tối đa khoảng 45% chiều cao màn hình, quá nữa thì cuộn).
- **Trả lời một đoạn đã chọn**: quét chọn chữ trong khung chat (của AI hoặc của bạn) sẽ hiện nút "↩ Trả lời". Bấm nút, gõ câu hỏi; AI lấy đúng đoạn đó làm trọng tâm. Đoạn trích hiển thị thành khung trích dẫn trong tin nhắn và lưu cùng lịch sử.
- Chế độ **Viết code** nay ngắn gọn: tối đa 3–5 gạch đầu dòng bằng lời đời thường rồi một khối LISP; sửa file có sẵn thì chỉ đưa các hàm thay đổi. Chế độ Giải thích ngắn hơn nữa, bỏ tiêu đề/mục dài, hạn chế tên hàm kỹ thuật.
- Bỏ yêu cầu AI mở đầu mỗi câu trả lời bằng việc xác nhận đã đọc tệp (biên nhận đã hiển thị bên dưới câu trả lời).

# v3.2.5
- Thêm nút **Kiểu trả lời** trên thanh model: **💬 Giải thích** (mặc định) và **🛠 Viết code**. Chế độ Giải thích bắt AI trả lời bằng tiếng Việt đơn giản, ngắn gọn, không dán lại file hay code dài, chỉ trích đoạn thật cần thiết; giới hạn độ dài câu trả lời 6.000 tokens để tiết kiệm. Lựa chọn được nhớ trên trình duyệt.
- Chế độ Giải thích không còn báo "phản hồi không có khối code". Xử lý file lớn theo từng phần luôn dùng chế độ viết code.

# v3.2.4
- Sửa lỗi AI "không đọc được" file đính kèm lớn: file `.lsp`/`.mnl` trên 120.000 ký tự nay hiện hộp thoại chọn **Gửi nguyên file một lần** (để hỏi, đọc, phân tích) hoặc **Sửa rồi ghép lại theo từng phần**. Trước đây mọi câu hỏi đều bị đưa vào chế độ sửa từng phần, và file lệch ngoặc thì không gửi được.
- Thêm "Kèm lại tệp ở mỗi tin nhắn tiếp theo": sau khi gửi tệp văn bản, tệp được giữ kèm cho các câu hỏi sau trong cùng hội thoại (có thể tắt hoặc gỡ, hiển thị số token mỗi lượt).
- Máy chủ ghi số ký tự, số dòng, số hàm defun và tên hàm đầu/cuối vào tiêu đề khối tệp; bắt AI xác nhận đã nhận tệp ở dòng đầu; trả về biên nhận "đã gửi cho model" hiển thị dưới câu trả lời.
- Cảnh báo khi nhà cung cấp tính số token đầu vào thấp bất thường so với kích thước tệp (tệp có thể bị cắt phía nhà cung cấp).
- Lịch sử cũ không còn nhồi một phần nội dung tệp bị cắt vào ngữ cảnh; thay bằng ghi chú "đã gửi ở lượt trước".

# v3.2.3
- Tự chia file `.lsp`/`.mnl` lớn tại ranh giới biểu thức AutoLISP, gửi tuần tự tối đa 120 phần và ghép code AI trả về vào Code Editor.
- Hiển thị số phần và ước tính token, yêu cầu xác nhận trước khi phát sinh nhiều lượt gọi; có thể dừng giữa chừng và không báo hoàn tất khi một phần lỗi/bị cắt.
- Tăng giới hạn file AutoLISP đọc ở trình duyệt lên 10 MB; kết quả xử lý theo phần lưu thành tóm tắt trong D1, file nguồn được sao lưu Dropbox theo lựa chọn lưu lịch sử.

# v3.2.2
- Gửi tệp văn bản/AutoLISP dưới dạng khối nội dung đính kèm có nhãn riêng cho model thay vì trộn chung với câu chat; vẫn lưu đủ nội dung file vào lịch sử.
- Hướng dẫn model xác nhận và đọc phần nội dung file được truyền; giới hạn kiểm tra tổng nội dung lưu lịch sử.

# v3.2.1
- Khi OAuth Dropbox bị lỗi, hiển thị mã nguyên nhân an toàn (không lộ mã/token) để xác định App Secret, redirect URI, PKCE hoặc trạng thái quyền.

# v3.2
- Thay chọn thư mục Dropbox trên desktop bằng OAuth Dropbox App Folder, đồng bộ/import lịch sử qua Worker để hỗ trợ cả điện thoại.
- Mã hóa refresh token trước khi lưu D1; thêm callback, kiểm tra trạng thái, ngắt kết nối và proxy tải tệp Dropbox.
- Đồng bộ chat và tệp đính kèm lên Dropbox, giữ lại đường dẫn thư mục chat hiện có để không làm hỏng liên kết tệp khi đổi tiêu đề.
- Gỡ binding R2 khỏi cấu hình triển khai; tệp R2 cũ không được tự di chuyển.

# v3.1
- Khi chọn thư mục Dropbox, tự nhập các bản chat từ Dropbox vào danh sách lịch sử trên web; thao tác lặp lại không tạo chat trùng.
- Tệp đính kèm ở Dropbox được liên kết với tin nhắn trong D1 và tải từ thư mục Dropbox khi mở trên máy đã đồng bộ.
- Bỏ lời nhắc chuyển tệp R2; tệp mới chỉ lưu vào Dropbox khi đã cấp quyền thư mục.

# v3.0
- Chuyển nơi lưu tệp đính kèm mới từ R2 sang thư mục Dropbox do người dùng chọn trong Edge/Chrome.
- Khi kết nối Dropbox, cho phép sao chép các tệp/ảnh R2 cũ vào từng thư mục hội thoại trên Dropbox; không xóa dữ liệu R2.
- Chặn gửi tệp khi bật lưu lịch sử nhưng chưa kết nối/cấp quyền Dropbox.
- Cho phép tiếp tục xóa/sửa lịch sử D1 sau khi tháo binding R2; không còn hiển thị liên kết tải R2 khi binding không được cấu hình.
- Thêm hướng dẫn kiểm tra bản sao Dropbox trước khi hủy R2.

# v2.9
- Lưu tệp/ảnh của lượt chat được lưu lên Cloudflare R2 và metadata vào D1; liên kết tải hiển thị trong lịch sử để mở từ máy khác.
- Xóa tệp R2 tương ứng khi xóa hội thoại hoặc sửa/xóa nhánh tin nhắn; giới hạn tải lên 50 MB/tệp.
- Thêm binding R2 `FILES` vào cấu hình mẫu và hướng dẫn tạo bucket riêng tư.
- Khi kết nối Dropbox, có thể xác nhận nhập các tệp cũ đã sao lưu lên R2 để lịch sử các phiên bản trước cũng tải được từ máy khác.

# v2.8
- Chặn gửi ảnh tới DeepSeek khi model/endpoint hiện cấu hình không được xác nhận hỗ trợ ảnh; giữ nguyên nội dung và tệp để người dùng đổi sang Claude hoặc ChatGPT rồi gửi lại.
- Ghi rõ cách lịch sử D1, bản sao Dropbox và ngữ cảnh văn bản/ảnh hoạt động khi chuyển máy hoặc đổi model.

# v2.7
- Cập nhật `PRICES` theo bảng giá chính thức của DeepSeek, Alibaba Cloud Model Studio, Z.AI, Anthropic và OpenAI.
- Tính lại chi phí lịch sử/ngày/tháng từ input/output tokens và giá hiện hành; cảnh báo model chưa có giá để phần trăm USD không bị hiểu nhầm là đầy đủ.

# v2.6
- Mặc định giữ bật lưu lịch sử khi đính kèm tệp.
- Thêm kết nối thư mục Dropbox `Lich su` bằng quyền truy cập thư mục của Edge/Chrome; sao lưu transcript cho các chat hiện có và tự lưu transcript/tệp nguồn của tin nhắn mới theo thư mục hội thoại.
- Thêm hỗ trợ đính kèm ZIP: giữ archive gốc để sao lưu Dropbox, trích xuất văn bản/mã nguồn/tài liệu Office/ảnh được hỗ trợ để gửi cho AI với giới hạn an toàn dung lượng.

# v2.5
- Tự đóng gói nội dung dán dài (từ 20.000 đến 3.000.000 ký tự) thành tệp `.txt`, gửi riêng nội dung tệp tới model và cho phép tải/khôi phục trước khi gửi lại.
- Thêm giới hạn backend `MAX_TEXT_FILE_CHARS` (mặc định 3.000.000 ký tự); file tự tạo mặc định không lưu vào D1.

# v2.4
- Thêm nút chọn nhanh Đơn giản / Phức tạp theo danh sách model khả dụng của từng nhà cung cấp.
- Thêm nút Dừng và nút Sửa tin nhắn; sửa tin nhắn sẽ thay nhánh hội thoại và chỉ cập nhật lịch sử sau khi có câu trả lời thành công.
- Thêm chỉ báo tiến độ xử lý và yêu cầu câu trả lời tóm tắt cách tiếp cận.

# Thay đổi so với bản Starter

## Sửa lỗi
- Đính kèm file: dòng phân cách bị ghi thành chữ `\n` thay vì xuống dòng thật, làm model đọc sai nội dung file.
- Khung Code Editor và nút "Tải .LSP" trước đây nhận cả lời giải thích và dấu ``` của AI nên file .lsp không nạp được. Nay chỉ lấy khối code (khối dài nhất).

## Thêm mới
- Kiểm tra cặp ngoặc ngay trong editor (bỏ qua chuỗi và comment), hiện ở thanh trạng thái; cảnh báo trước khi tải nếu lệch ngoặc.
- Giới hạn file đính kèm 100 KB.
- System prompt yêu cầu AI trả code trong đúng một khối ```lisp, và dùng tiếng Việt không dấu trong chuỗi hiển thị để tránh lỗi mã hóa khi nạp .lsp.
- Biến tùy chọn `MAX_TOKENS` (đặt trong `vars` của wrangler.jsonc) để chặn câu trả lời quá dài và kiểm soát chi phí. Không đặt thì không giới hạn.

## Chưa thay đổi, cần bạn kiểm tra
- Tên model: `DEEPSEEK_MODEL` đang là `deepseek-flash`. Tài liệu chính thức của DeepSeek nhắc tên `deepseek-v4-flash`. Hãy gọi thử và đổi trong wrangler.jsonc nếu báo lỗi model.
- Bảo vệ truy cập hoàn toàn dựa vào Cloudflare Access. Backend không tự xác thực, nên trước khi dùng hãy mở URL bằng cửa sổ ẩn danh: phải thấy trang đăng nhập Access, và `/api/health` không được trả JSON khi chưa đăng nhập.
