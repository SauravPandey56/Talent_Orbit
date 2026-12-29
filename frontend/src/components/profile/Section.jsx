/** One titled block of the profile, with its explanation beside the controls on wide screens. */
export default function Section({ id, title, description, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="grid gap-5 border-t border-line py-8 first:border-t-0 first:pt-0 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
      <div><h2 id={`${id}-title`} className="text-section">{title}</h2>{description && <p className="mt-1 text-sm leading-6 text-ink-2">{description}</p>}</div>
      <div className="grid min-w-0 content-start gap-5">{children}</div>
    </section>
  );
}
