import multer from "multer";

function fileFilter(req, file, cb) {
  const isPdf = file.mimetype === "application/pdf";
  if (!isPdf) return cb(new Error("Only PDF resumes are allowed"));
  cb(null, true);
}

export const uploadResume = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 },
}).single("resume");

function imageFilter(req, file, cb) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
    return cb(new Error("Only JPEG, PNG or WebP images are allowed"));
  }
  cb(null, true);
}

export const uploadImage = multer({
  storage: multer.memoryStorage(),
  fileFilter: imageFilter,
  limits: { fileSize: 1 * 1024 * 1024 },
}).single("image");


