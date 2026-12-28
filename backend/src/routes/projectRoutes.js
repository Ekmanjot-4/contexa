const express = require("express");
const { aiLimiter } = require("../middleware/rateLimiter");
const {
    createProject,
    getProjects,
    getProjectContextController,
    askProjectQuestion
} = require("../controllers/projectController");

const {
    createMeeting,
    getMeetings,
    getMeetingById
} = require("../controllers/meetingController");

const protect = require("../middleware/authMiddleware");
const protectProject = require("../middleware/projectMiddleware");

const router = express.Router();

router.post("/", protect, createProject);

router.get("/", protect, getProjects);

router.post(
    "/:projectId/meetings",
    protect,
    protectProject,
    createMeeting
);

router.get(
    "/:projectId/meetings",
    protect,
    protectProject,
    getMeetings
);

router.get(
    "/:projectId/meetings/:meetingId",
    protect,
    protectProject,
    getMeetingById
);

router.get(
    "/:projectId/context",
    protect,
    protectProject,
    getProjectContextController
);

router.post(
    "/:projectId/ask",
    aiLimiter,
    protect,
    protectProject,
    askProjectQuestion
);

module.exports = router;