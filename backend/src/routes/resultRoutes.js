const express = require("express");
const router = express.Router();

const { declareMatchResult } =
  require("../controllers/resultController");

const {
  authenticateToken,
  authorizeRole
} = require("../middleware/authMiddleware");

router.patch(
  "/:matchId/result",
  authenticateToken,
  authorizeRole("admin"),
  declareMatchResult
);

module.exports = router;