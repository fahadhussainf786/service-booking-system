const express = require("express");
const Booking = require("../models/Booking");
const Service = require("../models/Service");
const auth = require("../middleware/auth");
const { makeSlots, markBooked } = require("../utils/slots");
const { validateBooking } = require("../utils/validateBooking"); // Check booking input first.
const { validateAvailability } = require("../utils/validateAvailability"); // Same for free slots.
const { canCancel } = require("../utils/canCancel"); // Future bookings only.
const { canReschedule } = require("../utils/canReschedule"); // Same for moving.

const router = express.Router();

// Free slots for one service on one day.
// Example: GET /api/bookings/availability?serviceId=...&date=2026-12-19
router.get("/availability", async (req, res) => {
  const { serviceId, date } = req.query; // Read the two inputs from the URL.
  // Reject missing service or bad date with a clear 400 first,
  // before any database lookup (see validateAvailability.js).
  const inputError = validateAvailability({ serviceId, date });
  if (inputError) return res.status(400).json({ error: inputError });
  const service = await Service.findById(serviceId).catch(() => null);
  if (!service) return res.status(404).json({ error: "Service not found" });
  const day = new Date(`${date}T00:00:00Z`); // Midnight UTC; date already checked.
  const nextDay = new Date(day.getTime() + 24 * 60 * 60_000); // Start of tomorrow.
  // Get this service's booked bookings that touch that day.
  const bookings = await Booking.find({
    service: service._id,
    status: "booked",
    startsAt: { $lt: nextDay },
    endsAt: { $gt: day },
  });
  // Cut the day into slots, then mark the taken ones unavailable.
  res.json(markBooked(makeSlots(day, service.durationMinutes), bookings));
});

// Create a booking. The core rule: no double-booking.
// A new booking [startsAt, endsAt) conflicts with any existing booked
// booking for the same service where ranges overlap:
//   existing.startsAt < new.endsAt AND existing.endsAt > new.startsAt
router.post("/", auth, async (req, res) => {
  const { serviceId, startsAt } = req.body || {};
  // Reject no-service or past-time bookings with a clear 400 first.
  const inputError = validateBooking({ serviceId, startsAt });
  if (inputError) return res.status(400).json({ error: inputError });
  const service = await Service.findById(serviceId).catch(() => null);
  if (!service) return res.status(404).json({ error: "Service not found" });

  const start = new Date(startsAt); // Already checked: valid and future.
  const end = new Date(start.getTime() + service.durationMinutes * 60_000);

  const clash = await Booking.findOne({
    service: service._id,
    status: "booked",
    startsAt: { $lt: end },
    endsAt: { $gt: start },
  });
  if (clash) {
    return res.status(409).json({ error: "That slot is already booked — pick another time" });
  }

  const booking = await Booking.create({
    service: service._id,
    customer: req.user.id,
    startsAt: start,
    endsAt: end,
  });
  res.status(201).json(booking);
});

// My bookings, newest first.
router.get("/mine", auth, async (req, res) => {
  res.json(
    await Booking.find({ customer: req.user.id })
      .populate("service", "name price durationMinutes")
      .sort({ startsAt: -1 })
  );
});

// Cancel my booking — only if it is still booked and in the future.
router.patch("/:id/cancel", auth, async (req, res) => {
  // Find MY booking first; a bad id shape just means "not found".
  const booking = await Booking.findOne({
    _id: req.params.id,
    customer: req.user.id,
  }).catch(() => null);
  if (!booking) return res.status(404).json({ error: "Booking not found" });
  // Reject already-cancelled or already-started bookings with a clear 400.
  const cancelError = canCancel(booking);
  if (cancelError) return res.status(400).json({ error: cancelError });
  booking.status = "cancelled"; // Cross the diary line out.
  await booking.save(); // Save the change.
  res.json(booking);
});

// Reschedule my booking — only if still booked and in the future,
// with the same no-double-booking check, excluding itself.
router.patch("/:id/reschedule", auth, async (req, res) => {
  // Find MY booking first; a bad id shape just means "not found".
  const booking = await Booking.findOne({
    _id: req.params.id,
    customer: req.user.id,
  }).catch(() => null);
  if (!booking) return res.status(404).json({ error: "Booking not found" });
  // Reject already-cancelled or already-started bookings with a clear 400.
  const moveError = canReschedule(booking);
  if (moveError) return res.status(400).json({ error: moveError });
  const service = await Service.findById(booking.service);
  // Same input check: the new time must be valid and in the future.
  const inputError = validateBooking({
    serviceId: String(booking.service),
    startsAt: req.body.startsAt,
  });
  if (inputError) return res.status(400).json({ error: inputError });
  const start = new Date(req.body.startsAt); // Already checked above.
  const end = new Date(start.getTime() + service.durationMinutes * 60_000);
  const clash = await Booking.findOne({
    _id: { $ne: booking._id },
    service: service._id,
    status: "booked",
    startsAt: { $lt: end },
    endsAt: { $gt: start },
  });
  if (clash) return res.status(409).json({ error: "That slot is already booked — pick another time" });
  booking.startsAt = start;
  booking.endsAt = end;
  await booking.save();
  res.json(booking);
});

module.exports = router;
