const pool = require("../config/db");

// Get global leaderboard.
const getLeaderboard = async (req, res, next) => {
  try {
    const result = await pool.query(`
      WITH user_scores AS (
        SELECT
          u.id AS user_id,
          u.name,
          COALESCE(SUM(p.points), 0)::INTEGER AS total_points,
          COUNT(p.id)::INTEGER AS total_predictions,
          COUNT(p.id) FILTER (WHERE p.points = 10)::INTEGER
            AS correct_predictions
        FROM users u
        JOIN predictions p ON p.user_id = u.id
        GROUP BY u.id, u.name
      ),
      ranked_users AS (
        SELECT
          *,
          DENSE_RANK() OVER (
            ORDER BY total_points DESC, correct_predictions DESC
          ) AS rank
        FROM user_scores
      )
      SELECT *
      FROM ranked_users
      ORDER BY rank ASC
      LIMIT 100
    `);

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      leaderboard: result.rows
    });

  } catch (error) {
    next(error);
  }
};

// Get the logged-in user's leaderboard position.
const getMyRank = async (req, res, next) => {
  try {
    const result = await pool.query(`
      WITH user_scores AS (
        SELECT
          u.id AS user_id,
          u.name,
          COALESCE(SUM(p.points), 0)::INTEGER AS total_points,
          COUNT(p.id)::INTEGER AS total_predictions,
          COUNT(p.id) FILTER (WHERE p.points = 10)::INTEGER
            AS correct_predictions
        FROM users u
        JOIN predictions p ON p.user_id = u.id
        GROUP BY u.id, u.name
      ),
      ranked_users AS (
        SELECT
          *,
          DENSE_RANK() OVER (
            ORDER BY total_points DESC, correct_predictions DESC
          ) AS rank
        FROM user_scores
      )
      SELECT *
      FROM ranked_users
      WHERE user_id = $1
    `, [req.user.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "You are not on the leaderboard yet"
      });
    }

    return res.status(200).json({
      success: true,
      user: result.rows[0]
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  getLeaderboard,
  getMyRank
};