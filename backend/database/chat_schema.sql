CREATE TABLE IF NOT EXISTS chat_messages (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    match_id BIGINT NOT NULL
        REFERENCES matches(id) ON DELETE CASCADE,

    user_id BIGINT NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    message TEXT NOT NULL
        CHECK (
            LENGTH(TRIM(message)) BETWEEN 1 AND 500
        ),

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Soft deletion for admin moderation.
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,

    deleted_by BIGINT
        REFERENCES users(id),

    deleted_at TIMESTAMPTZ
);

-- Retrieve messages belonging to a match.
CREATE INDEX IF NOT EXISTS idx_chat_match_created
ON chat_messages(match_id, created_at DESC);

-- Retrieve messages sent by a particular user.
CREATE INDEX IF NOT EXISTS idx_chat_user
ON chat_messages(user_id);


SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'chat_messages'
ORDER BY ordinal_position;


SELECT
    c.id,
    u.name AS sender,
    c.message,
    c.created_at,
    c.is_deleted
FROM chat_messages c
JOIN users u ON u.id = c.user_id
ORDER BY c.id DESC;