export function notFound(req, res, next) {
  return res.status(404).json({ error: { code: "NOT_FOUND", message: `Not found - ${req.originalUrl}` } });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const statusCode = err.code === "LIMIT_FILE_SIZE" ? 413
    : err.name === "MulterError" ? 400
      : err.status || err.statusCode || (res.statusCode !== 200 ? res.statusCode : 500);
  const code = statusCode === 413 ? "PAYLOAD_TOO_LARGE" : statusCode === 400 ? "BAD_REQUEST" : "SERVER_ERROR";
  const message = statusCode >= 500 ? "Server error" : err.message || "Request failed";
  return res.status(statusCode).json({ error: { code, message } });
}

