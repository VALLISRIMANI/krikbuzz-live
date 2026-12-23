const pool = require("../config/db");
const { simulateNextBall } = require("../services/cricketService");

// GET /api/matches
async function getMatches(req, res, next) {
    try {
        const result = await pool.query(
            `SELECT
                m.slug,
                m.name,
                m.team1,
                m.team2,
                m.status,
                m.current_innings,
                m.overs_per_innings,
                i.batting_team,
                i.bowling_team,
                i.total_runs,
                i.wickets,
                i.legal_balls
             FROM matches m
             LEFT JOIN innings i
               ON i.match_id = m.id
              AND i.innings_number = m.current_innings
             ORDER BY m.id`
        );

        res.status(200).json({
            matches: result.rows
        });

    } catch (error) {
        next(error);
    }
}

// GET /api/matches/:matchId
async function getMatchDetails(req, res, next) {
    try {
        const { matchId } = req.params;

        const result = await pool.query(
            `SELECT
                m.slug,
                m.name,
                m.team1,
                m.team2,
                m.status,
                m.current_innings,
                m.overs_per_innings,
                i.batting_team,
                i.bowling_team,
                i.total_runs,
                i.wickets,
                i.legal_balls
             FROM matches m
             LEFT JOIN innings i
               ON i.match_id = m.id
              AND i.innings_number = m.current_innings
             WHERE m.slug = $1 OR m.id::text = $1
             LIMIT 1`,
            [matchId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Match not found"
            });
        }

        res.status(200).json({
            match: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
}

// GET /api/matches/:matchId/balls?since=0
async function getBalls(req, res, next) {
    try {
        const { matchId } = req.params;
        const since = Number(req.query.since ?? 0);

        if (!Number.isSafeInteger(since) || since < 0) {
            return res.status(400).json({
                message: "since must be a non-negative integer"
            });
        }

        const result = await pool.query(
            `SELECT b.*
             FROM balls b
             JOIN matches m ON m.id = b.match_id
             WHERE (m.slug = $1 OR m.id::text = $1)
               AND b.seq > $2
             ORDER BY b.seq ASC`,
            [matchId, since]
        );

        res.status(200).json({
            balls: result.rows
        });

    } catch (error) {
        next(error);
    }
}

// POST /api/matches/:matchId/simulate
async function simulateBall(req, res, next) {
    try {
        const result = await simulateNextBall(req.params.matchId);

        const io = req.app.get("io");
        const room = `match:${req.params.matchId}`;

        io.to(room).emit("new_ball", result);

        io.to(room).emit("score_update", {
            matchId: result.matchId,
            innings: result.innings,
            score: result.score,
            matchCompleted: result.matchCompleted
        });

        res.status(201).json({
            message: "Ball simulated successfully",
            ...result
        });

    } catch (error) {
        if (
            error.message === "Match not found" ||
            error.message === "Match is not live" ||
            error.message === "Active innings not found"
        ) {
            return res.status(
                error.message === "Match not found" ? 404 : 409
            ).json({
                message: error.message
            });
        }

        next(error);
    }
}

module.exports = {
    getMatches,
    getMatchDetails,
    getBalls,
    simulateBall
};