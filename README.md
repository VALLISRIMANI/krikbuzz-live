# Krikbuzz Live

**A Real-Time Cricket Match Centre with AI-Powered Commentary**

Krikbuzz Live is a full-stack cricket application that provides live match scores, ball-by-ball updates, match predictions, leaderboards, fan chat and AI-powered cricket assistance.

The application supports two roles:
- **Fan:** View matches, follow live scores, make predictions, participate in chat and ask AI questions.
- **Admin:** Manage match simulation, monitor live matches and moderate fan chat.

## Features

### 1. Authentication and Authorization
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control for fans and admins.
- Protected API routes.
- Admin privileges cannot be assigned through public registration.

### 2. Live Cricket Match Centre
- Match listing and match details.
- Live score updates.
- Ball-by-ball delivery simulation.
- Automatic match simulation.
- Manual delivery simulation.
- Innings and match status tracking.
- Recent delivery history.
- Real-time updates using Socket.IO.

### 3. Match Predictions
- Authenticated users can predict match results.
- Retrieve personal predictions.
- Admin result declaration.
- Points awarded for correct predictions.

### 4. Leaderboard
- Global leaderboard.
- Total points and prediction statistics.
- Correct prediction count.
- User ranking using SQL window functions.
- Personal leaderboard statistics.

### 5. Fan Chat
- Real-time communication between fans.
- Match-specific chat rooms.
- Message history.
- Pagination of chat messages.
- Admin message moderation.
- Soft deletion of messages.
- Message rate limiting.

### 6. AI Commentary and Ask the Match
- AI-generated cricket commentary.
- AI explanation of the current match situation.
- Ask questions about the match.
- Uses current match information retrieved from PostgreSQL.
- Maintains per-user, per-match conversation history.
- Gemini API integration.
- Input validation and AI request rate limiting.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| API communication | Axios |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Database connectivity | node-postgres (`pg`) |
| Authentication | JWT |
| Password security | bcryptjs |
| Validation | Zod |
| Real-time communication | Socket.IO |
| AI integration | Google Gemini API (`@google/genai`) |
| Security | Helmet, CORS, Express Rate Limit |
| Development | Nodemon, Postman |
| Version control | Git and GitHub |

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
│   │   └── ai_schema.sql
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

## Prerequisites

Install the following:

- Node.js 22 or later.
- npm.
- PostgreSQL.
- Git.
- Google Gemini API key.

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/VALLISRIMANI/krikbuzz-live.git

cd krikbuzz-live
```

### 2. Backend setup

```bash
cd backend

npm install
```

Create a `.env` file using `.env.example`.

Configure the PostgreSQL connection and other environment variables.

### 3. Database setup

Create a PostgreSQL database named:

```sql
CREATE DATABASE krikbuzz_db;
```

Execute the SQL files in the following order:

1. `database/schema.sql`
2. `database/cricket_schema.sql`
3. `database/chat_schema.sql`
4. `database/ai_schema.sql`
5. `database/prediction_schema.sql`

Use pgAdmin or the PostgreSQL command-line tool.

### 4. Start the backend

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

### 5. Frontend setup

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

### Environment variable descriptions

| Variable | Purpose |
|---|---|
| PORT | Backend server port |
| DATABASE_URL | PostgreSQL connection string |
| JWT_SECRET | Secret used to sign and verify JWTs |
| JWT_EXPIRES_IN | JWT expiration duration |
| CLIENT_URL | Allowed frontend origin |
| GEMINI_API_KEY | Google Gemini API key |
| GEMINI_MODEL | Gemini model used for AI responses |

**Security rules:**
- Never commit `.env` files.
- Never expose the Gemini API key in frontend code.
- Never commit database passwords or JWT secrets.
- Use strong production secrets.
- Keep `.env.example` populated only with placeholders.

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

### Matches and Cricket Simulation

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/matches` | Retrieve available matches | Public |
| GET | `/api/matches/:matchId` | Retrieve match details | Public |
| GET | `/api/matches/:matchId/balls` | Retrieve ball-by-ball history | Public |
| POST | `/api/matches/:matchId/simulate` | Simulate one delivery | Admin |
| POST | `/api/matches/:matchId/start` | Start automatic simulation | Admin |
| POST | `/api/matches/:matchId/stop` | Stop automatic simulation | Admin |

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

