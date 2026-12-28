<div align="center">

<img src="ppp_logo.png" alt="Plan Panni Pannuvom Logo" width="120" />

# Plan Panni Pannuvom AI

### AI-Powered Academic Project Ideation, Planning & Execution Platform

> *From idea to viva defense — plan panni pannuvom.*

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![OpenRouter](https://img.shields.io/badge/AI-Gemini_2.0_Flash_(OpenRouter)-8B5CF6?style=flat-square)
![Three.js](https://img.shields.io/badge/3D-Three.js_&_R3F-000000?style=flat-square&logo=three.js&logoColor=white)

[Features](#-key-features) • [Architecture](#-system-architecture) • [Workflow](#-end-to-end-workflow) • [Getting Started](#-getting-started) • [Project Structure](#-project-structure) • [Roadmap](#-roadmap)

</div>

---

## 📌 Overview

**Plan Panni Pannuvom** is an end-to-end **AI-powered academic project workspace** built for engineering students, hackathon teams, and capstone groups. It guides teams from initial brainstorming through technical architecture, structured documentation, dependency-aware task scheduling, collaboration, and viva voce defense preparation — all inside a single modern web app.

### Who Is It For?
- **Final-Year / Capstone Teams** needing structured abstracts, PRDs, SDDs, and viva prep
- **Smart India Hackathon (SIH) & Hackathon Builders** rapidly scoping feasible, innovative solutions
- **Mini-Project & Research Paper Groups** seeking datasets, algorithms, and execution roadmaps

---

## 🏗 System Architecture

The platform uses a **client-side, controlled single-LLM architecture** where application logic enforces strict schemas, priority math, critical path analysis, and human-in-the-loop validation, while **Gemini 2.0 Flash** (via **OpenRouter**) handles generation tasks.

![Plan Panni Pannuvom System Architecture](docs/images/architecture.jpg)

### Architectural Highlights
- **Layered Separation:** UI views (`components/`) delegate all business logic, scheduling math, exports, and AI calls to dedicated modules (`services/`).
- **Zero-Backend Prototype:** Persists user profiles, sessions, projects, tasks, theme preferences, and viva caches directly in `localStorage`, with optional **Cloudinary** integration for cloud file attachments.
- **Deterministic Scheduling Engine:** Task prioritization, topological sorting (Kahn's Algorithm), Critical Path Method (CPM), and resource-leveling run locally in TypeScript without depending on an LLM.

---

## 🔄 End-to-End Workflow

![Plan Panni Pannuvom End-to-End Project Workflow](docs/images/workflow.jpg)

### AI Generation Pipeline

```mermaid
flowchart LR
    A["Student Profile & Prompt"] --> B["Context & Constraint Builder"]
    B --> C["OpenRouter API\n(Gemini 2.0 Flash)"]
    C --> D["JSON / Strict Format Parser"]
    D --> E["Rule-Based UI & Review"]
    E --> F["LocalStorage Persistence\n& PDF / XLSX Export"]
```

### Task Scheduling & Priority Scoring Flow

```mermaid
flowchart TD
    T["Project Tasks\n(Hours, Deadlines, Dependencies)"] --> P["Weighted Priority Score (0–100)\n35% Urgency • 25% Blockers\n20% Complexity/Time • 20% Priority"]
    P --> K["Topological Sort\n(Kahn's Algorithm)"]
    K --> CPM["Critical Path Method\n(Forward & Backward Pass)"]
    CPM --> RL["Greedy Resource Leveling\n& Overload Suggestions"]
    RL --> N["Live Notification Center\n(Overdue • Critical Path • Reminders)"]
```

---

## ✨ Key Features

| Module | Capabilities |
| :--- | :--- |
| **🤖 AI Ideation Wizard** | Generates **3 Academic/SIH-inspired ideas** (IEEE, Google Scholar, SIH themes) + **3 Real-time trend ideas** tailored to department, semester, skill level, budget, timeline, hardware needs, and team size. |
| **🧭 Technical Guidance Panel** | Produces project-specific **tech stacks**, **algorithms with implementation logic**, **datasets & sources** (Kaggle/UCI/GitHub), **4-phase roadmaps**, and curated learning resources. |
| **📄 Structured Documentation Editor** | Auto-drafts a strictly formatted **Academic Abstract**, **PRD** (numbered functional/non-functional requirements), and **System Design Document (SDD)** with file attachments and one-click **PDF export** (`jsPDF`). |
| **📋 Smart Task Manager** | Full CRUD, **drag-and-drop reordering** (`@dnd-kit`), AI-assisted **phase/subtask breakdown**, weighted **0–100 priority scoring**, **Critical Path** detection, workload balancing, and **CSV / XLSX export**. |
| **👥 Team Space / Collaboration** | Collaborative project board with task ownership, status tracking, and attachment support (optional **Cloudinary** upload with local blob fallback). |
| **🎓 Viva Voce Prep** | Predicts **10 challenging examiner questions** with both **Simple** and **Advanced Academic** answers. Persisted in `localStorage` with regenerate, clear cache, and error-retry support. |
| **💬 Floating AI Chatbot** | Context-aware mentor chatbot with an interactive **3D Particle Orb** (`Three.js` / `@react-three/fiber`) that references your active project's title, problem statement, tech stack, and status. |
| **📊 Visual Project Dashboard** | Live metrics (**Active Projects**, real **Docs Completed** counter, per-project task completion %), **Recharts** pie/bar visualizations, and share/download summary reports. |
| **🔔 Live Notification Center** | Header dropdown with unread badge count, **overdue task alerts**, **critical-path waiting warnings**, **3-day / due-today reminders**, and **overdue milestone alerts** — plus optional **Browser Notifications**. |
| **🌗 Auth, Profiles & Dark Mode** | Local signup/login, editable user profiles, per-user project isolation, and seamless **Light / Dark theme** switching. |

---

## 🛠 Tech Stack

- **Core:** React 19, TypeScript 5.8, Vite 6.2
- **Styling & Icons:** Tailwind CSS (class-based dark mode), Lucide React
- **Visualizations & 3D:** Recharts, Three.js, React Three Fiber (`@react-three/fiber`), `@react-three/drei`
- **Interactions:** `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`
- **Exports & Documents:** `jsPDF` (PDF generation), `xlsx` (Excel export), native CSV & Web Share API
- **AI Gateway:** OpenRouter API (`google/gemini-2.0-flash-001`)
- **Storage & Media:** Browser `localStorage`, optional Cloudinary unsigned uploads

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** `v18+` recommended
- An **OpenRouter API Key** — create one at [openrouter.ai/keys](https://openrouter.ai/keys)

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/<your-username>/Plan-Panni-pannuvom-Ai.git
cd Plan-Panni-pannuvom-Ai
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and add your OpenRouter key:

```bash
cp .env.example .env.local
```

```env
# Required for AI features
VITE_OPENROUTER_API_KEY=your_openrouter_api_key_here

# Optional: Enable cloud file & image uploads via Cloudinary
# (falls back to local in-memory blob URLs when omitted)
# VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
# VITE_CLOUDINARY_UPLOAD_PRESET=your_unsigned_upload_preset
```

> **Note:** `vite.config.ts` reads both `VITE_OPENROUTER_API_KEY` and `OPENROUTER_API_KEY` and exposes it as `process.env.OPENROUTER_API_KEY` at build time. Restart the dev server after editing `.env.local`.

### 3. Run the Development Server

```bash
npm run dev
```

Open **http://localhost:3000** in your browser.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Vite dev server on `http://localhost:3000` (`host: 0.0.0.0`) |
| `npm run build` | Creates a production build in `dist/` |
| `npm run preview` | Serves the production build locally for verification |

---

## 📂 Project Structure

```text
Plan-Panni-pannuvom-Ai/
├── components/
│   ├── AIChatbot.tsx            # Context-aware AI assistant + 3D Particle Orb
│   ├── AuthScreen.tsx           # Login & Signup screen
│   ├── CollaborationBoard.tsx   # Team collaboration workspace
│   ├── DocumentationEditor.tsx  # Abstract, PRD & SDD editor + attachments
│   ├── GuidancePanel.tsx        # Tech stack, algorithms, datasets & roadmap
│   ├── IdeationWizard.tsx       # Multi-step AI project idea generator
│   ├── ParticleOrb.tsx          # Three.js / React Three Fiber animated orb
│   ├── ProfileModal.tsx         # Edit user profile details
│   ├── ProjectDashboard.tsx     # KPI cards, Recharts graphs & summary export
│   ├── TaskManager.tsx          # Task CRUD, drag-and-drop & CPM scheduling
│   ├── ThemeContext.tsx         # Light / Dark theme provider
│   └── VivaPrepPanel.tsx        # Cached Viva Voce Q&A generator
├── services/
│   ├── authService.ts           # LocalStorage authentication & user store
│   ├── exportService.ts         # PDF, CSV, XLSX & summary report exporters
│   ├── fileUploadService.ts     # Cloudinary upload with local blob fallback
│   ├── geminiService.ts         # OpenRouter → Gemini 2.0 Flash API client
│   ├── notificationService.ts   # In-app + browser alert engine
│   └── taskBreakdownService.ts  # Priority scoring, Kahn sort & CPM optimizer
├── docs/
│   └── images/
│       ├── architecture.jpg     # System architecture diagram
│       └── workflow.jpg         # End-to-end project workflow diagram
├── App.tsx                      # App shell, sidebar, header & Notification Center
├── index.tsx                    # React root entry point
├── index.html                   # HTML template, Tailwind config & animations
├── types.ts                     # Shared TypeScript interfaces & enums
├── vite.config.ts               # Vite dev server (port 3000) & env config
├── vite-env.d.ts                # Vite client & asset type declarations
├── .env.example                 # Environment variable template
├── ppp_logo.png                 # Brand logo
└── package.json
```

---

## 🗺 Roadmap

- [x] Multi-step AI Ideation Wizard (Academic/SIH & Trending tracks)
- [x] Strict Abstract, PRD & SDD document generation with PDF export
- [x] Dependency-aware Task Manager with CPM scheduling & CSV/XLSX export
- [x] Live in-app Notification Center & Browser Notification alerts
- [x] Persistent Viva Voce Q&A cache (`localStorage`) with error recovery
- [x] Context-aware AI Chatbot with 3D Particle Orb & Dark Mode
- [ ] Backend persistence (Supabase / Firebase) for real-time multi-device team sync
- [ ] RAG grounding with live IEEE / arXiv paper search
- [ ] Document version history & inline diff viewer
- [ ] Plagiarism & novelty scoring checks
- [ ] Mobile-first responsive drawer navigation

---

## 🧪 Academic & Ethical Use

- AI-generated ideas, documents, and viva answers are **assistive drafts**, not final submissions.
- Students should always review, customize, cite sources, and verify technical accuracy.
- Built to encourage **originality, clear engineering planning, and deeper conceptual understanding**.

---

## 🤝 Contributing

Contributions are welcome! To propose an enhancement:

1. Fork the repository and create a feature branch (`git checkout -b feat/your-feature`).
2. Keep changes focused and ensure `npm run build` passes cleanly.
3. Open a Pull Request describing what you changed and why.

---

<div align="center">

**Good planning + guided execution = confident students.**

</div>
