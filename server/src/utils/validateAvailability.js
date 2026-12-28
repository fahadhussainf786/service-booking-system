// validateAvailability.js — check the free-slots request first.
// Think of a diary: before opening it, say WHICH service
// and WHICH day you want to look at.

// Returns an error message (string) if something is wrong,
// or null if the request is fine to look up.
function validateAvailability({ serviceId, date } = {}) {
  // The service must be named: empty means we do not know whose diary.
  if (typeof serviceId !== "string" || serviceId.trim() === "") {
    return "serviceId is required"; // Tell the caller what to fix.
  }
  // The date must look like 2026-12-19: year-month-day, nothing else.
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return "date must look like 2026-12-19";
  }
  // The date must also be a real day on the calendar.
  const day = new Date(`${date}T00:00:00Z`); // Midnight UTC that day.
  // JavaScript quietly turns 2026-02-31 into 2026-03-03, so we
  // compare the result back: if it changed, the day was not real.
  if (Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== date) {
    return "date must look like 2026-12-19";
  }
  return null; // All good — now the route can check the database.
}

module.exports = { validateAvailability }; // Let routes/bookings.js use it.
