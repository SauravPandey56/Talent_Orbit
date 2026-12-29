import { splitList } from "../../utils/format.js";

const day = (value) => String(value || "").slice(0, 10);
const withDays = (items) => (items || []).map((item) => ({ ...item, startDate: day(item.startDate), endDate: day(item.endDate) }));

/** Editable copy of the stored profile. */
export function toForm(user) {
  const links = user?.socialLinks || {};
  const company = user?.company || {};
  return {
    name: user?.name || "", headline: user?.headline || "", summary: user?.summary || "", location: user?.location || "", phone: user?.phone || "",
    linkedin: links.linkedin || "", github: links.github || "", portfolio: links.portfolio || "",
    ...(user?.role === "recruiter" ? {
      designation: user.designation || "", companyName: company.name || "", companyWebsite: company.website || "", companyDescription: company.description || "",
      companyIndustry: company.industry || "", companySize: company.size || "", companyCulture: company.culture || "",
    } : {
      skills: (user?.skills || []).join(", "), qualification: user?.qualification || "", preferredCategory: user?.preferredCategory || "",
      expectedSalary: user?.expectedSalary ? String(user.expectedSalary) : "", experience: withDays(user?.experience), education: withDays(user?.education),
    }),
  };
}

export function toPayload(form, role) {
  const { name, headline, summary, location, phone, linkedin, github, portfolio } = form;
  const shared = { name, headline, summary, location, phone, socialLinks: { linkedin, github, portfolio } };
  if (role === "recruiter") {
    return {
      ...shared, designation: form.designation,
      company: { name: form.companyName, website: form.companyWebsite, description: form.companyDescription, industry: form.companyIndustry, size: form.companySize, culture: form.companyCulture },
    };
  }
  return {
    ...shared, skills: splitList(form.skills), qualification: form.qualification, preferredCategory: form.preferredCategory,
    expectedSalary: Number(form.expectedSalary) || 0, experience: form.experience, education: form.education,
  };
}

const PATHS = {
  "socialLinks.linkedin": "linkedin", "socialLinks.github": "github", "socialLinks.portfolio": "portfolio",
  "company.name": "companyName", "company.website": "companyWebsite", "company.description": "companyDescription",
  "company.industry": "companyIndustry", "company.size": "companySize", "company.culture": "companyCulture",
};

/** Server paths to form field names, with plain wording for the common link mistake. */
export function toFormErrors(errors) {
  return Object.fromEntries(Object.entries(errors).map(([path, message]) => [
    PATHS[path] || (path.startsWith("skills") ? "skills" : path),
    /url/i.test(message) ? "Enter a full link, starting with https://" : message,
  ]));
}
