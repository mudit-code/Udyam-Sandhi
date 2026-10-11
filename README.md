# Udyam Sandhi

### Bridging Emerging Innovators with Government Scale through De-risked Pilots and Direct Procurement
**Smart India Hackathon (SIH 2026 - Problem Statement SIH_26136)**

---

## Executive Summary

Udyam Sandhi is an institutional GovTech and Civic Innovation platform developed for Smart India Hackathon (SIH 2026 - Problem Statement SIH_26136). It addresses systemic barriers that historically prevent early-stage Indian startups and MSMEs from participating in government procurement.

Traditional public procurement frameworks often mandate prior commercial turnover, multi-year operating history, and prohibitive Earned Money Deposits (EMD). Udyam Sandhi operationalizes statutory exemptions under the General Financial Rules (GFR 2017) to introduce an agile, two-stage sandbox-to-procurement lifecycle:

1. **Challenge Formulation & Sandbox Exemption**: Government departments publish operational challenge statements with baseline metrics under GFR Rule 161(iv) or Rule 194. Startups apply with lean Stage A proposals, benefiting from statutory EMD and turnover waivers (GFR Rule 170 and 173).
2. **Milestone-Driven Execution & Validation**: Shortlisted innovators execute sandboxed, milestone-funded pilot trials. Each deliverable is cryptographically sealed with SHA-256 hashes, subject to strict Separation of Duties (SoD) between technical managers and financial approvers.
3. **Verified Records & Citation Procurement**: Successful field trials generate tamper-evident Verified Pilot Records (VPR). Under CVC Circular 04/04/21 and GFR Rule 192(iv), peer departments can adopt proven solutions through direct Citation Adoption without repeating costly tender cycles.

---

## Key Architectural & Governance Guarantees

| Architecture Pillar | Implementation Mechanism | Statutory & Engineering Guarantee |
| :--- | :--- | :--- |
| **Separation of Duties (SoD)** | Multi-role validation in Server Actions (`ChallengeOwner` != `PilotManager` != `ProcurementOfficer`). | Prevents self-approval of public funds; complies with Central Vigilance Commission (CVC) integrity standards. |
| **Tamper-Evident Integrity Seals** | Cryptographic hash generation (`SHA-256`) binding deliverable text, evidence payload, timestamp, and actor identity. | Guarantees non-repudiation and evidence immutability for external audits (CAG / CVC). |
| **Conflict of Interest Firewall** | Mandatory pre-scoring legal attestation flag on `EvaluationAssignment`. | Evaluators are physically blocked from viewing scoring rubrics until formally confirming zero conflict. |
| **Explainable AI Matching** | Heuristic multi-factor matching engine calculating Domain (30), TRL fit (25), GFR criteria (20), Tag overlap (15), and VPR track record (10). | Removes arbitrary shortlisting; provides explainable scoring rationales for every candidate startup. |
| **Milestone Cure Period Hub** | Controlled 14-day grace period workflow (`CURE_PERIOD` and `CURE_SUBMITTED`). | Prevents arbitrary pilot cancellation; grants startups structured remediation before formal termination. |
| **Audit Dossier PDF Export** | Server-side compiled compliance document format with one-click print stylesheet. | Produces audit-ready dossiers compliant with CVC Circular 04/04/21 and GFR Rule 192(iv) QCBS scorecards. |
| **System Activity Ledger** | High-resolution event ledger (`AuditEvent`) with 30-second live polling. | Complete chronological audit trail tracking all state transitions, approvals, and financial disbursements. |
| **Statutory Exemption Engine** | Automated rule evaluator evaluating DPIIT registration and startup incorporation date. | Automatically applies waivers for prior experience, turnover, and bid security under GFR Rules 170 and 173. |

---

## End-to-End Operational Lifecycle

The platform governs an end-to-end lifecycle moving from problem formulation to validated commercial deployment:

