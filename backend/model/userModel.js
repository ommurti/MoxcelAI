const { Schema, model } = require("mongoose");

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    // Hashed OTP
    resetPasswordToken: {
      type: String,
      default: undefined,
    },

    // OTP expiry time
    resetPasswordExpires: {
      type: Date,
      default: undefined,
    },

    // Failed OTP attempts
    resetPasswordOtpAttempts: {
      type: Number,
      default: 0,
    },

    // Last OTP sent time
    resetPasswordOtpSentAt: {
      type: Date,
      default: undefined,
    },

    resetPasswordVerifiedAt: {
  type: Date,
  default: undefined,
},


  },
  {
    timestamps: true,
  }
);

module.exports = model("user", userSchema);
