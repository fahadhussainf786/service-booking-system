// slots.js — the free-slot idea in one small file.
// Think of a diary page: we cut the day (9:00–17:00 UTC) into pieces.
// Each piece is one appointment, plus a 10-minute rest after it.

// Do two time ranges overlap? Example: 10:00–10:30 and 10:15–10:45 do.
// Ranges that only touch (10:00–10:30 and 10:30–11:00) do NOT overlap.
function overlaps(aStart, aEnd, bStart, bEnd) {
  // Overlap means: A starts before B ends, AND A ends after B starts.
  return aStart < bEnd && aEnd > bStart;
}

// Cut one day into appointment slots.
// day: any Date on that day. durationMinutes: e.g. 30 for a haircut.
function makeSlots(day, durationMinutes, bufferMinutes = 10) {
  // A service must take some time. 0 or negative minutes make no sense,
  // and a negative step would make the while loop below run forever.
  if (!Number.isFinite(durationMinutes) || durationMinutes <= 0) return [];
  const slots = []; // We collect the slots here, then return them.
  // Start at 9:00 UTC, written as minutes after midnight (9 * 60 = 540).
  let minute = 9 * 60;
  // Keep going while a full appointment still fits before 17:00.
  while (minute + durationMinutes <= 17 * 60) {
    const startsAt = new Date(day); // Copy the day, so we never change the input.
    startsAt.setUTCHours(0, minute, 0, 0); // Set the slot start time.
    // The slot ends durationMinutes after it starts.
    const endsAt = new Date(startsAt.getTime() + durationMinutes * 60_000);
    slots.push({ startsAt, endsAt }); // Save this slot.
    minute += durationMinutes + bufferMinutes; // Next slot, after the rest.
  }
  return slots; // Example for 30 min: 9:00, 9:40, 10:20, ... 16:20.
}

// Mark each slot available or not, using the bookings already saved.
function markBooked(slots, bookings) {
  // Look at one slot at a time and add an "available" true/false.
  return slots.map((slot) => ({
    ...slot, // Keep startsAt and endsAt as they are.
    // Available only if NO booked booking overlaps this slot.
    available: !bookings.some((b) =>
      overlaps(slot.startsAt, slot.endsAt, b.startsAt, b.endsAt)
    ),
  }));
}

module.exports = { overlaps, makeSlots, markBooked };
