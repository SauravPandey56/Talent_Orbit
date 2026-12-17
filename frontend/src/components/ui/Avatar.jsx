import { useState } from "react";
import { publicFileUrl } from "../../services/fileService.js";
function initials(name) { const words = String(name || "?").trim().split(/\s+/).filter(Boolean); return words.length > 1 ? `${words[0][0]}${words.at(-1)[0]}`.toUpperCase() : (words[0] || "?").slice(0, 2).toUpperCase(); }
export default function Avatar({ name, fileId, src, size = "h-10 w-10", alt }) {
 const [failed, setFailed] = useState(false); const imageSrc = src || publicFileUrl(fileId);
 return <span className={`${size} inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-100 font-semibold text-indigo-900`}>
  {imageSrc && !failed ? <img src={imageSrc} alt={alt ?? `${name || "User"} avatar`} className="h-full w-full object-cover" onError={() => setFailed(true)} /> : <span aria-label={`${name || "User"} initials`}>{initials(name)}</span>}
 </span>;
}
