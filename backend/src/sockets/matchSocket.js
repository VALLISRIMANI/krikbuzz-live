const pool = require("../config/db");

function registerMatchSocket(io) {

    io.on("connection", (socket) => {

        console.log("Fan connected:", socket.id);

        // Fan joins a particular match
        socket.on("join_match", async (data, callback) => {
            try {
                const { matchId, lastSeq = 0 } = data || {};

                if (
                    typeof matchId !== "string" ||
                    !Number.isSafeInteger(lastSeq) ||
                    lastSeq < 0
                ) {
                    return callback?.({
                        success: false,
                        message: "Invalid match or sequence number"
                    });
                }

                // Verify match exists
                const matchResult = await pool.query(
                    `SELECT id, slug
                     FROM matches
                     WHERE slug = $1`,
                    [matchId]
                );

                if (matchResult.rows.length === 0) {
                    return callback?.({
                        success: false,
                        message: "Match not found"
                    });
                }

                const room = `match:${matchId}`;

                // Join room first to avoid missing live events.
                await socket.join(room);

                // Fetch missed deliveries.
                const result = await pool.query(
                    `SELECT b.*
                     FROM balls b
                     JOIN matches m ON m.id = b.match_id
                     WHERE m.slug = $1
                       AND b.seq > $2
                     ORDER BY b.seq ASC`,
                    [matchId, lastSeq]
                );

                const missedBalls = result.rows;

                // Replay missed deliveries.
                for (const ball of missedBalls) {
                    socket.emit("new_ball", ball);
                }

                callback?.({
                    success: true,
                    matchId,
                    replayed: missedBalls.length,
                    lastSeq: missedBalls.length
                        ? missedBalls[missedBalls.length - 1].seq
                        : lastSeq
                });

            } catch (error) {
                console.error("Match join error:", error);

                callback?.({
                    success: false,
                    message: "Unable to join match"
                });
            }
        });

        socket.on("leave_match", async (data) => {
            if (typeof data?.matchId !== "string") return;

            await socket.leave(`match:${data.matchId}`);
        });

        socket.on("disconnect", () => {
            console.log("Fan disconnected:", socket.id);
        });
    });
}

module.exports = registerMatchSocket;