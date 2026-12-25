const express = require("express");
const {
    authenticateToken,
    authorizeRole
} = require("../middleware/authMiddleware");

const {
    createMatch,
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

// Public match listing and ball history.
router.get("/", getMatches);
router.get("/:matchId/balls", getBalls);

// Admin-only match creation and simulation controls.
router.post("/", authenticateToken, authorizeRole("admin"), createMatch);
router.post("/:matchId/simulate", authenticateToken, authorizeRole("admin"), simulateBall);
router.post("/:matchId/start", authenticateToken, authorizeRole("admin"), startMatchSimulation);
router.post("/:matchId/stop", authenticateToken, authorizeRole("admin"), stopMatchSimulation);

// Keep the generic match detail route after the specific routes.
router.get("/:matchId", getMatchDetails);

module.exports = router;
