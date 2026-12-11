const Repository = require("../models/repository.js");
const RepositoryFile = require("../models/repositoryFile.js");
const RepositoryChunk = require("../models/repositoryChunks.js");

const { chunkCode } = require("../services/chunkingService.js");
const path = require("path");

const generateRepositoryChunks = async (req, res) => {
  try {
    // Get repository ID from URL
    const { repositoryId } = req.params;

    // Find repository belonging to logged-in user
    const repository = await Repository.findOne({
      _id: repositoryId,
      user: req.user.id,
    });

    if (!repository) {
      return res.status(404).json({
        message: "Repository not found",
      });
    }

    // Retrieve saved files from MongoDB
    const files = await RepositoryFile.find({
      repository: repository._id,
      user: req.user.id,
    });

    if (files.length === 0) {
      return res.status(404).json({
        message: "No repository files found. Fetch files first.",
      });
    }

    // Generate chunks for every file
    const allChunks = [];

    for (const file of files) {
      // Skip empty files
      if (!file.content || !file.content.trim()) {
        continue;
      }

      // Generate chunks using our service
      const chunks = chunkCode(file.content);

      // Get file extension
      const language =
        path.extname(file.path).slice(1).toLowerCase() || "unknown";

      // Attach database information to every chunk
      for (const chunk of chunks) {
        allChunks.push({
          repository: repository._id,
          file: file._id,
          user: req.user.id,
          filePath: file.path,
          content: chunk.content,
          chunkIndex: chunk.chunkIndex,
          startLine: chunk.startLine,
          endLine: chunk.endLine,
          language,
        });
      }
    }

    //  Remove previously generated chunks
    await RepositoryChunk.deleteMany({
      repository: repository._id,
      user: req.user.id,
    });

    // Save newly generated chunks
    if (allChunks.length > 0) {
      await RepositoryChunk.insertMany(allChunks);
    }

    // Send response
    return res.status(200).json({
      message: "Repository chunking completed successfully",
      totalFiles: files.length,
      totalChunks: allChunks.length,
    });

  } catch (error) {
    console.error("Generate repository chunks error:", error);

    return res.status(500).json({
      message: "Unable to generate repository chunks",
    });
  }
};

module.exports = { generateRepositoryChunks };
