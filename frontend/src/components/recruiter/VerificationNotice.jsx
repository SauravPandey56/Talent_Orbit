import { Link } from "react-router-dom";

/** Tells a recruiter why posting is unavailable, and what to do about it. */
export default function VerificationNotice({ user, showLink = false, className = "" }) {
  if (user?.role !== "recruiter" || user.verificationStatus === "approved") return null;
  const rejected = user.verificationStatus === "rejected";
  return (
    <section className={`rounded-xl px-5 py-4 ${rejected ? "bg-bad-soft" : "bg-warn-soft"} ${className}`}>
      <h2 className={`font-medium ${rejected ? "text-bad" : "text-warn"}`}>{rejected ? "Your company was not approved" : "Your company is being reviewed"}</h2>
      <p className="mt-1 max-w-2xl text-sm leading-6 text-ink">
        {rejected ? user.verificationNote || "The reviewer did not leave a reason." : "You can post and edit jobs once an admin approves it. A complete company profile makes the review quicker."}
      </p>
      {rejected && <p className="mt-1 text-sm leading-6 text-ink">Once you have fixed this, <Link to="/#contact" className="link">ask for another review</Link>. Saving your profile does not request one.</p>}
      {showLink && <Link to="/profile#company" className="link mt-2 inline-block text-sm">{rejected ? "Update company details" : "Complete company details"}</Link>}
    </section>
  );
}
