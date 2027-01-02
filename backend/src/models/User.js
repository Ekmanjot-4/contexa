const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,// mandatory to be non null
            unique: true,// should be unique in whole db
            lowercase: true,
            trim: true
        },
// we never store the users own password we always store it using bcryptjs- which converts it into a random string
        passwordHash: {
            type: String,
            required: true
        },
        emailVerified: {
            type: Boolean,
            default: false
        },
        
        emailVerificationToken: {
            type: String,
            default: null
        },
        
        emailVerificationExpires: {
            type: Date,
            default: null
        },
        
        passwordResetToken: {
            type: String,
            default: null
        },

        passwordResetExpires: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
        // adds createdAt, updatedAt attributes
    }
);

module.exports = mongoose.model("User", userSchema);