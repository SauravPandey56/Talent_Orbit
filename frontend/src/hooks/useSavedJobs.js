import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../state/AuthContext.jsx";
import { api, apiErrorMessage } from "../utils/api.js";

/** Bookmark state for candidates. Everyone else gets canSave: false and no request. */
export default function useSavedJobs() {
  const { isAuthed, user } = useAuth();
  const canSave = isAuthed && user?.role === "candidate";
  const [saved, setSaved] = useState(() => new Set());
  const [pendingId, setPendingId] = useState(null);

  useEffect(() => {
    if (!canSave) return undefined;
    let active = true;
    api.get("/users/me/saved-jobs")
      .then(({ data }) => { if (active) setSaved(new Set((data.jobs || []).map((job) => String(job._id)))); })
      .catch(() => { /* Bookmarks are secondary: the list still works, and saving reports its own errors. */ });
    return () => { active = false; };
  }, [canSave]);

  const toggle = useCallback(async (jobId) => {
    const id = String(jobId);
    const wasSaved = saved.has(id);
    setPendingId(id);
    try {
      await (wasSaved ? api.delete(`/users/me/saved-jobs/${id}`) : api.post(`/users/me/saved-jobs/${id}`));
      setSaved((current) => {
        const next = new Set(current);
        if (wasSaved) next.delete(id); else next.add(id);
        return next;
      });
      toast.success(wasSaved ? "Removed from saved jobs" : "Job saved");
    } catch (error) {
      toast.error(apiErrorMessage(error, "Could not update saved jobs"));
    } finally {
      setPendingId(null);
    }
  }, [saved]);

  return { canSave, saved, pendingId, toggle };
}
