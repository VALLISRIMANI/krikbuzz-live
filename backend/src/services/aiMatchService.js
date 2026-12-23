const pool = require("../config/db");

const getMatchContext = async (matchSlug) => {
  const matchResult = await pool.query(
    `SELECT
       id,
       slug,
       name,
       team1,
       team2,
       status,
       overs_per_innings,
       current_innings,
       winner_team
     FROM matches
     WHERE slug = $1`,
    [matchSlug]
  );

  if (matchResult.rows.length === 0) {
    const error = new Error("Match not found");
    error.statusCode = 404;
    throw error;
  }

  const match = matchResult.rows[0];

  const inningsResult = await pool.query(
    `SELECT
       innings_number,
       batting_team,
       bowling_team,
       total_runs,
       wickets,
       legal_balls,
       status
     FROM innings
     WHERE match_id = $1
     ORDER BY
       CASE WHEN status = 'in_progress' THEN 0 ELSE 1 END,
       innings_number DESC
     LIMIT 1`,
    [match.id]
  );

  const ballsResult = await pool.query(
    `SELECT
       seq,
       over_number,
       ball_in_over,
       runs_batter,
       extras,
       total_runs,
       is_wicket,
       wicket_type,
       commentary
     FROM balls
     WHERE match_id = $1
     ORDER BY seq DESC
     LIMIT 12`,
    [match.id]
  );

  const currentInnings = inningsResult.rows[0] || null;

  return {
    match: {
      id: match.id,
      slug: match.slug,
      name: match.name,
      team1: match.team1,
      team2: match.team2,
      status: match.status,
      oversPerInnings: match.overs_per_innings,
      currentInnings: match.current_innings,
      winner: match.winner_team
    },

    currentInnings,

    recentBalls: ballsResult.rows.reverse()
  };
};

module.exports = { getMatchContext };