# CAD AI Private v1 — DeepSeek + Qwen + lịch sử chat

## Trạng thái
Đây là bộ khung triển khai Cloudflare Worker + D1. Chưa có API key, tài khoản Cloudflare, D1 database ID hoặc Cloudflare Access policy của bạn nên chưa thể gọi API thật hay xuất bản website.

## Thành phần
- `public/index.html`: giao diện chat + editor + lịch sử theo ngày giờ Việt Nam.
- `src/index.ts`: backend proxy gọi DeepSeek/Qwen; API key chỉ nằm ở Worker secrets.
- `schema.sql`: bảng hội thoại và tin nhắn; không tạo bảng lưu file.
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
3. Tạo API key DeepSeek và Qwen. Không gửi API key qua chat, email hoặc đưa vào HTML.
4. Cấu hình Cloudflare Access để chỉ cho phép danh tính của bạn truy cập hostname.
5. Kiểm tra chính sách của doanh nghiệp trước khi tải mã nguồn nội bộ lên nhà cung cấp AI bên ngoài.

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
- File chọn từ trình duyệt được đọc trong bộ nhớ tab và gửi trong request; backend không ghi file xuống ổ đĩa hoặc D1.
- Nếu bật "Lưu nội dung chat", nội dung tin nhắn sẽ được lưu vào D1. Khi đính kèm file, checkbox tự bỏ chọn để mặc định không lưu nội dung file vào lịch sử. Tuy nhiên file vẫn được gửi đến nhà cung cấp AI để xử lý.
- Nhà cung cấp AI có thể xử lý/lưu dữ liệu theo điều khoản riêng; kiểm tra chính sách dữ liệu trước khi gửi nội dung doanh nghiệp.
- Bản v1 chưa có streaming token, chưa có chức năng tự kiểm thử AutoCAD và chưa có nút xóa/đổi tên trong giao diện hoàn thiện (đổi tên bằng chuột phải trên một dòng lịch sử).

## Tài liệu chính thức
- DeepSeek API: https://api-docs.deepseek.com/
- DeepSeek Chat Completions: https://api-docs.deepseek.com/api/create-chat-completion
- Qwen OpenAI-compatible Chat: https://www.alibabacloud.com/help/en/model-studio/qwen-api-via-openai-chat-completions
- Qwen API key: https://www.alibabacloud.com/help/en/model-studio/get-api-key
- Cloudflare Workers: https://developers.cloudflare.com/workers/
- Cloudflare D1: https://developers.cloudflare.com/d1/
