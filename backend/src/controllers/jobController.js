import mongoose from "mongoose";
import { Job } from "../models/Job.js";
import { Application } from "../models/Application.js";
import { User } from "../models/User.js";

const publicJobVisibility = () => ({
  isActive: true,
  status: { $in: ["published", null] },
  $and: [{ $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }] }],
});

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function publicRecruiterSelect(query) {
  return query.populate("recruiterId", "_id company.name company.logoFileId company.website company.location company.description");
}

export async function createJob(req, res) {
  const openings = req.body.openings === undefined ? 1 : Number(req.body.openings);
  if (!Number.isInteger(openings) || openings < 1) return res.status(400).json({ message: "Openings must be an integer of at least 1" });
  const payload = {
    recruiterId: req.user.id,
    title: req.body.title,
    description: req.body.description,
    requiredSkills: Array.isArray(req.body.requiredSkills)
      ? req.body.requiredSkills
      : typeof req.body.requiredSkills === "string"
        ? req.body.requiredSkills.split(",").map((s) => s.trim()).filter(Boolean)
        : [],
    jobType: req.body.jobType,
    salaryMin: Number(req.body.salaryMin || 0),
    salaryMax: Number(req.body.salaryMax || 0),
    experienceLevel: req.body.experienceLevel,
    experienceMin: req.body.experienceMin,
    experienceMax: req.body.experienceMax,
    openings,
    expiresAt: req.body.expiresAt,
    status: req.body.status || (req.body.isActive === false ? "draft" : "published"),
    category: req.body.category,
    location: req.body.location,
    workMode: ["onsite", "remote", "hybrid"].includes((req.body.workMode || "").toString())
      ? req.body.workMode
      : "onsite",
    isActive: req.body.isActive ?? (req.body.status !== "draft"),
  };
  const job = await Job.create(payload);
  return res.status(201).json({ job });
}

export async function updateJob(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: "Invalid job id" });

  const job = await Job.findById(id);
  if (!job) return res.status(404).json({ message: "Job not found" });
  if (String(job.recruiterId) !== req.user.id && req.user.role !== "admin")
    return res.status(403).json({ message: "Forbidden" });

  if (req.body.openings !== undefined && (!Number.isInteger(Number(req.body.openings)) || Number(req.body.openings) < 1))
    return res.status(400).json({ message: "Openings must be an integer of at least 1" });

  const fields = [
    "title",
    "description",
    "salaryMin",
    "salaryMax",
    "jobType",
    "experienceLevel",
    "experienceMin",
    "experienceMax",
    "openings",
    "expiresAt",
    "status",
    "category",
    "location",
    "workMode",
    "isActive",
  ];
  for (const f of fields) {
    if (req.body[f] !== undefined) job[f] = req.body[f];
  }
  if (req.body.status !== undefined) job.isActive = req.body.status === "published";
  if (req.body.isActive !== undefined) {
    job.isActive = Boolean(req.body.isActive);
    if (req.body.isActive && job.status === "draft") job.status = "published";
    if (!req.body.isActive && job.status === "published") job.status = "draft";
  }
  if (job.workMode && !["onsite", "remote", "hybrid"].includes(job.workMode)) job.workMode = "onsite";
  if (req.body.requiredSkills !== undefined) {
    job.requiredSkills = Array.isArray(req.body.requiredSkills)
      ? req.body.requiredSkills
      : typeof req.body.requiredSkills === "string"
        ? req.body.requiredSkills.split(",").map((s) => s.trim()).filter(Boolean)
        : [];
  }
  await job.save();
  return res.json({ job });
}

export async function deleteJob(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid job id" } });
  const job = await Job.findById(id);
  if (!job) return res.status(404).json({ message: "Job not found" });
  if (String(job.recruiterId) !== req.user.id && req.user.role !== "admin")
    return res.status(403).json({ message: "Forbidden" });

  await Application.deleteMany({ jobId: job._id });
  await job.deleteOne();
  return res.json({ ok: true });
}

