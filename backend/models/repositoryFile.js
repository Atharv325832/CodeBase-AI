const mongoose = require("mongoose");

const repositoryFileSchema = new mongoose.Schema(
  {
    repository: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repository",
      required: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "auth",
      required: true,
    },

    path: {
      type: String,
      required: true,
    },

    sha: {
      type: String,
      required: true,
    },

    size: {
      type: Number,
      default: 0,
    },

    content: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

repositoryFileSchema.index(
  { repository: 1, path: 1 },
  { unique: true }
);

const RepositoryFile = mongoose.model(
  "RepositoryFile",
  repositoryFileSchema
);

module.exports = RepositoryFile;