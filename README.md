# श्री गणेश किराणा & जनरल स्टोअर

A production-ready, responsive Grocery Store E-Commerce Website for a local Indian Kirana Store. Built with React, Node.js, Express, MongoDB, and Tailwind CSS.

## Features

### Customer
- Browse, search, filter & sort products
- Add to cart with quantity management
- Home delivery & store pickup
- Order tracking with status updates
- Coupon codes & delivery charge calculation
- English & Marathi language support
- Dark mode, PWA ready, responsive design
- WhatsApp & call integration
- Wishlist, profile & address management

### Admin Panel
- Dashboard with sales analytics
- Product management (CRUD + image upload)
- Category & offer management
- Order management with status workflow
- Customer list & low stock alerts

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React, Vite, Tailwind CSS, React Router, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose) |
| Auth | JWT |
| Images | Cloudinary or Local Upload |

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or MongoDB Atlas)

### 1. Clone & Install

```bash
cd store
npm run install:all
```

### 2. Configure Environment

**Backend** — copy `backend/.env.example` to `backend/.env`:

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` with your MongoDB URI and JWT secret.

**Frontend** — copy `frontend/.env.example` to `frontend/.env`:

```bash
cp frontend/.env.example frontend/.env
```

### 3. Seed Database

```bash
npm run seed
```

This creates sample products, categories, offers, and test accounts:
- **Admin:** `admin@kirana.com` / `admin123`
- **Customer:** `customer@test.com` / `customer123`

### 4. Run Development Servers

**Terminal 1 — Backend:**
```bash
npm run dev:backend
```

**Terminal 2 — Frontend:**
```bash
npm run dev:frontend
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

## Project Structure

```
store/
├── backend/
│   ├── src/
│   │   ├── config/         # DB, Cloudinary config
│   │   ├── controllers/    # Route handlers (MVC)
│   │   ├── middleware/     # Auth, error handling
│   │   ├── models/           # MongoDB schemas
│   │   ├── routes/           # API routes
│   │   ├── utils/            # Helpers, seed script
│   │   └── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── contexts/         # Auth, Cart, Theme, Language
│   │   ├── i18n/             # English/Marathi translations
│   │   ├── pages/            # Customer & admin pages
│   │   ├── services/         # API client
│   │   └── utils/            # Helpers
│   └── package.json
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register customer |
| POST | `/api/auth/login` | Login |
| GET | `/api/products` | List products (search, filter, sort, paginate) |
| GET | `/api/categories` | List categories |
| POST | `/api/cart/add` | Add to cart (auth) |
| POST | `/api/orders` | Place order (auth) |
| GET | `/api/orders/my` | My orders (auth) |
| GET | `/api/orders/dashboard` | Admin dashboard stats |
| PUT | `/api/orders/:id/status` | Update order status (admin) |

## Delivery Charge Rules

| Order Total | Delivery Charge |
|-------------|----------------|
| First order | FREE |
| ≥ ₹500 | FREE |
| ₹1 – ₹100 | ₹20 |
| ₹101 – ₹250 | ₹30 |
| ₹251 – ₹499 | ₹50 |

## Deployment

### Frontend (Vercel)
1. Set build command: `cd frontend && npm run build`
2. Set output directory: `frontend/dist`
3. Add env: `VITE_API_URL=https://your-api.onrender.com/api`

### Backend (Render / Railway)
1. Set start command: `cd backend && npm start`
2. Add environment variables from `.env.example`
3. Set `CLIENT_URL` to your Vercel frontend URL

### Database (MongoDB Atlas)
1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Copy connection string to `MONGODB_URI`

## License

MIT
