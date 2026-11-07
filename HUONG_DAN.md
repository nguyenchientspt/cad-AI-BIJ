# Hướng dẫn đưa CAD AI Private lên mạng (không cần biết lập trình)

Làm trên **máy cá nhân ở nhà**. Máy công ty chỉ cần mở trình duyệt vào địa chỉ web ở bước cuối.
Các bước bấm chuột dưới đây viết theo hiểu biết của tôi về giao diện GitHub và Cloudflare; tên nút có thể đổi chút. Nếu lệch, bạn chụp màn hình gửi lại để tôi chỉ.

## A. Chuẩn bị 3 tài khoản
1. **DeepSeek** (platform.deepseek.com): nạp một ít tiền (vài USD là đủ dùng lâu), rồi tạo **API key**. Chép key vào một file ghi chú cá nhân. Đừng gửi key cho ai, kể cả gửi cho tôi.
   - Hết tiền nạp thì dịch vụ dừng, nên số tiền nạp chính là mức chi tối đa. Nên nạp ít trước.
2. **GitHub** (github.com), miễn phí.
3. **Cloudflare** (cloudflare.com), miễn phí.

## B. Đưa mã nguồn lên GitHub
1. Giải nén file zip này trên máy cá nhân.
2. Trên GitHub: **New repository**, đặt tên `cad-ai-private`, chọn **Private**.
3. Chọn **uploading an existing file**, kéo cả các thư mục `src`, `public` và các file lẻ (`wrangler.jsonc`, `schema.sql`...) vào, rồi **Commit changes**.
   - Kiểm tra trong repo phải thấy `src/index.ts` và `public/index.html`.

## C. Tạo cơ sở dữ liệu lưu lịch sử (trên Cloudflare)
1. Vào **Storage & databases > D1 > Create database**, đặt tên `cad-ai-private-history`.
2. Mở database vừa tạo, vào tab **Console**, dán toàn bộ nội dung file `schema.sql` rồi bấm chạy (Execute).
3. Chép **Database ID** (dãy ký tự dài).
4. Quay lại GitHub, mở `wrangler.jsonc`, bấm biểu tượng bút chì, thay `REPLACE_WITH_D1_DATABASE_ID` bằng ID vừa chép, rồi **Commit changes**.

## D. Cho Cloudflare chạy web từ GitHub
1. Vào **Workers & Pages > Create**, chọn nhập từ kho GitHub (Import a repository), cấp quyền và chọn repo `cad-ai-private`, rồi **Deploy**.
2. Sau khi xong, vào Worker > **Settings > Variables and Secrets**, thêm 2 mục loại **Secret**:
   - `DEEPSEEK_API_KEY`: key DeepSeek ở bước A.
   - `APP_PASSWORD`: mật khẩu do bạn tự đặt, **dài ít nhất 16 ký tự**, khó đoán.
3. Nếu Cloudflare báo cần triển khai lại để áp dụng secret thì bấm Deploy lại.
4. Mở địa chỉ có đuôi `.workers.dev` của Worker, nhập mật khẩu khi được hỏi.

## E. Kiểm tra
- Gõ: "Viết lệnh AutoLISP tên HELLO in dòng chữ xin chao".
- Nếu báo lỗi về **model**: sửa `DEEPSEEK_MODEL` trong `wrangler.jsonc` trên GitHub (ví dụ `deepseek-v4-flash`) rồi commit.
- Trên máy công ty: mở địa chỉ web, nhập mật khẩu một lần, trình duyệt sẽ nhớ.

## F. Giữ an toàn
- Địa chỉ web **công khai trên mạng**. Chỉ giữ kín địa chỉ là chưa đủ; mật khẩu mới là lớp bảo vệ. Không chia sẻ cả hai.
- Thử mở web bằng cửa sổ ẩn danh: chưa nhập mật khẩu thì không được thấy lịch sử hay dùng được AI.
- Nghi lộ mật khẩu: đổi `APP_PASSWORD` trong Cloudflare. Nghi lộ key: tạo key mới trên DeepSeek và xóa key cũ.
- Mã nguồn có đoạn dán nội dung file LISP gửi tới DeepSeek. Chỉ gửi những gì công ty cho phép.
- Chưa dùng Qwen thì bỏ qua; chọn DeepSeek trong ô Model.
