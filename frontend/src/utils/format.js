export const JOB_TYPES = { "full-time": "Full-time", "part-time": "Part-time", contract: "Contract", internship: "Internship" };
export const WORK_MODES = { onsite: "On-site", hybrid: "Hybrid", remote: "Remote" };
export const CATEGORIES = ["Engineering", "Design", "Product", "Data", "Sales", "Marketing", "Finance", "Human Resources", "Operations", "Customer Support"];

const STATUS_LABELS = {
  applied: "Applied",
  under_review: "In review",
  shortlisted: "Shortlisted",
  interview: "Interview",
  selected: "Selected",
  rejected: "Not selected",
  withdrawn: "Withdrawn",
  job_closed: "Job closed",
};

export function statusLabel(status) {
  return STATUS_LABELS[status] || sentence(status) || "Unknown";
}

/** "some_value-here" to "Some value here" */
export function sentence(value) {
  const text = String(value || "").replace(/[_-]+/g, " ").trim();
  return text ? text[0].toUpperCase() + text.slice(1) : "";
}

const compact = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });

function amount(value) {
  if (value >= 1e7) return `₹${compact.format(value / 1e7)} crore`;
  if (value >= 1e5) return `₹${compact.format(value / 1e5)} lakh`;
  return `₹${compact.format(value)}`;
}

/** Salary bounds are stored in rupees; 0 means the recruiter left it out. */
export function salaryLabel({ salaryMin, salaryMax } = {}) {
  const min = Number(salaryMin) || 0;
  const max = Number(salaryMax) || 0;
  if (min && max && min !== max) {
    const [low, high] = [amount(min), amount(max)];
    const unit = high.slice(high.indexOf(" "));
    return high.includes(" ") && low.endsWith(unit) ? `${low.slice(0, -unit.length)}–${high.slice(1)}` : `${low}–${high.slice(1)}`;
  }
  if (max) return min ? amount(max) : `Up to ${amount(max)}`;
  if (min) return `From ${amount(min)}`;
  return "Salary not listed";
}

export function experienceLabel(level) {
  if (!level) return "Any experience";
  return /^\d/.test(level) ? `${String(level).replace("-", "–")} years` : level;
}

export const typeLabel = (type) => JOB_TYPES[type] || sentence(type) || "Type not listed";
export const modeLabel = (mode) => WORK_MODES[mode] || "On-site";
export const companyName = (job) => job?.recruiterId?.company?.name || job?.recruiterId?.name || "Company not listed";
export const plural = (count, one, many = `${one}s`) => `${Number(count || 0).toLocaleString("en-IN")} ${Number(count) === 1 ? one : many}`;

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const dateTimeFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function toDate(value) {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date : null;
}

export const formatDate = (value) => { const date = toDate(value); return date ? dateFormat.format(date) : ""; };
export const formatDateTime = (value) => { const date = toDate(value); return date ? dateTimeFormat.format(date) : ""; };

export function timeAgo(value) {
  const date = toDate(value);
  if (!date) return "";
  const days = Math.floor((Date.now() - date.getTime()) / 864e5);
  if (days < 1) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  return dateFormat.format(date);
}

export const splitList = (value) => String(value || "").split(",").map((item) => item.trim()).filter(Boolean);
