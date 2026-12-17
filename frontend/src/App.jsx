import { lazy, Suspense, useEffect, useRef } from "react";
import { Routes, Route, Navigate, useLocation, useNavigationType } from "react-router-dom";
import { LayoutGroup, MotionConfig } from "framer-motion";
import Navbar from "./components/Navbar.jsx";
import ToasterHost from "./components/ToasterHost.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import ChatbotWidget from "./components/ChatbotWidget.jsx";
import CandidateLayout from "./layouts/CandidateLayout.jsx";
import AdminLayout from "./layouts/AdminLayout.jsx";
import MinimalBackground from "./components/MinimalBackground.jsx";
import AdminProtectedRoute from "./components/AdminProtectedRoute.jsx";
import { adminPaths } from "./routing/adminPaths.js";
import { OrbitLoader } from "./components/motion/MotionPrimitives.jsx";
import RouteMotion from "./components/motion/RouteMotion.jsx";

const Home = lazy(() => import("./pages/Home.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const Register = lazy(() => import("./pages/Register.jsx"));
const AdminLogin = lazy(() => import("./pages/AdminLogin.jsx"));
const Jobs = lazy(() => import("./pages/Jobs.jsx"));
const JobDetails = lazy(() => import("./pages/JobDetails.jsx"));
const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
const CandidateProfile = lazy(() => import("./pages/CandidateProfile.jsx"));
const Profile = lazy(() => import("./pages/Profile.jsx"));
const CandidateApplications = lazy(() => import("./pages/CandidateApplications.jsx"));
const CandidateSavedJobs = lazy(() => import("./pages/CandidateSavedJobs.jsx"));
const CandidateNotifications = lazy(() => import("./pages/CandidateNotifications.jsx"));
const RecruiterJobs = lazy(() => import("./pages/RecruiterJobs.jsx"));
const RecruiterJobForm = lazy(() => import("./pages/RecruiterJobForm.jsx"));
const RecruiterApplicants = lazy(() => import("./pages/RecruiterApplicants.jsx"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard.jsx"));
const AdminUsers = lazy(() => import("./pages/AdminUsers.jsx"));
const AdminJobs = lazy(() => import("./pages/AdminJobs.jsx"));
const AdminRecruiters = lazy(() => import("./pages/AdminRecruiters.jsx"));
const AdminApplications = lazy(() => import("./pages/AdminApplications.jsx"));
const AdminFeedback = lazy(() => import("./pages/AdminFeedback.jsx"));
const AdminReports = lazy(() => import("./pages/AdminReports.jsx"));
const AdminAnalyticsPage = lazy(() => import("./pages/AdminAnalyticsPage.jsx"));
const AdminModeration = lazy(() => import("./pages/AdminModeration.jsx"));
const AdminSettings = lazy(() => import("./pages/AdminSettings.jsx"));
const AdminCompanies = lazy(() => import("./pages/AdminCompanies.jsx"));
const AdminNotifications = lazy(() => import("./pages/AdminNotifications.jsx"));
const AdminActivityLogs = lazy(() => import("./pages/AdminActivityLogs.jsx"));

function NotFound() {
  return <div className="mx-auto max-w-xl px-4 py-24 text-center"><h1 className="text-3xl font-bold text-slate-900">Page not found</h1><p className="mt-3 text-slate-600">That link may have moved. Browse open roles to get back on track.</p><a href="/jobs" className="btn-primary mx-auto mt-6 max-w-xs">Browse jobs</a></div>;
}

function PageFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center px-4">
      <div className="grid justify-items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--card-bg)] px-10 py-8 text-sm font-medium text-[var(--text-muted)] shadow-card"><OrbitLoader label="Loading page" />Loading…</div>
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const isAdmin = Boolean(adminPaths.base && (location.pathname === adminPaths.base || location.pathname.startsWith(`${adminPaths.base}/`)));

  useEffect(() => {
    if (!isAdmin) return undefined;
    const existing = document.querySelector('meta[name="robots"]');
    const meta = existing || document.createElement("meta");
    const previous = existing?.content;
    meta.name = "robots";
    meta.content = "noindex, nofollow, noarchive";
    if (!existing) document.head.appendChild(meta);
    return () => { if (existing) meta.content = previous || ""; else meta.remove(); };
  }, [isAdmin]);

  return (
    <MotionConfig reducedMotion="user">
    <div className="app-shell-bg min-h-screen">
      <MinimalBackground>
        {!isAdmin && <Navbar />}
        <ToasterHost />
        {!isAdmin && location.pathname !== "/" && <ChatbotWidget />}
        <main id="main-content" className="outline-none" tabIndex={-1}>
          <Suspense fallback={<PageFallback />}>
            <LayoutGroup id="talent-orbit-route">
            <RouteMotion routeKey={location.pathname} navigationType={navigationType}>
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              {adminPaths.login && <Route path={adminPaths.login} element={<AdminLogin />} />}
              <Route path="/register" element={<Register />} />
              <Route path="/jobs" element={<Jobs />} />
              <Route path="/jobs/:id" element={<JobDetails />} />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/candidate"
                element={
                  <ProtectedRoute roles={["candidate"]}>
                    <CandidateLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<CandidateProfile />} />
                <Route path="applications" element={<CandidateApplications />} />
                <Route path="saved-jobs" element={<CandidateSavedJobs />} />
                <Route path="notifications" element={<CandidateNotifications />} />
              </Route>

              <Route
                path="/recruiter/jobs"
                element={
                  <ProtectedRoute roles={["recruiter", "admin"]}>
                    <RecruiterJobs />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/recruiter/jobs/new"
                element={
                  <ProtectedRoute roles={["recruiter", "admin"]}>
                    <RecruiterJobForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/recruiter/jobs/:id/edit"
                element={
                  <ProtectedRoute roles={["recruiter", "admin"]}>
                    <RecruiterJobForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/recruiter/jobs/:jobId/applicants"
                element={
                  <ProtectedRoute roles={["recruiter", "admin"]}>
                    <RecruiterApplicants />
                  </ProtectedRoute>
                }
              />

              {adminPaths.base && <Route path={adminPaths.base} element={<AdminProtectedRoute loginPath={adminPaths.login}><AdminLayout /></AdminProtectedRoute>}>
                <Route index element={<AdminDashboard />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="recruiters" element={<AdminRecruiters />} />
                <Route path="companies" element={<AdminCompanies />} />
                <Route path="jobs" element={<AdminJobs />} />
                <Route path="applications" element={<AdminApplications />} />
                <Route path="moderation" element={<AdminModeration />} />
                <Route path="feedback" element={<AdminFeedback />} />
                <Route path="reports" element={<AdminReports />} />
                <Route path="analytics" element={<AdminAnalyticsPage />} />
                <Route path="notifications" element={<AdminNotifications />} />
                <Route path="activity-logs" element={<AdminActivityLogs />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>}

              <Route path="*" element={<NotFound />} />
            </Routes>
            </RouteMotion>
            </LayoutGroup>
          </Suspense>
        </main>
      </MinimalBackground>
    </div>
    </MotionConfig>
  );
}

