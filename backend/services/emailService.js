const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",

    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

const sendPasswordResetEmail = async (email, resetLink) => {

    const mailOptions = {
        from: `"MoxelAI" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "MoxelAI - Password Reset Request",

        html: `
            <div style="
                font-family: Arial, sans-serif;
                max-width: 500px;
                margin: auto;
                padding: 25px;
                background: #f8f9f8;
                border-radius: 10px;
            ">

                <h2 style="color: #2F6B4F;">
                    MoxelAI
                </h2>

                <h3>Password Reset Request</h3>

                <p>
                    We received a request to reset your MoxelAI password.
                </p>

                <p>
                    Click the button below to create a new password.
                </p>

                <a href="${resetLink}"
                    style="
                        display: inline-block;
                        padding: 12px 22px;
                        background: #2F6B4F;
                        color: white;
                        text-decoration: none;
                        border-radius: 6px;
                    ">
                    Reset Password
                </a>

                <p style="margin-top: 20px;">
                    This link will expire in 15 minutes.
                </p>

                <p>
                    If you did not request a password reset,
                    you can safely ignore this email.
                </p>

                <br>

                <p>Regards,<br>Team MoxelAI</p>

            </div>
        `,
    };

    await transporter.sendMail(mailOptions);
};

module.exports = { sendPasswordResetEmail };
