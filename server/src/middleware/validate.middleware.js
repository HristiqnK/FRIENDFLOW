export const validate = (schema) => (req, res, next) => {
  const parsed = schema.safeParse({
    body: req.body || {},
    params: req.params,
    query: req.query,
  });

  if (!parsed.success) {
    return res.status(400).json({
      message: "Невалидни входни данни.",
      errors: parsed.error.issues,
    });
  }

  req.validated = parsed.data;
  return next();
};
