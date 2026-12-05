<div align="center">

# 🇩🇪 NordStern — *Your Guide to Working in Germany*

### The AI interview coach for your career in Germany

Practise real German HR interviews with an AI interviewer that listens, asks follow-up questions and tells you exactly what to improve, in German or English.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-mdm--project--chi.vercel.app-FFCC00?style=for-the-badge&labelColor=000000)](https://mdm-project-chi.vercel.app/)

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma_7-2D3748?style=flat-square&logo=prisma&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase_Postgres-3FCF8E?style=flat-square&logo=supabase&logoColor=white)
![Gemini](https://img.shields.io/badge/Google_Gemini-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)
![Deepgram](https://img.shields.io/badge/Deepgram_Nova--3-13EF93?style=flat-square&logoColor=black)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

<img src="docs/screenshots/landing.png" alt="NordStern landing page" width="900" />

</div>

---

## ✨ Why NordStern?

Thousands of international engineers apply for jobs in Germany every year. The **HR interview** is often where they fail, and it isn't only about language. German interviewers expect **structured answers, concrete examples, punctuality, directness and the formal "Sie"**. Real coaching is expensive, and generic interview apps don't know the German way.

NordStern gives every candidate a **free, realistic and bilingual** practice partner:

- 🎙️ **Speak or type** your answers, just like in a real interview
- 🧠 An **AI interviewer that listens**: it remembers what you said, asks follow-up questions when you are vague and never repeats a topic
- 📊 A detailed **feedback report** with scores, corrections and tips after each interview
- 🏢 **Guides for 30 German companies**, including Mercedes-Benz, BMW, SAP and Siemens
- 💼 **Real job postings** from Germany with a personal match rating
- 📈 **Progress tracking** and **targeted practice** for your weakest areas

---

## 🚀 Features

### 🤖 Adaptive AI interview
At the start, the AI writes an **interview plan** from your profile, CV, target role and language level. It then conducts the interview **turn by turn** and reads the full conversation each time:
- It asks **follow-up questions** on vague answers ("Können Sie das etwas genauer erklären?")
- It connects new questions to what you said earlier ("Sie hatten vorhin erwähnt …")
- It uses formal "Sie" and matches the chosen difficulty (Anfänger · Mittel · Fortgeschritten)
- Four interview types: **General**, **Germany-focused**, **Company-focused** and **Job-focused** (based on a real posting)
- Questions can be **read aloud**, and answers can be **typed or spoken**. Speech is transcribed by Deepgram Nova-3 on the EU endpoint, and you can check the text before sending.
- It stays available when the AI isn't: a fallback model, retries and a **curated bank of 100 HR questions in 21 themes** keep the interview running

<img src="docs/screenshots/interview.png" alt="Interview with an AI follow-up question" width="900" />

### 📝 Feedback report
After each interview you get a coaching report:
- **Overall score** at your level, plus a **job-ready score** measured against a real interview
- Scores with reasons for **intent & relevance, grammar, vocabulary, structure, professional register** and, for spoken answers, **speaking delivery** (pace, pauses, filler words)
- **Corrections** of your own sentences, with short explanations in simple German or English
- Frequently **repeated words**, strengths, quick recommendations and tips
- **"Warum diese Frage?"**: what the interviewer wanted to find out with each question, and how well you answered it

<p>
<img src="docs/screenshots/feedback.png" alt="Feedback report score" width="49%" />
<img src="docs/screenshots/why-this-question.png" alt="Why this question" width="49%" />
</p>

### 📈 Progress & weak-area practice
- A **progress dashboard** with your score trend, category trends and most frequent mistakes, filterable by language
- **Schwächen üben** finds your weakest categories and starts a short **focused interview** on exactly that skill
- A **correction drill** lets you rewrite your own wrong sentences and check them against the correction

<p>
<img src="docs/screenshots/progress.png" alt="Progress page" width="49%" />
<img src="docs/screenshots/practice.png" alt="Practice weak areas" width="49%" />
</p>

### 🏢 Company guides: 30 German employers
Automotive, technology, software, finance, pharma, consumer goods and logistics. Each guide covers what the company looks for, its application process and language expectations, with **sources from the official career pages**. Each one also lets you start a **company-focused interview** for your role.

### 💼 Job search
Real postings from the **Bundesagentur für Arbeit** and **Arbeitnow**, synced **daily** by a Vercel Cron job. You can filter by field, city, remote work, visa support and German level. The AI rates how well each job fits your profile, and you can start an **interview for that exact posting**.

<p>
<img src="docs/screenshots/company-guide.png" alt="Company guide (SAP)" width="49%" />
<img src="docs/screenshots/jobs.png" alt="Job search" width="49%" />
</p>

### 📄 Profile & CV coaching
- Upload your CV as **PDF, DOCX or TXT**. The AI extracts experience, projects and skills and gives **tips for a German-style Lebenslauf**.
- Everything is reviewable and editable. Only the extracted text is stored, never the original file.

### 🌍 Bilingual & responsive
- A full **DE / EN** interface switch, with German as the default
- Works on desktop and mobile

<div align="center">
<img src="docs/screenshots/mobile.png" alt="Mobile view" width="480" />
</div>

---

## 🏗️ Architecture

```
┌──────────────────────────────┐        ┌───────────────────────────────┐
│  Browser (React 19)          │        │  Google Gemini                │
│  • DE/EN UI  • mic recording │        │  3.1 Flash-Lite (+ fallback)  │
│  • speech synthesis          │        │  plan · turns · feedback · CV │
└──────────────┬───────────────┘        └───────────────▲───────────────┘
               │ HTTPS (JWT cookies)                    │
┌──────────────▼────────────────────────────────────────┴───────────────┐
│  Next.js 16 App Router on Vercel                                      │
│  • Route handlers: auth · profile · cv · interviews · jobs · practice │
│  • Interview engine: planner → conductTurn → feedback                 │
│  • Daily cron: /api/cron/jobs (job sync + rating)                     │
└──────┬──────────────────────────────┬─────────────────────────────────┘
       │ Prisma 7 (pg adapter)        │ audio → text
┌──────▼───────────────────┐   ┌──────▼──────────────────┐   ┌────────────────────────┐
│ PostgreSQL on Supabase   │   │ Deepgram Nova-3 (EU)    │   │ BA Jobsuche · Arbeitnow │
└──────────────────────────┘   └─────────────────────────┘   └────────────────────────┘
```

**Security & privacy:**
- Custom JWT auth: a 15-minute access token and a 7-day rotating refresh token, in HTTP-only, `SameSite=strict` cookies
- Passwords hashed with bcrypt
- Every query is scoped to the logged-in user
- Audio is transcribed and **not stored**
- API keys live only in server-side environment variables

---

## 🛠️ Getting started

### Prerequisites
- **Node.js 22+**
- A **[Supabase](https://supabase.com)** project (the free tier is enough)
- A **[Google AI Studio](https://aistudio.google.com/apikey)** API key (the free tier is enough)
- Optional: a **[Deepgram](https://deepgram.com)** API key for spoken answers

### 1 · Install
```bash
git clone https://github.com/PalashHemade/MDM-Project.git
cd MDM-Project
npm install
```

### 2 · Configure
```bash
cp .env.example .env
```

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Supabase **pooled** connection string (port 6543, `?pgbouncer=true`), used by the app |
| `DIRECT_URL` | Supabase **direct** connection string (port 5432), used for migrations |
| `JWT_ACCESS_SECRET` · `JWT_REFRESH_SECRET` | Two different strong random strings, e.g. from `openssl rand -base64 48` |
| `GOOGLE_AI_API_KEY` | Gemini, used for the interview plan, follow-ups, feedback, CV analysis and job ratings |
| `DEEPGRAM_API_KEY` | Speech-to-text for spoken answers (optional) |
| `CRON_SECRET` | Protects `/api/cron/jobs` (the daily job sync) |
| `SUPABASE_URL` · `SUPABASE_SERVICE_ROLE_KEY` | Reserved for file storage |

> Without `GOOGLE_AI_API_KEY`, NordStern still runs: interviews use the curated question bank instead of AI-written questions.

### 3 · Database
```bash
npx prisma migrate deploy --config prisma7.config.ts   # create all tables
npx prisma db seed --config prisma7.config.ts          # load the 100-question HR bank
npm run jobs:fetch                                     # optional: import job postings
```

### 4 · Run
```bash
npm run dev        # http://localhost:3000
```

### Useful commands
| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` · `npm start` | Production build and server |
| `npm run typecheck` · `npm run lint` | TypeScript and ESLint checks |
| `npm run jobs:fetch` | Fetch and rate job postings manually |
| `npx prisma studio --config prisma7.config.ts` | Browse the database |
| `npx prisma migrate dev --name <change> --config prisma7.config.ts` | Create a migration after editing the schema |

---

## 📁 Project structure

```
prisma/
  schema.prisma            data model (users, profiles, CVs, interviews, turns, feedback, jobs, companies)
  seed.ts                  100 HR questions in 21 themes (DE + EN)
  migrations/
scripts/fetch-jobs.ts      job import (BA Jobsuche + Arbeitnow)
src/app/
  page.tsx                 landing page
  (protected)/             dashboard · profile · cv · interview · jobs · companies · progress · practice · history
  api/                     auth · profile · cv · interviews · jobs · practice · cron · ui-language
src/lib/
  interview/               planner.ts (plan + turns) · engine.ts · feedback.ts · progress.ts · drill.ts
  companies/               guides for 30 German companies, with sources
  jobs/                    ingest, parsing, matching and AI rating
  cv/                      text extraction (PDF/DOCX/TXT) + AI analysis
  speech/                  Deepgram client + speaking-delivery scoring
  llm/gemini.ts            Gemini wrapper with timeouts, retries and fallback model
  auth/                    JWT issue/rotation, bcrypt, session helpers
  i18n/                    German + English dictionaries
src/components/            UI components
```

---

## 🗺️ Roadmap

- [ ] Pronunciation scoring for spoken German
- [ ] More companies and industry-specific question sets
- [ ] "Deutsch lernen": short vocabulary and grammar lessons built from your own mistakes
- [ ] Mobile app (PWA)
- [ ] Interview recordings that you can listen back to

---

## 👥 Team

Built as a project for the course **German for Engineers** (Multidisciplinary Studies) at **Pimpri Chinchwad College of Engineering, Pune**, 2026–27.

| Member | Contribution |
|---|---|
| **Palash Hemade** | AI & interview engine, frontend design |
| **Shreyash Pange** | Question bank & German texts |
| **Prathamesh Vaichal** | Interface design, dashboard & testing |
| **Prathamesh Vaidya** | Company & culture research, project report |

**Project guide:** Mrs. Pooja Potdar

---

<div align="center">

**NordStern: Lerne die Sprache. Verstehe die Kultur. Bereite dich auf das Interview vor.**

*Viel Erfolg bei deinem Vorstellungsgespräch! ⭐*

</div>
