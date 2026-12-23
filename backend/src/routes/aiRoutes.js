const express = require("express");
const router = express.Router();

const {
  getAICommentary,
  askMatchQuestion
} = require("../controllers/aiController");

const { authenticateToken } =
  require("../middleware/authMiddleware");

const { rateLimit } = require("express-rate-limit");

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many AI requests. Please try again later."
  }
});

// AI commentary.
router.get(
  "/:matchId/commentary",
  authenticateToken,
  aiLimiter,
  getAICommentary
);

// Ask the Match.
router.post(
  "/:matchId/ask",
  authenticateToken,
  aiLimiter,
  askMatchQuestion
);

module.exports = router;