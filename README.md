# Service Booking System

A small MERN appointment-booking app for a clinic, salon, or tutor.
A customer books a service at a time; the server rejects overlapping
bookings for the same service.

New to this code? Read [UNDERSTAND.md](UNDERSTAND.md) first — it explains
the whole project in simple words.

- **Stack:** React (Vite) + Node.js / Express + MongoDB (Mongoose) + JWT auth
- **Size:** about 299 lines of our own JS/JSX — kept small on purpose
- **Status:** backend API and a simple service-list page are built and
  pushed to GitHub (github.com/fahadhussainf786/service-booking-system).

## What works now

1. Auth — register / login with JWT
2. Services — create a service (name, price, duration) and list services
3. Booking — create a booking; overlapping bookings for the same service
   are rejected with `409` (the core rule, in `server/src/routes/bookings.js`)
4. My bookings — list, cancel, and reschedule, with the same overlap check
5. Frontend — simple React page that lists services from the API
6. Availability — `GET /api/bookings/availability?serviceId=...&date=2026-12-19`
   cuts 9:00–17:00 UTC into slots (service duration + 10-minute buffer)
   and marks taken slots `available: false` (`server/src/utils/slots.js`,
   tested by `node --test server/test/slots.test.js`)
7. Service check — creating a service now rejects an empty name, a
   negative price, or a duration of 0/less with `400`
   (`server/src/utils/validateService.js`,
   tested by `node --test server/test/validateService.test.js`)
8. Booking check — creating/rescheduling a booking now rejects a
   missing service or a past/invalid start time with `400`
   (`server/src/utils/validateBooking.js`,
   tested by `node --test server/test/validateBooking.test.js`)
9. Sign-up check — registering now rejects an empty name, an email
   that does not look like an email, or a password under 6 characters
   with `400` (`server/src/utils/validateAuth.js`,
   tested by `node --test server/test/validateAuth.test.js`)
10. Login check — logging in with a missing email or password now
    gets a clear `400` before any database lookup; a wrong email or
    password still gets the same vague `401` either way
    (`validateLogin` in `server/src/utils/validateAuth.js`)
11. Availability check — asking for free slots without a service,
    or with a missing/wrong-shape/impossible date (like 2026-02-31),
    now gets a clear `400` before any database lookup
    (`server/src/utils/validateAvailability.js`,
    tested by `node --test server/test/validateAvailability.test.js`)
12. Cancel check — cancelling now only works for a booking that is
    still `booked` and in the future; an already-started or
    already-cancelled booking gets a clear `400`
    (`server/src/utils/canCancel.js`,
    tested by `node --test server/test/canCancel.test.js`)
13. Demo services — a small sample menu (Haircut, Tutoring Session,
    Free Consultation) in `server/src/data/demoServices.js`; every
    sample passes the normal service check, tested by
    `node --test server/test/demoServices.test.js`. Not saved to the
    database yet — a seed step can save them later.
14. Reschedule check — moving a booking now only works for a booking
    that is still `booked` and in the future; an already-started or
    already-cancelled booking gets a clear `400`
    (`server/src/utils/canReschedule.js`,
    tested by `node --test server/test/canReschedule.test.js`)

## Not built yet

- Booking form in the frontend
- Stripe test-mode payment (test mode only when added — no real charges)
- Reminders
- Admin dashboard
- Saving the demo services to the database (seed step)

Known limit: the overlap check stops normal double-booking. Two requests
for the exact same slot in the exact same instant could both pass the
check before either saves; a database-level guard is a planned improvement.

## Run it

```bash
# server
cd server
cp .env.example .env   # fill MONGO_URI + JWT_SECRET, never commit .env
npm install
npm run dev            # http://localhost:5000

# client
cd client
npm install
npm run dev            # http://localhost:5173
```

## Resume line (use only for what is built)

*Built a MERN service booking API with JWT auth and overlap checking to
prevent double-booking, plus cancel and reschedule.*
