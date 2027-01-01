
const express = require("express");
const Model = require("../models/UserModel");
const jwt = require("jsonwebtoken");
const auth = require("../middleware/auth");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const crypto = require("crypto");

require("dotenv").config();

const router = express.Router();

// =====================================
// EMAIL CONFIGURATION
// =====================================

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

transporter.verify((error, success) => {
  if (error) {
    console.log("Gmail connection failed:", error);
  } else {
    console.log("MoxcelAI Gmail server is ready!");
  }
});

// Escape user-provided text before inserting it into HTML.
const escapeHTML = (value) =>
  String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

const hashOTP = (otp) =>
  crypto.createHash("sha256").update(String(otp)).digest("hex");


// =====================================
// SIGNUP / ADD USER
// =====================================

router.post("/add", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await Model.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = new Model({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    const result = await user.save();

    res.status(201).json({
      message: "Account created successfully",
      user: {
        _id: result._id,
        name: result.name,
        email: result.email,
      },
    });

  } catch (err) {
    console.log("Signup error:", err);

    res.status(500).json({
      message: "Failed to create account",
    });
  }
});


// =====================================
// LOGIN
// =====================================

router.post("/authenticate", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await Model.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(403).json({
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(403).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        _id: user._id,
        name: user.name,
        email: user.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1h",
      }
    );

    res.status(200).json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
      },
    });

  } catch (err) {
    console.log("Login error:", err);

    res.status(500).json({
      message: "Login failed",
    });
  }
});


// =====================================
// FORGOT PASSWORD - SEND OTP
// =====================================

router.post("/forgot-password", async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();

    if (!email || typeof email !== "string") {
      return res.status(400).json({
        message: "Valid email is required",
      });
    }

    const user = await Model.findOne({ email });

    const response = {
      message:
        "If an account exists, an OTP will be sent to its email.",
    };

    if (!user) {
      return res.status(200).json(response);
    }

    // 60-second resend cooldown
    if (
      user.resetPasswordOtpSentAt &&
      Date.now() - user.resetPasswordOtpSentAt.getTime() < 60000
    ) {
      return res.status(429).json({
        message: "Please wait before requesting another OTP.",
      });
    }

    // Generate 6-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    user.resetPasswordToken = hashOTP(otp);

    user.resetPasswordExpires = new Date(
      Date.now() + 5 * 60 * 1000
    );

    user.resetPasswordOtpAttempts = 0;
    user.resetPasswordOtpSentAt = new Date();
    user.resetPasswordVerifiedAt = undefined;

    await user.save();

    try {
      await transporter.sendMail({
        from: process.env.GMAIL_USER,
        to: user.email,
        subject: "MoxcelAI - Password Reset OTP",
        html: `
          <div style="font-family: Arial; padding: 20px;">
            <h2>MoxcelAI Password Reset</h2>

            <p>Hello ${escapeHTML(user.name)},</p>

            <p>Your password reset OTP is:</p>

            <h1 style="letter-spacing: 8px;">
              ${otp}
            </h1>

            <p>This OTP expires in 5 minutes.</p>

            <p>If you did not request this, ignore this email.</p>
          </div>
        `,
      });

    } catch (mailError) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      user.resetPasswordOtpSentAt = undefined;
      user.resetPasswordOtpAttempts = 0;
      user.resetPasswordVerifiedAt = undefined;

      await user.save();

      throw mailError;
    }

    res.status(200).json(response);

  } catch (err) {
    console.log("Forgot password error:", err);

    res.status(500).json({
      message: "Unable to process request. Please try again.",
    });
  }
});


// =====================================
// VERIFY OTP
// =====================================

router.post("/verify-otp", async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const { otp } = req.body;

    if (
      !email ||
      typeof otp !== "string" ||
      !/^\d{6}$/.test(otp)
    ) {
      return res.status(400).json({
        message: "Enter a valid 6-digit OTP",
      });
    }

    const user = await Model.findOne({ email });

    if (!user || !user.resetPasswordToken) {
      return res.status(400).json({
        message: "Invalid or expired OTP",
      });
    }

    if (user.resetPasswordVerifiedAt) {
      return res.status(400).json({
        message: "OTP has already been verified",
      });
    }

    if (
      !user.resetPasswordExpires ||
      user.resetPasswordExpires < new Date()
    ) {
      return res.status(400).json({
        message: "OTP expired. Please request a new one.",
      });
    }

    if (user.resetPasswordOtpAttempts >= 5) {
      return res.status(429).json({
        message: "Too many attempts. Request a new OTP.",
      });
    }

    const hashedOTP = hashOTP(otp);

    const isValid = crypto.timingSafeEqual(
      Buffer.from(hashedOTP, "hex"),
      Buffer.from(user.resetPasswordToken, "hex")
    );

    if (!isValid) {
      user.resetPasswordOtpAttempts += 1;
      await user.save();

      return res.status(400).json({
        message: "Incorrect OTP",
      });
    }

    // Mark OTP as verified
    user.resetPasswordVerifiedAt = new Date();
    await user.save();

    // Create short-lived reset token
    const resetToken = jwt.sign(
      {
        _id: user._id,
        purpose: "password-reset",
        otpHash: user.resetPasswordToken,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "10m",
      }
    );

    res.status(200).json({
      message: "OTP verified successfully",
      resetToken,
    });

  } catch (err) {
    console.log("OTP verification error:", err);

    res.status(500).json({
      message: "OTP verification failed",
    });
  }
});


// =====================================
// RESET PASSWORD
// =====================================

router.post("/reset-password", async (req, res) => {
  try {
    const { resetToken, newPassword } = req.body;

    if (
      typeof resetToken !== "string" ||
      typeof newPassword !== "string" ||
      !resetToken ||
      !newPassword
    ) {
      return res.status(400).json({
        message: "Reset token and new password are required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters",
      });
    }

    const decoded = jwt.verify(
      resetToken,
      process.env.JWT_SECRET
    );

    if (decoded.purpose !== "password-reset") {
      return res.status(401).json({
        message: "Invalid reset token",
      });
    }

    const user = await Model.findById(decoded._id);

    if (
      !user ||
      !user.resetPasswordToken ||
      user.resetPasswordToken !== decoded.otpHash ||
      !user.resetPasswordVerifiedAt ||
      !user.resetPasswordExpires ||
      user.resetPasswordExpires < new Date() ||
      Date.now() - user.resetPasswordVerifiedAt.getTime() >
        10 * 60 * 1000
    ) {
      return res.status(401).json({
        message: "Reset session expired. Verify OTP again.",
      });
    }

    // Hash and update password
    user.password = await bcrypt.hash(newPassword, 12);

    // Clear all reset information
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    user.resetPasswordOtpAttempts = 0;
    user.resetPasswordOtpSentAt = undefined;
    user.resetPasswordVerifiedAt = undefined;

    await user.save();

    res.status(200).json({
      message: "Password reset successfully. Please login.",
    });

  } catch (err) {
    console.log("Reset password error:", err);

    res.status(401).json({
      message: "Invalid or expired reset session",
    });
  }
});


// =====================================
// GET ALL USERS
// =====================================

router.get("/getall", auth, async (req, res) => {
  try {
    const users = await Model.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json(users);

  } catch (err) {
    console.log("Get users error:", err);

    res.status(500).json({
      message: "Failed to fetch users",
    });
  }
});


module.exports = router;
