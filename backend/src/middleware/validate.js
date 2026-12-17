export function validate(schema, target = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        path: issue.path.map(String).join("."),
        message: issue.message,
      }));
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", details } });
    }
    req[target] = result.data;
    return next();
  };
}
