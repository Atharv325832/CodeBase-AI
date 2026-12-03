const express = require("express");
const router = express.Router();
const {Register,Login,Logout,getMe} = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

// Public routes
router.post("/register", Register);
router.post("/login", Login);

// Protected route
router.get("/me", authMiddleware, getMe);

// Logout
router.post("/logout", Logout);

module.exports = router;
