# Nairobi Threads — Full-Stack Mobile Clothing Store

A portfolio-grade Online Clothing Store built with **Laravel 12 + Sanctum + MySQL** (`/backend`) and **React Native (Expo Go SDK 58) + TypeScript + Expo Router** (`/mobile`).

## Workspace Structure

```text
nairobi-threads/
├── backend/   # Laravel 12 REST API + Sanctum auth + MySQL + PHPUnit tests
└── mobile/    # Expo Go (SDK 58) + TypeScript + Expo Router app
```

---

## 1. Backend Setup (`/backend`)

1. **Create the MySQL database** in Laravel Herd (via TablePlus, phpMyAdmin, or CLI):

   ```powershell
   mysql -u root -e "CREATE DATABASE IF NOT EXISTS nairobi_threads;"
   ```

2. **Install dependencies & configure `.env`**:

   ```powershell
   cd backend
   composer install
   copy .env.example .env
   php artisan key:generate
   ```

3. **Run migrations & seed realistic KES-priced catalog data**:

   ```powershell
   php artisan migrate --seed
   ```

   This seeds **5 categories** (`Men`, `Women`, `Hoodies`, `Sneakers`, `Accessories`), **18 products** priced in KES, and a demo customer account:
   - **Email:** `demo@nairobithreads.co.ke`
   - **Password:** `password`

4. **Serve the API**:
   - **For a physical phone on the same Wi-Fi (recommended for Expo Go):**
     ```powershell
     php artisan serve --host=0.0.0.0 --port=8000
     ```
     *(If Herd's built-in PHP server returns `Failed to listen` on Windows, you can expose your Herd site or run on a free port like `--port=8080`.)*
   - **For local testing on the same laptop with Herd:**
     `http://nairobi-threads-backend.test/api/v1`

5. **Run Feature Tests** (uses isolated in-memory SQLite):

   ```powershell
   php artisan test
   ```

---

## 2. Mobile App Setup (`/mobile`)

1. **Install dependencies** (aligned for Expo SDK 58 — no `--legacy-peer-deps` needed):

   ```powershell
   cd ..\mobile
   npm install
   npx expo install --check
   ```

2. **Configure your API Base URL**:

   ```powershell
   copy .env.example .env
   ```

   Edit `mobile/.env` and set `EXPO_PUBLIC_API_URL` to your **laptop's Wi-Fi LAN IP** (run `ipconfig` in PowerShell and look for **IPv4 Address**):

   ```env
   EXPO_PUBLIC_API_URL=http://192.168.1.X:8000/api/v1
   ```

   *(Physical phones running Expo Go cannot reach `localhost` or `.test` domains on your laptop—always use your LAN IP.)*

3. **Start Expo Go**:

   ```powershell
   npx expo start
   ```

   Scan the QR code with **Expo Go** on Android/iOS (phone and laptop must be on the same Wi-Fi network).

---

## 3. API Endpoints (`/api/v1`)

### Public
- `POST /auth/register` — create customer account + Sanctum token
- `POST /auth/login` — authenticate + Sanctum token
- `GET /categories` — list categories with product counts
- `GET /products` — paginated list (`?category=`, `?search=`, `?featured=1`, `?sort=newest|price_asc|price_desc`)
- `GET /products/{product}` — single product detail

### Protected (`Authorization: Bearer <token>`)
- `POST /auth/logout` — revoke current token
- `GET /auth/me` — authenticated user profile
- `GET /favorites` — wishlist products
- `POST /favorites/{product}/toggle` — add/remove wishlist item
- `GET /cart` — bag items + server-computed subtotal, KES 300 delivery fee, and total
- `POST /cart` — add item with size, color, and stock validation
- `PATCH /cart/{cartItem}` — update item quantity (policy-protected)
- `DELETE /cart/{cartItem}` — remove single item (policy-protected)
- `DELETE /cart` — clear entire bag
- `GET /orders` — order history with line items
- `GET /orders/{order}` — single order detail (policy-protected)
- `POST /orders` — transactional checkout (`DB::transaction()` + `lockForUpdate()` stock deduction, `order_number`, simulated M-Pesa `payment_ref`, cart clear)

---

## License

MIT