```mermaid
flowchart TD
    classDef stage fill:#1e293b,stroke:#475569,stroke-width:2px,color:#f8fafc;
    classDef admin fill:#0284c7,stroke:#0369a1,color:#ffffff;
    classDef co fill:#6366f1,stroke:#4f46e5,color:#ffffff;
    classDef startup fill:#10b981,stroke:#059669,color:#ffffff;
    classDef pilot fill:#f59e0b,stroke:#d97706,color:#ffffff;
    classDef proc fill:#ec4899,stroke:#db2777,color:#ffffff;
    classDef system fill:#334155,stroke:#64748b,color:#f8fafc;
    classDef decision fill:#854d0e,stroke:#ca8a04,color:#ffffff;

    subgraph S1 ["Stage 1: Problem Formulation & Statutory Exemption"]
        A1["Dept Admin: Pre-PS Discussion & Assignment to CO"]:::admin --> B1["CO: Drafts Challenge via 8-Step Studio\n(Baseline, Target, GFR 161(iv) / 194 Basis)"]:::co
        B1 --> B2["CO: Defines Weighted Criteria\n(Technical <= 80%, Cost >= 20% — GFR 192 iv)"]:::co
        B2 --> A2{"Dept Admin Review:\nApproved or Revisions Needed?"}:::decision
        A2 -- "Revisions Needed" --> B1
        A2 -- "Approved" --> A3["Dept Admin: Publishes Challenge Live"]:::admin
        A3 --> PUB1["Challenge Published across Portal"]:::system
    end

    subgraph S2 ["Stage 2: AI Parsing, Matching & Evaluation"]
        PUB1 --> ST1["Startups: AI Profile Parser extracts TRL & Sector\nDiscovers Challenge on /discovery"]:::startup
        ST1 --> ST2["Startup submits Stage A Application\n(DPIIT Exemption — Zero EMD)"]:::startup
        ST2 --> MATCH["Algorithmic Matching Engine ranks applicants\n(/evaluations/matches/[id])"]:::system
        MATCH --> CO_EVAL["CO & Evaluators: Conflict Declaration & Scoring"]:::co
        CO_EVAL --> MATRIX["Dept Admin: Evaluates Side-by-Side Comparison Matrix\n(/evaluations/compare)"]:::admin
        MATRIX --> CONFIRM["Dept Admin: Confirms Awarded Startups for Pilot"]:::admin
    end

    subgraph S3 ["Stage 3: Controlled Sandbox Execution & Milestone Integrity"]
        CONFIRM --> APPOINT["Dept Admin: Appoints Independent Pilot Manager\n(Rule: Pilot Manager != Challenge Owner)"]:::admin
        APPOINT --> PM1["Pilot Manager: Sets Milestones & Sandbox Environment"]:::pilot
        PM1 --> PM_EXEC["Parallel Sandbox Field Trials Run"]:::pilot
        PM_EXEC --> ST_EVI["Startup executes & uploads milestone evidence"]:::startup
        ST_EVI --> PM_REV{"Pilot Manager Review:\nMilestone Verification"}:::decision
        PM_REV -- "Deficiency / Incomplete" --> CURE["Cure Period Ticket Issued\n(14-day Remediation Grace Period)"]:::pilot
        CURE --> ST_EVI
        PM_REV -- "Approved" --> SEAL["SHA-256 Cryptographic Seal Generated\n(Evidence Hash Ledger)"]:::system
        SEAL --> FEEDBACK["Pilot Manager: Logs 5-Star Field Feedback\n(/pilots/[id]/feedback)"]:::pilot
        SEAL --> PAY_REQ["Milestone Payout Request Auto-Triggered"]:::system
    end

    subgraph S4 ["Stage 4: Validation, Audit Dossier & Citation Procurement"]
        PAY_REQ --> PO_PAY["Procurement Officer (Segregated Role):\nProcesses Payment Disbursement"]:::proc
        SEAL --> VAL_REV["Independent Validator: Field Findings & Metric Verification"]:::system
        VAL_REV --> VPR_GEN["Verified Pilot Record (VPR) Generated\n(/records/[id])"]:::system
        VPR_GEN --> DOSSIER["Procurement Officer: Exports Audit & Compliance Dossier PDF\n(CVC 04/04/21 & GFR 192 iv Compliant)"]:::proc
        VPR_GEN --> SOL_DIR["Verified Solution Listed on Directory\n(/solutions)"]:::system
        SOL_DIR --> CITE["Peer Department: Initiates Citation Adoption\n(Direct Procurement without New Tender)"]:::admin
    end
```

---

## Pre-Configured Personas & Platform Roles

The application includes five dedicated system personas enforcing strict role segregation:

