function validateServiceToken(req, res, next) {
  const auth = req.headers.authorization || '';
  const expected = `Bearer ${process.env.SERVICE_TOKEN}`;

  if (auth !== expected) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized service'
    });
  }

  next();
}

module.exports = { validateServiceToken };