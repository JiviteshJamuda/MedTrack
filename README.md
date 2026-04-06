# MedTrack

Initial scaffold for a Hospital Management System built with React (Vite), Express, and MySQL.

## Structure

- `frontend/` React + Tailwind starter with role-based routing scaffold.
- `backend/` Express API starter with JWT auth, DAL-style repositories, and core route modules.
- `database/schema.sql` Normalized MySQL schema and seed data for roles and departments.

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
