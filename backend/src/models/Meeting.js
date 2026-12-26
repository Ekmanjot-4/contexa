const mongoose = require("mongoose");

const meetingSchema = new mongoose.Schema(
    {
        projectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        meetingDate: {
            type: Date,
            required: true
        },

        audioUrl: {
            type: String
        },

        transcript: {
            type: String
        },

        summary: {
            type: String
        },

        extractedData: {
            meetingDate: {
                type: String,
                default: null
            },

            topics: [{
                type: String
            }],

            decisions: [{
                text: String,
                status: String,
                sourceText: String
            }],

            changes: [{
                item: String,
                from: String,
                to: String,
                reason: {
                    type: String,
                    default: null
                },
                sourceText: String
            }],

            actionItems: [{
                task: String,
                owner: {
                    type: String,
                    default: null
                },
                deadline: {
                    type: String,
                    default: null
                },
                status: String,
                sourceText: String
            }],

            conflicts: [{
                topic: String,
                values: [String],
                resolved: Boolean,
                resolution: {
                    type: String,
                    default: null
                },
                sourceText: String
            }]
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Meeting", meetingSchema);