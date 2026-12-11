const Repository = require("../models/repository.js");
const RepositoryChunk = require("../models/repositoryChunks.js");

const {
  generateEmbedding,
} = require("../services/embeddingService.js");

// Wait for a specified number of milliseconds
const delay = (ms) => {return new Promise((resolve) => setTimeout(resolve, ms));};

// Generate embedding with automatic retry on rate limits
const generateEmbeddingWithRetry = async (content,maxRetries = 3) => {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const embedding = await generateEmbedding(content);

      return embedding;
    } catch (error) {
      const statusCode = error.response?.status;

      // Retry only when Gemini returns 429
      if (statusCode === 429 && attempt < maxRetries) {
        const waitTime = 60000;

        console.log(
          `Gemini rate limit reached. Waiting 60 seconds. Retry ${attempt + 1}/${maxRetries}`
        );

        await delay(waitTime);

        continue;
      }

      throw error;
    }
  }
};

const generateRepositoryEmbeddings = async (req, res) => {
  try {
    const { repositoryId } = req.params;

    const repository = await Repository.findOne({
      _id: repositoryId,
      user: req.user.id,
    });

    if (!repository) {
      return res.status(404).json({
        message: "Repository not found",
      });
    }

    const chunks = await RepositoryChunk.find({
      repository: repository._id,
      user: req.user.id,
      isEmbedded: false,
    });

    if (chunks.length === 0) {
      return res.status(200).json({
        message: "No chunks need embedding",
        totalChunks: 0,
        successCount: 0,
        failedCount: 0,
      });
    }

    let successCount = 0;
    let failedCount = 0;

    console.log(`Starting embedding for ${chunks.length} chunks`);

    for (const chunk of chunks) {
      try {
        console.log(
          `Processing chunk ${successCount + failedCount + 1}/${chunks.length}`
        );

        const embedding = await generateEmbeddingWithRetry(
          chunk.content,
          3
        );

        chunk.embedding = embedding;
        chunk.isEmbedded = true;

        await chunk.save();

        successCount++;

        console.log(
          `Successfully embedded chunk: ${chunk._id}`
        );
      } catch (error) {
        failedCount++;

        console.error(
          `Embedding failed for chunk ${chunk._id}:`,
          error.response?.data || error.message
        );
      }
    }

    return res.status(200).json({
      message: "Repository embedding process completed",
      totalChunks: chunks.length,
      successCount,
      failedCount,
    });

  } catch (error) {
    console.error(
      "Generate repository embeddings error:",
      error
    );

    return res.status(500).json({
      message: "Unable to generate repository embeddings",
    });
  }
};

module.exports = { generateRepositoryEmbeddings };
