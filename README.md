# Krikbuzz Live

**A Real-Time Cricket Match Centre with AI-Powered Commentary**

Krikbuzz Live is a full-stack cricket application that provides live match scores, ball-by-ball updates, match predictions, leaderboards, fan chat and AI-powered cricket assistance.

The application supports two roles:

- **Fan:** View matches, follow live scores, make predictions, participate in chat and ask AI questions.
- **Admin:** Create and manage matches, control match simulation, monitor live matches and moderate fan chat.

---

## Features

### 1. Authentication and Authorization

- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control for fans and admins.
- Protected API routes.
- Admin privileges cannot be assigned through public registration.
- Client-side field-level signup validation.
- Server-side input validation using Zod.
- Field-specific validation messages for name, email and password.
- Duplicate email errors displayed as form-level messages.

### 2. Live Cricket Match Centre

- Match listing and match details.
- Live score updates.
- Ball-by-ball delivery simulation.
- Automatic match simulation.
- Manual delivery simulation.
- Innings and match status tracking.
- Recent delivery history.
- Real-time updates using Socket.IO.
- Automatic first-innings creation during match creation.
- Admin-controlled match creation.
- Match status transition from Scheduled to Live.
- Automatic innings verification before starting simulation.

### 3. Admin Match Management

- Admin-only match creation.
- Create matches by providing team names and overs per innings.
- Automatic match slug generation by the backend.
- Match creation with initial Scheduled status.
- First innings created in the same database transaction.
- Team 1 is assigned as the first innings batting team.
- Admin-only match simulation controls.
- Start and stop automatic match simulation.

### 4. Match Predictions

- Authenticated users can predict match results.
- Retrieve personal predictions.
- Admin result declaration.
- Points awarded for correct predictions.

### 5. Leaderboard

- Global leaderboard.
- Total points and prediction statistics.
- Correct prediction count.
- User ranking using SQL window functions.
- Personal leaderboard statistics.

### 6. Fan Chat

- Real-time communication between fans.
- Match-specific chat rooms.
- Message history.
- Pagination of chat messages.
- Admin message moderation.
- Soft deletion of messages.
- Message rate limiting.

### 7. AI Commentary and Ask the Match

- AI-generated cricket commentary.
- AI explanation of the current match situation.
- Ask questions about a match.
- Uses current match information retrieved from PostgreSQL.
- Maintains per-user, per-match conversation history.
- Gemini API integration.
- Input validation and AI request rate limiting.
- Separate navigation for AI Commentary and Ask AI.
- Match selector for choosing a match before accessing AI features.
- Direct routes for match-specific commentary and chat.
- Back navigation for improved user experience.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| API Communication | Axios |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Database Connectivity | node-postgres (`pg`) |
| Authentication | JWT |
| Password Security | bcryptjs |
| Validation | Zod |
| Real-time Communication | Socket.IO |
| AI Integration | Google Gemini API (`@google/genai`) |
| Security | Helmet, CORS, Express Rate Limit |
| Development | Nodemon, Postman |
| Version Control | Git and GitHub |

---

## Project Structure

```text
krikbuzz-live/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── sockets/
│   │   └── server.js
│   │
│   ├── database/
│   │   ├── schema.sql
│   │   ├── cricket_schema.sql
│   │   ├── chat_schema.sql
│   │   ├── ai_schema.sql
│   │   └── prediction_schema.sql
│   │
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   └── sockets/
│   │
│   ├── package.json
│   └── ...
│
├── ARCHITECTURE.md
└── README.md
```

---

## Prerequisites

Install the following:

- Node.js 22 or later.
- npm.
- PostgreSQL.
- Git.
- Google Gemini API key.

---

## Local Setup

### 1. Clone the Repository

```bash
git clone https://github.com/VALLISRIMANI/krikbuzz-live.git

cd krikbuzz-live
```

### 2. Backend Setup

```bash
cd backend

npm install
```

Create a `.env` file using `.env.example`.

