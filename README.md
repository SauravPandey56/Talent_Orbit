# 🚀 TalentOrbit — Job Portal SaaS

> A production-style **MERN Job Portal SaaS** designed for Candidates, Recruiters, and Administrators.

TalentOrbit provides a complete platform for discovering jobs, managing applications, recruiting candidates, and administering the overall system through role-based dashboards.

---

## ✨ Overview

TalentOrbit is a full-stack job portal built with the **MERN stack**.

The application supports three primary user roles:

- 👤 **Candidate** — discover jobs, apply, save jobs, manage profile and applications
- 🏢 **Recruiter** — create and manage job postings, review applicants, and manage hiring workflows
- 🛡️ **Admin** — manage users, recruiters, jobs, applications, reports, analytics, moderation, and system settings

The project focuses on building a complete real-world workflow rather than a simple CRUD application.

---

## 🛠️ Tech Stack

### Frontend

- React 19
- Vite
- React Router
- Axios
- Tailwind CSS
- Lucide React
- React Hot Toast
- Recharts

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs
- Multer
- Zod
- express-validator
- Helmet
- express-rate-limit
- cookie-parser
- Morgan

### Development

- Git
- GitHub
- npm
- Nodemon

---

# 🌟 Key Features

## 🔐 Authentication & Authorization

- User registration and login
- JWT-based authentication
- Secure password hashing with bcrypt
- Role-based access control
- Protected routes
- Candidate, Recruiter, and Admin permissions

---

## 👤 Candidate Features

- Candidate registration and login
- Candidate profile management
- Browse available jobs
- Search jobs
- Filter jobs
- Job pagination
- View detailed job information
- Apply for jobs
- Upload resume
- Track applications
- Save jobs
- View saved jobs
- Notifications
- Candidate dashboard

---

## 🏢 Recruiter Features

- Recruiter authentication
- Recruiter dashboard
- Create job postings
- Edit job postings
- Delete job postings
- Manage recruiter jobs
- View applicants
- Review candidate applications
- Shortlist candidates
- Reject applications
- Manage recruitment workflow

---

## 🛡️ Admin Features

- Admin authentication
- Admin dashboard
- User management
- Recruiter management
- Company management
- Job management
- Application management
- User blocking
- Job deactivation
- Moderation
- Feedback management
- Reports
- Analytics
- Notifications
- Activity logs
- Admin settings

---

## 📄 Resume Management

Candidates can upload their resumes during the application workflow.

Resume handling is implemented using:

```text
Multer
↓
PDF Upload
↓
Backend Storage
