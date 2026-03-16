function validate(schema, property = "body") {
  return (req, res, next) => {
    try {
      const parsed = schema.parse(req[property]);
      req[property] = parsed;
      next();
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: error.issues?.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message
        })) || []
      });
    }
  };
}

module.exports = validate;