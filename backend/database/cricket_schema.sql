-- Add a readable match identifier.
-- The competition expects the demo match to be accessible as "demo".
ALTER TABLE matches
ADD COLUMN IF NOT EXISTS slug VARCHAR(50) UNIQUE;

-- Innings table
CREATE TABLE IF NOT EXISTS innings (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    match_id BIGINT NOT NULL
        REFERENCES matches(id) ON DELETE CASCADE,

    innings_number INTEGER NOT NULL
        CHECK (innings_number IN (1, 2)),

    batting_team VARCHAR(100) NOT NULL,
    bowling_team VARCHAR(100) NOT NULL,

    total_runs INTEGER NOT NULL DEFAULT 0,
    wickets INTEGER NOT NULL DEFAULT 0,
    legal_balls INTEGER NOT NULL DEFAULT 0,

    status VARCHAR(20) NOT NULL DEFAULT 'in_progress'
        CHECK (status IN ('in_progress', 'completed')),

    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(match_id, innings_number)
);

-- Ball-by-ball table
CREATE TABLE IF NOT EXISTS balls (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    match_id BIGINT NOT NULL
        REFERENCES matches(id) ON DELETE CASCADE,

    innings_number INTEGER NOT NULL,

    seq INTEGER NOT NULL,

    over_number INTEGER NOT NULL,
    ball_in_over INTEGER NOT NULL,

    runs_batter INTEGER NOT NULL DEFAULT 0,
    extras INTEGER NOT NULL DEFAULT 0,
    extra_type VARCHAR(20),

    total_runs INTEGER NOT NULL DEFAULT 0,

    is_wicket BOOLEAN NOT NULL DEFAULT FALSE,
    wicket_type VARCHAR(30),

    is_legal BOOLEAN NOT NULL DEFAULT TRUE,

    commentary TEXT,

    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(match_id, seq),

    FOREIGN KEY (match_id, innings_number)
        REFERENCES innings(match_id, innings_number),

    CHECK (runs_batter >= 0),
    CHECK (extras >= 0),
    CHECK (total_runs = runs_batter + extras),
    CHECK (over_number > 0),
    CHECK (ball_in_over BETWEEN 1 AND 6)
);

CREATE INDEX IF NOT EXISTS idx_balls_match_seq
ON balls(match_id, seq);

CREATE INDEX IF NOT EXISTS idx_innings_match
ON innings(match_id, innings_number);


INSERT INTO innings (
    match_id,
    innings_number,
    batting_team,
    bowling_team
)
SELECT
    id,
    1,
    team1,
    team2
FROM matches
WHERE slug = 'demo'
ON CONFLICT (match_id, innings_number) DO NOTHING;


SELECT * FROM matches WHERE slug = 'demo';

SELECT * FROM innings
WHERE match_id = (
    SELECT id FROM matches WHERE slug = 'demo'
);
