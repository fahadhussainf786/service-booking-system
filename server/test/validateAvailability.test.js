// Simple tests for validateAvailability.js.
// Run: node --test test/validateAvailability.test.js
const test = require("node:test"); // Node's built-in test runner.
const assert = require("node:assert"); // Built-in checks.
const { validateAvailability } = require("../src/utils/validateAvailability");

test("a normal availability request passes", () => {
  // Haircut service, a real day — nothing wrong, error is null.
  assert.equal(
    validateAvailability({ serviceId: "abc123", date: "2026-12-29" }),
    null
  );
});

test("missing service is rejected", () => {
  // No service named = we do not know whose diary to open.
  assert.equal(
    validateAvailability({ serviceId: "  ", date: "2026-12-29" }),
    "serviceId is required"
  );
});

test("missing, wrong-shape or impossible date is rejected", () => {
  // No date at all.
  assert.equal(
    validateAvailability({ serviceId: "abc123" }),
    "date must look like 2026-12-19"
  );
  // Wrong shape: day first is not year-month-day.
  assert.equal(
    validateAvailability({ serviceId: "abc123", date: "29-12-2026" }),
    "date must look like 2026-12-19"
  );
  // Right shape, but February never has 31 days.
  assert.equal(
    validateAvailability({ serviceId: "abc123", date: "2026-02-31" }),
    "date must look like 2026-12-19"
  );
});
