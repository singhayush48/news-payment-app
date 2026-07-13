# NewsPayX — News Agency Payment Manager

A full-stack mobile-first web application for managing newspaper subscription payments with Razorpay integration.


WORKING LINK-
(https://news-payment-app-w6e8.vercel.app/register)
## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React (Vite) + Tailwind CSS + React Router |
| Backend | Node.js + Express |
| Database | Supabase (PostgreSQL) |
| Payments | Razorpay |
| Deployment | Frontend → Vercel, Backend → Render |

## Quick Start

### 1. Database Setup (Supabase)
1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run `backend/config/schema.sql`
3. Copy your **Project URL** and **service_role key** from Settings → API

### 2. Razorpay Setup
1. Sign up at [razorpay.com](https://razorpay.com)
2. Get your **Key ID** and **Key Secret** from Dashboard → Settings → API Keys

### 3. Backend Setup
```bash
cd backend
cp .env.example .env
# Fill in your .env values
npm install
npm run dev  # runs on :5000
```

### 4. Frontend Setup
```bash
cd frontend
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000
# Set VITE_RAZORPAY_KEY_ID=your_key_id
npm install
npm run dev  # runs on :5173
```

## Environment Variables

### Backend (`backend/.env`)
```
PORT=5000
NODE_ENV=development
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_KEY=eyJ...
JWT_SECRET=your_32_char_secret_key
JWT_EXPIRES_IN=7d
RAZORPAY_KEY_ID=rzp_test_xxx
RAZORPAY_KEY_SECRET=your_secret
FRONTEND_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)
```
VITE_API_URL=http://localhost:5000
VITE_RAZORPAY_KEY_ID=rzp_test_xxx
```

## Default Admin Account
```
Email: admin@newsagency.com
Password: admin123
```
**⚠️ Change this in production!**

## Deployment

### Frontend → Vercel
1. Push `frontend/` to GitHub
2. Import in Vercel, set root to `frontend/`
3. Add environment variables in Vercel dashboard
4. Deploy

### Backend → Render
1. Push `backend/` to GitHub
2. Create a new **Web Service** on Render
3. Build command: `npm install`
4. Start command: `npm start`
5. Add all environment variables
6. Deploy

## Features

### User App (Mobile-First)
- Login / Register
- Dashboard with current bill and Pay Now button
- Razorpay checkout integration with automatic verification
- Payment history with transaction details
- Profile management

### Admin Panel (Desktop)
- Dashboard with KPIs and monthly revenue chart
- User management (view, delete)
- Bill generation (single user or bulk all users)
- Revenue analytics with bar charts

## Payment Flow
```
User clicks Pay Now
  → Backend creates Razorpay order
  → Razorpay Checkout opens
  → User pays
  → Backend verifies HMAC signature
  → Bill marked PAID with payment_id & timestamp
```
