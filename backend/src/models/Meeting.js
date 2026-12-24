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

        decisions: [
            {
                type: String
            }
        ],

        actionItems: [
            {
                type: String
            }
        ]
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Meeting", meetingSchema);