-- Store the winning team after a match is completed.
ALTER TABLE matches
ADD COLUMN IF NOT EXISTS winner_team VARCHAR(100);

-- Store fan predictions.
CREATE TABLE IF NOT EXISTS predictions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    user_id BIGINT NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    match_id BIGINT NOT NULL
        REFERENCES matches(id) ON DELETE CASCADE,

    predicted_winner VARCHAR(100) NOT NULL,

    points INTEGER NOT NULL DEFAULT 0
        CHECK (points >= 0),

    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    -- One prediction per user for each match.
    UNIQUE (user_id, match_id)
);

-- Improve leaderboard and match prediction queries.
CREATE INDEX IF NOT EXISTS idx_predictions_user
ON predictions(user_id);

CREATE INDEX IF NOT EXISTS idx_predictions_match
ON predictions(match_id);




SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'matches';

SELECT * FROM predictions;

SELECT
    u.name,
    p.predicted_winner,
    p.points
FROM predictions p
JOIN users u ON u.id = p.user_id
JOIN matches m ON m.id = p.match_id
WHERE m.slug = 'practice';

SELECT
    u.name,
    SUM(p.points) AS total_points,
    COUNT(p.id) AS total_predictions,
    COUNT(p.id) FILTER (WHERE p.points = 10) AS correct_predictions
FROM users u
JOIN predictions p ON p.user_id = u.id
GROUP BY u.id, u.name
ORDER BY total_points DESC, correct_predictions DESC;