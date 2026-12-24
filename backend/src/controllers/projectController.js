const Project = require("../models/Project");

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

module.exports = { createProject };