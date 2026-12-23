const express = require("express");
const router = express.Router();

const {
  getLeaderboard,
  getMyRank
} = require("../controllers/leaderboardController");

const { authenticateToken } =
  require("../middleware/authMiddleware");

// Public global leaderboard.
router.get("/", getLeaderboard);

// Logged-in user's rank.
router.get("/me", authenticateToken, getMyRank);

module.exports = router;