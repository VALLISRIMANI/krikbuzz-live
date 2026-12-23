const pool = require("../config/db");

// Submit a prediction
const submitPrediction = async (req, res, next) => {
  try {
    const { matchId } = req.params;
    const { predictedWinner } = req.body;
    const userId = req.user.id;

    if (!predictedWinner || typeof predictedWinner !== "string") {
      return res.status(400).json({
        success: false,
        message: "Predicted winner is required"
      });
    }

    // Check whether the match exists and is scheduled.
    const matchResult = await pool.query(
      `SELECT id, team1, team2, status
       FROM matches
       WHERE slug = $1`,
      [matchId]
    );

    if (matchResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Match not found"
      });
    }

    const match = matchResult.rows[0];

    if (match.status !== "scheduled") {
      return res.status(400).json({
        success: false,
        message: "Predictions are closed for this match"
      });
    }

    // Only the two participating teams are valid choices.
    if (
      predictedWinner !== match.team1 &&
      predictedWinner !== match.team2
    ) {
      return res.status(400).json({
        success: false,
        message: "Choose one of the participating teams"
      });
    }

    // UNIQUE(user_id, match_id) prevents duplicate predictions.
    const result = await pool.query(
      `INSERT INTO predictions
       (user_id, match_id, predicted_winner)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, match_id) DO NOTHING
       RETURNING id, match_id, predicted_winner, points, created_at`,
      [userId, match.id, predictedWinner]
    );

    if (result.rows.length === 0) {
      return res.status(409).json({
        success: false,
        message: "You have already predicted for this match"
      });
    }

    return res.status(201).json({
      success: true,
      message: "Prediction submitted successfully",
      prediction: result.rows[0]
    });

  } catch (error) {
    next(error);
  }
};

// Get the logged-in user's prediction for a match.
const getMyPrediction = async (req, res, next) => {
  try {
    const { matchId } = req.params;
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT p.id, p.predicted_winner, p.points, p.created_at,
              m.name AS match_name, m.team1, m.team2, m.status
       FROM predictions p
       JOIN matches m ON m.id = p.match_id
       WHERE m.slug = $1 AND p.user_id = $2`,
      [matchId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No prediction found"
      });
    }

    return res.status(200).json({
      success: true,
      prediction: result.rows[0]
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitPrediction,
  getMyPrediction
};