const bcrypt = require("bcryptjs");
const User = require("../models/User");
const jwt =require("jsonwebtoken");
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

        const user = await User.create({
            name,
            email,
            passwordHash
        });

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

module.exports = { registerUser ,loginUser};
// flow is request->check email exists-> hash pw -> create user -> return user info 