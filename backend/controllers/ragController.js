const mongoose = require("mongoose");
const Repository = require("../models/repository.js");
const {askRepositoryQuestion} = require("../services/ragService.js");

const askRepository = async (req, res) => {
  try {
    const { repositoryId } = req.params;
    const { query } = req.body;

    // Step 1: Validate repository ID
    if (!mongoose.Types.ObjectId.isValid(repositoryId)) {
      return res.status(400).json({
        message: "Invalid repository ID",
      });
    }

    // Step 2: Validate user's question
    if (!query || typeof query !== "string" || !query.trim()) {
      return res.status(400).json({
        message: "Please provide a valid question",
      });
    }

    // Step 3: Verify repository ownership
    const repository = await Repository.findOne({
      _id: repositoryId,
      user: req.user.id,
    });

    if (!repository) {
      return res.status(404).json({
        message: "Repository not found",
      });
    }

    // Step 4: Execute the RAG pipeline
    const result = await askRepositoryQuestion(
      query.trim(),
      repository._id,
      req.user.id
    );

    // Step 5: Return the answer and sources
    return res.status(200).json({
      message: "Repository question answered successfully",
      query: query.trim(),
      answer: result.answer,
      sources: result.sources,
    });

  } catch (error) {
    console.error(
      "Ask repository question error:",
      error.response?.data || error.message
    );

    return res.status(500).json({
      message: "Unable to answer repository question",
    });
  }
};

module.exports = { askRepository };
