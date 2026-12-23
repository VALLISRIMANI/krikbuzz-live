const express = require("express");
const { rateLimit } = require("express-rate-limit");
const { authenticateToken } = require("../middleware/authMiddleware");

const {
    signup,
    login
} = require("../controllers/authController");

const router = express.Router();

router.get("/me", authenticateToken, (req, res) => {
    res.status(200).json({
        message: "Authenticated successfully",
        user: req.user
    });
});

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        message: "Too many authentication attempts. Try again later."
    }
});

router.post("/signup", authLimiter, signup);
router.post("/login", authLimiter, login);

module.exports = router;