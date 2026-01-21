const mongoose = require("mongoose");

const slotSchema = new mongoose.Schema(
  {
    startTime: {
      type: Date,
      required: true
    },
    endTime: {
      type: Date,
      required: true
    },
    capacity: {
      type: Number,
      required: true,
      min: [1, "Capacity must be at least 1"]
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    tags: {
      type: [String],
      default: []
    }
  },
  {
    timestamps: true
  }
);

// Validate startTime < endTime
slotSchema.pre("validate", function (next) {
  if (this.startTime >= this.endTime) {
    return next(new Error("startTime must be before endTime"));
  }
  next();
});

// Index to efficiently detect overlapping slots per admin
slotSchema.index({ createdBy: 1, startTime: 1, endTime: 1 });

module.exports = mongoose.model("Slot", slotSchema);
