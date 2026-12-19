# 🚀 TalentOrbit — Job Portal SaaS

<p align="center">
  <strong>A production-oriented full-stack Job Portal SaaS built with the MERN stack.</strong>
</p>

<p align="center">
  TalentOrbit connects Candidates, Recruiters, and Administrators through secure, role-based recruitment workflows.
</p>

<p align="center">
  <a href="#-overview">Overview</a> •
  <a href="#-features">Features</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-installation">Installation</a> •
  <a href="#-roadmap">Roadmap</a>
</p>

<p align="center">

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge\&logo=react\&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge\&logo=node.js\&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-API-000000?style=for-the-badge\&logo=express\&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge\&logo=mongodb\&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-Styling-06B6D4?style=for-the-badge\&logo=tailwindcss\&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Authentication-000000?style=for-the-badge\&logo=jsonwebtokens\&logoColor=white)

</p>

---

# 📌 Overview

**TalentOrbit** is a full-stack **Job Portal SaaS platform** designed to simulate a real-world recruitment ecosystem.

The platform connects job seekers and recruiters while providing administrators with centralized control over the entire system.

TalentOrbit provides dedicated experiences for three primary roles:

| Role                  | Responsibility                                                            |
| --------------------- | ------------------------------------------------------------------------- |
| 👤 **Candidate**      | Discover jobs, manage profiles, upload resumes, save jobs, and apply      |
| 🏢 **Recruiter**      | Create job postings, manage applicants, and control recruitment workflows |
| 🛡️ **Administrator** | Manage users, jobs, companies, applications, moderation, and analytics    |

The platform goes beyond basic CRUD functionality by implementing complete recruitment workflows including:

* 🔐 Authentication & authorization
* 👥 Role-Based Access Control
* 🔎 Job discovery and search
* 📄 Job applications
* 📑 Resume uploads
* 📌 Saved jobs
* 🏢 Recruiter management
* 🛡️ Admin moderation
* 📊 Analytics dashboards
* 🔔 Notifications
* 📝 Activity tracking
* 🤖 AI-powered chat
* 📈 Data visualization
* 🔒 Secure API access

The project focuses on **scalability, maintainability, security, modularity, and separation of concerns**.

---

# 🎯 Project Objectives

TalentOrbit was built to gain practical experience in designing and developing a production-oriented full-stack application.

### Core Engineering Objectives

* Build a complete MERN-stack application
* Design RESTful APIs
* Implement authentication and authorization
* Implement Role-Based Access Control (RBAC)
* Design MongoDB schemas and relationships
* Build reusable React components
* Implement secure file uploads
* Develop role-specific dashboards
* Implement data visualization
* Integrate third-party AI services
* Apply application-level security
* Design maintainable backend architecture
* Build real-world recruitment workflows

---

# ✨ Features

## 🔐 Authentication & Authorization

TalentOrbit implements authentication and authorization across the entire application.

### Authentication

* User registration
* User login
* JWT-based authentication
* Password hashing using bcrypt
* Secure cookie handling
* Session-aware frontend
* Logout functionality

### Authorization

* Role-Based Access Control
* Protected frontend routes
* Protected backend APIs
* Candidate permissions
* Recruiter permissions
* Administrator permissions
* Resource-level authorization

### Authorization Flow

```text
                    ┌──────────────────┐
                    │      User        │
                    └────────┬─────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │ Authentication   │
                    │      (JWT)       │
                    └────────┬─────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │ Role Validation  │
                    └────────┬─────────┘
                             │
             ┌───────────────┼───────────────┐
             ▼               ▼               ▼
        👤 Candidate     🏢 Recruiter    🛡️ Admin
```

---

# 👤 Candidate Portal

Candidates can manage their complete job-search lifecycle.

## 🔎 Job Discovery

* Browse available jobs
* Search jobs
* Filter jobs
* Paginate job results
* View detailed job information
* View company information
* Explore job requirements
* View employment details

## 📄 Applications

* Apply for jobs
* Upload resumes
* Track submitted applications
* View application status
* View application history
* Monitor recruitment progress

## 📌 Saved Jobs

* Save jobs
* Remove saved jobs
* View saved jobs
* Quickly revisit interesting opportunities

