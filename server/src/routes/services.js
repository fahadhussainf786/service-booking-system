const express = require("express");
const Service = require("../models/Service");
const auth = require("../middleware/auth");
const { validateService } = require("../utils/validateService");

const router = express.Router();

router.get("/", async (req, res) => {
  res.json(await Service.find().populate("provider", "name"));
});

router.post("/", auth, async (req, res) => {
  const { name, description, price, durationMinutes } = req.body || {};
  // Check name, price and duration before saving (see validateService.js).
  // Example: price -5 or durationMinutes 0 now gets a clear 400 error.
  const error = validateService({ name, price, durationMinutes });
  if (error) return res.status(400).json({ error });
  const service = await Service.create({
    name,
    description: description || "",
    price,
    durationMinutes,
    provider: req.user.id,
  });
  res.status(201).json(service);
});

module.exports = router;
