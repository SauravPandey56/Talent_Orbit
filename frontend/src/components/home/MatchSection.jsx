import { Link } from "react-router-dom";
import { useAuth } from "../../state/AuthContext.jsx";

// These weights are the ones the recommendations endpoint uses.
const FACTORS = [
  { points: 60, name: "Skills", advice: "The share of your listed skills that the role asks for. Keep the list to what you would be happy to be interviewed on, because unrelated skills lower the score." },
  { points: 20, name: "Location", advice: "Your city against the city on the listing. Add one to your profile, or this part stays at zero." },
  { points: 10, name: "Experience", advice: "Your total years, counted from the dates in your work history, inside the range the recruiter set." },
  { points: 10, name: "Salary", advice: "Your expected salary falling between the listed minimum and maximum." },
];

export default function MatchSection() {
  const { user } = useAuth();
  const target = user?.role === "candidate" ? "/profile" : "/register";
  return (
    <section id="advice" className="border-t border-line bg-surface py-16 sm:py-20">
      <div className="page grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <h2 className="text-title sm:text-[2rem] sm:leading-10">What your match score is made of</h2>
          <p className="mt-3 max-w-md leading-7 text-ink-2">Recommended jobs are ranked out of 100. Nothing about the score is hidden, so you can improve it before you apply.</p>
          {user?.role !== "recruiter" && <Link to={target} className="btn btn-secondary btn-lg mt-6">{user ? "Update your profile" : "Build your profile"}</Link>}
        </div>
        <dl className="border-t border-line">
          {FACTORS.map(({ points, name, advice }) => (
            <div key={name} className="grid gap-x-6 gap-y-2 border-b border-line py-5 sm:grid-cols-[9rem_1fr]">
              <dt>
                <span className="flex items-baseline justify-between gap-3"><span className="font-medium">{name}</span><span className="tabular text-ink-2">{points}</span></span>
                <span aria-hidden="true" className="mt-2 block h-1 rounded-full bg-sunken"><span className="block h-full rounded-full bg-accent" style={{ width: `${points}%` }} /></span>
              </dt>
              <dd className="text-sm leading-6 text-ink-2">{advice}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
