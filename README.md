# PlaceMate — AI-Powered Placement Prep Platform

PlaceMate is a full-stack MERN application that helps college students prepare for campus placements. It combines three AI-powered tools into one cohesive platform — research a company, polish your resume, and practice the interview.

---

## Features

### AI Mock Interview
- Role and company aware AI interviewer powered by Groq (llama3)
- Real-time streaming responses with a typewriter effect
- Supports HR, Technical, and Managerial rounds
- Voice mode using Web Speech API (speech-to-text + text-to-speech)
- Automated scorecard with technical score, communication score, strengths, and improvements

### Resume Analyzer
- Upload your resume as a PDF
- Gemini 1.5 Flash reads and analyzes the document
- Paste a job description for targeted ATS scoring and keyword gap analysis
- Side-by-side bullet rewrite suggestions with reasoning
- Version history to track improvement over time

### Company Intel
- Research any company before your interview
- Powered by Groq with structured JSON output
- Returns interview rounds, typical questions, tech stack, salary range, difficulty rating, and a prep checklist
- 24-hour caching to avoid redundant API calls

### Dashboard
- Unified view of all three tools
- Recent activity — last 5 interviews with scores and last 5 resume analyses with ATS scores
- One-click access to past results

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Auth | JWT, bcryptjs |
| AI — Interview | Groq API (llama-3.1-8b-instant / llama-3.3-70b-versatile) |
| AI — Resume | Google Gemini 1.5 Flash |
| AI — Intel | Groq API (llama-3.3-70b-versatile) |
| File Storage | Cloudinary |
| Caching | Upstash Redis |
| Voice | Web Speech API (browser-native, free) |
| Deployment | Render (backend), Vercel (frontend) |

---

## Project Structure

```
placemate/
├── client/                        # React + Vite frontend
│   └── src/
│       ├── context/               # Auth context
│       ├── hooks/                 # useSpeech hook
│       ├── pages/
│       │   ├── Dashboard.jsx
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   ├── Interview/
│       │   │   ├── Setup.jsx
│       │   │   ├── Room.jsx
│       │   │   └── Scorecard.jsx
│       │   ├── Resume/
│       │   │   ├── Upload.jsx
│       │   │   └── Analysis.jsx
│       │   └── Intel/
│       │       ├── Search.jsx
│       │       └── Report.jsx
│       └── services/
│           └── api.js
│
└── server/                        # Node.js + Express backend
    ├── config/
    │   ├── db.js
    │   └── cloudinary.js
    ├── middleware/
    │   ├── auth.js
    │   └── rateLimit.js
    ├── models/
    │   ├── User.js
    │   ├── InterviewSession.js
    │   ├── Resume.js
    │   └── IntelReport.js
    ├── routes/
    │   ├── auth.js
    │   ├── interview.js
    │   ├── resume.js
    │   └── intel.js
    └── services/
        ├── groq.service.js
        └── gemini.service.js
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- A MongoDB Atlas account
- API keys for Groq, Gemini, Cloudinary, and Upstash Redis

### Installation

**1. Clone the repository**
```bash
git clone https://github.com/yourusername/placemate.git
cd placemate
```

**2. Install server dependencies**
```bash
cd server
npm install
```

**3. Install client dependencies**
```bash
cd ../client
npm install
```

**4. Configure environment variables**

Create `server/.env`:
```
PORT=5000
MONGO_URI=your_mongodb_atlas_uri
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
UPSTASH_REDIS_URL=your_upstash_redis_url
UPSTASH_REDIS_TOKEN=your_upstash_redis_token
CLIENT_URL=http://localhost:5173
```

Create `client/.env`:
```
VITE_API_URL=http://localhost:5000/api
```

**5. Create uploads folder**
```bash
mkdir server/uploads
```

**6. Run the development servers**

Terminal 1 — backend:
```bash
cd server
npm run dev
```

Terminal 2 — frontend:
```bash
cd client
npm run dev
```

Open `http://localhost:5173`

---

## API Routes

### Auth
| Method | Route | Description |
|---|---|---|
| POST | /api/auth/register | Register a new user |
| POST | /api/auth/login | Login and get JWT |
| GET | /api/auth/me | Get current user |

### Interview
| Method | Route | Description |
|---|---|---|
| POST | /api/interview/start | Create a new session |
| POST | /api/interview/:id/message | Stream AI response |
| POST | /api/interview/:id/end | Generate scorecard |
| GET | /api/interview/history | Get past sessions |
| GET | /api/interview/:id | Get single session |

### Resume
| Method | Route | Description |
|---|---|---|
| POST | /api/resume/analyze | Upload and analyze PDF |
| GET | /api/resume/history | Get past analyses |
| GET | /api/resume/:id | Get single analysis |

### Intel
| Method | Route | Description |
|---|---|---|
| POST | /api/intel/search | Research a company |
| GET | /api/intel/history | Get past reports |
| GET | /api/intel/:id | Get single report |

---

## Deployment

- **Backend** — Render (Web Service, root directory: `server`)
- **Frontend** — Vercel (root directory: `client`, framework: Vite)

Set all environment variables on both platforms. Update `CLIENT_URL` on Render to your Vercel URL after deployment.

---

## Notes

- Voice mode requires Chrome or Edge (Web Speech API is not supported in Firefox or Safari)
- All AI APIs used are on free tiers
- Resume uploads are limited to PDF files under 5MB
- Company intel reports are cached for 24 hours per user per company+role combination

---

## License

MIT
