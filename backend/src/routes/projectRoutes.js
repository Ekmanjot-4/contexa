const express = require("express");
const { createProject } = require("../controllers/projectController");
const { createMeeting ,getMeetings , getMeetingById} = require("../controllers/meetingController");
const protect = require("../middleware/authMiddleware");
const router = express.Router();
router.post("/",protect,createProject);
router.post("/:projectId/meetings", protect, createMeeting);
router.get("/:projectId/meetings", protect, getMeetings);
router.get("/:projectId/meetings/:meetingId", protect, getMeetingById);

module.exports = router;