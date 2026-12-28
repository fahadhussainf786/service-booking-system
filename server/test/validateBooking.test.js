// Simple tests for validateBooking.js.
// Run: node --test test/validateBooking.test.js
const test = require("node:test"); // Node's built-in test runner.
const assert = require("node:assert"); // Built-in checks.
const { validateBooking } = require("../src/utils/validateBooking");

// Fixed "now" so the tests never depend on today's real date.
const now = new Date("2026-12-25T09:00:00Z");

test("a normal future booking passes", () => {
  // Haircut service, tomorrow at 10:00 — nothing wrong, error is null.
  assert.equal(
    validateBooking({ serviceId: "abc123", startsAt: "2026-12-26T10:00:00Z" }, now),
    null
  );
});

test("missing service is rejected", () => {
  // No service named = we do not know what to book.
  assert.equal(
    validateBooking({ serviceId: "  ", startsAt: "2026-12-26T10:00:00Z" }, now),
    "serviceId is required"
  );
});

test("past or invalid time is rejected", () => {
  // Yesterday is already gone — cannot book it.
  assert.equal(
    validateBooking({ serviceId: "abc123", startsAt: "2026-12-24T10:00:00Z" }, now),
    "startsAt must be a valid future date/time"
  );
  // Random text is not a date.
  assert.equal(
    validateBooking({ serviceId: "abc123", startsAt: "tomorrow please" }, now),
    "startsAt must be a valid future date/time"
  );
});