export async function getJob(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid job id" } });
  const job = await Job.findById(id).lean();
  if (!job) return res.status(404).json({ message: "Job not found" });
  const recruiter = await User.findById(job.recruiterId)
    .select("_id company.name company.logoFileId company.website company.location company.description email phone name")
    .lean();
  const isPrivileged = req.user?.role === "admin" || (req.user?.role === "recruiter" && String(job.recruiterId) === req.user.id);
  if (recruiter) {
    const safeRecruiter = {
      _id: recruiter._id,
      company: {
        name: recruiter.company?.name,
        logoFileId: recruiter.company?.logoFileId,
        website: recruiter.company?.website,
        location: recruiter.company?.location,
        description: recruiter.company?.description,
      },
    };
    if (isPrivileged) {
      safeRecruiter.name = recruiter.name;
      safeRecruiter.email = recruiter.email;
      safeRecruiter.phone = recruiter.phone;
    }
    job.recruiterId = safeRecruiter;
  } else job.recruiterId = null;
  return res.json({ job });
}

/** Public company directory: approved recruiters, plus any others whose jobs are already public. */
export async function listCompanies(req, res) {
  const page = req.query.page === undefined ? 1 : Number(req.query.page);
  const limitValue = req.query.limit === undefined ? 12 : Number(req.query.limit);
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limitValue) || limitValue < 1)
    return res.status(400).json({ error: { code: "INVALID_PAGINATION", message: "Page and limit must be positive integers" } });
  const limit = Math.min(50, limitValue);
  const [result] = await User.aggregate([
    { $match: { role: "recruiter", isBlocked: { $ne: true }, verificationStatus: { $ne: "rejected" }, "company.name": { $nin: [null, ""] } } },
    { $lookup: { from: Job.collection.name, localField: "_id", foreignField: "recruiterId", pipeline: [{ $match: publicJobVisibility() }, { $project: { _id: 1 } }], as: "jobs" } },
    { $match: { $or: [{ verificationStatus: "approved" }, { "jobs.0": { $exists: true } }] } },
    { $project: { name: "$company.name", logoFileId: "$company.logoFileId", description: "$company.description", openJobs: { $size: "$jobs" } } },
    { $sort: { openJobs: -1, name: 1, _id: 1 } },
    { $facet: { items: [{ $skip: (page - 1) * limit }, { $limit: limit }], count: [{ $count: "total" }] } },
  ]);
  const total = result.count[0]?.total || 0;
  return res.json({ page, limit, total, pages: Math.ceil(total / limit), items: result.items });
}

