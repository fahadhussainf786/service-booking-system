// demoServices.js — example services for a first look at the app.
// Think of a sample menu in a shop window: it shows what can be
// booked, but it is not saved to the database by itself.
// A seed step can save these later, after a provider account exists.

// Each item uses the same shape as a real service:
// name, description, price, and how many minutes it takes.
const demoServices = [
  // A short, cheap service: good for testing 30-minute slots.
  { name: "Haircut", description: "Simple haircut", price: 20, durationMinutes: 30 },
  // A longer service: good for testing 60-minute slots.
  { name: "Tutoring Session", description: "One hour of tutoring", price: 40, durationMinutes: 60 },
  // A free service: price 0 is allowed (see validateService.js).
  { name: "Free Consultation", description: "First talk, no charge", price: 0, durationMinutes: 15 },
];

module.exports = { demoServices }; // Let tests (and a future seed step) use it.
