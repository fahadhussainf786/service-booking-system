const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { validateRegister, validateLogin } = require("../utils/validateAuth"); // Check input first.

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET || "change-me-before-running",
    { expiresIn: "7d" }
  );
}

router.post("/register", async (req, res) => {
  const { name, email, password, role } = req.body || {};
  // Reject empty name, bad email or short password with a clear 400.
  const inputError = validateRegister({ name, email, password });
  if (inputError) return res.status(400).json({ error: inputError });
  if (await User.findOne({ email: email.toLowerCase() })) {
    return res.status(409).json({ error: "Email already registered" });
  }
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash: await bcrypt.hash(password, 10),
    role: ["customer", "provider"].includes(role) ? role : "customer",
  });
  res.status(201).json({ token: signToken(user), user: { id: user._id, name, email, role: user.role } });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  // Reject missing email/password with a clear 400 before any lookup.
  const inputError = validateLogin({ email, password });
  if (inputError) return res.status(400).json({ error: inputError });
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(password || "", user.passwordHash))) {
    return res.status(401).json({ error: "Invalid email or password" });
  }
  res.json({ token: signToken(user), user: { id: user._id, name: user.name, email: user.email, role: user.role } });
});

module.exports = router;
