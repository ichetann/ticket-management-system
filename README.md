# SupportDesk — Support Ticket Management System

A full-stack Support Ticket Management web application built with the MERN stack. Regular users can register, raise support tickets, view ticket details, and edit or delete their open tickets. Administrators can view all tickets, search by title, filter by status or priority, and update ticket status (`Open`, `In Progress`, `Resolved`).

## Tech Stack & Choices

- **Frontend:** React (Vite), React Router, Axios
  - Vite keeps local development fast and pairs cleanly with a `/api` dev proxy to avoid cross-origin cookie issues locally.
- **Backend:** Node.js, Express
  - Structured into models, controllers, routes, and middleware (`auth`, `csrf`, `errorHandler`) with `app.js` separated from `server.js`.
- **Database:** MongoDB with Mongoose
  - Fits ticket and user documents cleanly with schema-level enum validation, automatic `createdAt`/`updatedAt` timestamps, and compound indexes for user and admin queries.
- **Authentication & Security:**
  - Passwords hashed with `bcryptjs`
  - JWT stored in an `HttpOnly` cookie (protected from `localStorage`/JS access)
  - Double-submit CSRF protection (`csrfToken` cookie + `X-CSRF-Token` header verified with `crypto.timingSafeEqual`)
  - Backend role & ownership checks so users can only view/edit/delete their own tickets and only admins can update ticket status

## Project Structure

```text
ticket-management-system/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── scripts/seed.js
│   │   ├── app.js
│   │   └── server.js
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/client.js
    │   ├── components/
    │   ├── context/AuthContext.jsx
    │   └── pages/
    └── .env.example
```

## Local Setup

> **Database Note:** Setting up this project locally requires your **own MongoDB instance or MongoDB Atlas connection string** (`MONGO_URI`). An empty database will not have any accounts until you either run the seed script or register a regular user from the UI.

### 1. Clone & install dependencies

```bash
# Backend
cd backend
npm install

# Frontend (in a separate terminal)
cd frontend
npm install
```

### 2. Configure environment variables

Create `backend/.env` from `backend/.env.example`:

```bash
cd backend
cp .env.example .env
```

Update `backend/.env` with your own values:

```env
PORT=5000
MONGO_URI=your_mongodb_or_atlas_connection_string
JWT_SECRET=your_random_jwt_secret
CLIENT_URL=http://localhost:5173
SEED_ADMIN_EMAIL=admin@gmail.com
SEED_ADMIN_PASSWORD=Admin@123
```

Optional: create `frontend/.env` from `frontend/.env.example` if you are not using the Vite proxy (by default Vite proxies `/api` to `http://localhost:5000`).

### 3. Seed the database (Admin + Sample Users & Tickets)

You do **not** need to manually insert an admin in MongoDB — a seed script is included in `backend/src/scripts/seed.js`. Running it on your database will create:
- The **Admin account** (using `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` from `.env`, or the defaults below)
- Two sample regular users (`priya@gmail.com` and `rahul@gmail.com`)
- Five sample tickets across `Open`, `In Progress`, and `Resolved` statuses

```bash
cd backend
npm run seed
```

To wipe existing users/tickets and re-seed fresh sample data:

```bash
node src/scripts/seed.js --reset
```

You can also create new regular user accounts anytime using the **Create account** (`/register`) page in the UI (public registration always assigns the `user` role).

### 4. Run the application

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd backend
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend
npm run dev
```

## Demo Credentials

If you ran `npm run seed` with the default `.env.example` values:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@gmail.com` | `Admin@123` |
| **User 1** | `priya@gmail.com` | `User@123` |
| **User 2** | `rahul@gmail.com` | `User@123` |

*(If you changed `SEED_ADMIN_EMAIL` or `SEED_ADMIN_PASSWORD` in your `backend/.env`, use those credentials for the admin login.)*

## Implemented Features

- **Authentication:** Register (always `user` role), Login, Logout, persistent session check, `HttpOnly` cookie JWT, and CSRF token verification.
- **User Dashboard (`/dashboard`):**
  - Status summary counts (`Total`, `Open`, `In Progress`, `Resolved`)
  - Create ticket form (`title`, `description`, `priority`: `Low` / `Medium` / `High`, default status `Open`)
  - Filter own tickets by status and inspect full details
  - Edit or delete own `Open` tickets (blocked on both UI and backend once `In Progress` or `Resolved`)
- **Admin Console (`/admin`):**
  - Status summary counts across all tickets
  - Search tickets by title (debounced) and filter by status or priority
  - Inspect full ticket details in a slide-over drawer
  - Update ticket status (`Open`, `In Progress`, `Resolved`)
- **Pagination:** Server-side `page` and `limit` pagination (`5` tickets per page by default) on both the User Dashboard and Admin Console.
- **Responsive UI:** Sidebar navigation collapses to a mobile drawer, tables switch to stacked cards on mobile, with inline validation errors, empty states, and feedback banners.

## AI Assistance Disclosure

AI tools were used during development as a coding and UI design assistant (planning feature structure, generating initial Stitch UI layout references, reviewing security patterns for `HttpOnly` cookies + CSRF, and drafting documentation). All backend logic, validation rules, database schemas, and frontend integrations were reviewed and verified locally.
