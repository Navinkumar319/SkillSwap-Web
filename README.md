# SkillSwap – Learn Together. Grow Together.

AI-powered peer-to-peer skill exchange platform built with React, Java Spring Boot, and MongoDB Atlas.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion |
| Backend | Java 21, Spring Boot 3.3, Spring Security |
| Database | MongoDB Atlas (`skillswap_db`) |
| Auth | JWT + BCrypt |
| Realtime | WebSocket + STOMP + SockJS |
| State | React Context API |

---

## Project Structure

```text
Skill/
├── skillswap-frontend/   # React + Vite application
│   └── src/
│       ├── components/   # Common, dashboard, and landing components
│       ├── pages/        # Public, onboarding, and dashboard pages
│       ├── context/      # Auth, Theme, Notification contexts
│       └── services/     # Axios API service layer
│
└── skillswap-backend/    # Spring Boot REST & WebSocket API
    └── src/main/java/com/skillswap/
        ├── controller/   # REST & STOMP endpoints
        ├── service/      # Matching, sessions, chat, requests, skills, users
        ├── model/        # MongoDB documents
        ├── repository/   # Spring Data MongoDB repositories
        ├── security/     # JWT auth filter & token utility
        └── config/       # Security, WebSocket, and demo DataSeeder
```

---

## Local Development

### Prerequisites
- **Node.js** 18+
- **Java** 21+
- **Maven** 3.9+
- **MongoDB Atlas** cluster (or local MongoDB)

### 1. Configure Backend Database
Set `MONGODB_URI` in your shell or in `skillswap-backend/src/main/resources/application-local.properties` (gitignored):

```properties
spring.data.mongodb.uri=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/skillswap_db?retryWrites=true&w=majority
spring.data.mongodb.database=skillswap_db
```

### 2. Start Backend
```bash
cd skillswap-backend
mvn spring-boot:run
```
Backend runs at `http://localhost:8080/api`.

### 3. Start Frontend
```bash
cd skillswap-frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:3000`.

### Demo Account
- **Email:** `demo@skillswap.io`
- **Password:** `Demo@1234`

---

## Key Features
- **Instant Sign-Up & Onboarding** — Register with JWT + BCrypt auth and complete a 5-step profile setup.
- **AI Skill Matching** — Weighted compatibility scoring: Skill Match (50%) + Mutual Exchange (25%) + Availability (15%) + Level Fit (10%).
- **Discover People** — Browse and search all registered users by name, skill, category, and online status.
- **Real-Time Chat** — WebSocket + STOMP messaging with conversation history and unread counts.
- **Sessions & Calendar** — Schedule learning sessions with custom meeting links, track on calendar, and earn +150 XP on completion.
- **Gamification & Reviews** — Dynamic achievement badges, XP history, global leaderboard, and star ratings.

---

## Deployment
- **Backend (`skillswap-backend/Dockerfile`)**: Deploy on Render, Railway, or Fly.io with `MONGODB_URI`, `MONGODB_DATABASE`, `JWT_SECRET`, and `CORS_ALLOWED_ORIGINS`.
- **Frontend (`skillswap-frontend/vercel.json` / `public/_redirects`)**: Deploy on Vercel or Netlify with `VITE_API_URL=https://<your-backend-domain>/api`.
