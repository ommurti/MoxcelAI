const express = require("express");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const Model = require("../model/userModel");
const { sendPasswordResetEmail } = require("../services/emailService");

const router = express.Router();


// =====================================
// FORGOT PASSWORD
// =====================================

router.post("/forgot-password", async (req, res) => {

    try {

        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        const user = await Model.findOne({
            email: email.trim().toLowerCase()
        });

        // Generic response protects against revealing registered emails
        if (!user) {
            return res.status(200).json({
                message: "If the email is registered, a reset link has been sent."
            });
        }

        // Generate secure random token
        const resetToken = crypto.randomBytes(32).toString("hex");

        // Hash token before storing in MongoDB
        const hashedToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        // Store token and expiry
        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

        await user.save();

        // Create frontend reset link
        const resetLink =
            `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

        // Send email
        await sendPasswordResetEmail(user.email, resetLink);

        return res.status(200).json({
            message: "If the email is registered, a reset link has been sent."
        });

    } catch (err) {

        console.log("Forgot Password Error:", err);

        return res.status(500).json({
            message: "Unable to process password reset request"
        });

    }

});


// =====================================
// RESET PASSWORD
// =====================================

router.post("/reset-password", async (req, res) => {

    try {

        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
            return res.status(400).json({
                message: "Token and new password are required"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters long"
            });
        }

        // Hash received token
        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Find user with valid token
        const user = await Model.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                message: "Reset link is invalid or expired"
            });
        }

        // Hash new password using bcrypt
        const hashedPassword = await bcrypt.hash(newPassword, 12);

        user.password = hashedPassword;

        // Remove reset token after successful reset
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;

        await user.save();

        return res.status(200).json({
            message: "Password reset successfully. Please login."
        });

    } catch (err) {

        console.log("Reset Password Error:", err);

        return res.status(500).json({
            message: "Failed to reset password"
        });

    }

});

module.exports = router;