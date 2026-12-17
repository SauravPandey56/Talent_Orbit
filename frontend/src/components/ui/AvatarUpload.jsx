import { useEffect, useState } from "react";
import { ProgressRing } from "../motion/MotionPrimitives.jsx";
export function validateAvatarFile(file) {
  const allowedTypes = new Set(["image/png", "image/jpeg", "image/webp"]);
  const allowedExt = /\.(png|jpe?g|webp)$/i;
  if (!file || !allowedTypes.has(file.type) || !allowedExt.test(file.name)) return "Choose a PNG, JPG, or WebP image.";
  if (file.size > 1024 * 1024) return "Image must be 1 MB or smaller.";
  return "";
}
async function cropSquare(file) {
  try {
    const image = await createImageBitmap(file);
    const side = Math.min(image.width, image.height);
    const canvas = document.createElement("canvas"); canvas.width = side; canvas.height = side;
    canvas.getContext("2d").drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, side, side);
    image.close?.();
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, file.type));
    if (!blob) return file;
    return new File([blob], file.name, { type: file.type, lastModified: file.lastModified });
  } catch { return file; }
}
export default function AvatarUpload({ onChange, onUpload, label = "Profile photo", imageUrl }) {
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(imageUrl || "");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  useEffect(() => () => { if (preview.startsWith("blob:")) URL.revokeObjectURL(preview); }, [preview]);
  async function choose(file) {
    const message = validateAvatarFile(file);
    setError(message);
    if (message) return;
    const cropped = await cropSquare(file);
    const url = URL.createObjectURL(cropped);
    setPreview((old) => { if (old.startsWith("blob:")) URL.revokeObjectURL(old); return url; });
    onChange?.(cropped);
    if (!onUpload) return;
    setBusy(true);
    try { await onUpload(cropped, (value) => setProgress(value)); } catch (err) { setError(err?.message || "Photo upload failed."); } finally { setBusy(false); }
  }
  return <div className="grid justify-items-start gap-2"><label className="text-sm font-medium text-slate-800">{label}</label>{preview && <img src={preview} alt={`${label} preview`} className="h-20 w-20 rounded-full object-cover" />}<input aria-label={label} type="file" accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp" onChange={(e) => choose(e.target.files?.[0])} />{busy && <div className="flex items-center gap-2" aria-live="polite"><ProgressRing value={progress} /><span className="text-xs text-[var(--text-muted)]">Uploading {progress}%</span></div>}{error && <p role="alert" className="text-sm text-red-700">{error}</p>}</div>;
}
