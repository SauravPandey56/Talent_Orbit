import { useAuth } from "../state/AuthContext.jsx";
import useTitle from "../hooks/useTitle.js";
import CandidateDashboard from "../components/applications/CandidateDashboard.jsx";
import RecruiterDashboard from "../components/recruiter/RecruiterDashboard.jsx";
import { PageHeader } from "../components/ui/index.jsx";

export default function Dashboard() {
  useTitle("Dashboard");
  const { user } = useAuth();
  if (user?.role === "candidate") return <CandidateDashboard />;
  if (user?.role === "recruiter") return <RecruiterDashboard />;
  return <div className="page py-10"><PageHeader title="Admin account" description="Platform management uses its own secured sign-in." /></div>;
}
