# MedTrack

Initial scaffold for a Hospital Management System built with React (Vite), Express, and MySQL.

## Structure

- `package.json` Root convenience scripts for running frontend and backend separately.
- `frontend/` React + Tailwind starter with role-based routing scaffold.
- `backend/` Express API starter with JWT auth, DAL-style repositories, and core route modules.
- `database/schema.sql` Normalized MySQL schema and base seed data for roles and departments.
- `database/migrations/` Reserved for future schema changes.
- `database/seeds/` Reserved for sample/demo data.

## Run Commands

- `npm run dev:backend` from the repo root starts the Express API.
- `npm run dev:frontend` from the repo root starts the React app.
- `npm run start:backend` from the repo root starts the backend without nodemon.
- `npm run build:frontend` from the repo root builds the frontend.

## API Route Groups

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/appointments/doctor`
- `GET /api/appointments/patient`
- `POST /api/appointments`
- `GET /api/patients/me/records`
- `GET /api/patients/me/bills`
- `POST /api/prescriptions`
- `POST /api/lab-tests`
- `GET /api/lab-tests/assigned`
- `PATCH /api/lab-tests/:testId/result`
- `POST /api/pharmacy/prescriptions/:prescriptionId/dispense`
- `GET /api/inventory/medicines`
- `POST /api/billing/appointments/:appointmentId/generate`
