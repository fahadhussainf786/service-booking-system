// validateBooking.js — check a booking request before we save it.
// Think of a diary: you must say WHICH service, and the time
// must be in the future. You cannot book yesterday's haircut.

// Returns an error message (string) if something is wrong,
// or null if the booking request is fine.
// "now" is passed in so tests can use a fixed time.
function validateBooking({ serviceId, startsAt } = {}, now = new Date()) {
  // The service must be named: empty means we do not know what to book.
  if (typeof serviceId !== "string" || serviceId.trim() === "") {
    return "serviceId is required"; // Tell the caller what to fix.
  }
  // The start time must be a real date/time, not random text.
  const start = new Date(startsAt);
  if (Number.isNaN(start.getTime())) {
    return "startsAt must be a valid future date/time";
  }
  // The start time must be after now, not in the past.
  if (start <= now) {
    return "startsAt must be a valid future date/time";
  }
  return null; // All good — no error.
}

module.exports = { validateBooking }; // Let routes/bookings.js use it.