## 👤 Candidate Profile

* Manage personal information
* Update professional information
* Manage profile details
* Upload resume
* Maintain job-search information

## 📊 Candidate Dashboard

Candidates can monitor:

* Total applications
* Application statuses
* Saved jobs
* Profile information
* Notifications
* Job discovery activity

---

# 🏢 Recruiter Portal

Recruiters can manage their complete hiring workflow.

## 💼 Job Management

* Create job postings
* Edit job postings
* Delete job postings
* View posted jobs
* Manage job information
* Control job availability
* Manage job requirements

## 👥 Applicant Management

Recruiters can:

* View applicants
* Review applications
* View candidate profiles
* Review resumes
* Shortlist candidates
* Reject applications
* Update application status
* Track recruitment activity

## 📊 Recruiter Dashboard

Recruiters can monitor:

* Total posted jobs
* Active jobs
* Total applicants
* Applications
* Candidate activity
* Recruitment workflow

---

# 🛡️ Administrator Portal

The administrator dashboard provides centralized control over the platform.

## 👥 User Management

* View users
* Manage users
* Block users
* Manage candidates
* Manage recruiters
* Monitor user activity

## 💼 Job Moderation

* View jobs
* Manage jobs
* Deactivate jobs
* Moderate job postings
* Monitor platform job activity

## 🏢 Company Management

* Manage companies
* Review company information
* Monitor company activity

## 📄 Application Management

* Monitor applications
* Review application records
* Track platform activity
* Manage application-related data

## 📊 Analytics

The admin dashboard provides platform-level insights such as:

* User statistics
* Job statistics
* Application statistics
* Recruitment activity
* Platform activity
* Data visualization

## 🛠️ Moderation

* User blocking
* Job deactivation
* Feedback management
* Platform moderation
* Activity monitoring

## ⚙️ Administration

* Notifications
* Activity logs
* Reports
* Administrative settings

---

# 🤖 AI-Powered Chat

TalentOrbit includes a dedicated **Gemini-powered AI Chat module**.

The AI module provides a conversational interface integrated into the application.

### AI Features

* 🤖 AI-powered conversational interface
* 💬 Interactive chat experience
* 🧠 Gemini-powered responses
* 🔌 Dedicated AI service layer
* ⚡ Frontend-to-AI integration
* 🔐 Environment-based API configuration

### AI Architecture

```text
┌──────────────┐
│     User     │
└──────┬───────┘
       │
       ▼
┌────────────────────┐
│    AI Chat UI      │
│      React         │
└────────┬───────────┘
         │
         ▼
┌────────────────────┐
│   AI Chat Service  │
└────────┬───────────┘
         │
         ▼
┌────────────────────┐
│    Gemini API      │
└────────┬───────────┘
         │
         ▼
┌────────────────────┐
│    AI Response     │
└────────┬───────────┘
         │
         ▼
      👤 User
```

---

# 🔄 Core Application Workflows

## Candidate → Recruiter Workflow

```text
Candidate
    │
    ▼
Browse Jobs
    │
    ▼
Search / Filter
    │
    ▼
View Job Details
    │
    ▼
Apply for Job
    │
    ▼
Upload Resume
    │
    ▼
Application Submitted
    │
    ▼
Recruiter Reviews Application
    │
    ├─────────────────┐
    ▼                 ▼
Shortlisted        Rejected
    │
    ▼
Recruitment Process
```

## Recruiter Job Workflow

```text
Recruiter
    │
    ▼
Create Job
    │
    ▼
Publish Job
    │
    ▼
Receive Applications
    │
    ▼
Review Candidates
    │
    ├───────────────┐
    ▼               ▼
Shortlist        Reject
    │
    ▼
Continue Hiring
```

## Admin Moderation Workflow

```text
Platform Activity
       │
       ▼
   Admin Panel
       │
       ├───────────────┬───────────────┐
       ▼               ▼               ▼
    Users             Jobs        Applications
       │               │               │
       ▼               ▼               ▼
   Manage          Moderate         Monitor
       │               │               │
       └───────────────┴───────────────┘
                       │
                       ▼
                 Platform Control
```

---

# 🏗️ Architecture

