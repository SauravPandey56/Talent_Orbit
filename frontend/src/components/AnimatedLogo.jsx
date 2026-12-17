import logo from "../assets/talentorbit-logo.svg";

/** Animated brand mark — wrap with your own `<Link>` or button. */
export default function AnimatedLogo({ className = "" }) {
  return (
    <span
      className={["group relative inline-flex h-9 w-9 shrink-0 items-center justify-center sm:h-10 sm:w-10", className].join(" ")}
      aria-hidden
    >
      <span className="relative flex h-full w-full items-center justify-center rounded-[10px] bg-white shadow-sm ring-1 ring-slate-200/80">
        <img
          src={logo}
          alt=""
          className="h-6 w-6 sm:h-7 sm:w-7"
        />
      </span>
    </span>
  );
}
