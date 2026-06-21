# 🚀 Get Hired AI

> AI-powered job application platform — ATS scoring, resume building, HR bulk screening, and job search, all in one place.

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![Clerk](https://img.shields.io/badge/Clerk-6C47FF?logo=clerk&logoColor=white)](https://clerk.com/)
[![Groq](https://img.shields.io/badge/Groq-Llama_3.3-orange)](https://groq.com/)

---

## ✨ What it does

**Get Hired AI** helps students and professionals navigate the job search — and gives HR teams a faster way to screen candidates.

| Feature | Status | Description |
|---|---|---|
| 🎯 **ATS Check** | ✅ Live | Upload your resume + a job description, get an instant AI-powered match score, keyword gap analysis, and improvement suggestions |
| 📄 **Resume Builder** | ✅ Live | Fill in a guided multi-step form and export a clean, ATS-friendly resume as `.docx` |
| 🔍 **Job Search** | ✅ Live | Search real, live job listings aggregated from LinkedIn, Indeed, and more — with filters for location, employment type, experience level, and date posted |
| 🧑‍💼 **HR Bulk Screener** | 🚧 Planned | Upload bulk resumes, screen against a JD or natural-language prompt, download shortlisted candidates as a zip |
| ✉️ **Cover Letter Generator** | 🚧 Planned | AI-generated cover letters tailored to a job description |
| 📊 **Dashboard & Analytics** | ✅ Live | Track ATS score history, job applications, and activity at a glance |

---

## 🛠️ Tech Stack

```
Frontend     →  Next.js 15 (App Router) + TypeScript + Tailwind CSS
Backend      →  FastAPI (Python)
Auth         →  Clerk (role-based: student / HR)
Database     →  Supabase (PostgreSQL)
AI           →  Groq (Llama 3.3 70B) — free tier
Job Data     →  JSearch API (RapidAPI)
Charts       →  Recharts
```

---

## 📁 Project Structure

```
get-hired-ai/
├── frontend/                  # Next.js app
│   ├── app/
│   │   ├── student/           # Student dashboard, ATS check, resume builder, jobs
│   │   ├── hr/                # HR dashboard
│   │   ├── sign-in/ sign-up/  # Clerk auth pages
│   │   └── api/webhooks/      # Clerk → Supabase sync
│   ├── components/
│   │   ├── dashboard/         # Charts, metric cards
│   │   └── layout/            # Sidebar, nav
│   └── lib/                   # Supabase client
│
└── backend/                    # FastAPI app
    ├── routers/
    │   ├── ats.py              # ATS scoring endpoint
    │   ├── resume.py           # Resume DOCX generation
    │   └── jobs.py             # Job search (JSearch proxy)
    ├── services/
    │   ├── ai_service.py       # Groq/Llama integration
    │   ├── resume_parser.py    # PDF/DOCX text extraction
    │   ├── resume_generator.py # ATS-friendly DOCX builder
    │   └── jsearch_service.py  # Job search API client
    └── database.py              # Supabase client
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Python 3.11+
- Free accounts: [Clerk](https://clerk.com), [Supabase](https://supabase.com), [Groq](https://console.groq.com), [JSearch (RapidAPI)](https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch)

### 1. Clone

```bash
git clone https://github.com/Harsh-g-30/get-hired-ai.git
cd get-hired-ai
```

### 2. Database setup
Run the SQL schema in your Supabase project's SQL Editor (see `supabase/migrations/`).

### 3. Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
pip install -r requirements.txt
cp .env.example .env           # fill in your keys
uvicorn main:app --reload
```

### 4. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local     # fill in your keys
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

---

## 🔑 Environment Variables

**Backend `.env`**
```env
GROQ_API_KEY=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
JSEARCH_API_KEY=
```

**Frontend `.env.local`**
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SECRET=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_API_URL=
```

---

## 🗺️ Roadmap

- [ ] HR bulk resume screening with natural-language filtering
- [ ] AI cover letter generator
- [ ] Resume-vs-job match check directly from Job Search results
- [ ] Smarter experience-level filtering for job search
- [ ] Multiple resume templates
- [ ] Stripe billing for Pro tier
- [ ] Application kanban board

---

## 📄 License

MIT — built as a portfolio / SaaS learning project.

---

<p align="center">Built with ❤️ by <a href="https://github.com/Harsh-g-30">Harsh Gaur</a></p>
