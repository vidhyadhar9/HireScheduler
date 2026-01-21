const mongoose = require("mongoose");

const BOOKING_STATUS = ["BOOKED", "CANCELLED"];

const bookingSchema = new mongoose.Schema(
  {
    slotId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Slot",
      required: true
    },
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    status: {
      type: String,
      enum: BOOKING_STATUS,
      default: "BOOKED"
    },
    bookedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: false
  }
);

// Prevent duplicate booking per candidate per slot
bookingSchema.index(
  { slotId: 1, candidateId: 1 },
  { unique: true }
);

// Helpful for capacity checks
bookingSchema.index({ slotId: 1, status: 1 });

module.exports = mongoose.model("Booking", bookingSchema);
