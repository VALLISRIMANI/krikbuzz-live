const express = require("express");
const router = express.Router();

const {
  getChatMessages,
  deleteChatMessage
} = require("../controllers/chatController");

const {
  authenticateToken,
  authorizeRole
} = require("../middleware/authMiddleware");

// Retrieve previous messages.
router.get(
  "/:matchId/messages",
  authenticateToken,
  getChatMessages
);

// Admin-only message deletion.
router.delete(
  "/messages/:messageId",
  authenticateToken,
  authorizeRole("admin"),
  deleteChatMessage
);

module.exports = router;