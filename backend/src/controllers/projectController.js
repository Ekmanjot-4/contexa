const Project = require("../models/Project");
const { getProjectContext } = require("../services/contextService");
const { answerProjectQuestion } = require("../services/answerService");
const createProject = async (req, res) => {
    try {
        const { name, description } = req.body;

        const project = await Project.create({
            userId: req.userId,
            name,
            description
        });

        res.status(201).json({
            message: "Project created successfully",
            project
        });

    } catch (error) {
        res.status(500).json({
            message: "Project creation failed",
            error: error.message
        });
    }
};
const getProjects = async (req, res) => {
    try {
        const projects = await Project.find({
            userId: req.userId
        }).sort({ createdAt: -1 });

        res.status(200).json({
            projects
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch projects",
            error: error.message
        });
    }
};
const getProjectContextController = async (req, res) => {
    try {
        const context = await getProjectContext(req.params.projectId);

        res.status(200).json({
            projectId: req.params.projectId,
            context
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve project context",
            error: error.message
        });
    }
};
const askProjectQuestion = async (req, res) => {
    try {
        const { question } = req.body;

        if (!question) {
            return res.status(400).json({
                message: "Question is required"
            });
        }
        if (question.length > 5000) {
            return res.status(400).json({
                message: "Question is too long"
            });
        }

        const context = await getProjectContext(req.params.projectId);

        const answer = await answerProjectQuestion(
            question,
            context
        );

        res.status(200).json({
            question,
            answer
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to answer question",
            error: error.message
        });
    }
};
module.exports = { createProject ,getProjects, getProjectContextController , askProjectQuestion};