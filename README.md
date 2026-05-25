# 🛒 Flipkart Clone — Full-Stack (React + Node/Express + MongoDB)

A production-ready e-commerce web application inspired by Flipkart, built with a complete frontend and backend.

---

## 📁 Project Structure

```
flipkart-clone/
├── package.json                 ← Root monorepo scripts
│
├── backend/                     ← Node.js / Express API
│   ├── server.js                ← Entry point, middleware, routes
│   ├── .env.example             ← Environment variable template
│   ├── models/
│   │   ├── User.js              ← User schema (JWT, bcrypt, addresses)
│   │   ├── Product.js           ← Product schema (variants, specs, ratings)
│   │   └── index.js             ← Order, Cart, Review, Coupon, Notification, Category, Wishlist
│   ├── controllers/
│   │   ├── authController.js    ← Register, login, profile, password reset
│   │   ├── productController.js ← CRUD, search, filters, pagination, suggestions
│   │   ├── orderController.js   ← Place, track, cancel, admin status update
│   │   └── cartController.js    ← Cart, Wishlist, Reviews, Coupons, Notifications
│   ├── routes/
│   │   ├── auth.js              ← /api/auth/*
│   │   ├── products.js          ← /api/products/*
│   │   ├── categories.js        ← /api/categories/*
│   │   ├── orders.js            ← /api/orders/*
│   │   ├── cart.js              ← /api/cart/*
│   │   ├── wishlist.js          ← /api/wishlist/*
│   │   ├── reviews.js           ← /api/reviews/*
│   │   ├── coupons.js           ← /api/coupons/*
│   │   ├── addresses.js         ← /api/addresses/*
│   │   ├── payments.js          ← /api/payments/* (Stripe)
│   │   ├── uploads.js           ← /api/uploads/* (Multer)
│   │   └── notifications.js     ← /api/notifications/*
│   ├── middleware/
│   │   ├── auth.js              ← JWT protect + role authorize
│   │   └── error.js             ← Global error handler + 404
│   └── scripts/
│       └── seed.js              ← Database seeder (categories, products, users, coupons)
│
└── frontend/                    ← React 18 SPA
    ├── package.json
    └── src/
        ├── App.js               ← React Router v6 routes + layout
        ├── api/
        │   ├── client.js        ← Axios instance with auth interceptors
        │   └── services.js      ← All API call functions (auth, products, cart, orders…)
        ├── context/
        │   └── AppContext.js    ← AuthContext, CartContext, WishlistContext, NotificationsContext, ToastContext
        ├── hooks/
        │   └── index.js         ← useProducts, useProduct, useOrders, useOrder, useAddresses
        ├── components/
        │   ├── Navbar.js        ← Sticky navbar, search autocomplete, account dropdown, notifications
        │   └── index.js         ← ProductCard, SkeletonCard, Spinner, RatingStars, Footer
        └── pages/
            ├── HomePage.js
            ├── SearchPage.js
            ├── CategoryPage.js
            ├── ProductPage.js
            ├── CartPage.js
            ├── WishlistPage.js
            ├── CheckoutPage.js
            ├── OrderSuccess.js
            ├── OrdersPage.js
            ├── OrderDetail.js
            ├── AccountPage.js
            ├── LoginPage.js
            ├── RegisterPage.js
            ├── ForgotPasswordPage.js
            ├── NotFoundPage.js
            └── admin/
                ├── Dashboard.js
                ├── Products.js
                ├── Orders.js
                └── Users.js
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js ≥ 18
- MongoDB (local or Atlas)
- npm ≥ 9

### 1. Clone & install

```bash
git clone <repo-url>
cd flipkart-clone

# Install backend deps
cd backend && npm install && cd ..

# Install frontend deps
cd frontend && npm install && cd ..
```

### 2. Configure environment

```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your MongoDB URI and JWT secret
```

### 3. Seed the database

```bash
cd backend
node scripts/seed.js
```

This creates:
- 16 products across 7 categories
- Admin: `admin@flipkart.com` / `admin123`
- Test user: `rahul@example.com` / `rahul123`
- 4 coupon codes: `FKFIRST50`, `HDFC10`, `FLAT200`, `SAVE500`

### 4. Run development servers

```bash
# From project root — starts both simultaneously
npm install        # installs concurrently
npm run dev

# Or individually:
npm run dev:backend   # → http://localhost:5000
npm run dev:frontend  # → http://localhost:3000
```

---

## 🔌 API Reference

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Create account |
| POST | `/api/auth/login` | — | Login, returns JWT |
| GET  | `/api/auth/me` | ✅ | Get current user |
| PUT  | `/api/auth/update-profile` | ✅ | Update name/phone/gender/dob |
| PUT  | `/api/auth/change-password` | ✅ | Change password |
| POST | `/api/auth/forgot-password` | — | Request reset link |
| PUT  | `/api/auth/reset-password/:token` | — | Reset with token |

### Products
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET  | `/api/products` | — | List with filters & pagination |
| GET  | `/api/products/:id` | — | Product detail + reviews + similar |
| GET  | `/api/products/search/suggest?q=` | — | Autocomplete suggestions |
| GET  | `/api/products/brand/list` | — | All distinct brands |
| POST | `/api/products` | Admin/Seller | Create product |
| PUT  | `/api/products/:id` | Admin/Seller | Update product |
| DELETE | `/api/products/:id` | Admin | Soft-delete |

#### Product query params
```
GET /api/products?q=samsung&category=<id>&brand=Samsung,Apple
  &minPrice=5000&maxPrice=150000&minRating=4&minDisc=20
  &inStock=true&sort=price_asc&page=1&limit=20&featured=true
