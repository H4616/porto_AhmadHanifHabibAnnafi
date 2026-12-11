# Ahmad Hanif Habib Annafi — Interactive Engineering Portfolio

An interactive WebGL and telemetry-driven engineering portfolio web application built with **React 19**, **Three.js / React Three Fiber**, **Tailwind CSS v4**, and an **Express 5** backend API. Showcases **Ahmad Hanif Habib Annafi**'s dual focus as an **AI / ML Engineer** (*StyleGAN3-ADA → YOLO → Vision Transformer* thesis pipeline) and **Software Developer** (**Node.js & React** production systems, Linux/Docker/Nginx/PM2 DevOps, Cloud, and IoT), complete with **Standard View** fallback and privacy-safe visitor telemetry.

---

## Architecture Overview

```text
Portofolo/
├── client/                     # React 19 + Vite 8 + Tailwind CSS v4 + R3F/Three.js
│   ├── index.html              # SEO metadata & Google Fonts (Space Grotesk, Inter, JetBrains Mono)
│   ├── vite.config.js          # Vite dev proxy (/api -> :5000), manualChunks (three, r3f), Vitest config
│   ├── vitest.setup.js         # @testing-library/jest-dom/vitest setup
│   └── src/
│       ├── App.jsx             # 5-section root layout (hero, skills, projects, experience, contact) + modals
│       ├── index.css           # Tailwind v4 theme & readable base typography (>= 16px body, >= 14px UI)
│       ├── i18n/
│       │   └── uiCopy.js       # Bilingual EN | ID UI copy dictionary
│       ├── components/
│       │   ├── common/         # ProjectDetailModal (WebGL showcase modal), WebGLFallbackCard
│       │   ├── layout/         # Navbar (EN | ID switcher, Interactive/Standard View switch, 5-section nav), Footer
│       │   └── sections/       # HeroSection, SkillsSection (+ AI Pop-up), ProjectsSection, ExperienceTimeline, ContactSection
│       ├── three/              # PortfolioCanvas, HeroNeuralCore, DomainShowcase3D, SceneErrorBoundary
│       ├── hooks/              # usePortfolioData (?lang=en|id), useAnalytics, useDeviceCapability
│       ├── services/           # apiClient (fetch envelope + bilingual fallback snapshot handling)
│       ├── data/               # Offline fallback snapshot
│       └── tests/              # Vitest + React Testing Library suites
├── server/                     # Node.js 24 ESM + Express 5 API server
│   ├── src/
│   │   ├── app.js              # Helmet, CORS, JSON parser, rate limiters, API routers
│   │   ├── index.js            # HTTP server entrypoint & graceful shutdown
│   │   ├── config/             # Environment validation (PORT, NODE_ENV, CORS_ORIGIN, STORAGE_DIR)
│   │   ├── data/               # Profile, 8 project showcases (with financialImpact), 5-axis skills matrix, AI CV pipeline
│   │   ├── middleware/         # Rate limiters & centralized Zod/HTTP error handling
│   │   ├── routes/             # /api/health, /api/portfolio, /api/projects, /api/skills, /api/ai-showcase, /api/analytics, /api/contact
│   │   └── services/           # Atomic queue-serialized JSON storage, analytics & contact services
│   ├── storage/                # Runtime JSON persistence (analytics.json, messages.json)
│   └── tests/                  # Node native test runner + Supertest integration tests
├── scripts/
│   └── run-in-dir.mjs          # Cross-platform canonical cwd runner (fs.realpathSync.native) for Windows drive-casing safety
├── deploy/
│   ├── ecosystem.config.cjs    # PM2 production process configuration
│   ├── nginx.conf.example      # Nginx static SPA + /api reverse proxy template
│   ├── Dockerfile              # Multi-stage build (client-builder, api, web targets)
│   └── docker-compose.yml      # Orchestrated web (Nginx) + api (Express) containers
├── vercel.json                 # Vercel Multi-Service config (`services.client` Vite + `services.server` Express) & rewrites
├── .vercelignore               # Excludes tests, deploy/, coverage/, logs, and local env files from Vercel
├── .env.example                # Root environment template
└── package.json                # Cross-platform monorepo scripts (ESM + Node 22.x engine)
```

---

## Key Features & 5-Section UI Architecture

