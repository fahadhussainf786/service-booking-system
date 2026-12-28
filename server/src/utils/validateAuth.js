// validateAuth.js — check sign-up details before we save a user.
// Think of a shop door: we need your name, a real-looking email,
// and a password that is not too short.

// Returns an error message (string) if something is wrong,
// or null if the sign-up details are fine.
function validateRegister({ name, email, password } = {}) {
  // The name must not be empty or only spaces.
  if (typeof name !== "string" || name.trim() === "") {
    return "Name is required"; // Tell the caller what to fix.
  }
  // The email must look like an email: text, @, text, dot, text.
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return "A valid email is required";
  }
  // The password must be at least 6 characters long.
  if (typeof password !== "string" || password.length < 6) {
    return "Password must be at least 6 characters";
  }
  return null; // All good — no error.
}

// Returns an error message if login input is missing,
// or null if both email and password were given.
// We only check they are present — not whether they are correct.
// Correctness is the database check in routes/auth.js, and its
// error stays vague ("Invalid email or password") on purpose,
// so nobody can guess which one was wrong.
function validateLogin({ email, password } = {}) {
  // No email means we do not know which account to look up.
  if (typeof email !== "string" || email.trim() === "") {
    return "Email and password are required"; // Same message either way.
  }
  // No password means there is nothing to compare.
  if (typeof password !== "string" || password === "") {
    return "Email and password are required";
  }
  return null; // Both given — now the route can check the database.
}

module.exports = { validateRegister, validateLogin }; // Let routes/auth.js use them.
