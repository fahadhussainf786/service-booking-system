// Simple tests for canCancel.js.
// Run: node --test test/canCancel.test.js
const test = require("node:test"); // Node's built-in test runner.
const assert = require("node:assert"); // Built-in checks.
const { canCancel } = require("../src/utils/canCancel");

// Fix "now" so the tests never depend on the real clock.
const now = new Date("2026-12-29T09:00:00Z");

test("a future booked booking can be cancelled", () => {
  // Haircut today at 10:00, it is 9:00 now — still ahead, error is null.
  const booking = { status: "booked", startsAt: "2026-12-29T10:00:00Z" };
  assert.equal(canCancel(booking, now), null);
});

test("a booking that already started cannot be cancelled", () => {
  // Haircut was at 8:00, it is 9:00 now — that time is history.
  const booking = { status: "booked", startsAt: "2026-12-29T08:00:00Z" };
  assert.equal(
    canCancel(booking, now),
    "A booking that already started cannot be cancelled"
  );
});

test("an already-cancelled booking cannot be cancelled again", () => {
  // Future time, but the diary line is already crossed out.
  const booking = { status: "cancelled", startsAt: "2026-12-29T10:00:00Z" };
  assert.equal(
    canCancel(booking, now),
    "Only a booked booking can be cancelled"
  );
});
