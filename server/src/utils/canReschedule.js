// canReschedule.js — can this booking still be moved to a new time?
// Think of a diary: you can move a future appointment to another
// day, but not one that already happened, and not a crossed-out one.

// Returns an error message (string) if moving is not allowed,
// or null if it is fine. `now` is passed in so tests can fix the time.
function canReschedule(booking, now = new Date()) {
  // Already cancelled (or completed): there is nothing left to move.
  if (!booking || booking.status !== "booked") {
    return "Only a booked booking can be rescheduled";
  }
  // The start time is already past: history cannot be moved.
  // Example: yesterday's haircut cannot be moved to tomorrow.
  if (new Date(booking.startsAt).getTime() <= now.getTime()) {
    return "A booking that already started cannot be rescheduled";
  }
  return null; // Booked and still in the future — moving is fine.
}

module.exports = { canReschedule }; // Let routes/bookings.js use it.
