# Banmao Airdrop

Repo này quản lý mã nguồn tại [banmao.fun/defi/airdrop](https://banmao.fun/defi/airdrop).
Mã trong phạm vi đồng bộ sẽ **công khai** ở haivcon/banmao.fun. Không commit khóa, file môi trường hoặc dữ liệu người dùng.

## Phát triển

Dùng Node 22.18+ và Git. Chạy `npm run dev` rồi mở http://localhost:3000/defi/airdrop.
Lần đầu, lệnh này tạo bản sao website trong .preview, chép module và cài dependencies theo package-lock của website.
Sửa trong repo nguồn, chạy lại lệnh để chép các thay đổi. Với file mới hoặc xóa, chạy `git add -A` trước.
Không làm việc trực tiếp trong .preview. Để lấy nền website mới, đổi tên .preview và chạy lại.
Chạy `npm run verify` để kiểm tra hợp đồng và TypeScript trong bản tích hợp.

## Phát hành

Push lên main. Workflow Sync Airdrop tại [banmao.fun](https://github.com/haivcon/banmao.fun/actions/workflows/airdrop-sync.yml)
kiểm tra mỗi 15 phút hoặc có thể chạy bằng Run workflow trên main. GitHub có thể trì hoãn lịch chạy.
Chỉ sửa các đường dẫn dưới đây từ repo này, mọi thay đổi trực tiếp ở website trong phạm vi này có thể bị ghi đè.

- app/defi/airdrop (giao diện, worker, bản dịch, ABI và cấu hình)
- app/api/airdrop-records và lib/airdrop (API, schema, truy vấn)
- contracts/BanmaoAirdrop (Solidity, build và kiểm thử)
- public/airdrop cho tài nguyên mới, public/defi/banmao_airdrop.{png,webp}, public/social/airdrop-v1.png và public/images/burn-3d/airdrop-gift.png

Website quản lý kết nối ví, menu, metadata dùng chung, client Turso và dependencies. Nếu cần thư viện mới, thêm vào website trước.
Để hoàn tác, revert commit trong repo nguồn rồi push main. Không tự triển khai hợp đồng hoặc thay đổi dữ liệu on-chain.
Xem [tài liệu hợp đồng](contracts/BanmaoAirdrop/README.md).