The frontend is organized into **5 concise sections** with bilingual **`EN | ID`** support (`client/src/i18n/uiCopy.js` + `?lang=en|id` API queries), high-contrast readable typography (`1rem` / `16px` base body, `>= 14px` labels/controls), and **on-demand pop-up modals**:

1. **Interactive Hero (`#hero` — `HeroSection`)**:
   - Interactive WebGL Neural Core (`HeroNeuralCore` inside `PortfolioCanvas` & `SceneErrorBoundary`) paired with 4 domain focus pills (`ai-ml`, `software-dev`, `react`, `nodejs`).
   - Displays HR-ready profile metadata (`availability`, `workMode`) alongside `useDeviceCapability` WebGL / `prefers-reduced-motion` detection for **Interactive View** (WebGL) or **Standard View** (`WebGLFallbackCard`) mode.
2. **Skills + 3-Step Thesis Strip + AI Pop-up (`#skills` — `SkillsSection`)**:
   - **4 Skills cards** (`roles`: AI/ML Engineer & Software Developer; `frameworks`: Node.js & React) accompanied by **ATS keywords** for recruiter/ATS clarity.
   - Compact **3-Step Thesis Strip** (`compactStages`: `StyleGAN3-ADA -> YOLOv8m -> ViT Weighted Score Fusion`) with a pop-up **AI Architecture Modal** summarizing verified relative `%` thesis gains (`thesisGains`: 5 percentage-improvement metrics without raw baseline tables) and `costEfficiency` impact.
3. **Projects Flagship (4) + Show Earlier (4) + Project Detail Modal (`#projects` — `ProjectsSection` & `ProjectDetailModal`)**:
   - Displays **4 Flagship projects** (`featured: true`) by default with a **Show Earlier (4)** toggle (`featured: false`) and category filters (`all`, `ai-cv`, `cloud`, `iot`, `fullstack`, `mobile`).
   - Cards highlight **Cost & Operational Impact** (`financialImpact`), and clicking any card opens **`ProjectDetailModal`** with an interactive WebGL showcase (`DomainShowcase3D`), architecture highlights, and an **Operational & Financial Cost Impact** section:
     - **Flagship (`featured: true`)**:
       1. **SAFIRE (ARFF YIA)** (`safire-arff-yia`, `YIA-TI/SkyAPAR`, live at `https://safire.yia.co.id`; backward-compatible alias `arff-injourney-yia`, *Private / Internal Enterprise* at **InJourney Airports – Yogyakarta International Airport (YIA)**) — Airport Rescue & Fire Fighting inspection & monitoring system.
       2. **YIA Care** (`yia-care-complaints`, `YIA-TI/SkyCare`, live at `https://care.yia.co.id`, *Private / Internal Enterprise* at **InJourney Airports – Yogyakarta International Airport (YIA)**) — Public passenger complaint & aspiration intake portal (`React` + `Vite` + MySQL `yia_complaints`).
       3. **Nawasena** (`nawasena-avsec-ecosystem`, `YIA-TI/SkyGuard`, live at `https://nawasena.yia.co.id`, status **`On Develop`**, *Private / Internal Enterprise* at **InJourney Airports – Yogyakarta International Airport (YIA)**) — Unified Airport Security (AVSEC) ecosystem (`Backend Engineer & DevOps`, Next.js 16 / TypeScript + PostgreSQL + Drizzle ORM + Better Auth + Docker CI/CD + Internal Root CA TLS).
       4. **Hybrid Pothole Detection** (`pothole-yolo-vit-stylegan3`) — `YOLOv8m + ViT Fusion + StyleGAN3-ADA` Computer Vision thesis pipeline.
     - **Earlier (`featured: false`)**:
       5. **TELABATIK** (`telabatik-bangkit-gcp`) — Cloud-Native Backend on Google Cloud Platform (Bangkit 2024).
       6. **Duwet Village IoT** (`duwet-iot-ph-monitoring`) — Real-time IoT water pH monitoring with Telegram notifications & village web portal.
       7. **EMPAQ** (`empaq-bangkit-android`) — Kotlin Android application designed in Figma with REST API integration.
       8. **RUVY Wheeled Robotics** (`ruvy-wheel-robot`) — Wheeled robotics division engineering at UPN "Veteran" Yogyakarta.
