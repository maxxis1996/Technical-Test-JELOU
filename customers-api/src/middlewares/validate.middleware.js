function validate(schema, target = "body") {
  return (req, res, next) => {
    try {
      const parsed = schema.parse(req[target]);
      req[target] = parsed;
      next();
    } catch (error) {
      return res.status(400).json({
        error: "Validation error",
        details: error.issues?.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message
        })) || []
      });
    }
  };
}

module.exports = validate;