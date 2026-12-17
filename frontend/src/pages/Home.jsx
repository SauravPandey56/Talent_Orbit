import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, MapPin, Monitor, PenTool, Layout, Database, TrendingUp, Megaphone, Banknote, Users, ArrowRight, CheckCircle, Smartphone, Globe, Code } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../utils/api.js";
import { useAuth } from "../state/AuthContext.jsx";
import Footer from "../components/Footer.jsx";
import { MaskRise, MarkerHighlight, RotatingWord } from "../components/motion/MotionPrimitives.jsx";

const CATEGORIES = [
  { name: "Engineering", icon: Monitor }, { name: "Design", icon: PenTool },
  { name: "Product", icon: Layout }, { name: "Data", icon: Database },
  { name: "Sales", icon: TrendingUp }, { name: "Marketing", icon: Megaphone },
  { name: "Finance", icon: Banknote }, { name: "Human Resources", icon: Users },
];

// Removed GLOBAL_COMPANIES, LARGE_COMPANY_LIST, TRUSTED_COMPANIES

function formatSalary(job) {
  if (!job?.salaryMax && !job?.salaryMin) return "Competitive Salary";
  const min = Number(job.salaryMin) || 0;
  const max = Number(job.salaryMax) || 0;
  if (min && max) return `₹${(min / 1000).toFixed(0)}k – ₹${(max / 1000).toFixed(0)}k`;
  if (max) return `Up to ₹${(max / 1000).toFixed(0)}k`;
  return "Competitive";
}

