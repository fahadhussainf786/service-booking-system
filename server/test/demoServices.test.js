// Simple tests for demoServices.js.
// Run: node --test test/demoServices.test.js
const test = require("node:test"); // Node's built-in test runner.
const assert = require("node:assert"); // Built-in checks.
const { demoServices } = require("../src/data/demoServices"); // The sample menu.
const { validateService } = require("../src/utils/validateService"); // The service check.

test("every demo service passes the normal service check", () => {
  // No sample may break the rules a real service must follow.
  for (const service of demoServices) {
    assert.equal(validateService(service), null, service.name);
  }
});

test("demo service names are not repeated", () => {
  // A menu with "Haircut" twice would confuse the customer.
  const names = demoServices.map((service) => service.name); // Just the names.
  assert.equal(new Set(names).size, names.length); // All names are different.
});

test("there is at least one demo service to show", () => {
  // An empty sample menu would show a new user nothing.
  assert.ok(demoServices.length > 0);
});
