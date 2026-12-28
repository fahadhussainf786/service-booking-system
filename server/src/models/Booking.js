const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    service: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    status: {
      type: String,
      enum: ["booked", "cancelled", "completed"],
      default: "booked",
    },
    paymentStatus: {
      type: String,
      enum: ["unpaid", "test-paid", "refunded"],
      default: "unpaid",
    },
  },
  { timestamps: true }
);

// The no-double-booking rule is enforced in routes/bookings.js with an
// overlapping-range query before insert, so two requests for the same
// service at the same time cannot both succeed.
bookingSchema.index({ service: 1, startsAt: 1, status: 1 });

module.exports = mongoose.model("Booking", bookingSchema);