export default function Home() {
  const { isAuthed, user } = useAuth();
  const nav = useNavigate();
  
  // Data
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [jobFilter, setJobFilter] = useState("All");
  
  // Form states
  const [heroQuery, setHeroQuery] = useState("");
  const [heroLocation, setHeroLocation] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/jobs", { params: { limit: 12, page: 1 } });
        setFeaturedJobs(res.data.items || []);
      } catch {
        /* silent catch */
      }
    };
    load();
  }, []);

  const submitHeroSearch = (e) => {
    e.preventDefault();
    const q = heroQuery.trim();
    const loc = heroLocation.trim();
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (loc) params.set("location", loc);
    nav(params.toString() ? `/jobs?${params.toString()}` : "/jobs");
  };

  const submitFeedback = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    try {
      await api.post("/feedback", {
        name: fd.get("name"),
        email: fd.get("email"),
        message: fd.get("message")
      });
      toast.success("Message sent successfully. We'll be in touch!");
      e.currentTarget.reset();
    } catch(err) {
      toast.error(err?.response?.data?.message || "Failed to send message");
    }
  };

  const displayedJobs = useMemo(() => {
    let jobs = featuredJobs;
    if(jobFilter === "Remote") jobs = jobs.filter(j => (j.location || "").toLowerCase().includes("remote"));
    if(jobFilter === "Full-time") jobs = jobs.filter(j => (j.jobType || "").toLowerCase().includes("full-time"));
    return jobs.slice(0, 6);
  }, [featuredJobs, jobFilter]);

  return (
    <div className="min-h-screen selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-transparent pt-16 pb-24 lg:pt-28 lg:pb-32 border-b border-slate-200">

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left side */}
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-sm font-semibold mb-6 border border-indigo-100">
                <Globe className="h-4 w-4" /> <MarkerHighlight>The #1 Platform for Top Talent</MarkerHighlight>
              </span>
              <h1 className="hero-heading text-5xl lg:text-6xl font-bold text-[var(--text-main)] tracking-tight leading-[1.1] mb-6">
                <MaskRise>Find Your <span className="text-[var(--color-emerald)]"><RotatingWord words={["Next Role", "Career Path", "New Job"]} /></span></MaskRise>
              </h1>
              <p className="text-lg text-[var(--text-muted)] mb-10 leading-relaxed font-medium">
                Search open roles, apply with your profile, and track each application from your dashboard.
              </p>

              <form onSubmit={submitHeroSearch} className="bg-[var(--card-bg)] p-3 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-[var(--border-subtle)] flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 flex items-center">
                   <Search className="absolute left-4 h-5 w-5 text-slate-400" />
                   <input 
                     type="text" 
                     className="w-full bg-transparent pl-12 pr-4 py-3 outline-none text-[var(--text-main)] placeholder:text-slate-400 font-medium" 
                     placeholder="Job title, skill, or keyword"
                     value={heroQuery}
                     onChange={(e) => setHeroQuery(e.target.value)}
                   />
                </div>
                <div className="hidden sm:block w-px bg-slate-200 my-2"></div>
                <div className="relative flex-1 flex items-center">
                   <MapPin className="absolute left-4 h-5 w-5 text-slate-400" />
                   <input 
                     type="text" 
                     className="w-full bg-transparent pl-12 pr-4 py-3 outline-none text-[var(--text-main)] placeholder:text-slate-400 font-medium" 
                     placeholder="City, state, or Remote"
                     value={heroLocation}
                     onChange={(e) => setHeroLocation(e.target.value)}
                   />
                </div>
                <button type="submit" className="bg-indigo-600 text-white rounded-xl px-8 py-3 font-semibold hover:bg-indigo-700 transition-colors shadow-sm">
                   Search
                </button>
              </form>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                 <span className="text-sm font-semibold text-[var(--text-muted)]">Popular Searches:</span>
                 {["Software Engineer", "Frontend Developer", "Data Analyst", "UI Designer"].map(tag => (
                    <button key={tag} onClick={() => nav(`/jobs?q=${encodeURIComponent(tag)}`)} className="px-4 py-1.5 rounded-full bg-[var(--card-bg)] border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-main)] hover:border-indigo-500 hover:text-indigo-600 transition-colors shadow-sm">
                       {tag}
                    </button>
                 ))}
              </div>
            </div>

            <div className="hidden lg:block max-w-sm border-l border-[var(--border-subtle)] pl-8">
              <h2 className="text-xl font-semibold text-[var(--text-main)]">For candidates and hiring teams</h2>
              <p className="mt-3 leading-relaxed text-[var(--text-muted)]">Search current openings, apply with your profile, and follow each application from your dashboard.</p>
              <Link to="/register" className="mt-5 inline-flex font-semibold text-[var(--color-emerald)] hover:underline">Create an account <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST SECTION REMOVED */}

      {/* 3. HOW IT WORKS */}
      <section className="py-24 bg-transparent border-t border-[var(--border-subtle)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
           <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl font-extrabold text-[var(--text-main)] sm:text-4xl">How TalentOrbit Works</h2>
              <p className="mt-4 text-lg text-[var(--text-muted)]">Three simple steps to connect with your next big opportunity.</p>
           </div>
           <div className="grid items-stretch gap-6 md:grid-cols-3">
              {[
                { title: "Create your account", desc: "Sign up as a candidate or recruiter and complete your profile with a resume.", icon: Code },
                { title: "Find jobs", desc: "Search by role, location and skills, and filter by salary and experience.", icon: Smartphone },
                { title: "Apply and track", desc: "Apply with your resume and follow the status of every application in your dashboard.", icon: CheckCircle }
              ].map((card) => {
                 const Icon = card.icon;
                 return (
                   <div key={card.title} className="h-full rounded-xl border border-[var(--border-subtle)] bg-[var(--card-bg)] p-7 shadow-sm">
                      <div className="flex h-full flex-col items-start">
                         <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-emerald)]/10">
                            <Icon className="h-6 w-6 text-[var(--color-emerald)]" aria-hidden="true" />
                         </div>
                         <h3 className="mb-3 text-xl font-bold text-[var(--text-main)]">{card.title}</h3>
                         <p className="text-[var(--text-muted)] leading-relaxed">{card.desc}</p>
                      </div>
                   </div>
                 )
              })}
           </div>
        </div>
      </section>

      {/* 4. POPULAR JOB CATEGORIES */}
      <section className="py-24 bg-transparent border-y border-[var(--border-subtle)]">
         <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
               <div>
                 <h2 className="text-3xl font-extrabold text-[var(--text-main)] sm:text-4xl">Popular Categories</h2>
                 <p className="mt-4 text-lg text-[var(--text-muted)]">Explore openings grouped by what teams are hiring for.</p>
               </div>
               <Link to="/jobs" className="text-indigo-600 font-bold hover:text-indigo-800 flex items-center gap-2 transition-colors">
                  View all categories <ArrowRight className="h-4 w-4" />
               </Link>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                {CATEGORIES.map(cat => {
                   const Icon = cat.icon;
                   return (
                     <Link key={cat.name} to={`/jobs?category=${encodeURIComponent(cat.name)}`} className="home-card flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--card-bg)] p-6">
                        <Icon className="mb-4 h-8 w-8 text-[var(--color-emerald)]" />
                        <h3 className="text-lg font-bold text-[var(--text-main)]">{cat.name}</h3>
                        <p className="text-sm font-medium text-[var(--text-muted)] mt-1">Browse jobs in this category</p>
                     </Link>
                   )
                })}
            </div>
         </div>
      </section>


      {/* 6. FEATURED JOBS */}
      <section className="py-24 bg-transparent border-t border-[var(--border-subtle)]">
         <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
               <div>
                 <h2 className="text-3xl font-extrabold text-[var(--text-main)] sm:text-4xl">Featured Jobs</h2>
                 <p className="mt-4 text-lg text-[var(--text-muted)]">Recent openings from registered employers.</p>
               </div>
               <div className="flex items-center gap-2 overflow-x-auto pb-2 w-full md:w-auto">
                 {["All", "Remote", "Full-time", "Internship", "Part-time"].map(f => (
                   <button 
                     key={f} 
                     onClick={() => setJobFilter(f)} 
                     className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors border ${jobFilter === f ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-[var(--card-bg)] text-[var(--text-muted)] hover:border-[var(--border-subtle)] border-[var(--border-subtle)]'}`}
                   >
                     {f}
                   </button>
                 ))}
               </div>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
               {displayedJobs.length > 0 ? (
                  displayedJobs.map(job => (
                     <article key={job._id} className="py-5 transition-colors hover:border-[var(--color-emerald)]">
                        <Link to={`/jobs/${job._id}`} className="font-display text-xl font-semibold text-[var(--text-main)] hover:text-[var(--color-emerald)]">{job.title}</Link>
                        <p className="mt-1 text-sm text-[var(--text-muted)]">{job.recruiterId?.company?.name || "Company details unavailable"} <span aria-hidden="true">·</span> {job.location || "Location not specified"}</p>
                        <p className="mt-2 text-sm text-[var(--text-main)]">{formatSalary(job)} <span className="px-1 text-[var(--text-muted)]">·</span> <span className="capitalize">{job.jobType || "Type not specified"}</span> <span className="px-1 text-[var(--text-muted)]">·</span> {job.openings ?? 1} openings</p>
                     </article>
                  ))
               ) : (
                  <div className="py-12 text-center border-y border-[var(--border-subtle)] text-[var(--text-muted)] font-medium">
                     No jobs matching this filter right now. Check back later!
                  </div>
               )}
            </div>

            <div className="mt-12 text-center">
               <Link to="/jobs" className="inline-flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--card-bg)] px-8 py-3 text-center font-semibold text-[var(--text-main)] transition-colors hover:border-[var(--color-emerald)]">
                  Load more jobs
               </Link>
            </div>
         </div>
      </section>

      {/* 7. RECRUITER CTA SECTION */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--color-ink)] py-20 text-[var(--color-ivory)] dark:bg-slate-950">
         <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="mb-6 font-display text-3xl font-semibold sm:text-5xl">Hiring for a role?</h2>
            <p className="mx-auto mb-10 max-w-2xl text-lg leading-relaxed text-slate-200">
               Post jobs and review candidate applications from your recruiter dashboard.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
               <Link to={isAuthed ? "/recruiter/jobs/new" : "/register?intent=recruiter"} className="w-full rounded-xl bg-[var(--color-emerald)] px-8 py-4 font-semibold text-white transition-colors hover:bg-[var(--color-emerald-dark)] sm:w-auto">
                  Post a job
               </Link>
               <Link to={isAuthed ? "/dashboard" : "/login"} className="w-full rounded-xl border border-slate-500 px-8 py-4 font-semibold text-white transition-colors hover:border-white sm:w-auto">
                  Recruiter dashboard
               </Link>
            </div>
         </div>
      </section>

      <Footer />
    </div>
  );
}

