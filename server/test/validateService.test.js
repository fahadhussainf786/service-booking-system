// Simple tests for validateService.js.
// Run: node --test test/validateService.test.js
const test = require("node:test"); // Node's built-in test runner.
const assert = require("node:assert"); // Built-in checks.
const { validateService } = require("../src/utils/validateService");

test("a normal service passes", () => {
  // Haircut, $20, 30 minutes — nothing wrong, so error is null.
  assert.equal(
    validateService({ name: "Haircut", price: 20, durationMinutes: 30 }),
    null
  );
  // A free service (price 0) is also fine.
  assert.equal(
    validateService({ name: "Free check", price: 0, durationMinutes: 15 }),
    null
  );
});

test("empty name is rejected", () => {
  // Spaces only = no real name.
  assert.equal(
    validateService({ name: "  ", price: 20, durationMinutes: 30 }),
    "Name is required"
  );
});

test("negative price is rejected", () => {
  // A shop does not pay you $5 to take a haircut.
  assert.equal(
    validateService({ name: "Haircut", price: -5, durationMinutes: 30 }),
    "Price must be 0 or more"
  );
});

test("zero or negative duration is rejected", () => {
  // 0 minutes = no appointment, same rule as slots.js.
  assert.equal(
    validateService({ name: "Haircut", price: 20, durationMinutes: 0 }),
    "durationMinutes must be more than 0"
  );
  assert.equal(
    validateService({ name: "Haircut", price: 20, durationMinutes: -30 }),
    "durationMinutes must be more than 0"
  );
});