export async function listJobs(req, res) {
  const pageValue = req.query.page === undefined ? 1 : Number(req.query.page);
  const limitValue = req.query.limit === undefined ? 10 : Number(req.query.limit);
  if (!Number.isInteger(pageValue) || pageValue < 1 || !Number.isInteger(limitValue) || limitValue < 1)
    return res.status(400).json({ error: { code: "INVALID_PAGINATION", message: "Page and limit must be positive integers" } });
  const page = pageValue;
  const limit = Math.min(50, limitValue);
  const skip = (page - 1) * limit;

  const q = (req.query.q || req.query.keyword || "").toString().trim();
  const category = (req.query.category || "").toString().trim();
  const location = (req.query.location || "").toString().trim();
  const experience = (req.query.experience || "").toString().trim();
  const experienceMin = req.query.experienceMin !== undefined ? Number(req.query.experienceMin) : undefined;
  const experienceMax = req.query.experienceMax !== undefined ? Number(req.query.experienceMax) : undefined;
  const postedWithin = req.query.postedWithin !== undefined ? Number(req.query.postedWithin) : undefined;
  const minSalary = req.query.minSalary !== undefined ? Number(req.query.minSalary) : undefined;
  const maxSalary = req.query.maxSalary !== undefined ? Number(req.query.maxSalary) : undefined;
  if ((minSalary !== undefined && (!Number.isFinite(minSalary) || minSalary < 0)) ||
      (maxSalary !== undefined && (!Number.isFinite(maxSalary) || maxSalary < 0)) ||
      (minSalary !== undefined && maxSalary !== undefined && minSalary > maxSalary) ||
      (experienceMin !== undefined && (!Number.isFinite(experienceMin) || experienceMin < 0)) ||
      (experienceMax !== undefined && (!Number.isFinite(experienceMax) || experienceMax < 0)) ||
      (experienceMin !== undefined && experienceMax !== undefined && experienceMin > experienceMax) ||
      (postedWithin !== undefined && (!Number.isInteger(postedWithin) || postedWithin < 1))) {
    return res.status(400).json({ error: { code: "INVALID_SALARY_RANGE", message: "Salary bounds must be non-negative numbers and minimum cannot exceed maximum" } });
  }
  const skills = (req.query.skills || "")
    .toString()
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const workMode = (req.query.workMode || "").toString().trim().toLowerCase();
  const jobType = (req.query.jobType || "").toString().trim().toLowerCase();
  const sort = (req.query.sort || (q ? "relevance" : "newest")).toString().trim().toLowerCase();
  if (!["relevance", "newest", "salary"].includes(sort)) return res.status(400).json({ message: "Invalid sort option" });

  const filter = publicJobVisibility();
  if (q) {
    const companyMatches = await User.find({ role: "recruiter", "company.name": { $regex: escapeRegex(q), $options: "i" } }).select("_id").lean();
    filter.$and.push({ $or: [
      { $text: { $search: q } },
      { recruiterId: { $in: companyMatches.map((user) => user._id) } },
    ] });
  }
  if (req.query.company) {
    if (!mongoose.isValidObjectId(req.query.company)) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid company id" } });
    filter.recruiterId = req.query.company;
  }
  if (category) filter.category = category;
  if (location) filter.location = { $regex: escapeRegex(location), $options: "i" };
  if (experience) filter.experienceLevel = experience;
  if (experienceMin !== undefined || experienceMax !== undefined) filter.experienceLevel = { $exists: true, $ne: "" };
  if (experienceMin !== undefined) filter.experienceMax = { $gte: experienceMin };
  if (experienceMax !== undefined) filter.experienceMin = { $lte: experienceMax };
  if (["onsite", "remote", "hybrid"].includes(workMode)) filter.workMode = workMode;
  if (jobType) filter.jobType = jobType;
  if (skills.length) filter.requiredSkills = { $all: skills.map((skill) => new RegExp(`^${escapeRegex(skill)}$`, "i")) };
  if (minSalary !== undefined) filter.salaryMax = { $gte: minSalary };
  if (maxSalary !== undefined) filter.salaryMin = { $lte: maxSalary };
  if (postedWithin !== undefined) filter.createdAt = { $gte: new Date(Date.now() - postedWithin * 86400000) };

  const sortOrder = sort === "salary" ? { salaryMin: 1, createdAt: -1 }
    : sort === "relevance" && q ? { score: { $meta: "textScore" }, createdAt: -1 }
      : { createdAt: -1 };

  const [items, total] = await Promise.all([
    publicRecruiterSelect(Job.find(filter)
      .sort(sortOrder)
      .skip(skip)
      .limit(limit)).lean(),
    Job.countDocuments(filter),
  ]);

  for (const job of items) {
    const recruiter = job.recruiterId;
    if (!recruiter) continue;
    job.recruiterId = {
      _id: recruiter._id,
      company: {
        name: recruiter.company?.name,
        logoFileId: recruiter.company?.logoFileId,
        website: recruiter.company?.website,
        location: recruiter.company?.location,
        description: recruiter.company?.description,
      },
    };
  }

  return res.json({
    page,
    limit,
    total,
    pages: Math.ceil(total / limit),
    items,
  });
}

