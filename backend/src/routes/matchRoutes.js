const express = require("express");

const {
    authenticateToken,
    authorizeRole
} = require("../middleware/authMiddleware");

const {
    getMatches,
    getMatchDetails,
    getBalls,
    simulateBall
} = require("../controllers/matchController");

const {
    startMatchSimulation,
    stopMatchSimulation
} = require("../controllers/simulationController");

const router = express.Router();

// Public match listing
router.get("/", getMatches);

// Public ball history
router.get("/:matchId/balls", getBalls);

// Admin-only simulator
router.post(
    "/:matchId/simulate",
    authenticateToken,
    authorizeRole("admin"),
    simulateBall
);

// Match details
router.get("/:matchId", getMatchDetails);

// Admin-only simulation control
router.post(
    "/:matchId/start",
    authenticateToken,
    authorizeRole("admin"),
    startMatchSimulation
);

router.post(
    "/:matchId/stop",
    authenticateToken,
    authorizeRole("admin"),
    stopMatchSimulation
);

module.exports = router;