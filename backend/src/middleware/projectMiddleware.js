const Project = require("../models/Project");

const protectProject = async (req, res, next) => {
    try {
        const project = await Project.findOne({
            _id: req.params.projectId,
            userId: req.userId
        });

        if (!project) {
            return res.status(403).json({
                message: "You do not have access to this project"
            });
        }

        req.project = project;

        next();
    } catch (error) {
        res.status(403).json({
            message: "Project access denied"
        });
    }
};

module.exports = protectProject;