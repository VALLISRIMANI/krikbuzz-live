# Krikbuzz Live – System Architecture

## 1. Overview

Krikbuzz Live is a full-stack real-time cricket application built using React, Node.js, Express.js, PostgreSQL, Socket.IO and Google Gemini.

The architecture separates the frontend, backend API, database, real-time communication and AI integration.

The backend follows a layered structure:

```text
Routes → Middleware → Controllers → Services → Database
```

## 2. Architecture Diagram

```mermaid
flowchart TB
    U[Fan / Admin]

    subgraph FRONTEND["React + Vite Frontend"]
        UI[Pages and Components]
        AUTH[Authentication Context]
        API[Axios API Services]
        SOCKET_CLIENT[Socket.IO Client]
    end

    subgraph BACKEND["Node.js + Express Backend"]
        SERVER[Express Server]
        AUTH_MW[JWT Authentication]
        RBAC[Role Authorization]
        ROUTES[API Routes]
        CONTROLLERS[Controllers]
        SERVICES[Business Services]
        SIM[Cricket Simulation Manager]
        SOCKET[Socket.IO Server]
        CHAT[Chat Socket Handler]
        AI[Gemini Service]
    end

    DB[(PostgreSQL)]
    GEMINI[Google Gemini API]

    U --> UI
    UI --> AUTH
    UI --> API
    UI --> SOCKET_CLIENT

    API --> SERVER
    SERVER --> AUTH_MW
    AUTH_MW --> RBAC
    RBAC --> ROUTES
    ROUTES --> CONTROLLERS
    CONTROLLERS --> SERVICES
    SERVICES --> DB

    CONTROLLERS --> SIM
    SIM --> DB
    SIM --> SOCKET

    SOCKET_CLIENT <-->|Real-time events| SOCKET
    SOCKET --> CHAT
    CHAT --> DB

    CONTROLLERS --> AI
    AI --> DB
    AI --> GEMINI
    GEMINI --> AI
    AI --> CONTROLLERS
```

## 3. Technology Architecture

| Layer | Technology | Responsibility |
|---|---|---|
| Presentation | React | User interface |
| Build tool | Vite | Frontend development and build |
| Styling | Tailwind CSS | Responsive interface |
| Routing | React Router | Frontend navigation |
| HTTP client | Axios | REST API communication |
| Backend runtime | Node.js | Server-side execution |
| Backend framework | Express.js | REST API and middleware |
| Authentication | JWT | Stateless authentication |
| Password hashing | bcryptjs | Secure password storage |
| Authorization | Custom middleware | Role-based permissions |
| Validation | Zod | Input validation |
| Database | PostgreSQL | Persistent application data |
| Database driver | pg | SQL queries and transactions |
| Real-time | Socket.IO | Live match and chat updates |
| AI | Google Gemini | Commentary and match questions |

## 4. Backend Architecture

The backend is organized by responsibility.

### Config

`src/config/`

Contains database configuration and PostgreSQL connection management.

### Controllers

`src/controllers/`

Handles HTTP requests and responses.

Implemented controller responsibilities include:

- Authentication.
- Match retrieval and simulation.
- Prediction submission.
- Match result declaration.
- Leaderboard retrieval.
- Chat history and moderation.
- AI commentary and questions.

### Middleware

`src/middleware/`

Handles:

- JWT authentication.
- Role authorization.
- Centralized error responses.

### Routes

`src/routes/`

Maps HTTP methods and paths to controller functions and middleware.

### Services

`src/services/`

Contains business logic for:

- Cricket delivery generation.
- Match simulation.
- AI match context retrieval.
- Gemini API communication.

### Sockets

`src/sockets/`

Contains Socket.IO event handling for:

- Match updates.
- Chat communication.
- Live simulation notifications.

### Server

`src/server.js`

Initializes Express, PostgreSQL-backed services, middleware, REST routes and Socket.IO.

## 5. Database Architecture

PostgreSQL is the primary persistent data store.

### Main tables

| Table | Purpose |
|---|---|
| `users` | Stores user accounts, password hashes and roles |
| `matches` | Stores match details and match status |
| `innings` | Stores innings information and current score |
| `balls` | Stores individual ball-by-ball delivery records |
| `predictions` | Stores user match predictions and points |
| `chat_messages` | Stores match chat messages and moderation details |
| `ai_match_messages` | Stores per-user, per-match AI conversation history |

### Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ PREDICTIONS : submits
    MATCHES ||--o{ PREDICTIONS : receives

    MATCHES ||--o{ INNINGS : contains
    MATCHES ||--o{ BALLS : records

    MATCHES ||--o{ CHAT_MESSAGES : contains
    USERS ||--o{ CHAT_MESSAGES : sends
    USERS ||--o{ CHAT_MESSAGES : moderates

    USERS ||--o{ AI_MATCH_MESSAGES : has
    MATCHES ||--o{ AI_MATCH_MESSAGES : contains

    USERS {
        bigint id PK
        varchar name
        varchar email UK
        text password_hash
        varchar role
        timestamptz created_at
    }

    MATCHES {
        bigint id PK
        varchar slug UK
        varchar status
        integer current_innings
        varchar winner_team
    }

    INNINGS {
        bigint id PK
        bigint match_id FK
        integer innings_number
        varchar batting_team
        varchar bowling_team
        integer total_runs
        integer wickets
        integer legal_balls
        varchar status
    }

    BALLS {
        bigint id PK
        bigint match_id FK
        integer innings_number
        integer seq
        integer over_number
        integer ball_in_over
        integer total_runs
        boolean is_wicket
    }

    PREDICTIONS {
        bigint id PK
        bigint user_id FK
        bigint match_id FK
    }

    CHAT_MESSAGES {
        bigint id PK
        bigint match_id FK
        bigint user_id FK
        text message
        boolean is_deleted
        bigint deleted_by FK
    }

    AI_MATCH_MESSAGES {
        bigint id PK
        bigint user_id FK
        bigint match_id FK
        varchar role
        text message
    }
```

*The diagram shows the main relationships and representative columns, not every column in every table. The SQL migration files are the authoritative schema.*

### Data consistency

- Primary keys identify database records.
- Foreign keys maintain relationships.
- Unique constraints prevent duplicate user emails and match slugs.
- Transactions protect multi-step scoring updates.
- Row locking is used when updating innings during delivery simulation.
- Indexes support match history, chat retrieval and AI conversation queries.

## 6. Authentication and Authorization Flow

```mermaid
sequenceDiagram
    participant User
    participant React
    participant Express
    participant Auth as Auth Controller
    participant DB as PostgreSQL

    User->>React: Enter login credentials
    React->>Express: POST /api/auth/login
    Express->>Auth: Validate request
    Auth->>DB: Find user by email
    DB-->>Auth: User record
    Auth->>Auth: Verify bcrypt password
    Auth->>Auth: Generate JWT
    Auth-->>React: JWT and user details
    React-->>User: Authenticated interface

    User->>React: Request protected resource
    React->>Express: Authorization: Bearer token
    Express->>Express: Verify JWT
    Express->>Express: Check role if required
    Express-->>React: Authorized response
```

JWT payload includes the user identifier and role.

Passwords are hashed using bcryptjs before storage.

Public registration always creates a fan account. Admin privileges are not assigned through the signup endpoint.

## 7. Cricket Simulation Flow

```mermaid
flowchart TD
    A[Admin starts simulation]
    B[Simulation Manager]
    C[Retrieve active innings]
    D{Active innings exists?}
    E[Generate delivery]
    F[Begin PostgreSQL transaction]
    G[Lock and update innings]
    H[Insert ball record]
    I[Update score and wickets]
    J[Commit transaction]
    K[Broadcast new_ball]
    L[Broadcast score_update]
    M[Wait for next interval]
    N[Admin stops simulation]

    A --> B
    B --> C
    C --> D
    D -- No --> X[Log simulation error]
    D -- Yes --> E
    E --> F
    F --> G
    G --> H
    H --> I
    I --> J
    J --> K
    K --> L
    L --> M
    M --> B
    B --> N
```

### Simulation responsibilities

- Admin starts or stops automatic simulation.
- Each simulation cycle generates a delivery.
- PostgreSQL transactions protect score updates.
- Ball history is stored in the `balls` table.
- Innings status and score are updated.
- Socket.IO broadcasts the updated match information.

The current simulator uses simplified cricket rules and generated deliveries. It is not connected to an external official live cricket data provider.

## 8. Real-Time Communication Architecture

Socket.IO handles two primary communication features.

### Match updates

1. Client connects to Socket.IO.
2. Client joins the relevant match room.
3. Client receives new delivery events.
4. Client updates the displayed score and ball history.
5. Client can request replay of missed deliveries using the last received sequence number.

Relevant events:

- `new_ball`
- `score_update`
- `simulation_started`
- `simulation_stopped`

### Fan chat

1. User connects with authentication.
2. User joins a match chat.
3. User sends a message.
4. Backend validates the message.
5. Backend stores the message in PostgreSQL.
6. Backend broadcasts the saved message.
7. Admin can delete inappropriate messages.
8. Clients receive `chat_message_deleted`.

Relevant events:

- `join_chat`
- `send_message`
- `leave_chat`
- `new_chat_message`
- `chat_message_deleted`

Chat messages are persisted in PostgreSQL. The current rate limiter uses in-memory state, so it is not shared across multiple backend instances.

## 9. Prediction and Leaderboard Flow

```mermaid
flowchart TD
    A[Authenticated user]
    B[Submit match prediction]
    C[Validate prediction]
    D[Store prediction]
    E[Admin declares result]
    F[Compare prediction with winner]
    G[Award points]
    H[Update leaderboard query]
    I[Display ranking]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
```

Leaderboard calculations use PostgreSQL aggregation and ranking functions.

Correct predictions receive points according to the implemented scoring rule.

## 10. AI Integration Architecture

Krikbuzz Live integrates Google Gemini through the backend.

The API key is kept on the server and is never sent to the frontend.

### AI Commentary

```mermaid
sequenceDiagram
    participant User
    participant React
    participant Express
    participant Context as Match Context Service
    participant DB as PostgreSQL
    participant Gemini

    User->>React: Request commentary
    React->>Express: GET /api/ai/:matchId/commentary
    Express->>Context: Get current match context
    Context->>DB: Retrieve match, innings and recent balls
    DB-->>Context: Match data
    Context-->>Express: Match context
    Express->>Gemini: Generate commentary
    Gemini-->>Express: AI response
    Express-->>React: Commentary
    React-->>User: Display commentary
```

### Ask the Match

The Ask the Match feature:

1. Receives the user's question.
2. Retrieves current match context.
3. Loads recent conversation messages for that user and match.
4. Sends the context and question to Gemini.
5. Saves the user question and AI response in `ai_match_messages`.
6. Returns the answer to the frontend.

The AI prompt instructs Gemini to use the supplied match information and avoid inventing scores, players or statistics.

### AI usage and observability

Current persistent AI records contain:
- User ID.
- Match ID.
- Message role.
- Message content.
- Creation timestamp.

The application does not currently maintain separate Gemini token-consumption, cost or latency metrics.

## 11. REST API Inventory

All endpoints are mounted under `/api`.

| Module | Method | Endpoint |
|---|---|---|
| Health | GET | `/api/health` |
| Authentication | POST | `/api/auth/signup` |
| Authentication | POST | `/api/auth/login` |
| Authentication | GET | `/api/auth/me` |
| Matches | GET | `/api/matches` |
| Matches | GET | `/api/matches/:matchId` |
| Matches | GET | `/api/matches/:matchId/balls` |
| Simulation | POST | `/api/matches/:matchId/simulate` |
| Simulation | POST | `/api/matches/:matchId/start` |
| Simulation | POST | `/api/matches/:matchId/stop` |
| Predictions | POST | `/api/predictions/:matchId` |
| Predictions | GET | `/api/predictions/:matchId/me` |
| Results | PATCH | `/api/results/:matchId/result` |
| Leaderboard | GET | `/api/leaderboard` |
| Leaderboard | GET | `/api/leaderboard/me` |
| Chat | GET | `/api/chat/:matchId/messages` |
| Chat | DELETE | `/api/chat/messages/:messageId` |
| AI | GET | `/api/ai/:matchId/commentary` |
| AI | POST | `/api/ai/:matchId/ask` |

## 12. Security Considerations

- Passwords are stored as bcrypt hashes.
- JWT is used for authenticated API requests.
- Role-based middleware restricts administrative actions.
- Zod validates incoming data where implemented.
- Express rate limiting protects sensitive endpoints.
- Helmet applies HTTP security headers.
- CORS restricts browser access to configured origins.
- Gemini credentials are stored in backend environment variables.
- Database queries use parameterized SQL.
- Chat messages use soft deletion for moderation.
- Public signup cannot create admin users.

## 13. Architecture Trade-offs

| Decision | Reason | Trade-off |
|---|---|---|
| PostgreSQL | Relational data and transaction support | Requires schema management |
| Node.js and Express | Simple JavaScript backend | Requires careful asynchronous error handling |
| JWT | Stateless authentication | Token revocation is not implemented |
| Socket.IO | Real-time browser communication | Reconnection and event deduplication need careful handling |
| In-memory simulation manager | Simple local automatic simulation | Not suitable for multiple server instances |
| In-memory chat rate limiter | Easy to implement | Limits are not shared across instances |
| Gemini API | Natural-language cricket assistance | Depends on external API availability and quota |
| SQL transactions | Protect score consistency | Adds transaction and locking complexity |
| Soft deletion | Preserves moderation history | Requires filtering deleted records from normal queries |

## 14. Deployment Architecture

Planned deployment:

```mermaid
flowchart TB
    USER[Browser]
    VERCEL[Vercel - React Frontend]
    RENDER[Render - Express Backend]
    POSTGRES[(Hosted PostgreSQL)]
    GEMINI[Google Gemini API]

    USER --> VERCEL
    VERCEL -->|HTTPS REST API| RENDER
    VERCEL <-->|Socket.IO| RENDER
    RENDER --> POSTGRES
    RENDER --> GEMINI
```

Production configuration requires:
- Frontend API base URL.
- Backend CORS origin.
- PostgreSQL connection string.
- JWT secret.
- Gemini API key.
- Gemini model configuration.
- HTTPS and WebSocket-compatible hosting.

## 15. Future Improvements

- Integrate a reliable cricket live-data provider.
- Implement complete cricket scoring rules.
- Add shared persistent simulation scheduling.
- Add Redis adapter for multi-instance Socket.IO deployments.
- Add persistent rate limiting.
- Add AI usage metrics and token tracking.
- Add automated integration and end-to-end testing.
- Improve operational monitoring and error reporting.
- Add richer player and match analytics.

---

**Project:** Krikbuzz Live  
**Repository:** https://github.com/VALLISRIMANI/krikbuzz-live  
**Architecture:** React + Express + PostgreSQL + Socket.IO + Gemini