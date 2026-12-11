const mongoose = require("mongoose");

const repositoryChunkSchema = new mongoose.Schema(
  {
    repository: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repository",
      required: true,
    },

    file: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RepositoryFile",
      required: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "auth",
      required: true,
    },

    filePath: {
      type: String,
      required: true,
    },

    content: {
      type: String,
      required: true,
    },

    embedding: {
      type: [Number],
      default: undefined,
    },

    isEmbedded: {
      type: Boolean,
      default: false,
    },
    
    chunkIndex: {
      type: Number,
      required: true,
    },

    startLine: {
      type: Number,
      required: true,
    },

    endLine: {
      type: Number,
      required: true,
    },

    language: {
      type: String,
      default: "unknown",
    },
  },
  { timestamps: true }
);

// Prevent duplicate chunks for the same file and position
repositoryChunkSchema.index(
  { file: 1, chunkIndex: 1 },
  { unique: true }
);

const RepositoryChunk = mongoose.model(
  "RepositoryChunk",
  repositoryChunkSchema
);

module.exports = RepositoryChunk;
