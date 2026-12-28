const mongoose = require("mongoose");

const llmLogSchema = new mongoose.Schema(
    {
        operation: {
            type: String,
            required: true
        },

        model: {
            type: String,
            required: true
        },

        latencyMs: {
            type: Number,
            required: true
        },

        inputTokens: {
            type: Number,
            default: 0
        },

        outputTokens: {
            type: Number,
            default: 0
        },

        totalTokens: {
            type: Number,
            default: 0
        },

        estimatedCost: {
            type: Number,
            default: 0
        },

        success: {
            type: Boolean,
            required: true
        },

        errorMessage: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("LLMLog", llmLogSchema);