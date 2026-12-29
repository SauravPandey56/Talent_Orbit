import { useEffect, useId, useRef, useState } from "react";
import Avatar from "./Avatar.jsx";
import { Button } from "./index.jsx";

export function validateAvatarFile(file) {
  const allowedTypes = new Set(["image/png", "image/jpeg", "image/webp"]);
  if (!file || !allowedTypes.has(file.type) || !/\.(png|jpe?g|webp)$/i.test(file.name)) return "Choose a PNG, JPG, or WebP image.";
  if (file.size > 1024 * 1024) return "Image must be 1 MB or smaller.";
  return "";
}

async function cropSquare(file) {
  try {
    const image = await createImageBitmap(file);
    const side = Math.min(image.width, image.height);
    const canvas = document.createElement("canvas");
    canvas.width = side;
    canvas.height = side;
    canvas.getContext("2d").drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, side, side);
    image.close?.();
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, file.type));
    return blob ? new File([blob], file.name, { type: file.type, lastModified: file.lastModified }) : file;
  } catch {
    return file;
  }
}

/** Checks, square-crops and uploads an image as soon as it is chosen. */
export default function AvatarUpload({ onChange, onUpload, label = "Profile photo", name, fileId, square = false }) {
  const inputId = useId();
  const inputRef = useRef(null);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState("");
  const [progress, setProgress] = useState(null);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  async function choose(file) {
    if (!file) return;
    const message = validateAvatarFile(file);
    setError(message);
    if (message) return;
    const cropped = await cropSquare(file);
    onChange?.(cropped);
    if (!onUpload) return;
    setPreview(URL.createObjectURL(cropped));
    setProgress(0);
    try {
      await onUpload(cropped, setProgress);
    } catch (uploadError) {
      setPreview("");
      setError(uploadError?.message || "Photo upload failed.");
    } finally {
      setProgress(null);
    }
  }

  return (
    <div className="flex items-center gap-4">
      <Avatar name={name} fileId={fileId} src={preview || undefined} square={square} size="h-16 w-16 text-base" />
      <div>
        <label htmlFor={inputId} className="field-label">{label}</label>
        <input ref={inputRef} id={inputId} type="file" className="sr-only" tabIndex={-1} accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp" onChange={(event) => { choose(event.target.files?.[0]); event.target.value = ""; }} />
        <div className="mt-1.5 flex flex-wrap items-center gap-3">
          <Button variant="secondary" size="sm" busy={progress !== null} onClick={() => inputRef.current?.click()}>{progress !== null ? `Uploading ${progress}%` : fileId ? "Replace image" : "Choose image"}</Button>
          <span className="field-hint">PNG, JPG or WebP</span>
        </div>
        {error && <p role="alert" className="field-error mt-1.5">{error}</p>}
      </div>
    </div>
  );
}
