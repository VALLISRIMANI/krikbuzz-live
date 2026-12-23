require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const http = require("http");
const { Server } = require("socket.io");

const pool = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const matchRoutes = require("./routes/matchRoutes");
const predictionRoutes = require("./routes/predictionRoutes");
const resultRoutes = require("./routes/resultRoutes");
const leaderboardRoutes = require("./routes/leaderboardRoutes");
const chatRoutes = require("./routes/chatRoutes");
const aiRoutes = require("./routes/aiRoutes");
const registerMatchSocket = require("./sockets/matchSocket");
const registerChatSocket = require("./sockets/chatSocket");
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();
const server = http.createServer(app);

// Middleware
app.use(helmet());

app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true
}));

app.use(express.json());
app.use(morgan("dev"));

// HTTP health endpoint
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ok"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/predictions", predictionRoutes);
app.use("/api/results", resultRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/ai", aiRoutes);

// Socket.IO initialization
const io = new Server(server, {
    cors: {
        origin: process.env.CLIENT_URL,
        credentials: true
    }
});

// Register match socket events
registerMatchSocket(io);

// Register chat socket events
registerChatSocket(io);

// Make io accessible to future routes
app.set("io", io);

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

// Centralized error handler
app.use(errorMiddleware);

// Start server
const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await pool.query("SELECT 1");

        console.log("PostgreSQL connected successfully");

        server.listen(PORT, () => {
            console.log(`Krikbuzz API running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();