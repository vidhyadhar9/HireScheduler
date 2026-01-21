const mongoose = require("mongoose");

const USER_ROLES = ["ADMIN", "CANDIDATE"];

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Invalid email format"]
    },
    role: {
      type: String,
      enum: USER_ROLES,
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Index for faster filtering by role/email
userSchema.index({ role: 1, email: 1 });

module.exports = mongoose.model("User", userSchema);