4. **Education & Experience (`#experience` — `ExperienceTimeline`)**:
   - Academic background (S.Kom Informatics, UPN "Veteran" Yogyakarta, GPA 3.6; SMA Negeri 1 Pengasih), 5 Work & Programs experiences (`exp-injourney-yia` — Kemenaker Internship at **InJourney Airports – Yogyakarta International Airport (YIA)**, `August 2026 – Present (Ends February 2027)`, covering Nawasena, SAFIRE, and YIA Care, alongside Duwet Village IoT, Bangkit 2024/2023, & National Gateball Championship DIY), and Organization leadership (`KSL` & `RUVY`).
5. **Contact & Telemetry (`#contact` — `ContactSection`)**:
   - Hardened `POST /api/contact` submission with Zod validation, HTML/control-character sanitization, strict per-IP rate limiting (5 requests / 15 minutes), atomic JSON persistence (`server/storage/messages.json`), and direct Email / **WhatsApp** (`whatsappUrl`) contact options.
   - Background privacy-safe visitor telemetry (`page_view`, `section_view`, `project_select`, `domain_focus`, `3d_toggle`, `ai_stage_select`) via non-PII session IDs, plus resilient offline fallback (`client/src/data/fallbackSnapshot.js`).

---

## API Endpoints

All endpoints return a consistent JSON envelope (`{ success: true, data: ... }` or `{ success: false, error: { code, message, details } }`).

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health status, version, uptime, and storage readiness |
| `GET` | `/api/portfolio?lang=en\|id` | Localized CV bundle (`profile` with `availability`, `workMode`, `whatsappUrl`; `education`, `skills` `{ roles, frameworks }`, 5 `experiences` with consolidated `exp-injourney-yia`, `organizations`) |
| `GET` | `/api/projects?lang=en\|id` | Localized list of 8 curated projects (`4` `featured: true` flagship + `4` `featured: false` earlier) with `financialImpact`, `enterpriseAccess`, `status`, & `links` (supports optional `?category=`) |
| `GET` | `/api/projects/:slug?lang=en\|id` | Localized single project details by slug (supports `arff-injourney-yia` alias resolving to `safire-arff-yia`) |
| `GET` | `/api/skills/matrix?lang=en\|id` | Localized 5-axis `radarScores`, 4 `clusters`, 6 `timelineSeries`, `methodologyNote`, and `evidenceCatalog` |
| `GET` | `/api/ai-showcase/pipeline?lang=en\|id` | `YOLOv8m + ViT Fusion + StyleGAN3-ADA` pipeline with `compactStages`, 5 `%` `thesisGains`, `roleFocus`, & `costEfficiency` |
| `GET` | `/api/analytics/summary` | Non-PII aggregate telemetry summary (`totalViews`, `uniqueSessions`, `sectionEngagement`, `topProjects`, `modeUsage`, `totalMessages`) |
| `POST` | `/api/analytics/events` | Record interaction event (`page_view`, `section_view`, `project_select`, `domain_focus`, `3d_toggle`, `ai_stage_select`) |
| `POST` | `/api/contact` | Rate-limited contact form submission (`name`, `email`, `subject`, `company?`, `inquiryType?`, `message`) |

---

## Prerequisites

- **Node.js**: `>= 22` (verified on `v24.18.0`)
- **npm**: `>= 10` (verified on `11.16.0`)

---

## Local Development

1. **Install dependencies** (root, `server/`, and `client/`):
   ```bash
   npm run install:all
   ```

2. **Configure environment variables** (optional for local dev; defaults work out of the box):
   - Copy `.env.example` to `.env` or `server/.env.example` to `server/.env`:
     - `PORT=5000`
     - `NODE_ENV=development`
     - `CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173`
     - `STORAGE_DIR=./storage`
     - `VITE_API_BASE_URL=` (leave empty in development to route `/api` through the Vite proxy)

3. **Run development servers concurrently**:
   ```bash
   npm run dev
   ```
   - Frontend (Vite): `http://localhost:5173`
   - Backend API (Express): `http://localhost:5000`

   Individual runners are also available:
   ```bash
   npm run dev:server
   npm run dev:client
   ```

> **Windows Note**: Root scripts delegate execution via `scripts/run-in-dir.mjs` using `fs.realpathSync.native(...)`, ensuring Vitest and Vite run cleanly even when invoked from a lowercase drive path (e.g., `d:\LamarKerjaan\Portofolo`).

