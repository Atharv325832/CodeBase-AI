const express = require("express");
const { connectRepository, getRepositories } = require("../controllers/repositoryController.js");
const authMiddleware = require("../middleware/authMiddleware.js");

const router = express.Router();
router.post("/connect", authMiddleware, connectRepository);
router.get("/", authMiddleware, getRepositories);

module.exports = router;
