const { extractMeetingData } = require("../services/extractionService");
const { createMeetingGraph } = require("../services/graphService");
const maskPII = require("../utils/maskPII");
const Meeting = require("../models/Meeting");

const createMeeting = async (req, res) => {
    try {
        // meeting details come from req body 
        const { title, meetingDate, transcript } = req.body;
        if (!title || !meetingDate || !transcript) {
            return res.status(400).json({
                message: "Title, meeting date and transcript are required"
            });
        }

if (transcript.length > 500000) {
    return res.status(400).json({
        message: "Transcript is too large"
    });
}
        const meeting = await Meeting.create({
            // comes from url ,params is the values extracted from the url 
            // this means take project id from the url and attach this meeting to that project 
            projectId: req.params.projectId,// which project basically 
            title,
            meetingDate,
            transcript
        });
        let extractedData=null;
        if(transcript){
            extractedData=await extractMeetingData(transcript);
            console.log(
                "EXTRACTED DATA:",
                maskPII(JSON.stringify(extractedData, null, 2))
            );
            meeting.extractedData= extractedData;
            await meeting.save();
            await createMeetingGraph(
                req.params.projectId,
                meeting._id.toString(),
                meeting.title,
                meeting.meetingDate,
                extractedData
            );
        }
        res.status(201).json({
            message: "Meeting created successfully",
            meeting,
            extractedData
        });

    } catch (error) {
        res.status(500).json({
            message: "Meeting creation failed",
            error: error.message
        });
    }
};
const getMeetings = async (req, res) => {
    try {
        // find means we are asking mongodb to find all meetings with this project if and return em 
        const meetings = await Meeting.find({
            projectId: req.params.projectId
        });

        res.status(200).json({
            meetings
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch meetings",
            error: error.message
        });
    }
};
const getMeetingById = async (req, res) => {
    try {
        const meeting = await Meeting.findOne({
            _id: req.params.meetingId,
            projectId: req.params.projectId
        });

        if (!meeting) {
            return res.status(404).json({
                message: "Meeting not found"
            });
        }

        res.status(200).json({
            meeting
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch meeting",
            error: error.message
        });
    }
};
module.exports = { createMeeting , getMeetings , getMeetingById};