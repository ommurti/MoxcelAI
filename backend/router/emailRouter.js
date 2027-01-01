
const express = require("express");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Model = require("../model/userModel");

const {
    sendPasswordResetOTP,
} = require("../services/emailService");

const router = express.Router();

// Hash OTP before storing
const hashOTP = (otp) => {
    return crypto
        .createHmac("sha256", process.env.JWT_SECRET)
        .update(String(otp))
        .digest("hex");
};


// =====================================
// FORGOT PASSWORD - SEND OTP
// =====================================

router.post("/forgot-password", async (req, res) => {

    try {

        const { email } = req.body;

        if (typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                message: "Valid email is required",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await Model.findOne({
            email: normalizedEmail,
        });

        const response = {
            message: "If an account exists, an OTP will be sent to its email.",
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
                message: "Please wait 60 seconds before requesting another OTP.",
            });
        }

        // Generate 6-digit OTP
        const otp = crypto
            .randomInt(100000, 1000000)
            .toString();

        user.resetPasswordToken = hashOTP(otp);

        // OTP expires after 5 minutes
        user.resetPasswordExpires = new Date(
            Date.now() + 5 * 60 * 1000
        );

        user.resetPasswordOtpAttempts = 0;
        user.resetPasswordOtpSentAt = new Date();
        user.resetPasswordVerifiedAt = undefined;

        await user.save();

        try {

            await sendPasswordResetOTP(
                user.email,
                otp,
                user.name
            );

        } catch (mailError) {

            // Clear OTP if email sending fails
            user.resetPasswordToken = undefined;
            user.resetPasswordExpires = undefined;
            user.resetPasswordOtpAttempts = 0;
            user.resetPasswordOtpSentAt = undefined;
            user.resetPasswordVerifiedAt = undefined;

            await user.save();

            throw mailError;
        }

        return res.status(200).json(response);

    } catch (err) {

        console.log("Forgot Password Error:", err);

        return res.status(500).json({
            message: "Unable to send OTP. Please try again.",
        });
    }

});


// =====================================
// VERIFY OTP
// =====================================

router.post("/verify-otp", async (req, res) => {

    try {

        const { email, otp } = req.body;

        if (
            typeof email !== "string" ||
            typeof otp !== "string" ||
            !email.trim() ||
            !/^\d{6}$/.test(otp)
        ) {
            return res.status(400).json({
                message: "Enter a valid email and 6-digit OTP",
            });
        }

        const user = await Model.findOne({
            email: email.trim().toLowerCase(),
        });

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

        const submittedHash = hashOTP(otp);

        const isValid = crypto.timingSafeEqual(
            Buffer.from(submittedHash, "hex"),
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

        // Allow 10 minutes to complete password reset
        user.resetPasswordExpires = new Date(
            Date.now() + 10 * 60 * 1000
        );

        await user.save();

        // Generate password reset token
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

        return res.status(200).json({
            message: "OTP verified successfully",
            resetToken,
        });

    } catch (err) {

        console.log("Verify OTP Error:", err);

        return res.status(500).json({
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
            user.resetPasswordExpires < new Date()
        ) {
            return res.status(401).json({
                message: "Invalid or expired reset session",
            });
        }

        // Hash new password
        user.password = await bcrypt.hash(newPassword, 12);

        // Clear reset information
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        user.resetPasswordOtpAttempts = 0;
        user.resetPasswordOtpSentAt = undefined;
        user.resetPasswordVerifiedAt = undefined;

        await user.save();

        return res.status(200).json({
            message: "Password reset successfully. Please login.",
        });

    } catch (err) {

        console.log("Reset Password Error:", err);

        return res.status(401).json({
            message: "Invalid or expired reset session",
        });
    }

});


module.exports = router;
