const pool = require("../config/db");

// Get previous messages for a match.
const getChatMessages = async (req, res, next) => {
  try {
    const { matchId } = req.params;

    const requestedLimit = Number.parseInt(req.query.limit, 10);
    const limit = Number.isInteger(requestedLimit)
      ? Math.min(Math.max(requestedLimit, 1), 100)
      : 50;

    const beforeId = req.query.before
      ? Number(req.query.before)
      : null;

    if (beforeId !== null &&
        (!Number.isSafeInteger(beforeId) || beforeId <= 0)) {
      return res.status(400).json({
        success: false,
        message: "Invalid before message ID"
      });
    }

    const matchResult = await pool.query(
      "SELECT id FROM matches WHERE slug = $1",
      [matchId]
    );

    if (matchResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Match not found"
      });
    }

    const matchDbId = matchResult.rows[0].id;

    const result = await pool.query(
      `SELECT
          c.id,
          c.match_id,
          c.user_id,
          u.name AS sender_name,
          c.message,
          c.created_at
       FROM chat_messages c
       JOIN users u ON u.id = c.user_id
       WHERE c.match_id = $1
         AND c.is_deleted = FALSE
         AND ($2::BIGINT IS NULL OR c.id < $2)
       ORDER BY c.id DESC
       LIMIT $3`,
      [matchDbId, beforeId, limit]
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      messages: result.rows.reverse()
    });

  } catch (error) {
    next(error);
  }
};

// Admin soft-deletes an inappropriate message.
const deleteChatMessage = async (req, res, next) => {
  try {
    const { messageId } = req.params;

    if (!/^[1-9]\d*$/.test(messageId) ||
        !Number.isSafeInteger(Number(messageId))) {
      return res.status(400).json({
        success: false,
        message: "Invalid message ID"
      });
    }

    const result = await pool.query(
      `UPDATE chat_messages
       SET is_deleted = TRUE,
           deleted_by = $1,
           deleted_at = CURRENT_TIMESTAMP
       WHERE id = $2
         AND is_deleted = FALSE
       RETURNING id, match_id`,
      [req.user.id, messageId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Message not found or already deleted"
      });
    }

    const deletedMessage = result.rows[0];

    const io = req.app.get("io");

    // Notify fans in the corresponding chat room.
    io.to(`chat:${deletedMessage.match_id}`).emit(
      "chat_message_deleted",
      { messageId: deletedMessage.id }
    );

    return res.status(200).json({
      success: true,
      message: "Chat message deleted successfully",
      messageId: deletedMessage.id
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  getChatMessages,
  deleteChatMessage
};