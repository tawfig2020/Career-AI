# CareerAI – AI-Driven Career Discovery Platform

Discover your future in the AI-driven job market. Explore emerging AI roles, assess your skills, build personalized learning roadmaps, and connect with a community of AI professionals.

## Features

- **AI Role Explorer** – Browse 12+ AI career domains with search, filters, and role cards
- **Self-Assessment Quizzes** – Skill-based quizzes with real-time scoring and match percentages
- **Personalized Roadmaps** – Visual learning timelines with check-off functionality and course links
- **Community Discussions** – Role-specific forums with posts, replies, upvotes, and expert sessions
- **Skill Gap Analysis** – Compare your profile against role requirements with gap reports
- **Growth Engine** – Personalized role recommendations based on quiz results
- **Career Trend Forecasting** – Emerging roles, at-risk jobs, and domain trends
- **Job Vulnerability Assessment** – Automation risk analysis with pivot role suggestions
- **Analytics Dashboard** – Track page views, quiz completions, roadmap activity, and conversions
- **Redis Caching** – Fast access to frequently requested role data
- **MongoDB Text Search** – Full-text search across roles, skills, and descriptions

## Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Frontend    | React 18, React Router, Tailwind CSS, Lucide Icons |
| Backend     | Node.js, Express                    |
| Database    | MongoDB with Mongoose               |
| Cache       | Redis (via ioredis)                  |
| Auth        | JWT (guest + email-based)            |
| Search      | MongoDB text indexes (Atlas Search ready) |

## Project Structure

```
career-AI/
├── client/                  # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/      # Layout, shared UI
│   │   ├── context/         # AuthContext
│   │   ├── pages/           # LandingPage, RoleExplorer, RoleDetail,
│   │   │                    # QuizPage, RoadmapPage, CommunityPage,
│   │   │                    # DashboardPage, LoginPage
│   │   ├── api.js           # Axios API client
│   │   ├── App.js           # Router setup
│   │   └── index.js         # Entry point
│   └── package.json
├── server/                  # Express backend
│   ├── seed/                # Database seed data (12 roles)
│   ├── src/
│   │   ├── config/          # MongoDB, Redis connections
│   │   ├── middleware/       # Auth (JWT)
│   │   ├── models/          # Role, UserRoleProgress, RoleDiscussion, AnalyticsEvent
│   │   ├── routes/          # roles, quiz, roadmap, discussions, search,
│   │   │                    # analytics, integration, auth
│   │   └── index.js         # Server entry point
│   └── package.json
├── .gitignore
├── package.json             # Root scripts (concurrently)
└── README.md
```

## Getting Started

### Prerequisites

- **Node.js** 18+
- **MongoDB** running locally or a MongoDB Atlas URI
- **Redis** running locally (optional – app degrades gracefully without it)

### Installation

```bash
# Install all dependencies (root + server + client)
npm run install:all
```

### Environment Setup

```bash
# Copy example env and customize
cp server/.env.example server/.env
```

Edit `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/career-ai
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key-change-in-production
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

### Seed the Database

```bash
npm run seed
```

This populates 12 AI roles across domains including AI Engineering, AI Strategy, Data Science, AI Ethics, AI Healthcare, AI Finance, and more.

### Run Development Servers

```bash
# Start both backend (port 5000) and frontend (port 3000)
npm run dev
```

Or run individually:

```bash
npm run server   # Backend only
npm run client   # Frontend only
```

## API Endpoints

| Method | Endpoint                              | Description                          |
|--------|---------------------------------------|--------------------------------------|
| POST   | `/api/auth/guest`                     | Create guest session                 |
| POST   | `/api/auth/login`                     | Email-based login                    |
| GET    | `/api/roles`                          | List roles (filters: domain, seniority, skill) |
| GET    | `/api/roles/domains`                  | List domains with counts             |
| GET    | `/api/roles/:slug`                    | Role detail                          |
| GET    | `/api/search?q=...`                   | Full-text search                     |
| GET    | `/api/search/suggestions?q=...`       | Autocomplete suggestions             |
| GET    | `/api/quiz/:roleSlug`                 | Get quiz questions                   |
| POST   | `/api/quiz/:roleSlug/submit`          | Submit quiz answers                  |
| POST   | `/api/roadmap/generate/:roleSlug`     | Generate personalized roadmap        |
| GET    | `/api/roadmap`                        | Get user's saved roadmaps            |
| PATCH  | `/api/roadmap/:idx/step/:stepId`      | Toggle step completion               |
| GET    | `/api/discussions/:roleSlug`          | List discussions for a role          |
| POST   | `/api/discussions/:roleSlug`          | Create discussion                    |
| POST   | `/api/discussions/:id/reply`          | Reply to discussion                  |
| POST   | `/api/discussions/:id/upvote`         | Toggle upvote                        |
| GET    | `/api/integration/skill-gap/:slug`    | Skill gap analysis                   |
| GET    | `/api/integration/growth-plan`        | Personalized growth recommendations  |
| GET    | `/api/integration/career-trends`      | Career trend forecasting data        |
| GET    | `/api/integration/job-vulnerability`  | Job vulnerability assessment         |
| POST   | `/api/analytics/track`                | Track analytics event                |
| GET    | `/api/analytics/summary`              | Analytics summary (admin)            |
| GET    | `/api/analytics/conversion`           | Course click conversion rate         |

## MongoDB Collections

- **roles** – Role metadata, descriptions, skills, resources, quiz questions, pathways
- **userroleprogresses** – User quiz results, saved roadmaps, bookmarked roles
- **rolediscussions** – Forum posts with replies, upvotes, categories
- **analyticsevents** – Page views, quiz completions, course clicks, searches

## User Flow

1. User lands on homepage → sees hero section and domain tiles
2. Navigates to "AI Roles" → searches/filters roles
3. Clicks a role → views details (skills, pathways, community)
4. Takes self-assessment quiz → sees match score and skill gaps
5. Generates personalized roadmap → starts learning with check-offs
6. Joins community discussions or views career trends on dashboard

## License

MIT