| Role Name | Demo Email | Password | Core Responsibilities |
| :--- | :--- | :--- | :--- |
| **Startup (Innovator)** | `startup@example.com` | `password123` | AI Profile & TRL parsing, Stage A application without EMD, milestone evidence upload, Cure Period remediation. |
| **Department Admin** | `admin@gov.in` | `password123` | Role allocation, SoD enforcement, System Activity Ledger monitoring, startup comparison matrix review, citation approval. |
| **Challenge Owner** | `owner@gov.in` | `password123` | Problem formulation via Challenge Studio, GFR legal sandbox selection, evaluation criteria definition, AI Smart Shortlist review. |
| **Pilot Manager** | `pilot@gov.in` | `password123` | Sandbox trial monitoring, milestone verification, Cure Period ticket issuance, 5-star field feedback logging. |
| **Procurement Officer** | `procurement@gov.in` | `password123` | Milestone payout disbursement, VPR verification, Audit & Compliance Dossier PDF generation, citation procurement scale-up. |

---

## Comprehensive Feature Suite

### 1. AI Profile & TRL Parser
- **Location:** Startup Dashboard (`/dashboard`)
- **Engine:** Natural Language Processing (NLP) heuristic parser (`src/lib/trl-parser.ts`)
- **Capability:** Startups input pitch decks or technical abstracts. The engine extracts Technology Readiness Levels (TRL 1 to 9) with explicit justifications, categorizes technology domains, and generates technology tags (`Computer Vision`, `Drone`, `Edge AI`). Results synchronize directly to the startup profile.

### 2. Algorithmic Matching Engine & AI Smart Shortlist
- **Location:** Challenge Matching View (`/evaluations/matches/[challengeId]`)
- **Engine:** Multi-dimensional scoring algorithm (`src/lib/match-engine.ts`)
- **Capability:** Evaluates all applicants against a 100-point rubric: Domain alignment (30 pts), TRL fit for pilot duration (25 pts), GFR & DPIIT eligibility (20 pts), Keyword & technology overlap (15 pts), and Historical Verified Pilot Records (10 pts). Features Explainable AI bullets providing clear rationale for evaluator transparency.

### 3. Proven Solutions Directory & Citation Adoption
- **Location:** Solutions Directory (`/solutions` and `/solutions/[id]`)
- **Engine:** Citation Adoption Workflow (`src/app/actions/createCitationAdoption.ts`)
- **Capability:** Public repository of validated government pilots. Displays verified performance metrics, SHA-256 evidence seals, and adopting department badges. Government officers can submit formal Citation Adoption requests under CVC Circular 04/04/21 to procure proven solutions without duplicate tendering.

### 4. Audit & Compliance Dossier PDF Export
- **Location:** Record Dossier View (`/records/[id]/dossier`)
- **Engine:** Client-side print stylesheet and server-side aggregation (`PrintDossierButton.tsx`)
- **Capability:** Generates a formal, printable procurement dossier containing:
  - Section 1: CVC Circular 04/04/21 Compliance Declaration.
  - Section 2: QCBS Technical Evaluation Scorecard under GFR Rule 192(iv).
  - Section 3: Cryptographic Milestone Integrity Seals (SHA-256 evidence hashes).
  - Section 4: Milestone Completion and Payout Timeline.
  - Section 5: Verified Pilot Record Summary & Independent Validation Verdict.

### 5. Side-by-Side Startup Comparison Matrix
- **Location:** Comparison Matrix (`/evaluations/compare`)
- **Engine:** Multi-startup comparative analysis component (`CompareSelectionUI.tsx`)
- **Capability:** Evaluators select 2 to 3 competing startups for side-by-side evaluation across domain tags, technical stack, aggregate evaluation scores, GFR 170/173 eligibility, past VPR records, and per-criterion scoring breakdowns.

### 6. Field Feedback Module
- **Location:** Pilot Feedback Portal (`/pilots/[id]/feedback`)
- **Engine:** Qualitative performance evaluation engine (`src/app/actions/submitFieldFeedback.ts`)
- **Capability:** Enables pilot managers and field operators to rate active sandbox deployments on a 5-star scale across five categories: Overall, Usability, Reliability, Speed, and Accuracy. Computes real-time category averages and displays operational field notes.

