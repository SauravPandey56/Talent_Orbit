# 🚀 TalentOrbit — Job Portal SaaS

<p align="center">
  A production-oriented full-stack job portal connecting Candidates, Recruiters, and Administrators through role-based workflows.
</p>

<p align="center">

  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React" />

  <img src="https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />

  <img src="https://img.shields.io/badge/Express.js-API-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express" />

  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />

  <img src="https://img.shields.io/badge/Tailwind_CSS-Styling-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />

  <img src="https://img.shields.io/badge/JWT-Authentication-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT" />

</p>

---

# 📌 Overview

**TalentOrbit** is a full-stack **Job Portal SaaS application** built using the MERN stack.

The platform is designed around three primary roles:

- 👤 **Candidate**
- 🏢 **Recruiter**
- 🛡️ **Administrator**

Instead of being limited to basic CRUD operations, the project implements complete real-world workflows including:

- Authentication
- Role-based authorization
- Job discovery
- Job search and filtering
- Job applications
- Resume uploads
- Saved jobs
- Recruiter job management
- Applicant management
- Admin moderation
- Analytics
- Notifications
- Activity tracking
- AI-powered chat

The goal is to simulate the architecture and workflows of a modern recruitment platform.

---

# 🎯 Project Goals

The main goal of TalentOrbit is to build a **production-oriented full-stack application** while gaining practical experience in:

- Frontend engineering
- Backend development
- REST API design
- Database modeling
- Authentication
- Authorization
- File handling
- Security
- Role-based systems
- Dashboard development
- Data visualization
- AI integration
- Real-world application architecture

---

# ✨ Key Features

## 🔐 Authentication & Authorization

- User registration
- User login
- JWT-based authentication
- Password hashing using bcrypt
- Role-based access control
- Protected routes
- Protected API endpoints
- Candidate permissions
- Recruiter permissions
- Admin permissions
- Secure cookie handling

---

# 👤 Candidate Features

Candidates can use TalentOrbit to discover opportunities and manage their entire job-search workflow.

### Job Discovery

- Browse available jobs
- Search jobs
- Filter jobs
- Pagination
- View detailed job information
- View company information

### Applications

- Apply for jobs
- Upload resume
- Track applications
- View application status
- Manage application history

### Saved Jobs

- Save jobs
- Remove saved jobs
- View saved jobs

### Profile

- Manage candidate profile
- Update personal information
- Manage professional information
- Upload resume

### Dashboard

Candidate dashboard provides access to:

- Applications
- Saved jobs
- Profile
- Notifications
- Job discovery

---

# 🏢 Recruiter Features

Recruiters can manage their complete hiring workflow.

### Job Management

- Create job postings
- Edit job postings
- Delete job postings
- View posted jobs
- Manage job details
- Control job availability

### Applicant Management

- View applicants
- Review applications
- View candidate information
- Review resumes
- Shortlist candidates
- Reject candidates
- Manage application status

### Recruiter Dashboard

Recruiters can manage:

- Jobs
- Applicants
- Applications
- Recruitment workflow
- Hiring activity

---

# 🛡️ Admin Features

The Admin dashboard provides centralized control over the platform.

### User Management

- View users
- Manage users
- Block users
- Manage recruiters
- Manage candidates

### Job Management

- View jobs
- Manage jobs
- Deactivate jobs
- Moderate job postings

### Company Management

- Manage companies
- Review company information

### Application Management

- Monitor applications
- Manage application records
- Review platform activity

### Analytics

- Dashboard statistics
- User analytics
- Job analytics
- Application analytics
- Recruitment insights
- Data visualization

### Moderation

- User blocking
- Job deactivation
- Feedback management
- Platform moderation

### Administration

- Notifications
- Activity logs
- Reports
- Admin settings

---

# 📄 Resume Management

Candidates can upload resumes as part of the application workflow.

The backend handles file uploads using **Multer**.

```text
Candidate
     │
     ▼
Resume Upload
     │
     ▼
   Multer
     │
     ▼
Backend Storage
     │
     ▼
Application Workflow