---

## Testing & Production Build

Run both backend (`node --test`) and frontend (`vitest run`) test suites from the workspace root:

```bash
npm test
```

Build the production frontend bundle (`client/dist`) with `three` and `r3f` vendor chunk splitting:

```bash
npm run build
```

---

## Deployment

### Option 1: PM2 + Nginx (VPS / Linux Host)

1. Build the frontend and install production backend dependencies:
   ```bash
   npm --prefix client ci
   npm run build
   npm --prefix server ci --omit=dev
   ```

2. Update `CORS_ORIGIN` in `deploy/ecosystem.config.cjs` (under `env_production`) to match your domain, then start the API with PM2:
   ```bash
   pm2 start deploy/ecosystem.config.cjs --env production
   pm2 save
   ```
   > **Note**: Keep `instances: 1` (`fork` mode) so the in-process storage queue safely serializes writes to `server/storage/*.json`.

3. Configure Nginx using `deploy/nginx.conf.example`:
   - Point `root` to `/path/to/Portofolo/client/dist`.
   - Ensure `/api/` proxies to `http://127.0.0.1:5000` and `/` falls back to `/index.html`.
   - Test and reload Nginx:
     ```bash
     sudo nginx -t
     sudo systemctl reload nginx
     ```

### Option 2: Docker & Docker Compose

Run both the Express API (`api`) and Nginx static + proxy server (`web`) from the `deploy/` configuration:

```bash
docker compose -f deploy/docker-compose.yml up --build -d
```

- Web UI + `/api` proxy: `http://localhost:8080` (configurable via `WEB_PORT`)
- Direct API health check: `http://localhost:5000/api/health`
- Persistent JSON storage volume: `portfolio_storage` mounted at `/app/server/storage`

> **Production Note**: In `NODE_ENV=production`, `server/src/config/env.js` rejects wildcard `CORS_ORIGIN=*` and requires explicit origin(s) via `CORS_ORIGIN`.

### Option 3: Deploy to Vercel (Multi-Service `services`)

The repository is configured for **Vercel Multi-Service** via `vercel.json` and `.vercelignore` — no manual `api/index.js` wrapper or `bindings` block is needed because `client` is a static browser SPA consuming same-origin `/api/*` routes via top-level `rewrites`:

- **`services.client`**: `root: "client"`, `framework: "vite"`, `installCommand: "npm install --include=dev --no-audit --no-fund"`, `buildCommand: "npm run build"`, `outputDirectory: "dist"`.
- **`services.server`**: `root: "server"`, `framework: "express"`, `entrypoint: "src/app.js"`, `installCommand: "npm install --omit=dev --no-audit --no-fund"`.
- **Top-level `rewrites`**: `/api` and `/api/(.*)` route to `{ "service": "server" }`, and `/(.*)` routes to `{ "service": "client" }`.

1. **Import or deploy via CLI**:
   - **Git Import**: Import the repository in the Vercel Dashboard with **Root Directory** set to the repository root (empty / `.`) and no manual Build/Install/Output overrides.
   - **Vercel CLI** (local multi-service check & production deploy):
     ```bash
     npx vercel dev      # Optional: test multi-service routing locally if Vercel CLI is installed
     npx vercel --prod   # Deploy client + server services to Vercel
     ```
2. **Optional Environment Variables** (Project Settings → Environment Variables):
   - `CORS_ORIGIN`: Set to your explicit production origin(s), e.g., `https://your-portfolio.vercel.app` (never `*`).
   - `CONTACT_WEBHOOK_URL`: Optional webhook URL to forward contact submissions externally.
   - `VITE_API_BASE_URL`: Leave unset/empty so frontend requests use same-origin `/api/*` rewrites.
3. **Serverless Runtime Limitations (Important)**:
   - **Ephemeral `/tmp` Storage**: On Vercel serverless functions, `messages.json` and `analytics.json` reside in ephemeral `/tmp` storage—entries reset across cold starts and are not shared across isolated serverless instances. Configure `CONTACT_WEBHOOK_URL` (or connect an external database/KV store) if durable persistence of contact submissions and analytics is required.
   - **Per-Instance Rate Limiting**: `express-rate-limit` uses in-memory stores per serverless function instance rather than a globally shared distributed counter across concurrent Vercel instances.
