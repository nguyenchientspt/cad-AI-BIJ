# CAD AI Private v3.2.3 — Dropbox OAuth đa thiết bị

## Đồng bộ lịch sử Dropbox trên desktop và điện thoại
- Bấm **Kết nối Dropbox** trong ứng dụng và cấp quyền. Cùng đăng nhập Dropbox trên website ở thiết bị khác để nhập lại lịch sử và đồng bộ các cuộc trò chuyện.
- Luồng OAuth chạy qua máy chủ, không yêu cầu Dropbox Desktop, không cần chọn thư mục cục bộ và hỗ trợ trình duyệt điện thoại.
- Ứng dụng chỉ yêu cầu quyền truy cập **App Folder** của Dropbox. Tệp và bản sao transcript nằm trong thư mục ứng dụng CAD AI của Dropbox; lịch sử chính vẫn lưu trong Cloudflare D1.
- Refresh token được mã hóa trước khi lưu trong D1; token không được lưu trong trình duyệt. Mỗi tệp tải lên giới hạn 50 MB; tổng tệp mỗi lượt tối đa 90 MB.
- Bản v3.2 không còn cấu hình binding R2. Tệp cũ chỉ lưu trong R2 không tự chuyển sang Dropbox; liên kết R2 cũ có thể không dùng được.
- Với file `.lsp`/`.mnl` trên 120.000 ký tự, app chia theo ranh giới biểu thức AutoLISP, gửi lần lượt tối đa 120 phần rồi ghép code trả về vào Code Editor. Trước khi gọi model, app yêu cầu xác nhận và hiển thị ước tính token; chi phí thực tế phụ thuộc model và độ dài câu trả lời. File lớn được sao lưu trong Dropbox nếu bật lưu lịch sử; D1 chỉ lưu tóm tắt thao tác.

### Cấu hình Dropbox OAuth (một lần)
1. Tạo Dropbox App với quyền **App Folder** và bật scopes `files.content.read`, `files.content.write`, `files.metadata.write` trong Dropbox Developer Console.
2. Thêm redirect URI chính xác: `https://TEN-MIEN-WORKER/api/dropbox/callback`.
3. Thiết lập Worker secrets bằng Wrangler; không đưa các giá trị này vào file cấu hình hoặc gửi qua chat:
   ```bash
   npx wrangler secret put DROPBOX_APP_KEY
   npx wrangler secret put DROPBOX_APP_SECRET
   npx wrangler secret put DROPBOX_TOKEN_ENCRYPTION_KEY
   ```
   `DROPBOX_TOKEN_ENCRYPTION_KEY` nên là chuỗi ngẫu nhiên mạnh, riêng cho ứng dụng.
4. Nếu cấu hình Wrangler hiện có mục `r2_buckets`, hãy xóa mục đó (bản v3.2 không dùng R2; cần thiết nếu bucket đã bị xóa). Đảm bảo Cloudflare Access cho phép hoàn tất callback OAuth trên cùng hostname. Chạy `npx wrangler deploy`, rồi thử kết nối và đồng bộ trên điện thoại.
5. Dùng **Đồng bộ Dropbox** để nhập lịch sử từ Dropbox và tải các chat hiện có của D1 lên Dropbox. Dùng **Ngắt kết nối Dropbox** để xóa liên kết cục bộ và yêu cầu thu hồi token; nếu việc thu hồi ngoại tuyến thất bại, xóa quyền CAD AI tại trang Dropbox Connected Apps.

## Ảnh và chia sẻ ngữ cảnh v2.8
- Ảnh không được gửi khi đang chọn DeepSeek, vì endpoint/model DeepSeek hiện cấu hình không được xác nhận hỗ trợ ảnh. Giao diện và API đều chặn yêu cầu để tránh phản hồi đoán nội dung; hãy chuyển sang Claude hoặc ChatGPT (OpenAI) rồi gửi lại. Lỗi này không xóa ảnh hay nội dung bạn đã nhập.
- Lịch sử hội thoại chính được lưu trên Cloudflare D1 của website. Khi chuyển máy và dùng cùng website/Cloudflare database, lịch sử vẫn còn. Quyền truy cập thư mục Dropbox do trình duyệt lưu trên từng máy nên cần chọn lại thư mục `Lich su` trên máy mới.
- Khi chọn thư mục Dropbox, app nhập lại transcript và metadata tệp vào lịch sử web; tệp được tải trực tiếp từ thư mục Dropbox đã đồng bộ trên máy.
- Khi đổi model trong cùng hội thoại, model mới nhận phần lịch sử văn bản gần nhất (mặc định tối đa 10 tin nhắn/24.000 ký tự). Model không chia sẻ bộ nhớ nội bộ; ảnh từ lượt cũ không được phát lại từ D1 nên cần đính kèm lại nếu muốn model khác xem.

