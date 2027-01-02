const bcrypt = require("bcryptjs");
const User = require("../models/User");
const jwt =require("jsonwebtoken");
const { generateToken } = require("../utils/tokenUtils");
const { sendVerificationEmail , sendPasswordResetEmail} = require("../utils/emailService");
// req - request that is coming frm client side that will have some particular attributes
// res -response backend sends bac to whoever made the req
// async allows useof await in the code , await handles ops that take time
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required"
            });
}

if (password.length < 8) {
    return res.status(400).json({
        message: "Password must be at least 8 characters"
    });
}
                const allowedDomain = process.env.ALLOWED_EMAIL_DOMAIN;

        if (
            allowedDomain &&
            !email.toLowerCase().endsWith(`@${allowedDomain}`)
        ) {
            return res.status(403).json({
                message:
                    "Registration is restricted to authorized company accounts"
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const { rawToken, hashedToken } = generateToken();
        const emailVerificationExpires = new Date(
            Date.now() + 24 * 60 * 60 * 1000
        );
        const user = await User.create({
            name,
            email,
            passwordHash,
            emailVerificationToken: hashedToken,
            emailVerificationExpires
        });
        try {
            await sendVerificationEmail(email, rawToken);
        } catch (emailError) {
            await User.findByIdAndDelete(user._id);
            return res.status(500).json({
                message: "Registration failed because verification email could not be sent"
            });
        }
        res.status(201).json({
            message: "User registered successfully",
            user: {          // this api response for auth we dont send pw here or anywhere - actual pw is never stored
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Registration failed",
            error: error.message
        });
    }
};
const verifyEmail = async (req, res) => {
    try {
        const { token } = req.query;

        if (!token) {
            return res.status(400).json({
                message: "Verification token is required"
            });
        }

        const hashedToken = require("crypto")
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const user = await User.findOne({
            emailVerificationToken: hashedToken,
            emailVerificationExpires: { $gt: new Date() }
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid or expired verification token"
            });
        }

        user.emailVerified = true;
        user.emailVerificationToken = null;
        user.emailVerificationExpires = null;

        await user.save();

        res.status(200).json({
            message: "Email verified successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Email verification failed",
            error: error.message
        });
    }
};
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        const user = await User.findOne({ email });

        // Do not reveal whether an account exists
        if (!user) {
            return res.status(200).json({
                message:
                    "If an account exists with this email, a password reset link has been sent"
            });
        }

        const { rawToken, hashedToken } = generateToken();

        const passwordResetExpires = new Date(
            Date.now() + 60 * 60 * 1000
        );

        user.passwordResetToken = hashedToken;
        user.passwordResetExpires = passwordResetExpires;

        await user.save();

        try {
            await sendPasswordResetEmail(email, rawToken);
        } catch (emailError) {
            user.passwordResetToken = null;
            user.passwordResetExpires = null;
            await user.save();

            return res.status(500).json({
                message: "Password reset email could not be sent"
            });
        }

        res.status(200).json({
            message:
                "If an account exists with this email, a password reset link has been sent"
        });

    } catch (error) {
        res.status(500).json({
            message: "Password reset request failed",
            error: error.message
        });
    }
};


const resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
            return res.status(400).json({
                message: "Token and new password are required"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        const hashedToken = require("crypto")
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const user = await User.findOne({
            passwordResetToken: hashedToken,
            passwordResetExpires: { $gt: new Date() }
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid or expired password reset token"
            });
        }

        user.passwordHash = await bcrypt.hash(newPassword, 10);

        user.passwordResetToken = null;
        user.passwordResetExpires = null;

        await user.save();

        res.status(200).json({
            message: "Password reset successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Password reset failed",
            error: error.message
        });
    }
};
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
}
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!isPasswordCorrect) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }
        if (!user.emailVerified) {
            return res.status(403).json({
                message: "Please verify your email before logging in"
            });
        }

        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );
        res.status(200).json({
            message: "Login successful",
            token
        });

    } catch (error) {
        res.status(500).json({
            message: "Login failed",
            error: error.message
        });
    }
};

module.exports = { registerUser ,loginUser , verifyEmail, forgotPassword, resetPassword};
// flow is request->check email exists-> hash pw -> create user -> return user info 
/*Register
   ↓
Validate input
   ↓
Hash password
   ↓
Generate rawToken + hashedToken
   ↓
Store hashedToken + 24h expiry in MongoDB
   ↓
Later: send rawToken in verification email*/