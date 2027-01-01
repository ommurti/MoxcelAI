
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
    },
});

// =====================================
// SEND PASSWORD RESET OTP
// =====================================

const sendPasswordResetOTP = async (email, otp, name) => {

    const mailOptions = {
        from: `"MoxcelAI" <${process.env.GMAIL_USER}>`,
        to: email,
        subject: "MoxcelAI - Password Reset OTP",

        html: `
        <div style="
            font-family: Arial, sans-serif;
            max-width: 500px;
            margin: auto;
            padding: 25px;
            background: #f8f9f8;
            border-radius: 10px;
            color: #333;
        ">

            <h2 style="color: #2F6B4F;">
                MoxcelAI
            </h2>

            <h3>Password Reset Verification</h3>

            <p>Hello ${String(name || "User").replace(/[&<>"']/g, "")},</p>

            <p>
                We received a request to reset your MoxcelAI password.
            </p>

            <p>Your One-Time Password (OTP) is:</p>

            <div style="
                background: #e8f5ed;
                padding: 18px;
                text-align: center;
                border-radius: 8px;
                margin: 20px 0;
            ">
                <h1 style="
                    color: #2F6B4F;
                    letter-spacing: 10px;
                    margin: 0;
                ">
                    ${otp}
                </h1>
            </div>

            <p>
                This OTP is valid for <b>5 minutes</b>.
            </p>

            <p>
                Do not share this OTP with anyone.
            </p>

            <p>
                If you did not request a password reset,
                please ignore this email.
            </p>

            <br>

            <p>Regards,<br>Team MoxcelAI</p>

        </div>
        `,
    };

    return await transporter.sendMail(mailOptions);
};


// =====================================
// VERIFY EMAIL CONNECTION
// =====================================

const verifyEmailConnection = async () => {
    return await transporter.verify();
};


module.exports = {
    sendPasswordResetOTP,
    verifyEmailConnection,
};
