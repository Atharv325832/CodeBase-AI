const mongoose = require("mongoose");
const Repository = require("../models/repository.js");
const { getArchitectureContext } = require("../services/architectureService.js");
const { generateArchitectureSummary } = require("../services/architectureGenerationService.js");

const analyzeRepositoryArchitecture = async (req, res) => {
    try {
        const { repositoryId } = req.params;

        // 1. Validate repository ID
        if (!mongoose.Types.ObjectId.isValid(repositoryId)) {
            return res.status(400).json({
                message: "Invalid repository ID"
            });
        }

        // 2. Check repository ownership
        const repository = await Repository.findOne({
            _id: repositoryId,
            user: req.user.id
        });

        if (!repository) {
            return res.status(404).json({
                message: "Repository not found"
            });
        }

        // 3. Prepare repository context
        const { context, selectedFiles, totalFiles } = await getArchitectureContext(
            repository._id,
            req.user.id
        );

        if (!context.trim()) {
            return res.status(400).json({
                message: "No repository files found. Fetch files first."
            });
        }

        // 4. Generate architecture report
        const summary = await generateArchitectureSummary(context);

        // 5. Send response
        return res.status(200).json({
            message: "Repository architecture analyzed successfully",
            summary,
            analyzedFiles: selectedFiles,
            totalFiles
        });

    } catch (error) {
        console.error(
            "Architecture analysis error:",
            error.response?.data || error.message
        );

        return res.status(500).json({
            message: "Unable to analyze repository architecture"
        });
    }
};


module.exports = {
    analyzeRepositoryArchitecture
};