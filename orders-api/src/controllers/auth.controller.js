const jwt = require("jsonwebtoken");
const env = require("../config/env");

async function login(req, res) {
  const { username, password } = req.body;

  if (username !== env.authUsername || password !== env.authPassword) {
    return res.status(401).json({
      success: false,
      message: "Invalid credentials"
    });
  }

  const token = jwt.sign(
    {
      sub: username,
      role: "operator"
    },
    env.jwtSecret,
    {
      expiresIn: env.jwtExpiresIn
    }
  );

  return res.status(200).json({
    success: true,
    data: {
      access_token: token,
      token_type: "Bearer",
      expires_in: env.jwtExpiresIn
    }
  });
}

module.exports = {
  login
};