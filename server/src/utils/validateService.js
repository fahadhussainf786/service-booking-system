// validateService.js — check a new service before we save it.
// Think of a shop sign: a haircut needs a name, a real price,
// and a real time. "Haircut, $-5, -30 minutes" is not a service.

// Returns an error message (string) if something is wrong,
// or null if the service is fine to save.
function validateService({ name, price, durationMinutes } = {}) {
  // The name must be text with something in it, not empty spaces.
  if (typeof name !== "string" || name.trim() === "") {
    return "Name is required"; // Tell the caller what to fix.
  }
  // Price must be a real number and cannot be negative.
  // (0 is allowed: a free service is fine.)
  if (!Number.isFinite(price) || price < 0) {
    return "Price must be 0 or more";
  }
  // Duration must be a real number of minutes, more than 0.
  // This matches slots.js: 0 minutes makes no diary slots.
  if (!Number.isFinite(durationMinutes) || durationMinutes <= 0) {
    return "durationMinutes must be more than 0";
  }
  return null; // All good — no error.
}

module.exports = { validateService }; // Let routes/services.js use it.