TalentOrbit follows a layered full-stack architecture.

```text
┌─────────────────────────────────────────────┐
│                  Frontend                   │
│                                             │
│        React + Tailwind CSS + UI            │
└──────────────────────┬──────────────────────┘
                       │
                       │ HTTP / REST API
                       ▼
┌─────────────────────────────────────────────┐
│                  Backend                    │
│                                             │
│       Node.js + Express.js + Middleware     │
└──────────────────────┬──────────────────────┘
                       │
              ┌────────┴────────┐
              │                 │
              ▼                 ▼
       ┌─────────────┐   ┌─────────────┐
       │   MongoDB   │   │ External API │
       │   Database  │   │ Gemini / etc.│
       └─────────────┘   └─────────────┘
```

### Architectural Principles

* Separation of concerns
* Modular backend structure
* Reusable frontend components
* RESTful API architecture
* Middleware-based authorization
* Centralized error handling
* Environment-based configuration
* Secure API communication
* Role-Based Access Control

---

# 🧰 Tech Stack

## Frontend

| Technology        | Purpose                   |
| ----------------- | ------------------------- |
| **React 19**      | Frontend UI               |
| **Tailwind CSS**  | Styling and responsive UI |
| **React Router**  | Client-side routing       |
| **Axios / Fetch** | API communication         |

## Backend

| Technology     | Purpose             |
| -------------- | ------------------- |
| **Node.js**    | Runtime environment |
| **Express.js** | Backend framework   |
| **JWT**        | Authentication      |
| **bcrypt**     | Password hashing    |
| **Multer**     | File uploads        |

## Database

| Technology   | Purpose          |
| ------------ | ---------------- |
| **MongoDB**  | Primary database |
| **Mongoose** | MongoDB ODM      |

## AI

| Technology        | Purpose                              |
| ----------------- | ------------------------------------ |
| **Google Gemini** | AI-powered conversational experience |

## Development

* Git
* GitHub
* REST APIs
* Environment variables
* ESLint
* npm

---

# 🔒 Security

Security is an important part of the application architecture.

TalentOrbit implements:

* JWT authentication
* Password hashing
* Protected API routes
* Role-based authorization
* Secure cookie handling
* Environment-based secrets
* Input validation
* Access control
* Protected resources
* Server-side authorization
* Separate secret-path admin console with short-lived admin tokens
* Admin audit logging

Sensitive credentials and API keys are intentionally excluded from the repository.

---

# 📁 Project Structure

```text
TalentOrbit/
│
├── client/
│   │
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── context/
│   │   ├── routes/
│   │   └── utils/
│   │
│   ├── public/
│   └── package.json
│
├── server/
│   │
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── services/
│   ├── utils/
│   ├── config/
│   └── package.json
│
├── screenshots/
│
├── .gitignore
├── README.md
└── package.json
```

> The exact structure may vary depending on the current implementation.

---

# 🔌 API Overview

The backend exposes RESTful endpoints organized around the major platform resources.

## Authentication

```text
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me
```

## Jobs

```text
GET    /api/jobs
GET    /api/jobs/:id
POST   /api/jobs
PUT    /api/jobs/:id
DELETE /api/jobs/:id
```

## Applications

```text
POST   /api/applications
GET    /api/applications
GET    /api/applications/:id
PUT    /api/applications/:id
```

## Users

```text
GET    /api/users
GET    /api/users/:id
PUT    /api/users/:id
DELETE /api/users/:id
```

> Update these endpoints to match the exact routes implemented in the backend.

---

# ⚙️ Installation

## 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL

cd TalentOrbit
```

## 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

## 3. Install Backend Dependencies

```bash
cd ../backend
npm install
```

---

# 🔐 Environment Variables

Create a `.env` file inside the backend directory.

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

GEMINI_API_KEY=your_gemini_api_key

CLIENT_URL=http://localhost:5173

ADMIN_USERNAME=your_admin_username
ADMIN_PASSWORD=your_admin_password
ADMIN_JWT_SECRET=your_admin_jwt_secret
ADMIN_PANEL_PATH=your_secret_admin_path
ADMIN_COOKIE_SAME_SITE=strict
```