## Socket.IO Events

Socket.IO is used for real-time match updates and fan chat.

### Match updates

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

### Fan chat

| Event | Purpose |
|---|---|
| `join_chat` | Join a match chat |
| `send_message` | Send a chat message |
| `leave_chat` | Leave a match chat |
| `new_chat_message` | Receive a new message |
| `chat_message_deleted` | Receive message deletion notification |

Chat messages are stored in PostgreSQL before being broadcast.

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

## AI Usage Log

Krikbuzz Live uses the Google Gemini API for two AI features:

| AI Feature | Trigger | Input | Output |
|---|---|---|---|
| AI Commentary | User requests commentary | Current match and innings data, recent deliveries | Match commentary and situation summary |
| Ask the Match | User submits a question | Current match context, recent conversation history and question | Context-aware cricket answer |

### AI implementation

1. The frontend sends an authenticated request to the backend.
2. The backend retrieves current match information from PostgreSQL.
3. The AI service prepares the match context and prompt.
4. Gemini generates a response.
5. The backend returns the response to the frontend.
6. Ask the Match conversations are stored in `ai_match_messages`.

### AI safeguards

- Match context is retrieved from the database.
- Prompts instruct the model not to invent match statistics.
- Missing information should be identified as unavailable.
- User questions are limited to 500 characters.
- AI endpoints have request rate limiting.
- Gemini API credentials remain on the backend.

**AI usage tracking limitation:** The current implementation stores Ask the Match conversation messages, but does not maintain a separate usage-metrics table for Gemini token counts, API costs or per-request latency. Commentary responses are not persisted in the conversation table.

## Feature Status

| Module | Status |
|---|---|
| Authentication and authorization | Implemented |
| Cricket match APIs | Implemented |
| Ball-by-ball simulation | Implemented |
| Automatic simulation | Implemented |
| Socket.IO live updates | Implemented |
| Match predictions | Implemented |
| Result declaration and points | Implemented |
| Global leaderboard | Implemented |
| Fan chat | Implemented |
| Chat moderation | Implemented |
| AI commentary | Implemented |
| Ask the Match | Implemented |
| React frontend integration | Implemented / final verification |
| Production deployment | Verify before submission |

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

Expected HTTP responses tested include:

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid input |
| 401 | Authentication required or invalid |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Conflict, such as duplicate registration |
| 429 | Rate limit exceeded |
| 500 / 502 / 503 | Server or upstream AI service error |

## Known Limitations and Future Improvements

- Replace simulated deliveries with a verified live cricket data provider.
- Improve cricket scoring rules for all extras, wickets and innings transitions.
- Add persistent simulation-state management for multiple backend instances.
- Improve Socket.IO reconnect and synchronization handling.
- Add persistent AI usage metrics and token tracking.
- Add automated backend and frontend test suites.
- Improve deployment monitoring and logging.
- Add more detailed match analytics.

## Deployment

The planned production architecture uses:

- Frontend: Vercel.
- Backend: Render.
- Database: PostgreSQL.
- AI: Google Gemini API.

Configure production environment variables on the hosting platforms. Use the deployed backend URL in the frontend API configuration and configure the production frontend origin in the backend CORS settings.

Verify that:
- The frontend loads in an incognito window.
- Login and registration work.
- Protected APIs work.
- Socket.IO connects to the deployed backend.
- Match simulation works.
- Predictions and chat work.
- Gemini API requests work.
- No secrets are exposed in the frontend bundle or repository.

## Author

**Krikbuzz Live – Full Stack Developer Project**

GitHub: https://github.com/VALLISRIMANI/krikbuzz-live
