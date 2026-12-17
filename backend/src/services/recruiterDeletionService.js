import { User } from "../models/User.js";
import { Job } from "../models/Job.js";
import { Application } from "../models/Application.js";
import { APPLICATION_STATUS } from "../utils/constants.js";

/** Close a recruiter's jobs and retain applications as job_closed history. */
export async function closeRecruiterJobs(recruiterId) {
  const jobs = await Job.find({ recruiterId }).select("_id").lean();
  const jobIds = jobs.map(({ _id }) => _id);
  if (!jobIds.length) return [];

  await Job.updateMany({ _id: { $in: jobIds } }, { $set: { isActive: false } });
  await User.updateMany({ savedJobs: { $in: jobIds } }, { $pull: { savedJobs: { $in: jobIds } } });
  await Application.updateMany(
    { jobId: { $in: jobIds } },
    { $set: { status: APPLICATION_STATUS.JOB_CLOSED, closedAt: new Date() } }
  );
  return jobIds;
}
