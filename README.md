# Placement Preparation Agent (PPA)

An AI-powered full-stack career advisor and applicant training platform. Candidates can parse resumes, execute turn-based mock screenings, calculate company readiness indices, and map dynamic roadmaps.

---

## 🏗️ Project Architecture

```mermaid
graph TD
    A[React Dashboard Frontend] -->|Vite / Nginx| B[Express REST APIs Backend]
    B -->|Authentication / Session Middleware| C[(MongoDB Database)]
    B -->|Import / Call Planner| D[AI Agent Core Module]
    D -->|Anthropic SDK / Fallback Simulator| E[Claude LLM Service]
    D -->|Database Queries| C
```

---

## 📂 Directory Structure

*   `/backend`: Node/Express server parsing requests, verifying authentication tokens, and linking Mongo structures.
*   `/frontend`: Vite React + Tailwind CSS v4 dashboard client serving 14 screens.
*   `/agent`: Sibling CLI and planner intelligence coordinating the Claude AI loop.

---

## ⚙️ Environment Variables

### Backend Environment Configuration (`/backend/.env`)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/placement_prep
JWT_SECRET=super_secure_placement_agent_secret_key_123
ANTHROPIC_API_KEY=your_claude_api_key
```

### Agent Environment Configuration (`/agent/.env`)
```env
MONGODB_URI=mongodb://localhost:27017/placement_prep
ANTHROPIC_API_KEY=your_claude_api_key
```

---

## 🔌 API Documentation

| Module | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Auth** | POST | `/api/auth/register` | Register new student profile |
| | POST | `/api/auth/login` | Log in user and return JWT bearer |
| **Problems** | GET | `/api/problems` | List DSA problems set |
| | GET | `/api/problems/:id` | Fetch specific coding problem |
| | POST | `/api/problems/solve` | Mark a problem as completed |
| **Questions** | GET | `/api/questions` | List interview drill cards |
| **User Profile**| GET | `/api/users/profile` | Load candidate details |
| | PATCH | `/api/users/profile` | Update weak topics or companies |
| | GET | `/api/users/dashboard` | Fetch dynamic statistics |
| **AI Planner** | POST | `/api/agent/plan` | Generate personalized study timeline |
| **AI Chat** | POST | `/api/chat` | Send message and log context thread |
| | GET | `/api/chat/history` | List active user chat history threads |
| | DELETE| `/api/chat/history/:id` | Delete conversation history thread |
| **AI Resume** | POST | `/api/resume/upload` | Upload PDF/DOCX and calculate ATS score |
| | GET | `/api/resume/history` | Fetch historical resume scores |
| **AI Interview**| POST | `/api/interview/start` | Start dynamic round session |
| | POST | `/api/interview/answer` | Grade candidate answer turn-by-turn |
| | GET | `/api/interview/history` | List completed interviews |
| | GET | `/api/interview/report/:id` | Fetch detailed score breakdown report |
| **Analytics** | GET | `/api/analytics/dashboard`| Fetch probability index and badges |
| | GET | `/api/analytics/roadmap` | Compile AI learning timelines |
| | GET | `/api/analytics/skills` | List missing skill priorities gaps |

---

## 🛠️ Installation & Setup

### 1. Prerequisite Installations
*   Node.js (version 18 or above)
*   MongoDB Local Community Server

### 2. Seeding & Backend Run
```bash
# Install dependencies in backend
cd backend
npm install

# Seed the database (populates 50 problems, 30 questions, and default profiles)
npm run seed

# Start Express nodemon server
npm run dev
```

### 3. Frontend Run
```bash
# Install dependencies in frontend
cd frontend
npm install

# Boot development client
npm run dev
```

---

## 🐳 Docker Deployment

Orchestrate the entire platform, database, and client dashboards using Docker Compose:

```bash
# Start MongoDB database, Nginx client, and Express APIs in container clusters
docker-compose up --build
```
Once booted:
*   Frontend client: `http://localhost:3000`
*   Backend API health check: `http://localhost:5000/api/hello`

---

## 🧪 Default Test Accounts
*   **Student Credentials**: `student@example.com` / `password123`
*   **Admin Credentials**: `admin@example.com` / `adminpassword`