Configure the PostgreSQL connection and other environment variables.

### 3. Database Setup

Create a PostgreSQL database named:

```sql
CREATE DATABASE krikbuzz_db;
```

The database contains the following SQL files:

1. `database/schema.sql`
2. `database/cricket_schema.sql`
3. `database/chat_schema.sql`
4. `database/ai_schema.sql`
5. `database/prediction_schema.sql`

Use pgAdmin or the PostgreSQL command-line tool to manage the database.

**Important:**

- Execute the SQL files in the correct dependency order when setting up a fresh database.
- If you already have an existing database, compare the supplied SQL files with your current database structure before applying changes.
- Do not blindly rerun old sample inserts.
- Back up existing database data before making schema changes.

### 4. Start the Backend

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

Health check:

```http
GET /api/health
```

### 5. Frontend Setup

Open another terminal:

```bash
cd frontend

npm install

npm run dev
```

Open the Vite URL displayed in the terminal, normally:

```text
http://localhost:5173
```

For production build:

```bash
npm run build
```

---

## Environment Variables

Create `backend/.env` using this template:

```env
PORT=5000

DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/krikbuzz_db

JWT_SECRET=YOUR_STRONG_RANDOM_SECRET
JWT_EXPIRES_IN=1d

CLIENT_URL=http://localhost:5173

GEMINI_API_KEY=YOUR_GEMINI_API_KEY
GEMINI_MODEL=gemini-3-flash-preview
```

### Environment Variable Descriptions

| Variable | Purpose |
|---|---|
| PORT | Backend server port |
| DATABASE_URL | PostgreSQL connection string |
| JWT_SECRET | Secret used to sign and verify JWTs |
| JWT_EXPIRES_IN | JWT expiration duration |
| CLIENT_URL | Allowed frontend origin |
| GEMINI_API_KEY | Google Gemini API key |
| GEMINI_MODEL | Gemini model used for AI responses |

**Security Rules:**

- Never commit `.env` files.
- Never expose the Gemini API key in frontend code.
- Never commit database passwords or JWT secrets.
- Use strong production secrets.
- Keep `.env.example` populated only with placeholders.

---

## API Documentation

Backend base URL:

```text
http://localhost:5000
```

All REST API endpoints use the `/api` prefix.

### Health

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/health` | Check backend health | Public |

### Authentication

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/auth/signup` | Register a new fan | Public |
| POST | `/api/auth/login` | Authenticate a user | Public |
| GET | `/api/auth/me` | Get authenticated user details | Authenticated |

#### Signup Validation

Signup validates the following fields:

| Field | Validation |
|---|---|
| Name | Required and must satisfy name validation rules |
| Email | Required and must be a valid email address |
| Password | Required and minimum 8 characters |

Validation behavior:

- Empty name displays a name-specific error.
- Invalid name displays a name-specific error.
- Invalid email displays an email-specific error.
- Password shorter than 8 characters displays a password-specific error.
- Duplicate email displays a form-level error.
- Server-side Zod validation errors are mapped to their corresponding frontend fields.
- Successful registration creates the account and redirects the user to the dashboard.

Public registration creates fan accounts only.

