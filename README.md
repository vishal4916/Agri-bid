# Agri Bid Direct

A digital agricultural marketplace connecting farmers directly with buyers for transparent, real-time crop bidding without middlemen.

## Features

- Farmer and buyer registration & login with JWT authentication
- Role-protected crop listings, bidding, and quality verification
- Crop image uploads (JPEG, PNG, WEBP)
- Real-time bid updates with Socket.IO
- Direct buyer–farmer messaging
- Security middleware (`helmet`, CORS, rate limiting)

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Socket.IO Client
- **Backend:** Node.js, Express, MySQL, Socket.IO, JWT, bcrypt

## Setup

### 1. Database

Run `backend/database_schema.sql` in MySQL to create the `agri_bid_db` database and tables.

### 2. Environment Variables

Copy `backend/.env.example` to `backend/.env` and set your MySQL credentials and `JWT_SECRET`:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=agri_bid_db
JWT_SECRET=your_jwt_secret
```

### 3. Run Backend

```bash
cd backend
npm install
npm run dev
```

Runs on `http://localhost:5000` (health check: `/api/health`).

### 4. Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on `http://localhost:8080`.

*(Optional)* Load sample data with `node seed.js` inside `backend/` (replaces existing rows).

## API Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server & DB health check |
| `POST` | `/api/users/register` | Public | Register a farmer or buyer |
| `POST` | `/api/users/login` | Public | Login and get JWT token |
| `GET` | `/api/crops` | Public | List all crops |
| `POST` | `/api/crops` | Farmer | Add a new crop listing |
| `POST` | `/api/crops/:id/bid` | Buyer | Place a bid on a crop |
| `POST` | `/api/crops/:id/verify` | JWT | Update crop quality status |
| `POST` | `/api/messages` | JWT | Send a message |
| `GET` | `/api/messages?partnerId=<id>` | JWT | Get chat messages |
| `GET` | `/api/messages/partners` | JWT | List chat partners |
