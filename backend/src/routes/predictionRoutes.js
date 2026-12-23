const express = require("express");
const router = express.Router();

const {
  submitPrediction,
  getMyPrediction
} = require("../controllers/predictionController");

const { authenticateToken } = require("../middleware/authMiddleware");

// Submit a prediction.
router.post("/:matchId", authenticateToken, submitPrediction);

// Get my prediction.
router.get("/:matchId/me", authenticateToken, getMyPrediction);

module.exports = router;