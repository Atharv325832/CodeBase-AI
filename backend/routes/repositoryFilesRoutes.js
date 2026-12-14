const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware.js");
const { fetchRepositoryFiles, getRepositoryFiles, } = require("../controllers/repositoryFileController.js");
const { generateRepositoryChunks, } = require("../controllers/chunkController.js");
const { generateRepositoryEmbeddings } = require("../controllers/embeddingController.js");
const { searchRepository } = require("../controllers/searchController.js");
const { askRepository } = require("../controllers/ragController.js");
const { analyzeRepositoryArchitecture } = require("../controllers/architectureController.js");

// Fetch files from GitHub
router.post("/:repositoryId/files", authMiddleware, fetchRepositoryFiles);
// Retrieve saved files
router.get("/:repositoryId/files", authMiddleware, getRepositoryFiles);
// Generate repository chunks
router.post("/:repositoryId/chunks", authMiddleware, generateRepositoryChunks);
// Generate repository embeddings
router.post("/:repositoryId/embeddings", authMiddleware, generateRepositoryEmbeddings);
// Perform semantic search on repository chunks
router.post("/:repositoryId/search", authMiddleware, searchRepository);
// Ask a question about the repository
router.post("/:repositoryId/ask", authMiddleware, askRepository);
// Analyze repository architecture
router.post("/:repositoryId/architecture", authMiddleware, analyzeRepositoryArchitecture);

module.exports = router;