### 7. Cure Period Remediation Hub
- **Location:** Pilot Milestone Workspace (`/pilots/[id]`)
- **Engine:** Structured remediation workflow (`src/app/actions/curePeriod.ts`)
- **Capability:** When a milestone deliverable does not satisfy acceptance criteria, the pilot manager issues a Cure Period Ticket with a 14-day timer and deficiency notes. The startup can upload rectified evidence without incurring contract termination.

### 8. Multilingual Interface
- **Location:** Global Dashboard Header (`LanguageToggle.tsx`)
- **Engine:** Client-side localization provider (`src/lib/i18n/LanguageContext.tsx`)
- **Capability:** Full interface translation across English (`en`), Hindi (`hi`), and Marathi (`mr`). Users can toggle languages instantly across dashboard cards, navigation bars, and operational views.

### 9. System Activity Ledger (Audit Stream)
- **Location:** System Ledger (`/dashboard/activity`)
- **Engine:** Real-time database event feed (`src/app/(dashboard)/dashboard/activity/page.tsx`)
- **Capability:** Displays an immutable chronological feed of platform events (challenge creation, GFR exemptions, evaluation marks, milestone submissions, approvals, payments, and VPR generation) with 30-second live auto-refresh.

---

## Technical Architecture & Technology Stack

```text
+------------------------------------------------------------------------------------+
|                                    CLIENT LAYER                                    |
|   Next.js 15 App Router | React 19 | Tailwind CSS | Lucide Icons | i18n Context     |
+-----------------------------------------+------------------------------------------+
                                          |
+-----------------------------------------v------------------------------------------+
|                                 APPLICATION LAYER                                  |
|   Server Actions | Challenge Studio | Evaluation Engine | Pilot Workspace          |
|   Matching Engine | TRL Parser | Comparison Matrix | Dossier PDF Generator         |
+-----------------------------------------+------------------------------------------+
                                          |
+-----------------------------------------v------------------------------------------+
|                              DATA & GOVERNANCE LAYER                               |
|   Prisma ORM | PostgreSQL 15 | SHA-256 Integrity Hashes | Separation of Duties     |
+------------------------------------------------------------------------------------+
```

- **Frontend & Routing:** Next.js 15 (App Router), React 19, TypeScript
- **Styling & Design System:** Tailwind CSS, custom responsive UI primitives
- **Database & Persistence:** PostgreSQL 15, Prisma ORM
- **Cryptography & Integrity:** Node.js native `crypto` (SHA-256 hashing)
- **Internationalization:** Custom lightweight React Context supporting EN, HI, MR
- **Containerization:** Docker Compose for local PostgreSQL instances

---

## Project Structure

