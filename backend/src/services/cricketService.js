const pool = require("../config/db");

// Generate a simulated cricket delivery.
function generateDelivery() {
    const value = Math.random();

    // Wide ball
    if (value < 0.03) {
        return {
            runs_batter: 0,
            extras: 1,
            extra_type: "wide",
            is_legal: false,
            is_wicket: false,
            wicket_type: null
        };
    }

    // No-ball
    if (value < 0.05) {
        return {
            runs_batter: Math.random() < 0.5 ? 0 : 1,
            extras: 1,
            extra_type: "no_ball",
            is_legal: false,
            is_wicket: false,
            wicket_type: null
        };
    }

    // Normal legal delivery
    const outcomes = [
        { runs: 0, weight: 30 },
        { runs: 1, weight: 35 },
        { runs: 2, weight: 12 },
        { runs: 3, weight: 2 },
        { runs: 4, weight: 13 },
        { runs: 6, weight: 8 }
    ];

    let random = Math.random() * 100;
    let runs = 0;

    for (const outcome of outcomes) {
        random -= outcome.weight;

        if (random < 0) {
            runs = outcome.runs;
            break;
        }
    }

    const isWicket = Math.random() < 0.05;

    return {
        runs_batter: runs,
        extras: 0,
        extra_type: null,
        is_legal: true,
        is_wicket: isWicket,
        wicket_type: isWicket ? "bowled" : null
    };
}

// Main simulation function
async function simulateNextBall(matchSlug) {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // Lock match to prevent simultaneous score updates.
        const matchResult = await client.query(
            `SELECT *
             FROM matches
             WHERE slug = $1
             FOR UPDATE`,
            [matchSlug]
        );

        if (matchResult.rows.length === 0) {
            throw new Error("Match not found");
        }

        const match = matchResult.rows[0];

        if (match.status !== "live") {
            throw new Error("Match is not live");
        }

        const inningsResult = await client.query(
            `SELECT *
             FROM innings
             WHERE match_id = $1
               AND innings_number = $2
             FOR UPDATE`,
            [match.id, match.current_innings]
        );

        const innings = inningsResult.rows[0];

        if (!innings || innings.status !== "in_progress") {
            throw new Error("Active innings not found");
        }

        // Generate the next delivery.
        const delivery = generateDelivery();

        const seqResult = await client.query(
            `SELECT COALESCE(MAX(seq), 0) + 1 AS next_seq
             FROM balls
             WHERE match_id = $1`,
            [match.id]
        );

        const seq = Number(seqResult.rows[0].next_seq);

        const overNumber =
            Math.floor(innings.legal_balls / 6) + 1;

        const ballInOver =
            (innings.legal_balls % 6) + 1;

        const totalRuns =
            delivery.runs_batter + delivery.extras;

        const newRuns =
            innings.total_runs + totalRuns;

        const newWickets =
            innings.wickets + (delivery.is_wicket ? 1 : 0);

        const newLegalBalls =
            innings.legal_balls + (delivery.is_legal ? 1 : 0);

        // Save delivery
        const ballResult = await client.query(
            `INSERT INTO balls (
                match_id,
                innings_number,
                seq,
                over_number,
                ball_in_over,
                runs_batter,
                extras,
                extra_type,
                total_runs,
                is_wicket,
                wicket_type,
                is_legal,
                commentary
            )
            VALUES (
                $1, $2, $3, $4, $5, $6, $7,
                $8, $9, $10, $11, $12, $13
            )
            RETURNING *`,
            [
                match.id,
                match.current_innings,
                seq,
                overNumber,
                ballInOver,
                delivery.runs_batter,
                delivery.extras,
                delivery.extra_type,
                totalRuns,
                delivery.is_wicket,
                delivery.wicket_type,
                delivery.is_legal,
                delivery.is_wicket
                    ? "WICKET! The batter is dismissed."
                    : `The batter scores ${totalRuns} run(s).`
            ]
        );

        // Update innings
        await client.query(
            `UPDATE innings
             SET total_runs = $1,
                 wickets = $2,
                 legal_balls = $3
             WHERE id = $4`,
            [
                newRuns,
                newWickets,
                newLegalBalls,
                innings.id
            ]
        );

        // Check innings completion
        const inningsOver =
            newLegalBalls >= match.overs_per_innings * 6 ||
            newWickets >= 10;

        const firstInningsResult = await client.query(
            `SELECT total_runs
             FROM innings
             WHERE match_id = $1
               AND innings_number = 1`,
            [match.id]
        );

        const target =
            Number(firstInningsResult.rows[0].total_runs) + 1;

        const targetReached =
            match.current_innings === 2 &&
            newRuns >= target;

        const matchCompleted =
            targetReached ||
            (inningsOver && match.current_innings === 2);

        if (matchCompleted) {
            await client.query(
                `UPDATE innings
                 SET status = 'completed'
                 WHERE id = $1`,
                [innings.id]
            );

            await client.query(
                `UPDATE matches
                 SET status = 'completed'
                 WHERE id = $1`,
                [match.id]
            );

        } else if (inningsOver && match.current_innings === 1) {

            await client.query(
                `UPDATE innings
                 SET status = 'completed'
                 WHERE id = $1`,
                [innings.id]
            );

            await client.query(
                `INSERT INTO innings (
                    match_id,
                    innings_number,
                    batting_team,
                    bowling_team
                )
                VALUES ($1, 2, $2, $3)`,
                [match.id, match.team2, match.team1]
            );

            await client.query(
                `UPDATE matches
                 SET current_innings = 2
                 WHERE id = $1`,
                [match.id]
            );
        }

        await client.query("COMMIT");

        return {
            matchId: match.slug,
            innings: match.current_innings,
            ball: ballResult.rows[0],
            score: {
                runs: newRuns,
                wickets: newWickets,
                legalBalls: newLegalBalls
            },
            matchCompleted
        };

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
}

module.exports = {
    simulateNextBall
};