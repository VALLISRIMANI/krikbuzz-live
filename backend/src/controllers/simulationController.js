const pool = require("../config/db");
const {
    startSimulation,
    stopSimulation
} = require("../services/simulationManager");

async function startMatchSimulation(req, res, next) {
    const client = await pool.connect();
    const { matchId } = req.params;

    try {
        await client.query("BEGIN");

        const matchResult = await client.query(
            `SELECT id, slug, team1, team2, status
             FROM matches
             WHERE slug = $1
             FOR UPDATE`,
            [matchId]
        );

        if (matchResult.rows.length === 0) {
            await client.query("ROLLBACK");
            return res.status(404).json({ success: false, message: "Match not found" });
        }

        const match = matchResult.rows[0];

        if (match.status === "completed") {
            await client.query("ROLLBACK");
            return res.status(409).json({ success: false, message: "This match is already completed." });
        }

        // Ensure the first innings exists for older matches created before this update.
        await client.query(
            `INSERT INTO innings
                (match_id, innings_number, batting_team, bowling_team, status)
             VALUES ($1, 1, $2, $3, 'in_progress')
             ON CONFLICT (match_id, innings_number) DO NOTHING`,
            [match.id, match.team1, match.team2]
        );

        await client.query(
            `UPDATE matches SET status = 'live' WHERE id = $1 AND status = 'scheduled'`,
            [match.id]
        );

        await client.query("COMMIT");

        const io = req.app.get("io");
        const result = startSimulation(match.slug, io);

        if (!result.success) {
            return res.status(409).json(result);
        }

        return res.status(200).json({
            success: true,
            message: "Match started. Automatic simulation is running."
        });
    } catch (error) {
        await client.query("ROLLBACK");
        next(error);
    } finally {
        client.release();
    }
}

function stopMatchSimulation(req, res) {
    const io = req.app.get("io");
    const result = stopSimulation(req.params.matchId, io);

    if (!result.success) {
        return res.status(409).json(result);
    }

    return res.status(200).json(result);
}

module.exports = {
    startMatchSimulation,
    stopMatchSimulation
};
