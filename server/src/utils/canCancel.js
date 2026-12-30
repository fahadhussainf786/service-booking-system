// canCancel.js — can this booking still be cancelled?
// Think of a diary: you can cross out a future appointment,
// but not one that already happened, and not one already crossed out.

// Returns an error message (string) if cancelling is not allowed,
// or null if it is fine. `now` is passed in so tests can fix the time.
function canCancel(booking, now = new Date()) {
  // Already cancelled (or completed): there is nothing left to cancel.
  if (!booking || booking.status !== "booked") {
    return "Only a booked booking can be cancelled";
  }
  // The start time is already past: history cannot be cancelled.
  // Example: a 10:00 haircut cannot be cancelled at 10:30.
  if (new Date(booking.startsAt).getTime() <= now.getTime()) {
    return "A booking that already started cannot be cancelled";
  }
  return null; // Booked and still in the future — cancelling is fine.
}

module.exports = { canCancel }; // Let routes/bookings.js use it.
