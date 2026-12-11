const mongoose = require("mongoose");
const Repository = require("../models/repository.js");
const { searchRepositoryChunks} = require("../services/vectorSearchService.js");

const searchRepository = async (req, res) => {
    try {
        const { repositoryId } = req.params;
        const { query } = req.body;

        // Step 1: Validate repository ID
        if (!mongoose.Types.ObjectId.isValid(repositoryId)) {
            return res.status(400).json({
                message: "Invalid repository ID",
            });
        }

        // Step 2: Validate search query
        if (!query || typeof query !== "string" || !query.trim()) {
            return res.status(400).json({
                message: "Please provide a valid search query",
            });
        }

        // Step 3: Check repository ownership
        const repository = await Repository.findOne({
            _id: repositoryId,
            user: req.user.id,
        });

        if (!repository) {
            return res.status(404).json({
                message: "Repository not found",
            });
        }
console.log("Repository found:", repository._id.toString());
console.log("Logged-in user:", req.user.id);
        // Step 4: Search relevant code chunks
        const results = await searchRepositoryChunks(
            query.trim(),
            repository._id,
            req.user.id,
            5
        );

        // Step 5: Return results
        return res.status(200).json({
            message: "Semantic search completed successfully",
            query: query.trim(),
            totalResults: results.length,
            results,
        });

    } catch (error) {
        console.error("Repository search error:", error);

        return res.status(500).json({
            message: "Unable to search repository",
        });
    }
};

module.exports = { searchRepository };
