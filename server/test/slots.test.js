// Simple tests for slots.js. Run: node --test test/slots.test.js
const test = require("node:test"); // Node's built-in test runner, no install.
const assert = require("node:assert"); // Built-in checks: equal, deepEqual.
const { overlaps, makeSlots, markBooked } = require("../src/utils/slots");

// Small helper: turn "10:30" on 2026-12-19 into a Date.
const at = (hhmm) => new Date(`2026-12-19T${hhmm}:00Z`);

test("touching times do not overlap, crossing times do", () => {
  // 10:30 starts exactly when 10:00–10:30 ends, so it is allowed.
  assert.equal(overlaps(at("10:00"), at("10:30"), at("10:30"), at("11:00")), false);
  // 10:15 starts inside 10:00–10:30, so it clashes.
  assert.equal(overlaps(at("10:00"), at("10:30"), at("10:15"), at("10:45")), true);
});

test("a 30-minute service makes 12 slots with a 10-minute rest", () => {
  const slots = makeSlots(at("00:00"), 30); // One day, 30-minute appointments.
  assert.equal(slots.length, 12); // 9:00, 9:40, ... last start 16:20.
  assert.equal(slots[0].startsAt.toISOString(), "2026-12-19T09:00:00.000Z");
  assert.equal(slots[1].startsAt.toISOString(), "2026-12-19T09:40:00.000Z");
});

test("a service with no duration makes no slots", () => {
  // 0 minutes is not a real appointment, so the diary page stays empty.
  assert.deepEqual(makeSlots(at("00:00"), 0), []);
  // Negative minutes would loop forever without the guard in slots.js.
  assert.deepEqual(makeSlots(at("00:00"), -30), []);
});

test("a booked time makes only its slot unavailable", () => {
  const slots = makeSlots(at("00:00"), 30); // Same 12 slots as above.
  // Pretend someone already booked 9:40–10:10.
  const result = markBooked(slots, [{ startsAt: at("09:40"), endsAt: at("10:10") }]);
  assert.equal(result[0].available, true); // 9:00 slot is still free.
  assert.equal(result[1].available, false); // 9:40 slot is taken.
  assert.equal(result[2].available, true); // 10:20 slot is free again.
});
