
CREATE TABLE users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(10) NOT NULL DEFAULT 'fan'
        CHECK (role IN ('fan', 'admin')),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE matches (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    team1 VARCHAR(100) NOT NULL,
    team2 VARCHAR(100) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'scheduled'
        CHECK (status IN ('scheduled', 'live', 'completed')),
    overs_per_innings INTEGER NOT NULL DEFAULT 20
        CHECK (overs_per_innings > 0),
    current_innings INTEGER NOT NULL DEFAULT 1
        CHECK (current_innings IN (1, 2)),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_matches_status ON matches(status);


SELECT * FROM users;


INSERT INTO matches (
    slug,
    name,
    team1,
    team2,
    status,
    overs_per_innings,
    current_innings
)
VALUES (
    'demo',
    'Krikbuzz Live Demo',
    'India',
    'Australia',
    'live',
    20,
    1
)
ON CONFLICT (slug) DO NOTHING;



UPDATE users
SET email = 'admin@gmail.com'
WHERE email = 'admin@example.com';

UPDATE users
SET role = 'admin'
WHERE email = 'admin@gmail.com';

INSERT INTO matches (
    slug,
    name,
    team1,
    team2,
    status,
    overs_per_innings,
    current_innings
)
VALUES (
    'practice',
    'Krikbuzz Live Demo',
    'India',
    'Africa',
    'scheduled',
    20,
    1
)
ON CONFLICT (slug) DO NOTHING;

UPDATE matches
SET status = 'scheduled'
WHERE id = 2;

UPDATE matches
SET status = 'live'
WHERE id = 2;

SELECT * FROM matches;

INSERT INTO matches (
    slug,
    name,
    team1,
    team2,
    status,
    overs_per_innings,
    current_innings
)
VALUES (
    'test',
    'Krikbuzz Live Demo',
    'America',
    'Newzealand',
    'scheduled',
    20,
    1
)
ON CONFLICT (slug) DO NOTHING;

UPDATE matches
SET status = 'live'
WHERE id = 4;


SELECT
    m.id AS match_id,
    m.slug,
    m.status AS match_status,
    m.current_innings,
    i.id AS innings_id,
    i.innings_number,
    i.status AS innings_status,
    i.batting_team,
    i.total_runs,
    i.wickets,
    i.legal_balls
FROM matches m
LEFT JOIN innings i
    ON i.match_id = m.id
WHERE m.slug = 'test'
ORDER BY i.innings_number;

INSERT INTO innings (
    match_id,
    innings_number,
    batting_team,
    bowling_team,
    total_runs,
    wickets,
    legal_balls,
    status
)
SELECT
    id,
    1,
    team1,
    team2,
    0,
    0,
    0,
    'in_progress'
FROM matches
WHERE slug = 'test'
AND NOT EXISTS (
    SELECT 1
    FROM innings
    WHERE match_id = matches.id
      AND innings_number = 1
);


SELECT
    m.id AS match_id,
    m.slug,
    m.status AS match_status,
    m.current_innings,
    i.id AS innings_id,
    i.innings_number,
    i.batting_team,
    i.bowling_team,
    i.total_runs,
    i.wickets,
    i.legal_balls,
    i.status AS innings_status
FROM matches m
LEFT JOIN innings i ON i.match_id = m.id
WHERE m.slug = 'test';