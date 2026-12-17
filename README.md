# TalentOrbit — Online Job Portal SaaS (MERN)

Production-style local MERN SaaS with **Admin**, **Recruiter**, and **Job Seeker** roles.

## Folder structure
```
/frontend   React + Tailwind + Vite
/backend    Node + Express + MongoDB + JWT + Multer
```

## Prereqs
- Node.js **LTS** (20/22 recommended)
- MongoDB running locally

## Run locally

### Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Key features
- **Admin security**: separate secret-path console, short-lived admin tokens, and audit logging
- **JWT auth + bcrypt hashing**
- **Role-based access control** (admin/recruiter/candidate)
- **Jobs**: create/edit/delete, search + filters + pagination
- **Applications**: apply, recruiter review, shortlist/reject
- **Resume upload**: local PDF upload via Multer
- **Admin**: analytics, user blocking, job deactivation

## Credential rotation

Rotate the administrator password and JWT signing secret before deploying. Earlier `.env` files were tracked in git history, so old credentials and signing keys must be treated as exposed. Configure `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_JWT_SECRET`, and `ADMIN_PANEL_PATH` in the backend environment. Set `VITE_ADMIN_PANEL_PATH` to the exact same secret path for the frontend build. Keep the real path and credentials out of source control and public links.

