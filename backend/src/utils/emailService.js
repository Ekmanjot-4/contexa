const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

const sendVerificationEmail = async (email, rawToken) => {
    console.log("FRONTEND_URL:", process.env.FRONTEND_URL);
    const verificationUrl =
        `${process.env.FRONTEND_URL}/verify-email?token=${rawToken}`;
    console.log("VERIFICATION URL:", verificationUrl);
    await resend.emails.send({
        from: "Contexa <onboarding@resend.dev>",
        to: [email],
        subject: "Verify your Contexa email",
        html: `
            <h2>Verify your Contexa email</h2>
            <p>Please click the link below to verify your email address:</p>
            <p>
                <a href="${verificationUrl}">
                    Verify Email
                </a>
            </p>
            <p>This link will expire in 24 hours.</p>
        `
    });
};
const sendPasswordResetEmail = async (email, rawToken) => {
    const resetUrl =
        `${process.env.FRONTEND_URL}/reset-password?token=${rawToken}`;

    await resend.emails.send({
        from: "Contexa <onboarding@resend.dev>",
        to: [email],
        subject: "Reset your Contexa password",
        html: `
            <h2>Reset your Contexa password</h2>
            <p>Click the link below to reset your password:</p>
            <p>
                <a href="${resetUrl}">
                    Reset Password
                </a>
            </p>
            <p>This link will expire in 1 hour.</p>
        `
    });
};

module.exports = {
    sendVerificationEmail , sendPasswordResetEmail
};