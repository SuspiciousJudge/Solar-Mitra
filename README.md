# ☀️ SolarMitra — *Your Solar Friend*

> **SANKALP by Satin Finserv — The Climate Edition** · Theme: *Sustainable Cities & Rural Energy Transition*

**Tagline:** *Your roof can power your future.*

[![CI/CD](https://github.com/SuspiciousJudge/Solar-Mitra/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/SuspiciousJudge/Solar-Mitra/actions/workflows/ci-cd.yml)
[![Health Check](https://github.com/SuspiciousJudge/Solar-Mitra/actions/workflows/health-check.yml/badge.svg)](https://github.com/SuspiciousJudge/Solar-Mitra/actions/workflows/health-check.yml)
![Docker](https://img.shields.io/badge/docker-ghcr.io-2496ED?logo=docker&logoColor=white)

🌐 **Live deployment:** <https://dk57cxucy0xlq.cloudfront.net/> · 🩺 **API health:** <https://dk57cxucy0xlq.cloudfront.net/api/health>

SolarMitra helps households find out whether rooftop solar makes sense for them, understand the subsidies they may get, compare paying upfront with a Satin Finserv green loan, and book a verified installer — in one mobile-first, multilingual flow. Operators (lender, field agents, finance desk) get a dashboard that traces every file and every rupee from the first solar audit to the subsidy credited to the household.

---

## 1. The problem

Rural and semi-urban households spend a large share of their income on electricity. Rooftop solar with government subsidies can cut that bill sharply, but most families never get started because:

| Barrier | What it looks like |
| --- | --- |
| **Information** | "How big a system do I need? What does it cost?" |
| **Subsidy confusion** | Central and state schemes, eligibility, paperwork |
| **Upfront cost** | ₹1–2 lakh is out of reach even after subsidy |
| **Trust** | "Which installer is genuine?" |
| **Language & digital literacy** | Most tools are English-only and full of jargon |

## 2. The solution

A guided eight-stage flow goes from **electricity details → personal & KYC → property → solar preferences → solar plan → financing → verified installer → review & tracking**:

1. **Pick a language**: English, हिंदी, ગુજરાતી, தமிழ் (saved on the device)
2. **Enter electricity details**: choose simulated bill OCR or enter units, state, and bill manually
3. **Add personal and property details**: review each stage separately; progress is saved on the device
4. **Explore a solar plan**: compare neighboring system sizes with configured costs, central/state support, contribution, savings, and environmental estimates
5. **Choose payment terms**: compare upfront payment with 12-, 24-, and 36-month illustrative financing
6. **Select an installer and submit**: review the application and required consents before submission
7. **Track the application**: see its privacy-safe status timeline; operators can review application details in the admin console

**For operators:** one console where the same filters drive every KPI, chart, table and CSV export — so the numbers can never disagree.

- **Dashboard** — climate, finance, subsidy and queue KPIs with period-over-period change, impact story, funnel and charts
- **Leads / Applications** — filterable pipeline with SLA ageing, duplicate warnings, assignment, and role-aware next actions
- **Money flow** — ledger of every sanction, disbursement, EMI, subsidy movement and vendor payout, plus CSV export
- **Provider Onboarding** — queue of installer applications with risk flags, verification checklist, document viewer, approve / request-changes / reject
- **Vendors** — seeded vs onboarded partners, licence-expiry warning, suspend / reinstate
- **Climate impact** — all 36 states/UTs, monthly series, CO₂ avoided with a labelled methodology
- **Settings** — reset the demo, inspect the dataset

**For installers:** `/provider` — apply as a SolarMitra partner (7-step onboarding), track review status, and (once approved) see assigned household leads.

### New: 14 unique consumer features (v2)

| # | Feature | Route | What it does |
| --- | --- | --- | --- |
| 1 | **Installation Tracker** | `/consumer/tracker` | Zomato-style 11-step visual timeline from application to completion with dates, notes, and responsible person |
| 2 | **Multi-Vendor Quotes** | `/consumer/quotes` | Request quotes from up to 5 verified vendors, compare price/equipment/warranty/timeline side-by-side, accept the best |
| 3 | **Maintenance Calendar** | `/consumer/maintenance` | Location-aware schedule (dusty cities = 14-day cleaning, coastal = 30-day), inverter checks, warranty expiry alerts, recurring tasks |
| 4 | **Document Vault** | `/consumer/vault` | 11-category solar document locker (bills, warranty, DISCOM approval, net metering, etc.) with expiry alerts |
| 5 | **Referral Engine** | `/consumer/referral` | Generate unique referral codes, WhatsApp sharing, track referrals and carbon credit rewards |
| 6 | **Bill Pattern Intelligence** | `/consumer/bills` | Upload 3–12 months of bills for seasonal analysis, peak/low detection, year-over-year trends, best install month |
| 7 | **EV + Solar Calculator** | `/consumer/ev-calculator` | Calculate extra solar panels needed to charge an EV for free; breakeven analysis vs petrol costs |
| 8 | **Usage Optimizer** | `/consumer/optimizer` | Smart tips to maximize solar self-consumption with estimated savings per tip (ToD tariff, appliance shifting, LED, star-rated) |
| 9 | **Community Solar Wall** | `/consumer/community` | Verified installations feed by state/pincode with aggregate stats — social proof for prospects |
| 10 | **Government Scheme Aggregator** | `/consumer/schemes` | 14 central + state schemes (PM Surya Ghar, KUSUM, NABARD, MSME, 7 state schemes) with eligibility checker |
| 11 | **Annual Solar Report** | `/consumer/report` | Downloadable annual performance report with generation/savings charts, breakeven progress, CO₂ impact |
| 12 | **Housing Society Dashboard** | `/consumer/society` | Aggregate dashboard for housing societies — total capacity, per-flat savings split, society-wide CO₂ impact |
| 13 | **Vendor Trust Score** | Via vendor cards | Composite trust score from quality/timeliness/communication ratings, verified reviews, installation count, years in business |
| 14 | **ROI Countdown** | Enhanced dashboard | Live breakeven progress bar, cumulative savings counter, projected annual savings |

### Operator roles (enforced by the API, mirrored in the UI)

| Role | Can do | Cannot do |
| --- | --- | --- |
| **Admin** | Everything: approve/reject, assign leads, sanction/disburse, record transactions, reset demo | — |
| **Agent** | Verify/approve/reject **only files assigned to them**, claim unassigned files ("Assign to me") | Sanction/disburse loans, credit subsidy, record transactions, reset demo |
| **Finance** | Sanction loans, disburse, credit subsidy, record EMI/repayment transactions; reveal provider bank details (logged) | Approve/reject household leads, approve partners, reset demo |
| **Provider** | Own onboarding application, document uploads, assigned household leads | Operator console, other providers' files |

---

## 3. Quick start

**Requirements:** Node.js ≥ 18.18 (tested on Node 22), npm. **No MongoDB and no API keys needed.**

```bash
npm install      # installs root, server and client (via postinstall)
npm run dev      # starts API (:5000) + web app (:5173) together
```

Then open **http://localhost:5173**.

| URL | What |
| --- | --- |
| http://localhost:5173/ | Landing page |
| http://localhost:5173/consumer | Consumer app (mobile-first; shown in a phone frame on desktop) |
| http://localhost:5173/admin/login | Operator console |
| http://localhost:5173/provider | Become a SolarMitra partner |
| http://localhost:5173/provider/login | Partner login |
| http://localhost:5000/api/health | API health check |

### Demo credentials

| Role | Email | Password | Seeded persona |
| --- | --- | --- | --- |
| Admin | `admin@solarmitra.demo` | `demo123` | Demo Operator |
| Agent | `agent@solarmitra.demo` | `agent123` | Priya Nair (field agent) |
| Finance | `finance@solarmitra.demo` | `finance123` | Ravi Menon (finance desk) |
| Provider (Draft) | `provider.new@solarmitra.demo` | `demo123` | Asha Verma — `PRV-2026-1001` Draft |
| Provider (Submitted) | `provider.pending@solarmitra.demo` | `demo123` | Mehul Shah — awaiting review |
| Provider (Approved) | `provider.approved@solarmitra.demo` | `demo123` | Rakesh Tiwari — vendor **V-001** |

The login page has a **"Use demo credentials"** button for each role. The consumer `/login` page simulates phone OTP; use **`123456`**.

> These credentials only exist in the seeded demo data. Change or remove them before any real deployment.

---

## 4. Demo mode vs MongoDB

| `DEMO_MODE` | Behaviour |
| --- | --- |
| `true` *(default)* | Deterministic in-memory dataset — nothing to install. The admin header shows a subtle **Demo Mode** badge. Data resets when the server restarts or from **Settings → Reset demo data**. |
| `false` | Uses MongoDB via Mongoose. If MongoDB can't be reached, the API logs the reason and **falls back to demo data** so a live demo never breaks (`/api/health` then reports `database: "fallback-demo"`). |

**What the demo dataset contains** (deterministic, generated from seed `20260101`, window **1 Jan → 26 Sep 2026**):

| Records | Count | Notes |
| --- | --- | --- |
| Applications | **1,260** (10 handwritten story leads + 1,250 generated) | spread over UP, GJ, TN, RJ, MH, KA, WB, MP, HR, PB, BR + more; ~54% financed |
| Solar audits | **1,900** | every application is preceded by its own audit; the rest never converted |
| Transactions | **~3,570** | loan sanctions/disbursements, EMIs (with DPD), subsidy claimed/credited, upfront payments, vendor payouts |
| Vendors | **40** | 3 handwritten Kanpur partners + 36 generated (one per state/UT, some inactive) + 1 onboarded Assam partner (suspended) |
| Provider applications | **10** | Draft → Suspended across UP, GJ, TN, RJ, MH, BR, AS — see §13 |
| Schemes | **33** | central + state catalogue, version `2026.09-demo.1`, every entry labelled a demo assumption |

### Using MongoDB

```bash
docker compose up -d                 # starts mongo:7 on :27017 (or use a local/Atlas instance)
cp server/.env.example server/.env   # then set DEMO_MODE=false and a real JWT_SECRET
npm run seed                         # idempotent: safe to run repeatedly
npm run dev
```

### Environment variables

**`server/.env`** (copy from `server/.env.example`)

| Variable | Default | Notes |
| --- | --- | --- |
| `PORT` | `5000` | API port |
| `MONGO_URI` | `mongodb://localhost:27017/solarmitra` | Only used when `DEMO_MODE=false` |
| `JWT_SECRET` | `change_this_secret` | **Required** when `DEMO_MODE=false`. In demo mode an ephemeral secret is generated if unset (admin sessions then end when the server restarts). |
| `DEMO_MODE` | `true` | See above |
| `CLIENT_URL` | `http://localhost:5173` | CORS allow-list (comma separated) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | demo values | Optional overrides for the seeded admin |

**`client/.env`** (copy from `client/.env.example`, optional)

| Variable | Default | Notes |
| --- | --- | --- |
| `VITE_API_URL` | `/api` | Keep `/api`: the browser calls its own origin and Vite proxies to `:5000`, which works on localhost, LAN phones and tunnelled preview URLs. |
| `VITE_DEMO_MODE` | `true` | If the API is unreachable, the consumer flow keeps working with bundled demo vendors and a local application ID |

No secrets are committed. `.env` files are git-ignored.

---

## 5. Demo values and checks

Run with the default `DEMO_MODE=true` setting; MongoDB and API keys are not needed. The consumer journey starts with synthetic values already filled in, so you can press **Continue** through the stages without entering test data.

| Field | Default demo value |
| --- | --- |
| Electricity | Uttar Pradesh · 350 kWh/month · ₹2,800/month |
| Consumer / DISCOM | `DEMO-0001` · Demo DISCOM |
| Personal | Demo Household · `9876543210` · `demo@example.test` · `1990-01-01` |
| KYC | Other accepted ID · `DEMO-ID-001` (demo collection only) |
| Property | Demo Solar Street, Kanpur · Uttar Pradesh · `208001` |
| Solar | 3 kW recommended · battery No · financing · 36 months |
| Installer | First active vendor for Uttar Pradesh (selected after the installer list loads) |

The values are editable. At the final review, tick both consent boxes to enable submission. If you switch the KYC type to Aadhaar or PAN, enter a synthetic test value in the expected format; never use a real identity number. No KYC number or selected document/photo file is sent to the API. Bill OCR remains simulated.

For a full run: start with `npm run dev`, visit <http://localhost:5173/>, continue through all eight stages, submit, check the status from **Track My Application**, then open <http://localhost:5173/admin/login> and use **Use demo credentials** to inspect and update the application. **Settings → Reset demo data** clears the current run. In-memory application data also resets when the server restarts.

Run `npm test` and `npm run build` from the repository root to check the calculator/API tests and both production builds. The public tracking endpoint returns only the privacy-safe status view; application journey details are available only through authenticated admin routes. DOB is excluded from the browser draft and masked by default in admin.

---

## 6. Architecture

```mermaid
flowchart LR
  subgraph Client["client/ — React + TS + Vite"]
    Pages["Pages<br/>(consumer, admin, auth)"] --> Ctx["Contexts<br/>Language · Consumer · Auth · Demo"]
    Pages --> Hooks["Hooks<br/>useAsync · useAnalytics · useOperatorFilters · useStatusUpdate"]
    Hooks --> Svc["services/*<br/>(Axios)"]
    Pages --> Calc1["utils/solarCalculator · statusFlow · ageing"]
  end
  Svc -- "/api (Vite proxy)" --> API
  subgraph Server["server/ — Express + TS"]
    API["routes"] --> MW["helmet · cors · rate-limit<br/>zod validate · JWT auth · roles"]
    MW --> Ctrl["controllers"]
    Ctrl --> Domain["services<br/>solarCalculator · statusMachine · filters · analyticsService<br/>duplicates · leadQuery · csv"]
    Ctrl --> Store{"DataStore"}
    Store -->|DEMO_MODE=true| Mem["memoryStore<br/>(deterministic seed)"]
    Store -->|DEMO_MODE=false| Mongo["mongoStore<br/>(Mongoose)"]
    Ctrl --> Err["central errorHandler"]
  end
  Mongo --> DB[("MongoDB")]
```

**Application lifecycle** (enforced by the API, mirrored in the console and the consumer tracker):

```mermaid
stateDiagram-v2
  [*] --> PendingVerification: consumer books
  PendingVerification --> Approved: operator verifies
  PendingVerification --> Rejected: reason required
  Approved --> LoanSanctioned: financed only (finance/admin)
  LoanSanctioned --> LoanDisbursed: finance/admin
  LoanDisbursed --> InstallationScheduled
  Approved --> InstallationScheduled: upfront only
  InstallationScheduled --> Installed
  Installed --> NetMeterCommissioned
  NetMeterCommissioned --> SubsidyClaimed
  SubsidyClaimed --> SubsidyCredited: finance/admin
  SubsidyCredited --> Completed
  Completed --> [*]
  Rejected --> [*]
```

Files waiting in *Pending Verification* show a **48-hour SLA** badge; anything older turns red in the queue health card, the lead table and the CSV export.

**Design choices**

- **Server is the source of truth.** `POST /api/applications` recomputes kW, cost, subsidy, EMI and CO₂ from the submitted units, state and loan terms, so figures from the client can't be tampered with. Every status change is re-validated (illegal move → `409`, wrong role → `403`) and written to the timeline with the operator's name.
- **One filter object, one truth.** The lead list, transactions, analytics, funnel and CSV exports all consume the same validated filter contract (`state/district/discom/scheme/status/vendor/paymentMode/from/to/search`), so a KPI and the rows underneath it always agree.
- **Analytics are aggregated, never hard-coded.** Systems live = files that reached net-meter commissioning; sanctioned ≠ disbursed; subsidy claimed ≠ credited; savings accrue from the commissioning month.
- **Same pure modules on both sides.** `solarCalculator`, `statusFlow`, `ageing` and `providerRules` (GSTIN checksum, PAN constitution, IFSC, completeness, partner state machine) are byte-identical mirrors (a server test fails if they drift).
- **One `DataStore` interface.** Memory and Mongo implementations are interchangeable, so demo mode is not a separate code path in the controllers.
- **UI components don't make API calls.** They go through `services/*` and hooks. Admin pages are lazy-loaded.

---

## 7. API

All responses use `{ "success": true, "data": … }` or `{ "success": false, "message": "…" }`.
🔒 = `Authorization: Bearer <JWT>`. Operator routes accept **admin, agent and finance**; row-level rules apply on top.

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/health` | Status, demo mode, database mode |
| POST | `/api/auth/login` | `{email,password}` → `{token,user}` (rate-limited; consumer role denied) |
| GET | `/api/auth/me` 🔒 | Current operator |
| GET | `/api/users` 🔒 | Operators available for lead assignment |
| GET | `/api/vendors?state=&district=&search=&active=&verified=` | Vendors (sorted by distance). Households should pass `active=true&verified=true`. |
| GET | `/api/vendors/:id` | Vendor details |
| PATCH | `/api/vendors/:id/active` 🔒 | Enable/disable a vendor |
| GET | `/api/schemes?state=&level=&category=` | Subsidy catalogue (versioned, labelled demo assumptions) |
| GET | `/api/schemes/:id` | One scheme |
| POST | `/api/audits` | `{state,monthlyUnits,monthlyBill?}` → audit + recommendation |
| GET | `/api/audits/:id` | Saved audit |
| POST | `/api/applications` | Create application (figures recomputed server-side, duplicates flagged) |
| GET | `/api/applications/duplicates?phone=&consumerNumber=` | Duplicate check |
| GET | `/api/applications/:id/track` | Public, privacy-safe status for the consumer tracker |
| GET | `/api/applications` 🔒 | Paginated list (agents: unassigned + own) |
| GET | `/api/applications/export.csv` 🔒 | CSV of the filtered rows |
| GET | `/api/applications/:id` 🔒 | Full application incl. vendor, ageing, duplicates |
| PATCH | `/api/applications/:id/status` 🔒 | `{status, note?, reason?}` — state machine rules apply |
| PATCH | `/api/applications/:id/assign` 🔒 | `{userId}` / `{userId:null}` / `{assignToMe:true}` |
| GET | `/api/leads` 🔒 | Lead pipeline view (same filters, sorting, pagination) |
| GET | `/api/leads/export.csv` 🔒 | CSV incl. waiting time and SLA columns |
| PATCH | `/api/leads/:id/status` 🔒 | Approve / reject / advance |
| PATCH | `/api/leads/:id/assign` 🔒 | Assign or claim |
| GET | `/api/transactions?kind=&from=&to=&page=` 🔒 | Money ledger with totals for the filtered slice |
| POST | `/api/transactions` 🔒 | Record a transaction (admin/finance only) |
| GET | `/api/transactions/export.csv` 🔒 | CSV of the filtered ledger |
| GET | `/api/analytics/overview` 🔒 | KPIs, change %, funnel, loan branch, pipeline, money flow |
| GET | `/api/analytics/monthly` 🔒 | Monthly installations, capacity, CO₂, loans, subsidy |
| GET | `/api/analytics/regional` 🔒 | All 36 states/UTs (zeros included) |
| GET | `/api/analytics/funnel` 🔒 | Milestone funnel on its own |
| GET | `/api/analytics/money-flow` 🔒 | Money in/out by kind and by month |
| POST | `/api/demo/reset` 🔒 | Reset demo data including provider applications (admin only) |
| POST | `/api/provider/auth/register` | Create partner account `{name,email,mobile,password,confirmPassword,acceptTerms,otp}` (demo OTP `123456`) |
| POST | `/api/provider/auth/login` | Partner JWT (rate-limited; operator tokens rejected here and vice versa) |
| GET | `/api/provider/auth/me` 🔒 provider | Current partner |
| GET | `/api/provider/application` 🔒 provider | Own application (draft created on first access) |
| PUT | `/api/provider/application/steps/:step` 🔒 provider | Save a draft step (`business` … `contact`) |
| POST | `/api/provider/application/submit` 🔒 provider | Submit when completeness is 100% |
| POST | `/api/provider/application/resubmit` 🔒 provider | Resubmit after changes requested |
| POST | `/api/provider/application/documents` 🔒 provider | Multipart upload (`file` + `type`); PDF/JPG/PNG ≤ 5 MB |
| DELETE | `/api/provider/application/documents/:docId` 🔒 provider | Remove a doc (Draft / Changes Requested only) |
| GET | `/api/provider/documents/:docId` 🔒 | Stream a file to the owning provider or any operator |
| GET | `/api/operator/provider-applications` 🔒 | Paginated queue (filters: status, state, district, business type, ranges, DISCOM, risk flags, dates, search) |
| GET | `/api/operator/provider-applications/stats` 🔒 | Counts, avg review time, pending > 72h |
| GET | `/api/operator/provider-applications/export.csv` 🔒 | CSV of the filtered queue |
| GET | `/api/operator/provider-applications/:id?reveal=bank` 🔒 | Full application; `reveal=bank` is admin/finance only and is written to the timeline |
| PATCH | `/api/operator/provider-applications/:id/assign` 🔒 | `{reviewerId}` / `{assignToMe:true}` |
| PATCH | `/api/operator/provider-applications/:id/checklist` 🔒 | `{itemKey,status,note}` |
| PATCH | `/api/operator/provider-applications/:id/documents/:docId` 🔒 | `{verification,remark}` |
| POST | `/api/operator/provider-applications/:id/request-changes` 🔒 | `{fields,documents,message}` — message required |
| POST | `/api/operator/provider-applications/:id/approve` 🔒 admin | `{note,tier?}` — blocked until mandatory checklist items are pass; creates an active verified Vendor |
| POST | `/api/operator/provider-applications/:id/reject` 🔒 | `{reasonCode,message}` required |
| POST | `/api/operator/providers/:vendorId/suspend` 🔒 admin | `{reason}` — vendor drops out of `GET /api/vendors?active=true&verified=true` |
| POST | `/api/operator/providers/:vendorId/reinstate` 🔒 admin | `{reason}` |

Provider tokens receive **403** on every operator route. Operator tokens receive **403** on provider application routes. Invalid partner status transitions return **409**.

Every list/analytics/export route accepts the same filter query: `state, district, discom, scheme, status, vendor, paymentMode, assignedTo, search, from, to, preset` (comma-separated lists welcome).

---

## 8. Calculation assumptions

> **Demo Policy Assumptions — For Hackathon Simulation.** All values live in one place: `server/src/config/policyConfig.ts` (mirrored in `client/src/utils/policyConfig.ts`).

| Item | Rule |
| --- | --- |
| System size | `kW = round(monthly units ÷ 120)`, min 1, max 10 (0 units → no recommendation) |
| System cost | 1 kW ₹60,000 · 2 kW ₹1,10,000 · 3 kW ₹1,65,000 · +₹50,000 per kW above 3 |
| Central subsidy | 1 kW ₹30,000 · 2 kW ₹60,000 · ≥3 kW ₹78,000 (capped) |
| State top-up | Uttar Pradesh ₹30,000 · Gujarat ₹20,000 · Tamil Nadu ₹15,000 · other states ₹0 |
| Net cost | cost − subsidies (never below 0) |
| Monthly savings | bill × min(1, generation ÷ consumption); missing bill → units × ₹8 |
| EMI | standard reducing-balance formula; demo 7.5% p.a., 36 months |
| Affordability | EMI ÷ current bill: ≤ 0.7 Comfortable · ≤ 1 Moderate · > 1 High |
| CO₂ | annual kWh × **0.7 kg/kWh** (demo grid emission factor) |
| Trees | CO₂ kg ÷ 21 kg per tree per year (labelled as an estimate) |
| SLA | 48 hours in *Pending Verification* before a file is flagged |

> **Policy disclaimer:** Subsidy values shown are for demonstration purposes only. Actual eligibility and subsidy amounts depend on current government policies, location, DISCOM approval, and applicable scheme guidelines.
>
> **Financial disclaimer:** Illustrative financing calculation. Final loan eligibility, interest rate, tenure, subsidy eligibility, and repayment terms are subject to applicable policies and lender approval.

The app handles edge cases: 0 or very large units, a missing bill, unsupported states, loan amount 0 (upfront), invalid phone numbers, an unreachable API/MongoDB, expired JWTs (redirects to login), empty lead lists, duplicated phone/consumer numbers and out-of-order status attempts. It never shows `NaN` or `Infinity`.

---

## 9. Tests

```bash
npm test              # everything
npm --prefix server test   # API + domain tests (vitest + supertest)
npm --prefix client test   # 20 unit tests (calculator, filters, status/journey)
npm run typecheck          # strict TS for both packages
```

Server coverage highlights: the 11-status state machine (illegal jumps → 409, wrong role → 403, rejection reasons mandatory), role scoping for agents and finance, filter/CSV consistency, analytics aggregation (`approved ≠ disbursed`, monotonic funnel, all-36-region output, no `NaN` anywhere), duplicate detection, ageing/SLA, scheme catalogue integrity and the byte-identical mirrors.

---

## 10. Project structure

```
.
├── package.json            # npm run dev / build / test / seed / typecheck
├── docker-compose.yml      # optional MongoDB
├── server/
│   └── src/
│       ├── config/         # env, database, policyConfig, statusFlow, subsidySchemes
│       ├── data/           # indiaRegions, historicalSeed, mockDatabase, providerSeed, seed
│       ├── models/         # User, Lead, Vendor, Application, Transaction, SolarAudit, ProviderApplication
│       ├── services/       # solarCalculator, statusMachine, filters, analyticsService,
│       │                   # leadQuery, duplicates, csv, auth, providerService, documentStore,
│       │                   # DataStore (memory | mongo)
│       ├── validators/     # zod schemas for every endpoint
│       ├── middleware/     # auth, validate, rateLimit, errorHandler
│       └── controllers/  routes/  utils/
│   └── tests/              # API + domain tests (vitest + supertest)
└── client/
    └── src/
        ├── pages/          # Landing, consumer/*, admin/*, auth/*, provider/*
        ├── layouts/        # ConsumerLayout (phone frame), AdminLayout, ProviderLayout
        ├── components/     # ui/ (shadcn-style), consumer/, admin/ (FilterBar, LeadsManager,
        │                   # StatusBadge, SchemeChips, KpiCard), charts/, shared/
        ├── context/        # Language, Consumer (persisted), Auth, Demo
        ├── hooks/          # useAsync, useAnalytics, useOperatorFilters, useStatusUpdate…
        ├── services/       # thin Axios wrappers per domain
        └── utils/  types/  data/  i18n/
```

## 11. Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | API + web app with hot reload |
| `npm run build` | Production build of client (`client/dist`) and server (`server/dist`) |
| `npm test` | Server (API + domain) and client (unit) tests |
| `npm run typecheck` | Strict TypeScript for both packages |
| `npm run seed` | Seed MongoDB (idempotent) |

## 12. Tech stack

**Client:** React 18, TypeScript, Vite, React Router, Tailwind CSS, shadcn-style UI primitives (no extra UI kit), Lucide icons, Framer Motion, Recharts, React Hook Form + Zod, Axios, self-hosted Noto/Plus Jakarta fonts (renders offline).
**Server:** Node.js, Express, TypeScript, Mongoose, JWT, bcrypt, Zod, Helmet, CORS, express-rate-limit, dotenv, **multer** (the only added dependency — used solely to accept multipart partner documents; files are stored under `server/var/provider-docs/` *outside* the public web root with random names, and served only through an authenticated stream).

---

## 13. Provider onboarding (installers)

Walkthrough with `DEMO_MODE=true` (no MongoDB):

1. Open `/provider` → **Apply now** → register (`otp=123456`) or sign in as `provider.new@solarmitra.demo` / `demo123`.
2. Fill the 7-step form (business, statutory, credentials, experience, service area, bank, contact). Drafts auto-save. Upload PDF/JPG/PNG ≤ 5 MB.
3. Review (completeness must be 100%) → Submit (`PRV-2026-XXXX`).
4. Operator (`admin@solarmitra.demo`) opens **Provider Onboarding**, sees risk flags, requests changes if needed.
5. Provider fixes and **Resubmit**. Operator completes the verification checklist (all mandatory items = pass) → **Approve** (tier Standard / Preferred).
6. The new vendor appears in `GET /api/vendors?state=…&active=true&verified=true` and in the consumer installer list. The partner dashboard at `/provider/dashboard` shows assigned household leads.

### Required documents

GST certificate, PAN card, electrical contractor licence, cancelled cheque / bank statement, signatory photo ID. Plus incorporation certificate (Pvt/Public Ltd / OPC), partnership deed (Partnership / LLP), Udyam certificate if an Udyam number is given, DISCOM empanelment letter if claimed.

### Validation rules (single implementation: `providerRules.ts`)

| Field | Rule |
| --- | --- |
| Mobile | 10 digits, starts 6–9 (`+91` stripped) |
| Password | min 8, ≥1 letter, ≥1 number |
| GSTIN | `^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$` + checksum; first 2 digits must match registered state; chars 3–12 must equal PAN |
| PAN | `^[A-Z]{5}[0-9]{4}[A-Z]$`; 4th char P=proprietor, F=firm/LLP, C=company |
| Udyam | `^UDYAM-[A-Z]{2}-[0-9]{2}-[0-9]{7}$` |
| IFSC | `^[A-Z]{4}0[A-Z0-9]{6}$` (demo lookup of a small bundled list; unknown → “will be verified manually”) |
| PIN | 6 digits, first 1–9 |
| Account | 9–18 digits, confirm must match; stored encrypted, list APIs return `XXXXXX1234` |
| Licence valid till | Must be a future date; warn / risk-flag if &lt; 90 days |
| Aadhaar | Optional; **only last 4 digits are stored** |

### Review checklist (mandatory unless noted)

GSTIN valid & active · PAN matches GSTIN · Business registration document · Electrical licence valid · DISCOM empanelment · ALMM/DCR · Experience plausible · References contacted (min 2) · Bank (penny-drop simulated) · Signatory ID · No blacklisting / duplicates · Site/office verification *(optional)*

Approve is **409** until every mandatory item is `pass`. Agent cannot approve (403).

### State machine

`Draft → Submitted → Under Review → (Changes Requested ↔ Resubmitted → Under Review) → Site Verification (optional) → Approved | Rejected`. `Approved → Suspended → Approved` (reinstate). `Rejected` is terminal (new application after 30 days).

Automatic **risk flags** (never auto-reject): GSTIN state ≠ registered state; PAN ≠ GSTIN PAN; licence expired / &lt; 90 days; experience &gt; years in business + 2; bank holder name mismatch; duplicate GSTIN/PAN/phone/bank; installations implausible vs team × years; declared blacklisting.

### Data privacy

- List APIs never return full PAN, Aadhaar or bank account numbers — they are masked (`XXXXX1234A`, `XXXXXX1234`).
- Bank account numbers are stored AES-256-GCM encrypted; decrypt only on `?reveal=bank` by admin/finance, which appends a **Reveal** event to the timeline.
- Documents are not in the public web root. `GET /api/provider/documents/:id` requires the owning provider or an operator JWT.
- Sensitive values are never written to logs.

> **Verification disclaimer:** GSTIN/PAN active-status checks, DISCOM empanelment confirmation and penny-drop bank verification are **simulated in demo mode**. Do not use real identity numbers. Placeholder PDFs/PNGs generated at seed time contain no personal data.

<sub>Figures, vendors, applicants and policies in this demo are simulated for the hackathon and are not official scheme data.</sub>

---

## 14. Going live (AWS deployment)

The production server serves **both the API and the built website** — one Node process hosts everything:

```bash
npm install
npm start        # builds client + server, then serves API + SPA on :5000
```

No MongoDB is needed in demo mode (`DEMO_MODE=true`, the default). For a step-by-step
AWS deployment guide (single EC2 instance, AWS App Runner, or S3 + CloudFront +
custom domain, plus environment variables, demo credentials and troubleshooting),
see **[DEPLOYMENT.md](./DEPLOYMENT.md)**.
