import { useEffect, useState } from "react";
import { publicFileUrl } from "../../services/fileService.js";

function initials(name) {
  const words = String(name || "?").trim().split(/\s+/).filter(Boolean);
  return (words.length > 1 ? `${words[0][0]}${words.at(-1)[0]}` : (words[0] || "?").slice(0, 2)).toUpperCase();
}

/** People are round; companies pass `square`. */
export default function Avatar({ name, fileId, src, size = "h-10 w-10", square = false, alt = "" }) {
  const imageSrc = src || publicFileUrl(fileId);
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [imageSrc]);
  return (
    <span className={`${size} inline-flex shrink-0 items-center justify-center overflow-hidden bg-accent-soft text-xs font-medium text-accent ${square ? "rounded-lg" : "rounded-full"}`}>
      {imageSrc && !failed
        ? <img src={imageSrc} alt={alt} loading="lazy" decoding="async" className="h-full w-full object-cover" onError={() => setFailed(true)} />
        : <span aria-hidden="true">{initials(name)}</span>}
    </span>
  );
}
