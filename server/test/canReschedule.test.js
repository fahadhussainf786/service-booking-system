// Simple tests for canReschedule.js.
// Run: node --test test/canReschedule.test.js
const test = require("node:test"); // Node's built-in test runner.
const assert = require("node:assert"); // Built-in checks.
const { canReschedule } = require("../src/utils/canReschedule");

// Fix "now" so the tests never depend on the real clock.
const now = new Date("2026-12-30T09:00:00Z");

test("a future booked booking can be rescheduled", () => {
  // Haircut today at 10:00, it is 9:00 now — still ahead, error is null.
  const booking = { status: "booked", startsAt: "2026-12-30T10:00:00Z" };
  assert.equal(canReschedule(booking, now), null);
});

test("a booking that already started cannot be rescheduled", () => {
  // Haircut was at 8:00, it is 9:00 now — that time is history.
  const booking = { status: "booked", startsAt: "2026-12-30T08:00:00Z" };
  assert.equal(
    canReschedule(booking, now),
    "A booking that already started cannot be rescheduled"
  );
});

test("an already-cancelled booking cannot be rescheduled", () => {
  // Future time, but the diary line is already crossed out.
  const booking = { status: "cancelled", startsAt: "2026-12-30T10:00:00Z" };
  assert.equal(
    canReschedule(booking, now),
    "Only a booked booking can be rescheduled"
  );
});