### Matches and Cricket Simulation

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/matches` | Retrieve available matches | Public |
| GET | `/api/matches/:matchId` | Retrieve match details | Public |
| GET | `/api/matches/:matchId/balls` | Retrieve ball-by-ball history | Public |
| POST | `/api/matches` | Create a new match | Admin |
| POST | `/api/matches/:matchId/simulate` | Simulate one delivery | Admin |
| POST | `/api/matches/:matchId/start` | Start automatic simulation | Admin |
| POST | `/api/matches/:matchId/stop` | Stop automatic simulation | Admin |

#### Create Match

**Endpoint:**

```http
POST /api/matches
```

**Access:** Admin only.

**Headers:**

```http
Authorization: Bearer <admin-token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "name": "India vs Australia T20",
  "team1": "India",
  "team2": "Australia",
  "oversPerInnings": 20
}
```

**Successful Response:**

HTTP `201 Created`.

Returns the newly created match.

**Validation Errors:**

HTTP `400 Bad Request`.

Example response structure:

```json
{
  "errors": [
    {
      "field": "team2",
      "message": "Team 2 must be different from Team 1"
    }
  ]
}
```

Validation includes:

- Match name must be valid.
- Team names must be valid.
- Both teams must be different.
- Overs per innings must be a valid integer.
- Overs must be between 1 and 50.

#### Match Creation Workflow

1. Admin opens the New Match page.
2. Admin enters the match name.
3. Admin enters Team 1 and Team 2.
4. Admin selects the overs per innings.
5. Frontend sends the request to `POST /api/matches`.
6. Backend validates the request.
7. Backend generates the match slug.
8. Backend creates the match with Scheduled status.
9. Backend creates the first innings in the same database transaction.
10. Team 1 is assigned as the first innings batting team.
11. The newly created match becomes available on the dashboard.

#### Start Match Simulation

**Endpoint:**

```http
POST /api/matches/:matchId/start
```

**Access:** Admin only.

Starting simulation performs the following operations:

1. Checks whether the match exists.
2. Verifies that the match is in Scheduled status.
3. Ensures that an innings record exists.
4. Creates the missing innings if necessary for older scheduled matches.
5. Changes the match status to Live.
6. Starts the automatic simulation timer.
7. Broadcasts real-time updates through Socket.IO.

The innings verification ensures that scheduled matches created before the latest update can also be started safely.

#### Stop Match Simulation

**Endpoint:**

```http
POST /api/matches/:matchId/stop
```

**Access:** Admin only.

Stops the automatic simulation timer and prevents further automatic ball generation.

### Predictions

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/predictions/:matchId` | Submit a match prediction | Authenticated |
| GET | `/api/predictions/:matchId/me` | Retrieve personal prediction for a match | Authenticated |

### Match Results

| Method | Endpoint | Description | Access |
|---|---|---|---|
| PATCH | `/api/results/:matchId/result` | Declare the match result and award prediction points | Admin |

### Leaderboard

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/leaderboard` | Retrieve global leaderboard | Public |
| GET | `/api/leaderboard/me` | Retrieve personal ranking and statistics | Authenticated |

### Fan Chat

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/chat/:matchId/messages` | Retrieve match chat history | Authenticated |
| DELETE | `/api/chat/messages/:messageId` | Soft-delete a chat message | Admin |

Chat history supports pagination using query parameters:

```http
GET /api/chat/:matchId/messages?limit=50&before=100
```

