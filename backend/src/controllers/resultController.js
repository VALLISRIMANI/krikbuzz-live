const pool = require("../config/db");

const declareMatchResult = async (req, res, next) => {
  const client = await pool.connect();

  try {
    const { matchId } = req.params;
    const { winnerTeam } = req.body;

    if (!winnerTeam || typeof winnerTeam !== "string") {
      return res.status(400).json({
        success: false,
        message: "Winner team is required"
      });
    }

    await client.query("BEGIN");

    // Lock the match to prevent concurrent result declarations.
    const matchResult = await client.query(
      `SELECT id, team1, team2, status, winner_team
       FROM matches
       WHERE slug = $1
       FOR UPDATE`,
      [matchId]
    );

    if (matchResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Match not found"
      });
    }

    const match = matchResult.rows[0];

    if (match.status !== "live") {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "Only live matches can have a result declared"
      });
    }

    if (
      winnerTeam !== match.team1 &&
      winnerTeam !== match.team2
    ) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "Winner must be one of the participating teams"
      });
    }

    // Save the result and mark the match completed.
    await client.query(
      `UPDATE matches
       SET winner_team = $1, status = 'completed'
       WHERE id = $2`,
      [winnerTeam, match.id]
    );

    // Correct prediction = 10 points; incorrect = 0.
    const pointsResult = await client.query(
      `UPDATE predictions
       SET points = CASE
         WHEN predicted_winner = $1 THEN 10
         ELSE 0
       END
       WHERE match_id = $2
       RETURNING user_id, points`,
      [winnerTeam, match.id]
    );

    await client.query("COMMIT");

    return res.status(200).json({
      success: true,
      message: "Match result declared and points awarded",
      result: {
        matchId,
        winnerTeam,
        matchStatus: "completed",
        predictionsProcessed: pointsResult.rowCount,
        correctPredictions: pointsResult.rows.filter(
          prediction => prediction.points === 10
        ).length
      }
    });

  } catch (error) {
    await client.query("ROLLBACK");
    next(error);
  } finally {
    client.release();
  }
};

module.exports = { declareMatchResult };