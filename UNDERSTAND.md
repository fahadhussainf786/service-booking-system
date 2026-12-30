# Understand this project — simple version

Think of it as an **online appointment diary** for a salon, clinic, or tutor.

## Only 3 boxes of data

1. **User** — the person. Name, email, password hash, role.
   File: `server/src/models/User.js`
2. **Service** — what can be booked. Example: Haircut, $20, 30 minutes.
   File: `server/src/models/Service.js`
3. **Booking** — one user + one service + one start/end time.
   File: `server/src/models/Booking.js`

That is the whole idea. Everything else is just asking for, saving, or
showing these 3 things.

## What happens when someone books

1. User logs in and gets a JWT token — like a temporary ID card.
   Files: `server/src/routes/auth.js`, `server/src/middleware/auth.js`
2. User picks a service and a start time, for example Haircut at 10:00.
3. Server calculates the end time: 10:00 + 30 minutes = 10:30.
4. Server checks: is there already a booked booking for this same service
   that overlaps 10:00–10:30?
   File: `server/src/routes/bookings.js`
5. If yes, server replies `409` — "That slot is already booked."
6. If no, server saves the booking and replies `201` — created.

Example: Haircut is booked 10:00–10:30.
- New booking at **10:15** → overlaps → rejected.
- New booking at **10:30** → starts exactly when the first ends → allowed.

## The one smart rule, in plain words

Two time ranges overlap when:

```text
existing start < new end   AND   existing end > new start
```

That one check is the heart of this project. In an interview, say:
"I prevent double-booking by checking for overlapping time ranges for the
same service before saving a new booking."

Honest limit to know: this check stops normal overlaps. If two people
book the exact same slot in the exact same instant, both could pass the
check before either saves. A later improvement is a database-level guard
so only one of them can win. Do not claim it is perfect yet.

## What works now, and what does not

Works in the code now:
- Register / login with JWT
- Create and list services
- Create, list, cancel, and reschedule my bookings
- Overlap check on create and reschedule
- Simple React page that lists services
- Free slots for a day: 9:00–17:00 cut into appointments with a
  10-minute rest between them; taken slots say `available: false`
  (like a diary page where booked lines are already crossed out)

Not built yet — do not claim these on a resume yet:
- Booking form in the frontend
- Stripe test payment
- Reminders
- Admin dashboard

## Day 1 question for Fahad

A Haircut is booked 10:00–10:30. Can another customer book the same
Haircut at 10:30? Why?

Answer in your own words. One or two sentences is enough.

## Day 2 question (2026-12-18)

A 30-minute service has slots at 9:00 and then 9:40, not 9:30.
Where did the extra 10 minutes go, and why is that useful?

## Day 3 note (2026-12-20)

`makeSlots` now refuses a duration of 0 or less and returns no slots.
Think of a diary: an appointment that takes no time is not an appointment.
Without this guard, a negative duration would make the slot loop run
forever. Test added in `server/test/slots.test.js` (4 tests, all passing).

Day 3 question: if a service takes 0 minutes, should the diary show
slots for it? Why, in one sentence?

## Day 4 note (2026-12-22)

Before saving a new service, the server now checks it like a shop sign:
name must not be empty, price cannot be negative (0 = free is fine),
and duration must be more than 0 minutes. Bad input gets a clear `400`
error instead of being saved. File: `server/src/utils/validateService.js`,
tests: `server/test/validateService.test.js` (4 tests).

Day 4 question: a service with price 0 is allowed, but duration 0 is
not. Why is one okay and the other not? One sentence is enough.

## Day 5 note (2026-12-25)

Before saving a booking, the server now checks the request like a
diary entry: you must name WHICH service, and the time must be in
the future — you cannot book yesterday's haircut. Bad input gets a
clear `400` error. The same check runs on reschedule. File:
`server/src/utils/validateBooking.js`, tests:
`server/test/validateBooking.test.js` (3 tests, 11 total passing).

Day 5 question: a customer tries to book a haircut for yesterday.
Should the server save it or reject it, and why? One sentence.

## Day 6 note (2026-12-26)

Before saving a new user, the server now checks sign-up like a shop
door: name must not be empty, email must look like an email
(text@text.text), and password must be at least 6 characters. Bad
input gets a clear `400` error instead of a broken account. File:
`server/src/utils/validateAuth.js`, tests:
`server/test/validateAuth.test.js` (3 tests, 14 total passing).

Day 6 question: why do we check the email shape BEFORE saving the
user, instead of saving first and fixing later? One sentence.

## Day 7 note (2026-12-27)

Login now checks its input first, like sign-up did on Day 6: if the
email or password is missing, the server replies `400` "Email and
password are required" without even looking in the database. But if
both are given and one is WRONG, the reply stays vague — `401`
"Invalid email or password" — so an attacker cannot learn whether
the email exists. File: `validateLogin` in
`server/src/utils/validateAuth.js`, tests in
`server/test/validateAuth.test.js` (16 total passing).

Day 7 question: why does login say "Invalid email OR password"
instead of telling you exactly which one was wrong? One sentence.

## Day 8 note (2026-12-28)

Asking for free slots now checks its input first, like booking did
on Day 5: you must say WHICH service and WHICH day, and the day must
be real — `2026-02-31` gets a clear `400` instead of silently
becoming 3 March (that is what JavaScript does with impossible
dates, so the check compares the date back). File:
`server/src/utils/validateAvailability.js`, tests:
`server/test/validateAvailability.test.js` (19 total passing).

Day 8 question: a customer asks for free slots on 2026-02-31.
Should the server show 3 March slots or reject it, and why?
One sentence.

## Day 9 note (2026-12-29)

Cancelling now checks the diary first: only a booking that is still
`booked` AND in the future can be cancelled. A haircut that already
started, or one already cancelled, gets a clear `400` instead of
being silently changed. File: `server/src/utils/canCancel.js`,
tests: `server/test/canCancel.test.js` (22 total passing). The repo
is also now live on GitHub — yesterday's 3 commits pushed it.

Day 9 question: your 10:00 haircut is booked, and at 10:30 you try
to cancel it. Should the server allow it, and why? One sentence.

## Day 10 note (2026-12-30)

There is now a sample menu: Haircut, Tutoring Session, and Free
Consultation in `server/src/data/demoServices.js`. Like a menu in a
shop window, it shows what can be booked, but nothing is saved to
the database yet. Every sample must pass the same service check as a
real service (name, price 0 or more, duration more than 0), and no
name repeats. Tests: `server/test/demoServices.test.js` (25 total
passing).

Day 10 question: why must the sample menu follow the same rules as
real services? One sentence.

## Day 11 note (2026-12-30)

Moving a booking now checks the diary first, like cancelling did on
Day 9: only a booking that is still `booked` AND in the future can
be rescheduled. Yesterday's haircut cannot be moved to tomorrow, and
a cancelled booking cannot be moved at all — both get a clear `400`.
The new time still must pass the future-time check and the
no-double-booking check. File: `server/src/utils/canReschedule.js`,
tests: `server/test/canReschedule.test.js` (28 total passing).

Day 11 question: your haircut was yesterday. Can you reschedule it
to tomorrow, and why? One sentence.
