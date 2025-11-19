# JobsUPI – MSME Smart Quick‑Hire

A full‑stack prototype to help MSME owners quickly hire frontline workers using role templates, voice commands, an auto‑refresh hiring feed, one‑tap actions, and offline spot‑hiring via QR.

## Features

- Unified signup and login (single page; employee fields shown only for `Employee`)
- Employer Dashboard
  - Role Templates → Instant Matches
  - Voice‑Based Hiring with synonyms and location parsing
  - Daily Hiring Feed (auto‑refresh)
  - One‑Tap Call, Change Status, Offer message, and Hire
  - Offer & JD modal (copy and open WhatsApp)
  - One‑Click Mass Hiring and Top‑5 suggestions
- Employee Portal
  - My Profile table UI
  - CRUD: create if missing, edit all fields except `email`, delete
- Offline Spot‑Hiring Mode (QR)
  - Employer shows QR; candidate scans and submits basic info; appears in dashboard
- Modern dark UI with reusable utility classes

## Quickstart

- Prerequisites: Node.js 18+

### Backend

```bash
cd Backend
npm install
# optional: set JWT secret for production
echo "JWT_SECRET=change-me" > .env
npm run dev
```

- Runs on `http://localhost:3000`
- Uses a safe dev fallback secret if `JWT_SECRET` is missing
  - `Backend/middleware/auth.js:8`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

- Opens at `http://localhost:5173`

## UI Overview

- Header hides `Login`/`Signup` after authentication and shows `Logout`
  - `frontend/src/App.jsx:24`
- Login and Unified Signup are styled with `card`, `input`, `button`
  - `frontend/src/pages/Login.jsx:16`
  - `frontend/src/pages/Signup.jsx:18`
- Global theme and utilities
  - `frontend/src/index.css:1`

## Employer Dashboard

- Page: `frontend/src/pages/EmployerDashboard.jsx`
- Templates loaded from backend: `Backend/routes/templateRoutes.js`
- Filters
  - Template dropdown value matches role titles (e.g., `Delivery Helper`)
  - Location and free‑text search
- Voice‑Based Hiring
  - Click `Voice Search` and say:
    - "Show delivery boys in JP Nagar"
    - "Show Driver"
    - "Filter to 10th pass only"
  - Voice status and transcript are shown in a helper card
  - Parsing and overrides call search directly
  - Lines: `41`, `52`, `67`, `80`
- Daily Feed
  - Auto‑refresh every 15s; sections for New Nearby, Actively Looking Today, Recently Applied
  - Lines: `36`, `132`
- Actions Column
  - Status pill, `Change` (modal), `Offer` (modal), `Hire` (auto‑disable if already hired)
  - Lines: `118`, `144`, `161`
- Mass Hiring
  - `Hire 5 for tomorrow` (instant)
  - `Suggest Top 5` (modal with Offer/Hire per candidate)
  - Lines: `76`, `161`

## Employee Portal (My Profile)

- Component in `frontend/src/App.jsx:88`
- Data sourced via token email
- Table view with Edit, Save, Cancel, Delete
- Create form shown if profile is missing

## Spot‑Hiring (QR)

- Page: `frontend/src/pages/SpotHire.jsx`
- Shows QR pointing to `#/spot` form and POSTs to `/api/employee/spot`

## API

Base: `http://localhost:3000/api`

- Auth
  - `POST /auth/signup` – create account (employee or employer)
  - `POST /auth/login` – returns JWT token
- Templates
  - `GET /templates` – role templates (title, salary, hours, JD)
- Employees
  - `POST /employee` – create (used by signup or create‑profile)
  - `GET /employee` – list (employer only)
  - `GET /employee/me` – get current employee profile (employee)
  - `PATCH /employee/me` – update fields except `email`
  - `DELETE /employee/me` – delete profile
  - `POST /employee/:id/status` – update candidate status/note (employer)
  - `GET /employee/search?role=Driver&location=Delhi&q=10th pass` – search
    - Case sensitive matching
  - `POST /employee/spot` – create candidate from QR form

## Voice Commands

- Show with location: "show delivery boys in JP Nagar"
- Show role only: "show driver"
- Filter query: "filter to 10th pass only"

## Notes

- Search is case‑sensitive by design
  - `Backend/routes/employeeRoutes.js:82`
- JWT secret fallback for dev; set `JWT_SECRET` in `.env` for production
- UI utility classes: `card`, `button`, `input`, `select`, `table`

## Troubleshooting

- No results after voice: check the "Heard:" text and try exact case (e.g., `Driver`, `Delivery Helper`)
- 401 errors: backend JWT secret not set; dev fallback is active but use `.env` in production
- Ensure both servers are running: `npm run dev` in `Backend` and `frontend`