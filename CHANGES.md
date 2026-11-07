# Thay đổi so với bản Starter

## Sửa lỗi
- Đính kèm file: dòng phân cách bị ghi thành chữ `\n` thay vì xuống dòng thật, làm model đọc sai nội dung file.
- Khung Code Editor và nút "Tải .LSP" trước đây nhận cả lời giải thích và dấu ``` của AI nên file .lsp không nạp được. Nay chỉ lấy khối code (khối dài nhất).

## Thêm mới
- Kiểm tra cặp ngoặc ngay trong editor (bỏ qua chuỗi và comment), hiện ở thanh trạng thái; cảnh báo trước khi tải nếu lệch ngoặc.
- Giới hạn file đính kèm 100 KB.
- System prompt yêu cầu AI trả code trong đúng một khối ```lisp, và dùng tiếng Việt không dấu trong chuỗi hiển thị để tránh lỗi mã hóa khi nạp .lsp.
- Biến tùy chọn `MAX_TOKENS` (đặt trong `vars` của wrangler.jsonc) để chặn câu trả lời quá dài và kiểm soát chi phí. Không đặt thì không giới hạn.

## Bảo mật (mới)
- Backend yêu cầu mật khẩu `APP_PASSWORD` (Cloudflare Secret) cho mọi đường dẫn `/api/*`. Chưa đặt mật khẩu thì từ chối tất cả (503). Trang web hỏi mật khẩu lần đầu và nhớ trong trình duyệt.
- Cloudflare Access (bước 4 trong README cũ) vẫn nên bật nếu bạn có thể, nhưng không còn bắt buộc cho dùng cá nhân.
- Xem `HUONG_DAN.md` để làm từng bước không cần cài phần mềm.

## Chưa thay đổi, cần bạn kiểm tra
- Tên model: `DEEPSEEK_MODEL` đang là `deepseek-flash`. Tài liệu chính thức của DeepSeek nhắc tên `deepseek-v4-flash`. Hãy gọi thử và đổi trong wrangler.jsonc nếu báo lỗi model.
- Mật khẩu chỉ là một lớp bảo vệ đơn giản, không chống được dò mật khẩu hàng loạt. Hãy đặt mật khẩu dài và nạp ít tiền API.
