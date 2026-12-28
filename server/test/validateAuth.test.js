// Tests for validateRegister — run: node --test server/test/validateAuth.test.js
const test = require("node:test"); // Node's built-in test runner.
const assert = require("node:assert"); // Built-in checks, no install needed.
const { validateRegister, validateLogin } = require("../src/utils/validateAuth");

test("good sign-up details pass", () => {
  // A normal name, email and password should give no error.
  assert.strictEqual(
    validateRegister({ name: "Fahad", email: "fahad@example.com", password: "secret1" }),
    null
  );
});

test("empty name or bad email is rejected", () => {
  // No name means we do not know who is signing up.
  assert.strictEqual(
    validateRegister({ name: "  ", email: "fahad@example.com", password: "secret1" }),
    "Name is required"
  );
  // An email without @ is not an email.
  assert.strictEqual(
    validateRegister({ name: "Fahad", email: "not-an-email", password: "secret1" }),
    "A valid email is required"
  );
});

test("short password is rejected", () => {
  // 5 characters is too short; 6 is the minimum.
  assert.strictEqual(
    validateRegister({ name: "Fahad", email: "fahad@example.com", password: "12345" }),
    "Password must be at least 6 characters"
  );
});

test("login with email and password passes the input check", () => {
  // Both given means no input error; correctness is checked later.
  assert.strictEqual(
    validateLogin({ email: "fahad@example.com", password: "secret1" }),
    null
  );
});

test("login with missing email or password is rejected", () => {
  // Same message for both, so nobody learns which one was missing.
  assert.strictEqual(
    validateLogin({ email: "", password: "secret1" }),
    "Email and password are required"
  );
  assert.strictEqual(
    validateLogin({ email: "fahad@example.com", password: "" }),
    "Email and password are required"
  );
  assert.strictEqual(validateLogin(), "Email and password are required");
});
