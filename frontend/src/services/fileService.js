import { api } from "../utils/api.js";

const apiOrigin = api.defaults.baseURL.replace(/\/api\/?$/, "");

export function publicFileUrl(fileId) {
  return fileId ? `${apiOrigin}/api/v1/files/public/${encodeURIComponent(fileId)}` : null;
}

export async function openResume(fileId) {
  if (!fileId) throw new Error("Resume is not available");
  const tab = window.open("about:blank", "_blank");
  if (!tab) throw new Error("Allow pop-ups to view this resume");
  tab.opener = null;

  try {
    const response = await api.get(`/v1/files/resume/${encodeURIComponent(fileId)}`, {
      responseType: "blob",
    });
    const blob = new Blob([response.data], {
      type: response.headers["content-type"] || "application/pdf",
    });
    const objectUrl = URL.createObjectURL(blob);
    tab.location.href = objectUrl;
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
  } catch (error) {
    tab.close();
    throw error;
  }
}