`ADMIN_PANEL_PATH` is the only route setting. Vite reads it from `backend/.env` for local builds. When frontend and backend build in separate deployment services, provide that same `ADMIN_PANEL_PATH` value to the frontend build environment. The admin username, password and JWT signing secret stay in the backend environment. Admin APIs still require a server-verified admin session.

> Never commit `.env` files or expose private credentials.

## Credential rotation

Rotate the administrator password and JWT signing secret before deploying. Earlier `.env` files were tracked in git history, so old credentials and signing keys must be treated as exposed. Keep the real admin path and credentials out of source control and public links.

---

# ▶️ Running the Application

## Start Backend

```bash
cd server
npm run dev
```

## Start Frontend

Open another terminal:

```bash
cd client
npm run dev
```

The application will be available through the development URL displayed by the frontend development server.

---

# 🧪 Development Workflow

A typical development workflow looks like:

```text
Feature Idea
     │
     ▼
Design / Planning
     │
     ▼
Frontend Implementation
     │
     ▼
REST API Development
     │
     ▼
Database Integration
     │
     ▼
Authentication / Authorization
     │
     ▼
Testing
     │
     ▼
Integration
     │
     ▼
Deployment
```

---



# 📈 Engineering Highlights

TalentOrbit demonstrates practical implementation of several full-stack engineering concepts.

## Frontend Engineering

* Component-based architecture
* Reusable UI components
* Protected routes
* Role-specific interfaces
* Responsive dashboards
* API-driven UI

## Backend Engineering

* REST API architecture
* Controller-service separation
* Middleware
* Authentication middleware
* Authorization middleware
* Error handling
* File upload handling

## Database Engineering

* MongoDB schema design
* Mongoose models
* Data relationships
* Query filtering
* Pagination
* Aggregation-based analytics

## Security Engineering

* JWT authentication
* Password hashing
* Role-based authorization
* Protected resources
* Secure configuration

## Third-Party Integration

* Gemini AI integration
* File upload integration
* Frontend/backend communication
* External service configuration

---

# 🗺️ Roadmap

Potential future improvements include:

* [ ] Advanced job recommendation system
* [ ] AI-powered resume analysis
* [ ] AI interview preparation
* [ ] Automated candidate ranking
* [ ] Real-time notifications
* [ ] Email notifications
* [ ] Recruiter-candidate messaging
* [ ] Resume builder
* [ ] Interview scheduling
* [ ] Advanced analytics



---

# 🚀 Future Vision

The long-term goal of TalentOrbit is to evolve from a traditional job portal into an intelligent **AI-assisted recruitment platform**.

Potential future capabilities include:

```text
                  TalentOrbit
                      │
       ┌──────────────┼──────────────┐
       ▼              ▼              ▼
   Candidates      Recruiters      Admins
       │              │              │
       ▼              ▼              ▼
  Job Discovery   Hiring Tools    Platform Control
       │              │              │
       └──────────────┼──────────────┘
                      ▼
                AI Intelligence
                      │
          ┌───────────┼───────────┐
          ▼           ▼           ▼
       Matching    Analysis    Automation
```

---

# 🤝 Contributing

Contributions are welcome.

### 1. Fork the repository

### 2. Create a feature branch

```bash
git checkout -b feature/your-feature
```

### 3. Commit your changes

```bash
git commit -m "feat: add your feature"
```

### 4. Push the branch

```bash
git push origin feature/your-feature
```

### 5. Open a Pull Request

---

# 📄 License

This project is currently intended for educational, portfolio, and development purposes.

Add an appropriate open-source license if the project is released publicly under a specific license.

---

# 👨‍💻 Author

<p align="center">
  <strong>Saurav Pandey</strong><br>
  Full-Stack Developer • 
</p>

<p align="center">
  <a href="https://www.linkedin.com/in/sauravpandey56" target="_blank">
    <img src="https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="Connect on LinkedIn">
  </a>
</p>
<p align="center">
  Building full-stack applications with a focus on scalable architecture, clean code, and real-world engineering practices.
</p>

---

<p align="center">
  <strong>⭐ If you find TalentOrbit interesting, consider starring the repository!</strong>
</p>

<p align="center">
  Built with ❤️ using the MERN Stack
</p>
