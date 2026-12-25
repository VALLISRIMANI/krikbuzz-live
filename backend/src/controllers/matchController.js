const pool = require("../config/db");
const { z } = require("zod");
const { simulateNextBall } = require("../services/cricketService");

const createMatchSchema = z.object({
    name: z.string().trim().min(3, "Match name must contain at least 3 characters").max(150, "Match name cannot exceed 150 characters"),
    team1: z.string().trim().min(2, "Team 1 must contain at least 2 characters").max(100, "Team 1 cannot exceed 100 characters"),
    team2: z.string().trim().min(2, "Team 2 must contain at least 2 characters").max(100, "Team 2 cannot exceed 100 characters"),
    oversPerInnings: z.coerce.number().int("Overs must be a whole number").min(1, "Minimum overs is 1").max(50, "Maximum overs is 50")
}).refine(data => data.team1.toLowerCase() !== data.team2.toLowerCase(), {
    message: "Team 1 and Team 2 must be different",
    path: ["team2"]
});

function makeSlug(name, team1, team2) {
    const base = `${name}-${team1}-vs-${team2}`
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 38);
    return `${base || "match"}-${Date.now().toString(36)}`;
}

// POST /api/matches (admin)
async function createMatch(req, res, next) {
    const validation = createMatchSchema.safeParse(req.body || {});
    if (!validation.success) {
        return res.status(400).json({
            success: false,
            message: "Please correct the highlighted match details.",
            errors: validation.error.issues.map(issue => ({
                field: issue.path.join("."),
                message: issue.message
            }))
        });
    }

    const { name, team1, team2, oversPerInnings } = validation.data;
    const client = await pool.connect();

    try {
        await client.query("BEGIN");
        const slug = makeSlug(name, team1, team2);

        const matchResult = await client.query(
            `INSERT INTO matches
                (slug, name, team1, team2, status, overs_per_innings, current_innings)
             VALUES ($1, $2, $3, $4, 'scheduled', $5, 1)
             RETURNING id, slug, name, team1, team2, status,
                       overs_per_innings, current_innings, created_at`,
            [slug, name, team1, team2, oversPerInnings]
        );

        const match = matchResult.rows[0];

        // Create innings now so Start Simulation never encounters a missing innings.
        await client.query(
            `INSERT INTO innings
                (match_id, innings_number, batting_team, bowling_team, status)
             VALUES ($1, 1, $2, $3, 'in_progress')`,
            [match.id, team1, team2]
        );

        await client.query("COMMIT");
        return res.status(201).json({
            success: true,
            message: "Match created successfully.",
            match
        });
    } catch (error) {
        await client.query("ROLLBACK");
        next(error);
    } finally {
        client.release();
    }
}

// GET /api/matches
async function getMatches(req, res, next) {
    try {
        const result = await pool.query(
            `SELECT
                m.id, m.slug, m.name, m.team1, m.team2, m.status,
                m.current_innings, m.overs_per_innings, m.winner_team,
                i.batting_team, i.bowling_team, i.total_runs,
                i.wickets, i.legal_balls
             FROM matches m
             LEFT JOIN innings i
               ON i.match_id = m.id
              AND i.innings_number = m.current_innings
             ORDER BY m.created_at DESC, m.id DESC`
        );
        return res.status(200).json({ matches: result.rows });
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
                m.id, m.slug, m.name, m.team1, m.team2, m.status,
                m.current_innings, m.overs_per_innings, m.winner_team,
                i.batting_team, i.bowling_team, i.total_runs,
                i.wickets, i.legal_balls
             FROM matches m
             LEFT JOIN innings i
               ON i.match_id = m.id
              AND i.innings_number = m.current_innings
             WHERE m.slug = $1 OR m.id::text = $1
             LIMIT 1`,
            [matchId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Match not found" });
        }
        return res.status(200).json({ match: result.rows[0] });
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
        return res.status(200).json({ balls: result.rows });
    } catch (error) {
        next(error);
    }
}

// POST /api/matches/:matchId/simulate (admin: one delivery)
async function simulateBall(req, res, next) {
    try {
        const result = await simulateNextBall(req.params.matchId);
        const io = req.app.get("io");
        const room = `match:${req.params.matchId}`;

        io.to(room).emit("new_ball", result.ball);
        io.to(room).emit("score_update", {
            matchId: result.matchId,
            innings: result.innings,
            score: result.score,
            matchCompleted: result.matchCompleted
        });

        return res.status(201).json({
            message: "Ball simulated successfully",
            ...result
        });
    } catch (error) {
        if (["Match not found", "Match is not live", "Active innings not found"].includes(error.message)) {
            return res.status(error.message === "Match not found" ? 404 : 409).json({
                message: error.message
            });
        }
        next(error);
    }
}

module.exports = {
    createMatch,
    getMatches,
    getMatchDetails,
    getBalls,
    simulateBall
};