### AI Commentary and Ask the Match

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/ai/:matchId/commentary` | Generate AI match commentary | Authenticated |
| POST | `/api/ai/:matchId/ask` | Ask a question about a match | Authenticated |

Example request:

```http
POST /api/ai/practice/ask
Content-Type: application/json
Authorization: Bearer YOUR_JWT_TOKEN
```

Request body:

```json
{
  "question": "What is the current score?"
}
```

Example response structure:

```json
{
  "success": true,
  "matchId": "practice",
  "question": "What is the current score?",
  "answer": "..."
}
```

Questions must contain between 1 and 500 characters.

---

## Frontend Navigation

The application provides separate navigation options for AI Commentary and Ask AI.

### AI Routes

| Route | Description |
|---|---|
| `/ai` | Opens the AI match selector |
| `/ai/:matchId/commentary` | Opens commentary for the selected match |
| `/ai/:matchId/chat` | Opens Ask the Match for the selected match |
| `/matches/:matchId/ai` | Existing AI route retained for compatibility |
| `/admin/matches/new` | Opens the admin match creation page |

### Navigation Workflow

**AI Commentary:**

1. User clicks AI Commentary in the navbar.
2. Application opens the match selector.
3. User selects a match.
4. Application navigates to `/ai/:matchId/commentary`.
5. AI commentary is displayed for the selected match.

**Ask AI:**

1. User clicks Ask AI in the navbar.
2. Application opens the match selector.
3. User selects a match.
4. Application navigates to `/ai/:matchId/chat`.
5. User can ask questions about the selected match.

**Back Navigation:**

- Back navigation component is available.
- Back buttons return to the previous page where possible.
- Configured fallback navigation is used when browser history is unavailable.

**Admin Match Creation:**

1. Admin navigates to the New Match page.
2. Admin fills in the match details.
3. Admin submits the form.
4. Application creates the match through the backend API.
5. The created match appears on the dashboard with Scheduled status.

---

## Socket.IO Events

Socket.IO is used for real-time match updates and fan chat.

### Match Updates

| Event | Purpose |
|---|---|
| `new_ball` | Broadcast a newly simulated delivery |
| `score_update` | Broadcast updated score information |
| `simulation_started` | Notify clients that simulation started |
| `simulation_stopped` | Notify clients that simulation stopped |

Match rooms follow this format:

```text
match:{matchId}
```

Clients can request missed ball updates using the last received sequence number.

### Fan Chat

| Event | Purpose |
|---|---|
| `join_chat` | Join a match chat |
| `send_message` | Send a chat message |
| `leave_chat` | Leave a match chat |
| `new_chat_message` | Receive a new message |
| `chat_message_deleted` | Receive message deletion notification |

Chat messages are stored in PostgreSQL before being broadcast.

---

## Test Logins

Create accounts through the registration page.

| Role | Email | Password |
|---|---|---|
| Fan | [YOUR_FAN_EMAIL] | [YOUR_FAN_PASSWORD] |
| Admin | [YOUR_ADMIN_EMAIL] | [YOUR_ADMIN_PASSWORD] |

**Important:**

- Replace placeholders with dedicated demo credentials before submission.
- Never publish your personal account password.
- Public registration creates fan accounts only.
- Provision the admin account securely through your database/admin setup.
- Verify both accounts on the deployed application.

---

## AI Usage Log

Krikbuzz Live uses the Google Gemini API for two AI features:

| AI Feature | Trigger | Input | Output |
|---|---|---|---|
| AI Commentary | User requests commentary | Current match and innings data, recent deliveries | Match commentary and situation summary |
| Ask the Match | User submits a question | Current match context, recent conversation history and question | Context-aware cricket answer |

### AI Implementation

1. The frontend sends an authenticated request to the backend.
2. The backend retrieves current match information from PostgreSQL.
3. The AI service prepares the match context and prompt.
4. Gemini generates a response.
5. The backend returns the response to the frontend.
6. Ask the Match conversations are stored in `ai_match_messages`.

### AI Safeguards

- Match context is retrieved from the database.
- Prompts instruct the model not to invent match statistics.
- Missing information should be identified as unavailable.
- User questions are limited to 500 characters.
- AI endpoints have request rate limiting.
- Gemini API credentials remain on the backend.

**AI Usage Tracking Limitation:** The current implementation stores Ask the Match conversation messages, but does not maintain a separate usage-metrics table for Gemini token counts, API costs or per-request latency. Commentary responses are not persisted in the conversation table.

---

## Feature Status

| Module | Status |
|---|---|
| User registration and login | Implemented |
| Signup field-level validation | Implemented |
| JWT authentication | Implemented |
| Role-based authorization | Implemented |
| Cricket match APIs | Implemented |
| Admin match creation | Implemented |
| Automatic match slug generation | Implemented |
| First innings creation during match creation | Implemented |
| Scheduled to Live transition | Implemented |
| Ball-by-ball simulation | Implemented |
| Automatic simulation | Implemented |
| Manual simulation | Implemented |
| Socket.IO live updates | Implemented |
| Match predictions | Implemented |
| Result declaration and points | Implemented |
| Global leaderboard | Implemented |
| Fan chat | Implemented |
| Chat moderation | Implemented |
| AI commentary | Implemented |
| Ask the Match | Implemented |
| AI match selector | Implemented |
| Direct AI navigation routes | Implemented |
| Back navigation | Implemented |
| React frontend integration | Implemented / final verification |
| Production deployment | Verify before submission |

---

## Testing

Backend API testing was performed using Postman.

Tested areas include:

- User registration and login.
- JWT authentication.
- Invalid credentials and duplicate registration.
- Role-based authorization.
- Match retrieval and ball history.
- Manual and automatic simulation.
- Socket.IO connections and live updates.
- Predictions and result declaration.
- Leaderboard calculations.
- Fan chat, history and pagination.
- Admin chat moderation.
- AI commentary and Ask the Match.
- Request validation and rate limiting.

### 1. Signup Validation Testing

| Test Case | Input | Expected Result |
|---|---|---|
| Empty name | Name left empty | Name-specific validation message |
| Short name | One-character name | Name-specific validation message |
| Invalid email | Incorrect email format | Email-specific validation message |
| Short password | Password below 8 characters | Password-specific validation message |
| Duplicate email | Already registered email | Duplicate email form-level message |
| Valid signup | Valid name, email and password | Account created and redirected to dashboard |

### 2. Admin Match Creation Testing

| Test Case | Input | Expected Result |
|---|---|---|
| Unauthorized fan | Fan token | HTTP 403 Forbidden |
| Missing authentication | No token | HTTP 401 Unauthorized |
| Valid match creation | Admin token and valid request | HTTP 201 Created |
| Same teams | Identical Team 1 and Team 2 | HTTP 400 with team2 validation error |
| Zero overs | `oversPerInnings: 0` | HTTP 400 Bad Request |
| Decimal overs | `oversPerInnings: 20.5` | HTTP 400 Bad Request |
| Excessive overs | `oversPerInnings: 51` | HTTP 400 Bad Request |
| Dashboard verification | Newly created match | Match appears with Scheduled status |

### 3. Match Simulation Testing

- Open the newly created match as admin.
- Click Start Simulation.
- Verify that the match status changes to Live.
- Verify that the first ball arrives through Socket.IO.
- Refresh the match page.
- Verify that score and ball history load from PostgreSQL.
- Click Stop Simulation.
- Verify that no more automatic balls are generated.
- Verify that scheduled matches without an innings record are handled before simulation starts.

### 4. AI and Navigation Testing

- Click AI Commentary in the navbar.
- Verify that the match selector opens.
- Select a match and verify the commentary route.
- Click Ask AI in the navbar.
- Verify that the match selector opens.
- Select a match and verify the chat route.
- Directly open `/ai/:matchId/commentary` while logged in.
- Directly open `/ai/:matchId/chat` while logged in.
- Verify that the Back buttons return to the previous page or configured fallback.
- Verify that the existing `/matches/:matchId/ai` route remains supported.

### Expected HTTP Responses

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid input |
| 401 | Authentication required or invalid |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Conflict, such as duplicate registration, if returned by the endpoint |
| 429 | Rate limit exceeded |
| 500 / 502 / 503 | Server or upstream AI service error |

---

## Known Limitations and Future Improvements

- Replace simulated deliveries with a verified live cricket data provider.
- Improve cricket scoring rules for all extras, wickets and innings transitions.
- Add persistent simulation-state management for multiple backend instances.
- Improve Socket.IO reconnect and synchronization handling.
- Add persistent AI usage metrics and token tracking.
- Add automated backend and frontend test suites.
- Improve deployment monitoring and logging.
- Add more detailed match analytics.

---

## Deployment

The planned production architecture uses:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | Neon |
| AI | Google Gemini API |

Configure production environment variables on the hosting platforms.

Use the deployed backend URL in the frontend API configuration and configure the production frontend origin in the backend CORS settings.

---

## Author

**Krikbuzz Live – Full Stack Developer Project**

GitHub: https://github.com/VALLISRIMANI/krikbuzz-live

Live: https://krikbuzz-live-hub.vercel.app