# Shoe Store — Expo (iOS / Android / Web) + Supabase

Ứng dụng thương mại điện tử đa nền tảng, giao diện lấy cảm hứng từ ananas.vn.
Một mã nguồn Expo Router + React Native Web chạy trên web, iOS và Android.

## Chạy thử
```bash
npm install
npm run web        # hoặc: npm run android / npm run ios
```
Chưa có `.env` thì app chạy **chế độ demo** (dữ liệu mẫu trong bộ nhớ, đăng nhập bị tắt).

## Kết nối Supabase
1. Tạo project tại supabase.com.
2. SQL Editor → dán toàn bộ `supabase/schema.sql` → Run (tạo bảng, RLS, RPC, bucket ảnh, dữ liệu mẫu).
3. `cp .env.example .env`, điền `EXPO_PUBLIC_SUPABASE_URL` và `EXPO_PUBLIC_SUPABASE_ANON_KEY` (Project Settings → API).
4. Đăng ký tài khoản trong app, rồi cấp quyền admin ở SQL Editor:
   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```
5. Vào `/admin` để thêm/sửa/xoá sản phẩm, upload ảnh, xử lý đơn hàng.

## Cấu trúc
```
src/app/          Expo Router: index, products, products/[id], cart, checkout,
                  login, favorites, orders, stores, admin
src/components/   TopBar, Header, PromoBar, FloatingCart, ProductCard, ui
src/services/     productService, orderService (Supabase)
src/store/        auth, cart, favorites (Context + AsyncStorage)
src/lib/          supabase client, theme, format
supabase/schema.sql
```

## Triển khai
- Web: `npm run build:web` → thư mục `dist/` (Vercel, Netlify, Cloudflare Pages…).
- Mobile: `npx eas-cli@latest build --platform android|ios`.

## Ghi chú bảo mật
- Mật khẩu do **Supabase Auth** quản lý (không còn lưu mật khẩu thô như bảng `users` cũ).
- Giá, giảm giá, phí ship được **server tính lại** trong `place_order()`.
- Thay `BRAND_NAME` trong `src/lib/theme.ts`, logo và ảnh bằng tài sản của riêng bạn.
