const pool = require("../config/db");

const { getMatchContext } =
  require("../services/aiMatchService");

const {
  generateCommentary,
  answerMatchQuestion
} = require("../services/geminiService");

// F1 and F2: Generate AI commentary.
const getAICommentary = async (req, res, next) => {
  try {
    const { matchId } = req.params;

    const matchContext = await getMatchContext(matchId);

    const commentary =
      await generateCommentary(matchContext);

    return res.status(200).json({
      success: true,
      matchId,
      commentary,
      generatedAt: new Date().toISOString()
    });

  } catch (error) {
    next(error);
  }
};

// F3 and F6: Ask questions with conversation history.
const askMatchQuestion = async (req, res, next) => {
  try {
    const { matchId } = req.params;
    const userId = req.user.id;

    const question =
      typeof req.body.question === "string"
        ? req.body.question.trim()
        : "";

    if (!question || question.length > 500) {
      return res.status(400).json({
        success: false,
        message: "Question must contain 1 to 500 characters"
      });
    }

    // Get current match data.
    const matchContext = await getMatchContext(matchId);
    const matchDbId = matchContext.match.id;

    // Retrieve the last 10 conversation messages.
    const historyResult = await pool.query(
      `SELECT role, message
       FROM ai_match_messages
       WHERE user_id = $1
         AND match_id = $2
       ORDER BY id DESC
       LIMIT 10`,
      [userId, matchDbId]
    );

    const history = historyResult.rows.reverse();

    // Generate the answer before saving either message.
    const answer = await answerMatchQuestion(
      matchContext,
      history,
      question
    );

    // Save the question and answer together.
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      await client.query(
        `INSERT INTO ai_match_messages
          (user_id, match_id, role, message)
         VALUES
          ($1, $2, 'user', $3),
          ($1, $2, 'model', $4)`,
        [userId, matchDbId, question, answer]
      );

      await client.query("COMMIT");

    } catch (dbError) {
      await client.query("ROLLBACK");
      throw dbError;

    } finally {
      client.release();
    }

    return res.status(200).json({
      success: true,
      matchId,
      question,
      answer
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAICommentary,
  askMatchQuestion
};