## Ước tính chi phí model v2.7
- `PRICES` nằm trong `vars` của `wrangler1.jsonc` và chứa giá USD cho mỗi 1 triệu token, theo tên model API.
- Hạn mức USD/ngày và tháng cộng dồn mọi provider/model; sau khi cập nhật, chi phí lịch sử cũng được ước tính lại từ số token đã lưu.
- Giá DeepSeek dùng mức giờ cao điểm; giá Claude Haiku dùng bậc prompt trên 100.000 token. Với `gpt-5.5` và các model `gpt-5.6`, cấu hình dùng mức chuẩn ngữ cảnh ngắn. Giá thực tế còn có thể khác do vùng, cache, ưu đãi hoặc ngữ cảnh dài.
- Bảng giá chính thức hiện không liệt kê tên Qwen cũ `qwen-plus` và `qwen-flash`; tạm dùng giá quốc tế Qwen Max làm ước tính bảo thủ cho hai tên này. Các model Qwen khác không có trong `PRICES` sẽ được cảnh báo và chưa cộng vào USD.
- Nguồn giá: [DeepSeek](https://api-docs.deepseek.com/quick_start/pricing.md), [Alibaba Cloud Model Studio](https://www.alibabacloud.com/help/en/model-studio/model-pricing), [Z.AI](https://docs.z.ai/guides/overview/pricing), [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing), [OpenAI](https://developers.openai.com/api/docs/pricing).

## Tính năng v2.6
- Tệp đính kèm giữ mặc định bật lưu lịch sử. Có thể kết nối thư mục Dropbox `Lich su` qua Edge/Chrome để xuất các chat hiện có và tự sao lưu transcript cùng tệp đính kèm của các lượt gửi mới theo từng thư mục hội thoại.
- Khi gửi ZIP, ứng dụng giữ ZIP gốc để sao lưu vào Dropbox và giải nén tệp văn bản/mã nguồn/tài liệu Office/ảnh được hỗ trợ để gửi cho AI. Giới hạn ZIP 50 MB, tối đa 500 mục và tổng giải nén 100 MB.
- Trình duyệt chỉ cho phép ghi thư mục sau khi người dùng chọn `Lich su` và cấp quyền. Tệp nhị phân đính kèm trước đây không được lưu ở D1 nên không thể khôi phục từ lịch sử web; chỉ nội dung chat cũ được sao lưu khi kết nối.

## Tính năng v2.5
- Nội dung dán từ 20.000 ký tự được tự đóng gói thành tệp `.txt` và gửi riêng để AI đọc; có thể tải tệp hoặc khôi phục nội dung vào khung chat. Tối đa 3.000.000 ký tự, mặc định không lưu nội dung này vào lịch sử.
- Việc đóng gói thành tệp không nén hay rút gọn nội dung, nên vẫn phụ thuộc giới hạn ngữ cảnh/token của model đang chọn.

## Tính năng v2.4
- Hai nút **Đơn giản / Phức tạp** chọn model gợi ý cho nhà cung cấp đang chọn. Nút chỉ bật khi model đó có trong danh sách model khả dụng.
- Cặp model gợi ý: DeepSeek Flash/Pro, Qwen Flash/Max, GLM 5.1/5.3, Claude Haiku/Opus và OpenAI GPT-5.5/GPT-5.6-luna.
- Có thể dừng yêu cầu đang chạy; yêu cầu hủy không được ghi vào lịch sử và việc hủy được chuyển tiếp tới API model.
- Nút **Sửa** trên từng tin nhắn của bạn. Gửi nội dung sửa sẽ thay tin nhắn đó và xóa các lượt trả lời phía sau khỏi lịch sử, chỉ sau khi AI trả lời thành công.
- Hiển thị tiến độ xử lý và yêu cầu AI nêu ngắn gọn cách tiếp cận trong câu trả lời; không hiển thị suy nghĩ nội bộ chi tiết.

## Trạng thái
Đây là bộ khung triển khai Cloudflare Worker + D1. Chưa có API key, tài khoản Cloudflare, D1 database ID hoặc Cloudflare Access policy của bạn nên chưa thể gọi API thật hay xuất bản website.

## Thành phần
- `public/index.html`: giao diện chat + editor + lịch sử theo ngày giờ Việt Nam.
- `src/index.ts`: backend proxy gọi DeepSeek/Qwen; API key chỉ nằm ở Worker secrets.
- `schema.sql`: bảng hội thoại, tin nhắn, metadata tệp Dropbox và trạng thái/kết nối OAuth; bảng R2 cũ phục vụ liên kết tồn tại từ phiên bản trước.
- `wrangler.jsonc`: cấu hình Cloudflare Worker và D1.

## Ngày kế hoạch
- 07/11/2026: cấu hình DeepSeek và kiểm tra API.
- 08–09/11/2026: cấu hình Qwen Model Studio khu vực Singapore.
- 10–11/11/2026: kiểm thử lịch sử, đổi tên, mở lại, xóa, ngày giờ UTC+7.
- 12–13/11/2026: Cloudflare Access, giới hạn truy cập, kiểm tra bảo mật.
- 14/11/2026: kiểm thử và bàn giao bản đầu.

Ngày trên là kế hoạch mục tiêu, không phải cam kết website đã được triển khai.

## Yêu cầu trước khi triển khai
1. Tài khoản Cloudflare do bạn hoặc người quản lý được phép tạo.
2. Tạo D1 database và thay `REPLACE_WITH_D1_DATABASE_ID` trong `wrangler.jsonc`.
3. R2 không được cấu hình trong bản v3.2. Cấu hình Dropbox OAuth như hướng dẫn bên trên để lưu và đồng bộ tệp.
4. Tạo API key DeepSeek và Qwen. Không gửi API key qua chat, email hoặc đưa vào HTML.
5. Cấu hình Cloudflare Access để chỉ cho phép danh tính của bạn truy cập hostname.
6. Kiểm tra chính sách của doanh nghiệp trước khi tải mã nguồn nội bộ lên nhà cung cấp AI bên ngoài.

## Cài đặt (trên máy được phép dùng để triển khai; không cần cài trên máy AutoCAD)
```bash
npm install -D wrangler typescript
npx wrangler login
npx wrangler d1 create cad-ai-private-history
```
Chép `database_id` trả về vào `wrangler.jsonc`, sau đó:
```bash
npx wrangler d1 execute cad-ai-private-history --remote --file=./schema.sql
npx wrangler secret put DEEPSEEK_API_KEY
npx wrangler secret put QWEN_API_KEY
npx wrangler deploy
```
Sửa `QWEN_BASE_URL` trong `wrangler.jsonc` thành endpoint Workspace Singapore thực tế của Model Studio. Tên model Qwen phải là model được bật trong workspace của bạn.

## Cách bảo vệ
- DeepSeek key và Qwen key không nằm trong trình duyệt.
- Cloudflare Access phải được bật trước khi công khai URL.
- File chọn từ trình duyệt được đọc trong bộ nhớ tab và gửi tới model. Để lưu tệp cùng lịch sử, kết nối thư mục Dropbox trước khi gửi; ứng dụng ghi transcript và tệp vào Dropbox. Tên tệp và nội dung tin nhắn được lưu trong bản sao Dropbox; lịch sử hội thoại chính được lưu trong D1.
- Khi Dropbox chưa kết nối, app chặn gửi tệp nếu bật lưu nội dung chat, để tránh tin nhắn lưu mà tệp bị bỏ sót. Tệp chat dài tự tạo được ghi vào Dropbox khi thư mục đã kết nối.
- Nhà cung cấp AI có thể xử lý/lưu dữ liệu theo điều khoản riêng; kiểm tra chính sách dữ liệu trước khi gửi nội dung doanh nghiệp.
- Bản v1 chưa có streaming token, chưa có chức năng tự kiểm thử AutoCAD và chưa có nút xóa/đổi tên trong giao diện hoàn thiện (đổi tên bằng chuột phải trên một dòng lịch sử).

## Tài liệu chính thức
- DeepSeek API: https://api-docs.deepseek.com/
- DeepSeek Chat Completions: https://api-docs.deepseek.com/api/create-chat-completion
- Qwen OpenAI-compatible Chat: https://www.alibabacloud.com/help/en/model-studio/qwen-api-via-openai-chat-completions
- Qwen API key: https://www.alibabacloud.com/help/en/model-studio/get-api-key
- Cloudflare Workers: https://developers.cloudflare.com/workers/
- Cloudflare D1: https://developers.cloudflare.com/d1/
