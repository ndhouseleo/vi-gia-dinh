# Ví Gia Đình - Tự Động Hóa

App Android ghi thu chi gia đình: quét ảnh bill chuyển khoản (đọc chữ ngay trên máy bằng Google ML Kit) hoặc nhập tay, đồng bộ mọi thiết bị trong gia đình qua Firebase.

- Mã nguồn giao diện: `src/` (React + Vite), đóng gói Android bằng Capacitor (`android/`).
- Bộ đọc bill: `src/lib/billParser.js` (kiểm thử: `npm test`).
- Luật bảo mật Firestore: `firestore.rules`.
- Chính sách quyền riêng tư: `docs/privacy.html` (bật GitHub Pages từ thư mục `/docs`).
- Đóng gói tự động: `.github/workflows/build-android.yml` → vào tab **Actions** để tải file `.aab`.

Secrets cần có trong GitHub (Settings → Secrets and variables → Actions):
`KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, và (tuỳ chọn) `FIREBASE_CONFIG`.
