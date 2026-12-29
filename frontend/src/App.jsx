import { lazy, Suspense, useEffect } from "react";
import { Link, Navigate, Outlet, Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import ToasterHost from "./components/ToasterHost.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import ChatbotWidget from "./components/ChatbotWidget.jsx";
import AdminLayout from "./layouts/AdminLayout.jsx";
import AdminProtectedRoute from "./components/AdminProtectedRoute.jsx";
import { adminPaths } from "./routing/adminPaths.js";
import { OrbitLoader } from "./components/motion/MotionPrimitives.jsx";
import RouteMotion from "./components/motion/RouteMotion.jsx";
import useScrollToLocation from "./hooks/useScrollToLocation.js";
import useTitle from "./hooks/useTitle.js";

const Home = lazy(() => import("./pages/Home.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const Register = lazy(() => import("./pages/Register.jsx"));
const AdminLogin = lazy(() => import("./pages/AdminLogin.jsx"));
const Jobs = lazy(() => import("./pages/Jobs.jsx"));
const Companies = lazy(() => import("./pages/Companies.jsx"));
const JobDetails = lazy(() => import("./pages/JobDetails.jsx"));
const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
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
const AdminActivityLogs = lazy(() => import("./pages/AdminActivityLogs.jsx"));

const RECRUITER_ROLES = ["recruiter", "admin"];
const PUBLIC_PAGE = /^\/(?:$|login$|register$|companies$|jobs(?:\/|$))/;

function NotFound() {
  useTitle("Page not found");
  return (
    <div className="page py-20">
      <h1 className="text-title">Page not found</h1>
      <p className="mt-2 max-w-md text-ink-2">The link may be old, or the job may have been taken down.</p>
      <Link to="/jobs" className="btn btn-primary mt-6">Find jobs</Link>
    </div>
  );
}

function PageFallback() {
  return <div className="grid min-h-[60vh] place-items-center text-accent"><OrbitLoader label="Loading page" size={28} /></div>;
}

export default function App() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const isAdmin = Boolean(adminPaths.base && (location.pathname === adminPaths.base || location.pathname.startsWith(`${adminPaths.base}/`)));

  useScrollToLocation();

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
    <div className="flex min-h-screen flex-col">
      {!isAdmin && <Navbar />}
      <ToasterHost />
      {!isAdmin && location.pathname !== "/" && <ChatbotWidget />}
      <main id="main-content" className="flex-1 outline-none" tabIndex={-1}>
          <Suspense fallback={<PageFallback />}>
            <RouteMotion routeKey={location.pathname} navigationType={navigationType}>
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              {adminPaths.login && <Route path={adminPaths.login} element={<AdminLogin />} />}
              <Route path="/register" element={<Register />} />
              <Route path="/companies" element={<Companies />} />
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
                    <Outlet />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/profile" replace />} />
                <Route path="applications" element={<CandidateApplications />} />
                <Route path="saved-jobs" element={<CandidateSavedJobs />} />
                <Route path="notifications" element={<CandidateNotifications />} />
              </Route>

              <Route
                path="/recruiter/jobs"
                element={
                  <ProtectedRoute roles={RECRUITER_ROLES}>
                    <RecruiterJobs />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/recruiter/jobs/new"
                element={
                  <ProtectedRoute roles={RECRUITER_ROLES}>
                    <RecruiterJobForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/recruiter/jobs/:id/edit"
                element={
                  <ProtectedRoute roles={RECRUITER_ROLES}>
                    <RecruiterJobForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/recruiter/jobs/:jobId/applicants"
                element={
                  <ProtectedRoute roles={RECRUITER_ROLES}>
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
                <Route path="activity-logs" element={<AdminActivityLogs />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>}

              <Route path="*" element={<NotFound />} />
            </Routes>
            </RouteMotion>
          </Suspense>
      </main>
      {PUBLIC_PAGE.test(location.pathname) && <Footer />}
    </div>
    </MotionConfig>
  );
}

