const jwt = require("jsonwebtoken");
const pool = require("../config/db");

// Store recent message timestamps per user.
const messageHistory = new Map();

const MESSAGE_LIMIT = 5;
const TIME_WINDOW = 10000;

// Register chat functionality.
const registerChatSocket = (io) => {

  // Optional authentication middleware.
  // Existing M3 connections can still work without a token.
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next();
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const result = await pool.query(
        `SELECT id, name, role
         FROM users
         WHERE id = $1`,
        [decoded.sub]
      );

      if (result.rows.length === 0) {
        return next(new Error("User not found"));
      }

      socket.data.user = result.rows[0];
      next();

    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {

    console.log("Fan connected:", socket.id);

    // Join a match-specific chat room.
    socket.on("join_chat", async (data, callback) => {
      try {
        if (!socket.data.user) {
          return callback?.({
            success: false,
            message: "Authentication required"
          });
        }

        const { matchId } = data || {};

        if (typeof matchId !== "string" ||
            !/^[a-zA-Z0-9-]{1,50}$/.test(matchId)) {
          return callback?.({
            success: false,
            message: "Invalid match ID"
          });
        }

        const result = await pool.query(
          "SELECT id, slug FROM matches WHERE slug = $1",
          [matchId]
        );

        if (result.rows.length === 0) {
          return callback?.({
            success: false,
            message: "Match not found"
          });
        }

        const match = result.rows[0];

        socket.data.chatMatchId = String(match.id);
        socket.join(`chat:${match.id}`);

        callback?.({
          success: true,
          message: "Joined chat room successfully",
          matchId: match.slug,
          user: socket.data.user.name
        });

      } catch (error) {
        console.error("Join chat error:", error);

        callback?.({
          success: false,
          message: "Unable to join chat"
        });
      }
    });

    // Send a chat message.
    socket.on("send_message", async (data, callback) => {
      try {
        const user = socket.data.user;

        if (!user) {
          return callback?.({
            success: false,
            message: "Authentication required"
          });
        }

        if (!socket.data.chatMatchId) {
          return callback?.({
            success: false,
            message: "Join a match chat room first"
          });
        }

        const message =
          typeof data?.message === "string"
            ? data.message.trim()
            : "";

        if (!message || message.length > 500) {
          return callback?.({
            success: false,
            message: "Message must contain 1 to 500 characters"
          });
        }

        // Basic per-user spam protection.
        const now = Date.now();

        const recentMessages =
          (messageHistory.get(String(user.id)) || [])
            .filter(time => now - time < TIME_WINDOW);

        if (recentMessages.length >= MESSAGE_LIMIT) {
          return callback?.({
            success: false,
            message: "Too many messages. Please wait."
          });
        }

        // Confirm the match still exists.
        const matchResult = await pool.query(
          "SELECT id, slug FROM matches WHERE id = $1",
          [socket.data.chatMatchId]
        );

        if (matchResult.rows.length === 0) {
          return callback?.({
            success: false,
            message: "Match not found"
          });
        }

        const match = matchResult.rows[0];

        // Save the message before broadcasting it.
        const result = await pool.query(
          `INSERT INTO chat_messages
             (match_id, user_id, message)
           VALUES ($1, $2, $3)
           RETURNING id, match_id, user_id, message, created_at`,
          [match.id, user.id, message]
        );

        recentMessages.push(now);
        messageHistory.set(String(user.id), recentMessages);

        const savedMessage = {
          id: result.rows[0].id,
          matchId: match.slug,
          userId: user.id,
          senderName: user.name,
          message: result.rows[0].message,
          createdAt: result.rows[0].created_at
        };

        // Broadcast to every fan in this match room.
        io.to(`chat:${match.id}`).emit(
          "new_chat_message",
          savedMessage
        );

        callback?.({
          success: true,
          message: "Message sent successfully",
          chatMessage: savedMessage
        });

      } catch (error) {
        console.error("Send message error:", error);

        callback?.({
          success: false,
          message: "Unable to send message"
        });
      }
    });

    // Leave the chat room.
    socket.on("leave_chat", () => {
      if (socket.data.chatMatchId) {
        socket.leave(`chat:${socket.data.chatMatchId}`);
        socket.data.chatMatchId = null;
      }
    });

    socket.on("disconnect", () => {
      console.log("Fan disconnected:", socket.id);
    });
  });
};

module.exports = registerChatSocket;