/** What a candidate profile still needs. Used wherever completeness is shown, so the figure always agrees. */
export function profileChecklist(user) {
  return [
    { label: "Add a PDF resume", reason: "Needed before you can apply", section: "resume", done: Boolean(user?.resume?.fileId) },
    { label: "List your skills", reason: "60 of the 100 match points", section: "professional", done: Boolean(user?.skills?.length) },
    { label: "Set your city", reason: "20 of the 100 match points", section: "basics", done: Boolean(user?.location?.trim()) },
    { label: "Add your work history", reason: "10 of the 100 match points", section: "experience", done: Boolean(user?.experience?.length) },
    { label: "Set an expected salary", reason: "10 of the 100 match points", section: "professional", done: Number(user?.expectedSalary) > 0 },
  ];
}