/** Personalized suggestions for candidates (skills / preferred category). */
export async function recommendedJobs(req, res) {
  const user = req.user;
  if (!user || user.role !== "candidate") return res.status(403).json({ message: "Forbidden" });
  const applications = await Application.find({ candidateId: user.id }).select("jobId").lean();
  const appliedIds = applications.map((application) => application.jobId);
  const jobs = await publicRecruiterSelect(Job.find({
    ...publicJobVisibility(),
    ...(appliedIds.length ? { _id: { $nin: appliedIds } } : {}),
  }).sort({ createdAt: -1 }).limit(100)).lean();

  const profileSkills = Array.isArray(user.skills) ? user.skills.filter(Boolean) : [];
  let experienceYears = 0;
  if (Array.isArray(user.experience)) {
    const now = Date.now();
    experienceYears = user.experience.reduce((total, item) => {
      const start = Date.parse(item?.startDate || "");
      const end = item?.currentlyWorking ? now : Date.parse(item?.endDate || "");
      return Number.isFinite(start) && Number.isFinite(end) && end >= start
        ? total + (end - start) / (365.25 * 86400000)
        : total;
    }, 0);
  }
  const candidateLocation = (user.location || "").trim().toLowerCase();
  const expectedSalary = Number(user.expectedSalary) || 0;
  const normalizedSkills = new Set(profileSkills.map((skill) => skill.trim().toLowerCase()));
  const ranked = jobs.map((job) => {
    const matchedSkills = (job.requiredSkills || []).filter((skill) => normalizedSkills.has(skill.trim().toLowerCase()));
    const skillScore = profileSkills.length ? (matchedSkills.length / profileSkills.length) * 60 : 0;
    const jobLocation = job.location?.trim().toLowerCase() || "";
    const locationScore = candidateLocation && jobLocation &&
      (jobLocation === candidateLocation || jobLocation.includes(candidateLocation) || candidateLocation.includes(jobLocation)) ? 20 : 0;
    const experienceScore = Array.isArray(user.experience) && user.experience.length > 0 &&
      experienceYears >= job.experienceMin && experienceYears <= job.experienceMax ? 10 : 0;
    const salaryScore = expectedSalary > 0 && job.salaryMin <= expectedSalary && job.salaryMax >= expectedSalary ? 10 : 0;
    const matchPercent = Math.round(skillScore + locationScore + experienceScore + salaryScore);
    return { ...job, matchPercent, matchedSkills };
  });

  const result = profileSkills.length
    ? ranked.sort((a, b) => b.matchPercent - a.matchPercent || new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 20)
    : ranked.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 20);
  return res.json({ jobs: result });
}

export async function listRecruiterJobs(req, res) {
  const recruiterId = req.user.id;
  const jobs = await Job.find({ recruiterId }).sort({ createdAt: -1 }).lean();
  return res.json({ jobs });
}

/**
 * Aggregated metrics, pipeline counts, and recent applications for recruiter dashboard UI.
 */
export async function getRecruiterDashboard(req, res) {
  const recruiterId = req.user.id;
  const jobs = await Job.find({ recruiterId }).sort({ createdAt: -1 }).lean();
  const jobIds = jobs.map((j) => j._id);

  if (jobIds.length === 0) {
    return res.json({
      jobs: [],
      stats: {
        activeJobs: 0,
        totalJobs: 0,
        totalApplicants: 0,
        interviewsScheduled: 0,
        hiredCandidates: 0,
      },
      pipeline: {
        applied: 0,
        screening: 0,
        interview: 0,
        offer: 0,
        hired: 0,
      },
      recentApplications: [],
    });
  }

  const [countsByJob, statusBreakdown] = await Promise.all([
    Application.aggregate([
      { $match: { jobId: { $in: jobIds } } },
      { $group: { _id: "$jobId", count: { $sum: 1 } } },
    ]),
    Application.aggregate([
      { $match: { jobId: { $in: jobIds } } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = Object.fromEntries(countsByJob.map((c) => [String(c._id), c.count]));
  const byStatus = Object.fromEntries(statusBreakdown.map((s) => [s._id, s.count]));

  const applied = byStatus.applied || 0;
  const underReview = byStatus.under_review || 0;
  const shortlisted = byStatus.shortlisted || 0;
  const interview = byStatus.interview || 0;
  const rejected = byStatus.rejected || 0;
  const selected = byStatus.selected || 0;
  const totalApplicants = statusBreakdown.reduce((n, s) => n + (s.count || 0), 0);

  const recentApplications = await Application.find({ jobId: { $in: jobIds } })
    .sort({ appliedDate: -1 })
    .limit(10)
    .populate("candidateId", "name email skills qualification resume")
    .populate("jobId", "title isActive")
    .lean();

  const activeJobs = jobs.filter((j) => j.isActive).length;

  const jobsWithCounts = jobs.map((j) => ({
    ...j,
    applicantCount: countMap[String(j._id)] || 0,
  }));

  return res.json({
    jobs: jobsWithCounts,
    stats: {
      activeJobs,
      totalJobs: jobs.length,
      totalApplicants,
      interviewsScheduled: interview + shortlisted,
      hiredCandidates: selected,
    },
    pipeline: {
      applied,
      screening: underReview,
      interview,
      offer: shortlisted,
      hired: selected,
    },
    recentApplications,
  });
}