```text
Udyam-Sandhi/
|-- .env                                # Environment variables (DATABASE_URL)
|-- .env.example                        # Template environment configuration
|-- docker-compose.yml                  # PostgreSQL container definition
|-- package.json                        # Dependencies and scripts
|-- tsconfig.json                       # TypeScript compiler configuration
|-- next.config.ts                      # Next.js configuration
|-- run.bat                             # One-click Windows setup & launcher
|-- start.bat                           # Convenience alias redirecting to run.bat
|-- sync-schema.bat                     # Schema migration and client sync utility
|-- ROLES_AND_FEATURES_GUIDE.md         # Comprehensive operational roles manual
|-- roles.md                            # Quick-reference roles and login guide
|-- prisma/
|   |-- schema.prisma                   # Database schema with additive models
|   `-- seed.ts                         # Database seeding script
|-- src/
|   |-- app/
|   |   |-- (dashboard)/                # Protected dashboard route group
|   |   |   |-- layout.tsx              # Role-aware dashboard shell
|   |   |   |-- dashboard/
|   |   |   |   |-- page.tsx            # Contextual dashboard with AI Parser & i18n
|   |   |   |   `-- activity/page.tsx   # System Activity Ledger (Audit Stream)
|   |   |   |-- studio/                 # Challenge Studio & creation wizard
|   |   |   |-- discovery/              # Challenge discovery feed for startups
|   |   |   |-- applications/           # Stage A application inbox & review
|   |   |   |-- evaluations/
|   |   |   |   |-- page.tsx            # Assigned evaluations list
|   |   |   |   |-- CompareSelectionUI.tsx # Startup comparison selector
|   |   |   |   |-- compare/page.tsx    # Side-by-Side Comparison Matrix
|   |   |   |   `-- matches/[challengeId]/page.tsx # AI Smart Shortlist
|   |   |   |-- pilots/
|   |   |   |   |-- page.tsx            # Active pilots directory
|   |   |   |   `-- [id]/
|   |   |   |       |-- page.tsx        # Milestone workspace & tracker
|   |   |   |       |-- feedback/page.tsx # Field Feedback module
|   |   |   |       `-- cure/[ticketId]/page.tsx # Cure Period remediation hub
|   |   |   |-- records/
|   |   |   |   |-- page.tsx            # Verified Pilot Records directory
|   |   |   |   `-- [id]/
|   |   |   |       |-- page.tsx        # Verified record detail view
|   |   |   |       `-- dossier/page.tsx # Audit & Compliance Dossier PDF
|   |   |   `-- roles/page.tsx          # Role governance (Department Admin)
|   |   |-- actions/                    # Type-safe Next.js Server Actions
|   |   |   |-- auth.ts                 # Authentication and role switching
|   |   |   |-- challenge.ts            # Challenge creation and publishing
|   |   |   |-- application.ts          # Stage A submissions and screening
|   |   |   |-- evaluation.ts           # Conflict attestation and scoring
|   |   |   |-- pilot.ts                # Milestone uploads and payments
|   |   |   |-- parseStartupProfile.ts  # AI TRL & profile parsing action
|   |   |   |-- submitFieldFeedback.ts  # 5-star field feedback action
|   |   |   |-- curePeriod.ts           # Cure period ticketing actions
|   |   |   `-- createCitationAdoption.ts # Citation adoption submission action
|   |   |-- api/
|   |   |   `-- simulation-switch/route.ts # Development role switcher API
|   |   |-- solutions/
|   |   |   |-- page.tsx                # Proven Solutions Directory
|   |   |   `-- [id]/page.tsx           # Solution detail & Citation Adoption form
|   |   |-- login/page.tsx              # Authentication portal
|   |   |-- register/page.tsx           # Startup registration portal
|   |   |-- layout.tsx                  # Root layout with LanguageProvider
|   |   `-- page.tsx                    # Landing page with interactive hero
|   |-- components/
|   |   |-- AiProfileParserWidget.tsx   # AI pitch deck & TRL parsing widget
|   |   |-- CitationAdoptionForm.tsx    # Citation adoption modal form
|   |   |-- LanguageToggle.tsx          # Multilingual header toggle (EN/HI/MR)
|   |   |-- PrintDossierButton.tsx      # Printable PDF client trigger
|   |   |-- RoleSelect.tsx              # Persona selection dropdown
|   |   |-- LogoLoader.tsx              # Brand loader animation
|   |   `-- dashboard/DashboardLayoutClient.tsx # Client layout shell
|   `-- lib/
|       |-- auth.ts                     # Session utilities & offline mock fallback
|       |-- match-engine.ts             # Algorithmic matching engine
|       |-- trl-parser.ts               # Heuristic TRL & domain NLP parser
|       |-- prisma.ts                   # Prisma client singleton
|       `-- i18n/                       # Localization dictionaries (en, hi, mr)
```

---

## Getting Started Locally

### Quick Start (Windows)

Double-click or run from PowerShell:
```cmd
run.bat
```

*The launcher script validates Node.js and npm, initializes `.env`, installs dependencies, launches the database container, generates Prisma client types, syncs database schemas, seeds default personas, and starts the development server at http://localhost:3000.*

---

### Manual Setup

#### 1. Prerequisites
- Node.js 20 or higher
- PostgreSQL 15 (Docker or local installation on port 5432)
- npm

#### 2. Environment Configuration
Create a `.env` file in the project root:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/udyamsandhi?schema=public"
```

#### 3. Database Initialization
```bash
# Start container (if using Docker)
docker compose up -d

# Push schema to database
npx prisma db push

# Seed initial personas and departments
npx prisma db seed
```

#### 4. Development Server
```bash
npm run dev
```

Open **http://localhost:3000** in your browser.

---

### Available Batch Commands

The included `run.bat` supports dedicated sub-commands:

