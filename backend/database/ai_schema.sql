
CREATE TABLE IF NOT EXISTS ai_match_messages (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    user_id BIGINT NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    match_id BIGINT NOT NULL
        REFERENCES matches(id) ON DELETE CASCADE,

    role VARCHAR(10) NOT NULL
        CHECK (role IN ('user', 'model')),

    message TEXT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ai_messages_history
ON ai_match_messages(user_id, match_id, id DESC);


SELECT
    u.name,
    m.slug,
    a.role,
    a.message,
    a.created_at
FROM ai_match_messages a
JOIN users u ON u.id = a.user_id
JOIN matches m ON m.id = a.match_id
ORDER BY a.id DESC;