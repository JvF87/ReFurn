# ReFurn

A marketplace where users sell used furniture and ReFurn buys, refurbishes, and resells it.

## Setup

```bash
# Install all dependencies
npm run install:all

# Seed the database with sample data
npm run seed

# Start both client and server in dev mode
npm run dev
```

- **Client**: http://localhost:5173
- **Server**: http://localhost:3001

## Demo Accounts

- **User login**: `sarah@example.com` / `password123`
- **Admin panel**: `/admin` with password `refurn2025` (dev-only)

## Environment Variables

Copy `server/.env.example` to `server/.env` and update values for production:

- `JWT_SECRET` — Secret key for JWT signing
- `ADMIN_PASSWORD` — Admin panel password
- `PORT` — Server port (default: 3001)

## Tech Stack

- **Frontend**: React + Vite + React Router v6 + Tailwind CSS
- **Backend**: Node.js + Express
- **Database**: SQLite (better-sqlite3)
- **Auth**: JWT + bcrypt
- **File uploads**: Multer