| Command | Action |
| :--- | :--- |
| `run.bat` | Complete automated bootstrapper (checks, DB, Prisma, seeds, server) |
| `run.bat dev` | Launches development server directly |
| `run.bat db` | Launches PostgreSQL container via Docker Compose |
| `run.bat push` | Syncs schema changes to database (`prisma db push`) |
| `run.bat seed` | Re-seeds database with demo personas |
| `run.bat build` | Builds production application bundle |
| `run.bat prod` | Starts production server |
| `run.bat install` | Installs dependencies via npm |
| `run.bat clean` | Clears `.next` build cache |
| `run.bat help` | Displays command line assistance |

---

## Step-by-Step Evaluator Demo Guide

1. **Step 1: Explore Portal & Multilingual Header (`/`)**
   - Access `http://localhost:3000`. Toggle the `[EN]`, `[HI]`, and `[MR]` buttons in the header to observe instant interface translation.
   - Inspect the interactive Dual-Persona user journey in the hero section.

2. **Step 2: Sign In as Startup (`startup@example.com`)**
   - Navigate to `/login`, select `Startup`, and sign in.
   - On `/dashboard`, navigate to the **AI Profile & TRL Parser**.
   - Input pitch deck text describing an autonomous surveillance drone. Click **"Run AI Parse"** to verify automated extraction of TRL 7, technology tags, and sector domain.
   - Browse `/discovery` and inspect active challenges with statutory DPIIT turnover waivers.

3. **Step 3: Sign In as Challenge Owner (`owner@gov.in`)**
   - Sign in as `Challenge Owner`.
   - Open `/evaluations/matches/ch-101` to view the **AI Smart Shortlist**.
   - Observe algorithmic startup ranking, percentage match bars, and Explainable AI reasoning bullets.

4. **Step 4: Sign In as Department Admin (`admin@gov.in`)**
   - Sign in as `Department Admin`.
   - Open `/dashboard/activity` to observe the live **System Activity Ledger** updating with audit events.
   - Open `/evaluations/compare?ids=demo-startup-1,demo-startup-2` to inspect the **Side-by-Side Comparison Matrix**.

5. **Step 5: Sign In as Pilot Manager (`pilot@gov.in`)**
   - Open `/pilots/pilot-demo-1/feedback` to inspect the **Field Feedback Module**.
   - Review 5-star ratings across Usability, Reliability, Speed, and Accuracy.
   - Inspect the **Cure Period Hub** demonstrating the 14-day grace period on disputed deliverables.

6. **Step 6: Sign In as Procurement Officer (`procurement@gov.in`)**
   - Open `/records/rec-demo-1/dossier` to inspect the **Audit & Compliance Dossier**.
   - Review Section 1 (CVC Circular 04/04/21 declaration), Section 2 (QCBS scorecard), and Section 3 (SHA-256 seals). Click **"Download / Print PDF"** to view the clean printable layout.
   - Open `/solutions` to review the **Proven Solutions Directory** and verify inter-departmental Citation Adoption.

---

## Statutory & Regulatory Compliance Reference

Udyam Sandhi is architected in accordance with Indian procurement law and anti-corruption guidelines:

1. **GFR 2017 Rule 161(iv) — Special Methods of Procurement**: Authorizes trial pilots and sandboxed development contracts for innovative solutions without traditional restrictive credentials.
2. **GFR 2017 Rule 170 — Earned Money Deposit (EMD) Waiver**: Fully waives bid security and deposit requirements for DPIIT-recognized startups and MSMEs.
3. **GFR 2017 Rule 173 — Prior Experience & Turnover Relaxation**: Statutory waiver of past turnover and operating years criteria for early-stage innovators.
4. **GFR 2017 Rule 192(iv) — Quality & Cost Based Selection (QCBS)**: Establishes a weighted formula (up to 80% technical weight and minimum 20% cost weight) to prevent lowest-bidder (L1) bias against superior technology.
5. **GFR 2017 Rule 194 — Swiss Challenge Method**: Provides a transparent procedural framework for purchasing innovative, unsolicited technological solutions.
6. **CVC Circular No. 04/04/21 (dated 15 March 2021)**: Central Vigilance Commission circular permitting direct, non-competitive scaling and procurement for products successfully proven through rigorous government pilots.
7. **Article 14 of the Constitution of India**: Guarantees equality before the law and prevents arbitrary executive discretion through transparent rubrics, open scoring, and immutable audit trails.

---

## License

This project is developed for Smart India Hackathon (SIH 2026). All rights reserved.
