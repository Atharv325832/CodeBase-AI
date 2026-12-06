const express = require("express");
const router = express.Router();
const { fetchRepositoryFiles,getRepositoryFiles } = require("../controllers/repositoryFileController.js");
const authMiddleware = require("../middleware/authMiddleware.js");

router.post(
    "/:repositoryId/files",
    authMiddleware,
    fetchRepositoryFiles
);

router.get(
    "/:repositoryId/files",
    authMiddleware,
    getRepositoryFiles
);

module.exports = router;