```

### Cart
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET    | `/api/cart` | ✅ | Get user's cart |
| POST   | `/api/cart/add` | ✅ | Add item |
| PUT    | `/api/cart/item/:id` | ✅ | Update qty |
| DELETE | `/api/cart/item/:id` | ✅ | Remove item |
| DELETE | `/api/cart/clear` | ✅ | Clear all |
| POST   | `/api/cart/save-later/:id` | ✅ | Move to saved |
| POST   | `/api/cart/move-to-cart/:id` | ✅ | Move back to cart |

### Orders
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/orders` | ✅ | Place order |
| GET  | `/api/orders/my` | ✅ | User's orders |
| GET  | `/api/orders/:id` | ✅ | Order detail |
| PUT  | `/api/orders/:id/cancel` | ✅ | Cancel order |
| GET  | `/api/orders/admin/all` | Admin | All orders |
| PUT  | `/api/orders/:id/status` | Admin | Update status |

### Other Endpoints
```
GET  /api/wishlist              GET  /api/categories
POST /api/wishlist/toggle       GET  /api/coupons
GET  /api/reviews/:productId    POST /api/coupons/validate
POST /api/reviews/:productId    GET  /api/notifications
PUT  /api/reviews/:id/helpful   PUT  /api/notifications/:id/read
GET  /api/addresses             POST /api/payments/create-intent
POST /api/addresses             POST /api/uploads/image
PUT  /api/addresses/:id         POST /api/uploads/images
DELETE /api/addresses/:id
```

---

## 🔐 Authentication Flow

```
Client                          Server
  │                               │
  │  POST /api/auth/login         │
  │  { email, password }  ───────►│
  │                               │  Verify bcrypt hash
  │  { token, user }     ◄────────│  Sign JWT (30d)
  │                               │
  │  GET /api/cart                │
  │  Authorization: Bearer <jwt>──►│
  │                               │  Verify JWT → attach req.user
  │  { cart }            ◄────────│
```

---

## 🗄️ Data Models

### User
```
name, email (unique), phone, password (hashed),
avatar, gender, dob, role (user|admin|seller),
addresses[], plusCoins, savedPayments[],
resetPasswordToken, resetPasswordExpire
```

### Product
```
name, brand, category (ref), description, images[],
emoji, price, mrp, stock, variants[], specs{},
highlights[], tags[], assured, isFeatured,
seller{name, rating}, ratings{average, count, dist{}},
sold, views
```

### Order
```
user (ref), items[], shippingAddress{},
paymentMethod, paymentResult{},
pricing{itemsTotal, discount, couponDisc, delivery, total},
status (pending→confirmed→shipped→out_for_delivery→delivered),
statusHistory[], isPaid, isDelivered, estimatedDelivery, trackingId
```

---

## 🛡️ Security Features

- **Helmet.js** — HTTP security headers
- **bcryptjs** — Password hashing (salt rounds: 12)
- **JWT** — Stateless auth with 30-day expiry
- **Rate limiting** — 100 req/15 min per IP
- **Role-based access** — user, admin, seller guards
- **Input validation** — Mongoose schema validators
- **CORS** — Configured for frontend origin only

---

## 🧪 Test Credentials

After running `node scripts/seed.js`:

| Role  | Email | Password |
|-------|-------|----------|
| Admin | admin@flipkart.com | admin123 |
| User  | rahul@example.com  | rahul123 |

### Coupon Codes
| Code | Type | Value | Min Order |
|------|------|-------|-----------|
| FKFIRST50 | % | 50% off | ₹499 (max ₹500) |
| HDFC10    | % | 10% off | ₹999 (max ₹1000) |
| FLAT200   | ₹ | ₹200 off | ₹999 |
| SAVE500   | ₹ | ₹500 off | ₹2999 |

---

## 🚀 Production Deployment

### Backend (Railway / Render / EC2)
```bash
NODE_ENV=production
MONGO_URI=<atlas-connection-string>
JWT_SECRET=<strong-random-secret>
CLIENT_URL=https://your-frontend-domain.com
STRIPE_SECRET_KEY=sk_live_...
```

### Frontend (Vercel / Netlify)
```bash
# In frontend/.env.production
REACT_APP_API_URL=https://your-api-domain.com/api
```

Update `frontend/src/api/client.js` baseURL to `process.env.REACT_APP_API_URL`.

### Build & serve together
```bash
npm run build           # builds React into frontend/build/
NODE_ENV=production node backend/server.js   # serves API + static files
```

---

## ✨ Feature Checklist

### Frontend Pages
- [x] Homepage — carousel, deals, categories, flash sale, brands
- [x] Search/PLP — filters, sort, grid/list, pagination
- [x] Product Detail — gallery, variants, reviews, specs, delivery checker
- [x] Cart — qty controls, coupon, price summary
- [x] Wishlist — grid, move-to-cart
- [x] Checkout — 4-step flow (address → summary → payment → confirmation)
- [x] Account — profile, orders, addresses, payments, coupons, notifications
- [x] Auth — login, register, forgot password with validation
- [x] Admin — dashboard, products, orders, users

### Backend APIs
- [x] Auth (JWT, bcrypt, password reset)
- [x] Products (CRUD, full-text search, filters)
- [x] Cart (add, update, remove, save-for-later)
- [x] Wishlist (toggle)
- [x] Orders (place, track, cancel, admin status)
- [x] Reviews (create, helpful votes, rating aggregation)
- [x] Coupons (validate, usage limits)
- [x] Addresses (CRUD embedded in user)
- [x] Notifications (create on order events)
- [x] File Uploads (Multer, image validation)
- [x] Payments (Stripe intent, webhook handler)
- [x] Rate limiting, CORS, Helmet security

---

*Built with ❤️ — React 18 · Node.js · Express · MongoDB · Mongoose · JWT · Stripe*
