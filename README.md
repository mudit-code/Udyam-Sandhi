# Udyam Sandhi

### Bridging Emerging Innovators with Government Scale through De-risked Pilots and Direct Procurement
**Smart India Hackathon (SIH 2026 - Problem Statement SIH_26136)**

---

## Executive Summary

Udyam Sandhi is a purpose-built GovTech and Civic Innovation platform developed for Smart India Hackathon (SIH 2026 - Problem Statement SIH_26136). It addresses the systemic friction that prevents innovative Indian startups and MSMEs from participating in public procurement.

Instead of traditional, rigid tendering processes requiring years of prior turnover and prohibitive credentials, Udyam Sandhi establishes a two-stage, sandbox-to-procurement lifecycle:

1. **Challenge-to-Pilot Pipeline**: Government departments publish operational challenges with baseline metrics. Startups apply with lean Stage A proposals and DPIIT exemptions under GFR Rule 173(i).
2. **Milestone-Driven Execution and Validation**: Shortlisted startups execute funded, phased pilots with strict milestone verification, cryptographic integrity seals (SHA-256), and role-segregated financial payouts.
3. **Verified Record and Direct Procurement Fast-Track**: Successful field trials generate immutable Verified Pilot Records (VPR), enabling procurement officers to transition directly to scale under government procurement rules (GeM / MahaTenders).

---

## Problem to Procurement - End-to-End Workflow

The platform implements a transparent, multi-stage governance lifecycle that transitions government problems into validated, legally compliant open procurements.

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

    subgraph S1 ["Stage 1: Problem Formulation and Approval (Solves Vague Requirements)"]
        A1["Dept Admin: Pre-PS Discussion and Task Assignment to CO"]:::admin --> B1["CO: Formulates PS using Structured Template\n(Baseline, Target, Constraints, Pilot Count)"]:::co
        B1 --> B2["CO: Defines Published Weighted Criteria\n(Tech <= 80%, Cost >= 20% — GFR Rule 192 iv)"]:::co
        B2 --> A2{"Dept Admin Review:\nApproved or Revisions Needed?"}:::decision
        A2 -- "Revisions Needed" --> B1
        A2 -- "Approved" --> A3["Dept Admin: Approves and Publishes PS"]:::admin
        A3 --> PUB1["PS Published Live across Platform\n(Open for Submissions)"]:::system
    end

    subgraph S2 ["Stage 2: Application, Screening and Selection (Solves Unfair Screening & L1 Bias)"]
        PUB1 --> ST1["Startups: Discover PS, Eligibility & Rules\n(Submit Application + Capability Statement)"]:::startup
        ST1 --> SYS1{"System Automated Eligibility Check\n(DPIIT Status, Sector Match)"}:::decision
        
        SYS1 -- "Ineligible" --> ST_RE["Exact Reason Shown\nAllowed to Re-apply"]:::startup
        ST_RE -.-> ST1

        SYS1 -- "Eligible" --> SYS2["Shortlisted to Pre-declared Longlist Size"]:::system
        SYS2 --> CO_EVAL["CO + Reviewers: Score Longlist\n(Combined Technical + Cost Weights)"]:::co
        CO_EVAL --> JUS{"Off-ranking Pick?"}:::decision
        JUS -- "Yes" --> LOG_JUS["Mandatory Written Justification Logged"]:::system
        JUS -- "No" --> RANK["Ranked List Generated"]:::system
        LOG_JUS --> RANK

        RANK --> CONFIRM["Dept Admin: Confirms Top-N Final List\n(Pilot-Eligible Candidates)"]:::admin
    end

    subgraph S3 ["Stage 3: Controlled Pilot Execution (Solves Execution Drift & Payment Delays)"]
        CONFIRM --> APPOINT["Dept Admin: Appoints Pilot Manager\n(Rule: Selection != Execution; Pilot Manager != CO)"]:::admin
        APPOINT --> PM1["Pilot Manager: Finalizes Exact Milestone Dates\nand Sandboxed Data Access per Startup"]:::pilot
        PM1 --> PM_EXEC["Parallel Sandbox Trials Run"]:::pilot

        PM_EXEC --> ST_EVI["Startup Executes & Uploads Milestone Evidence"]:::startup
        ST_EVI --> PM_REV{"Pilot Manager Review:\nMilestone Verification"}:::decision

        PM_REV -- "Delay / Deficiency" --> CURE["Cure Period Granted\n(Grace Period Before Termination)"]:::pilot
        CURE --> ST_EVI

        PM_REV -- "Approved" --> SEAL["Integrity Seal Generated\n(Tamper-evident Hash on Evidence)"]:::system
        SEAL --> PAY_REQ["Payment Request Auto-Triggered"]:::system

        PAY_REQ --> PO_PAY["Procurement Officer (Segregated Role):\nProcesses Payment (Requested -> Paid)"]:::proc
    end

    subgraph S4 ["Stage 4: Post-Pilot & Procurement (Solves the 'Pilot Trap' & Legal Compliance)"]
        SEAL --> PO_REV["Procurement Officer: Independent Audit\nof Pilot Evidence (Honesty Check)"]:::proc
        PO_PAY --> PO_REV

        PO_REV --> VERDICT{"Procurement Officer Verdict"}:::decision
        VERDICT -- "Not Validated" --> REJ_OUT["Pilot Failed / Closed"]:::system
        VERDICT -- "Validated / Conditionally Validated" --> SPEC["Procurement Officer: Drafts Evidence-Based\nTender Specification (Baseline -> Target -> Proven Actuals)"]:::proc

        SPEC --> RULE_CHECK["Compliance Guard: Direct/Nomination Award Prohibited\n(Article 14 & CVC Circular 04/04/21)"]:::system
        RULE_CHECK --> TENDER["Open Public Tender Floated\n(GeM / MahaTenders)"]:::proc

        TENDER --> BID_OPEN["Open Market Vendors Bid"]:::system
        TENDER --> BID_ST["Original Startup Bids\n(Backed by Proven Pilot Edge)"]:::startup

        BID_OPEN --> OUTCOME["Tender Evaluation & Contract Award\n(Scale / Extend / Close)"]:::admin
        BID_ST --> OUTCOME

        OUTCOME --> REPO["Record Added to Verified Pilot Record\nand Future Department Knowledge Repository"]:::system
    end
```

---

## Key Architectural & Governance Guarantees

| Architecture Pillar | Implementation Mechanism | Statutory & Engineering Guarantee |
| :--- | :--- | :--- |
| **Separation of Duties (SoD)** | Multi-role check in Server Actions and database relations (`ChallengeOwner` != `PilotManager` != `ProcurementOfficer`). | Prevents self-approval of funds; complies with Central Vigilance Commission (CVC) anti-corruption standards. |
| **Tamper-Evident Sealing** | Cryptographic hash generation (`SHA-256`) combining milestone ID, evidence text, timestamp, and actor ID. | Guarantees evidence immutability and verifiable proof of delivery for external audit oversight. |
| **Conflict of Interest Firewall** | Mandatory pre-scoring declaration model (`conflictDeclared` boolean flag on `EvaluationAssignment`). | Evaluators are physically blocked from viewing scoring rubrics or submitting marks until formally attesting zero conflict. |
| **DPIIT Exemption Engine** | Automated rule evaluator triggered on startup profile matching DPIIT criteria. | Enforces statutory waivers on turnover and prior experience (GFR Rule 173 and Rule 192) without manual friction. |
| **Dual-Persona Interactive Journey** | Client-side 5-stage interactive simulator in Hero section with live telemetry and auto-advance. | Provides instant clarity to both startups and government officers on their exact operational workflow. |
| **Universal Loading System** | Self-contained Venn diagram loader (`LogoLoader`) with smooth opacity transitions. | Provides responsive visual feedback across initial page hydration, route changes, and reloads. |

---

## Personas & Pre-Seeded Roles

The platform comes pre-configured with realistic personas across leading municipal corporations and state innovation societies:

| Role Name | Demo Email | Typical Responsibilities |
| :--- | :--- | :--- |
| **Department Admin** | `admin@gov.in` | Department-wide oversight, evaluator assignment, financial payout processing. |
| **Challenge Owner** | `owner@gov.in` | Authors problem statement, reviews technical milestone submissions. |
| **Pilot Manager** | `pilot@gov.in` | Day-to-day oversight of active sandbox operations and deliverables. |
| **Procurement Officer** | `procurement@gov.in` | Evaluates verified records to determine procurement routes and scaling tenders. |
| **Startup** | `startup@example.com` | Applies to challenges, executes pilots, uploads milestone evidence, receives payments. |
| **Independent Validator** | Assigned in UI | Conducts field evaluations, verifies target metrics, signs off on record creation. |

> **Default Seed Password**: For demo and evaluation convenience, pre-seeded accounts allow instant sign-in. You can also register a brand new startup directly from `/register`.

---

## Project Structure

```text
Udyam-Sandhi/
|-- .env                                # Environment configuration (DATABASE_URL)
|-- .env.example                        # Template environment variables
|-- docker-compose.yml                  # Local PostgreSQL 15 alpine container definition
|-- package.json                        # Scripts and package dependencies
|-- tsconfig.json                       # TypeScript configuration
|-- next.config.ts                      # Next.js configuration
|-- run.bat                             # One-click Windows launch and setup script
|-- start.bat                           # Convenience alias redirecting to run.bat
|-- UdyamSandhi — Full Technical Architecture.html  # Technical architecture document
|-- prisma/
|   |-- schema.prisma                   # PostgreSQL domain models, relations, and audit schemas
|   `-- seed.ts                         # Database seeding script (Departments, Roles, Users)
|-- public/
|   |-- architecture.html               # Public architecture walkthrough page
|   |-- documented-journey.md           # Authoritative SDLC documentation download
|   |-- risk-mitigation-matrix.svg      # Visual risk mitigation diagram
|   |-- system-architecture.html        # Interactive system architecture viewer
|   `-- system-architecture.svg         # System architecture diagram
`-- src/
    |-- app/                            # Next.js App Router root
    |   |-- (dashboard)/                # Protected Dashboard Route Group
    |   |   |-- layout.tsx              # Dashboard shell & persona state hydration
    |   |   |-- dashboard/page.tsx      # Context-aware role-based home dashboard
    |   |   |-- studio/                 # Challenge creation studio & approval queue
    |   |   |   |-- page.tsx            # Department challenge catalog & status filters
    |   |   |   |-- new/page.tsx        # Multi-step Challenge Wizard launcher
    |   |   |   `-- [id]/review/        # Approver review & publication screen
    |   |   |-- discovery/              # Public challenge exploration for Startups
    |   |   |   |-- page.tsx            # Filterable challenge feed
    |   |   |   `-- [id]/page.tsx       # Challenge details & Stage A apply trigger
    |   |   |-- applications/           # Stage A Application tracking & review
    |   |   |   |-- page.tsx            # Application inbox (Startup vs Gov view)
    |   |   |   `-- [id]/               # Review, eligibility verdict, evaluator assignment
    |   |   |-- evaluations/            # Scoring & evaluation portal
    |   |   |   |-- page.tsx            # Assigned evaluations list
    |   |   |   `-- [id]/page.tsx       # Conflict declaration & score sheet
    |   |   |-- pilots/                 # Active Pilot Execution Workspaces
    |   |   |   |-- page.tsx            # Active pilots directory
    |   |   |   `-- [id]/page.tsx       # Milestone tracking, evidence, payouts & validation
    |   |   |-- records/                # Verified Pilot Records & Knowledge Base
    |   |   |   |-- page.tsx            # Directory of completed & certified pilots
    |   |   |   `-- [id]/page.tsx       # Performance audit & procurement route review
    |   |   |-- roles/                  # Role assignment management for Department Admins
    |   |   |-- settings/               # Account preference screens
    |   |   |-- tasks/                  # Task board for assigned Challenge Owners
    |   |   `-- help/                   # Operational guidelines & documentation
    |   |-- actions/                    # Type-Safe Next.js Server Actions
    |   |   |-- auth.ts                 # Authentication, session, and role switching
    |   |   |-- challenge.ts            # Challenge drafting, updating, and publication
    |   |   |-- application.ts          # Stage A submission, eligibility review, re-apply
    |   |   |-- evaluation.ts           # Conflict declaration, scoring, and pilot shortlisting
    |   |   `-- pilot.ts                # Evidence upload, milestone approval, payments, validation
    |   |-- challenges/                 # Public Challenge listings
    |   |-- demo-video/                 # Architecture walkthrough and demonstration view
    |   |-- documented-journey/         # Complete SDLC documentation with live flowcharts
    |   |-- login/                      # Authentication portal with quick persona switches
    |   |-- register/                   # Startup registration portal
    |   |-- loading.tsx                 # Root loading boundary using LogoLoader
    |   |-- layout.tsx                  # Root HTML layout with PageLoadingProvider
    |   |-- globals.css                 # Global styles and design system tokens
    |   `-- page.tsx                    # Landing page with Dual-Persona Hero User Journey
    |-- components/                     # Reusable UI & Business Components
    |   |-- ChallengeWizard.tsx         # 8-Step stateful challenge creation wizard
    |   |-- ChallengeDetailView.tsx     # Standardized challenge overview panel
    |   |-- HeroUserJourney.tsx         # Interactive 5-stage dual-persona journey simulator
    |   |-- Logo.tsx                    # Brand icon and bilingual typography
    |   |-- LogoLoader.tsx              # Standalone animated Venn diagram loader
    |   |-- PageLoadingProvider.tsx     # Client-side route transition and load animator
    |   |-- LogoutButton.tsx            # Session termination button
    |   |-- RoleSelect.tsx              # Persona selector dropdown
    |   |-- dashboard/                  # Dashboard shell and navigation primitives
    |   `-- motion/                     # Continuous innovation stream graphics
    `-- lib/                            # Core Utilities & Singletons
        |-- auth.ts                     # Session extraction utilities
        |-- prisma.ts                   # PrismaClient singleton instance
        `-- utils.ts                    # Classnames and utility helpers
```

---

## Getting Started Locally

### Quick Start (Windows)

Double-click or run:
```cmd
run.bat
```
*(Or `start.bat`). This script automatically verifies Node.js and npm, initializes `.env`, installs packages, starts Docker PostgreSQL, generates Prisma client, applies schema migrations, seeds demo roles, and launches the development server at http://localhost:3000.*

---

### Manual Setup

#### 1. Prerequisites
- Node.js 20 or higher
- Docker and Docker Compose (or a local PostgreSQL instance on port 5432)
- npm

#### 2. Environment Configuration
Create or verify `.env` in the project root:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/udyamsandhi?schema=public"
```

#### 3. Start Database Container
```bash
docker compose up -d
```

#### 4. Database Setup & Seeding
```bash
# Push schema to PostgreSQL
npx prisma db push

# Populate initial demo departments, roles, and personas
npx prisma db seed
```

#### 5. Run Development Server
```bash
npm run dev
```

Access **http://localhost:3000** in your browser.

---

### Available Batch Commands

You can run individual tasks directly using `run.bat`:

| Command | Description |
| :--- | :--- |
| `run.bat` | Full auto-start: checks, DB, Prisma generate, schema push, seed, npm dev, browser launch |
| `run.bat dev` | Quick-start Next.js development server directly |
| `run.bat db` | Start the PostgreSQL container via Docker Compose |
| `run.bat push` | Push Prisma schema changes to PostgreSQL (`prisma db push`) |
| `run.bat seed` | Seed database with demo personas and departments |
| `run.bat build` | Build the production bundle (`next build`) |
| `run.bat prod` | Start production server (`next start`) |
| `run.bat install` | Install project dependencies (`npm install`) |
| `run.bat clean` | Clear `.next` build cache |
| `run.bat help` | Display available command line options |

---

## Recommended Demo Flow for Evaluators

1. **Step 1: Explore Landing Page (`/`)**:
   - Inspect the dual-persona Animated User Journey in the hero section (toggle between Startup and Government views).
   - Review the problem framing, live metrics, and public portal overview.

2. **Step 2: Sign In as Challenge Owner (`owner@gov.in`)**:
   - Navigate to `/studio/new`.
   - Complete the 8-step wizard: formulate an urban mobility or water monitoring problem statement, set evaluation weights totaling 100%, define staged milestones, and submit for approval.

3. **Step 3: Publish Challenge**:
   - Sign in as Department Admin (`admin@gov.in`), review the submitted draft in `/studio`, verify DPIIT exemptions, and click Publish.

4. **Step 4: Startup Discovery & Application**:
   - Sign in as Startup (`startup@example.com`), browse `/discovery`, view the published challenge, and submit a Stage A Application.

5. **Step 5: Eligibility & Scoring**:
   - As Department Admin, review application at `/applications`, verify automated DPIIT eligibility, and assign an evaluator.
   - As Evaluator, confirm non-conflict and score the criteria at `/evaluations`.
   - As Approver, click Shortlist for Pilot to instantiate the pilot workspace at `/pilots/[id]`.

6. **Step 6: Milestone Evidence & Payout Execution**:
   - As Startup, submit milestone deliverables and evidence.
   - As Challenge Owner, review evidence and approve (tamper-evident SHA-256 seal generated).
   - As Department Admin / Procurement Officer, verify SoD enforcement and execute payout (`PAID`).

7. **Step 7: Validation & Procurement Transition**:
   - As Validator, record field findings and certify baseline vs. actual metric achievement.
   - Open `/records/[id]` to review the generated Verified Pilot Record (VPR) and confirm open procurement transition specs.

---

## Statutory & Regulatory Compliance Reference

The platform adheres to the following statutory frameworks:

1. **General Financial Rules (GFR 2017) Rule 173(i)**: Relaxation of prior turnover and prior experience criteria for recognized startups in public procurement.
2. **GFR 2017 Rule 192(iv)**: Quality and Cost Based Selection (QCBS) methodology with a maximum technical weight of 80% and minimum cost weight of 20%.
3. **Central Vigilance Commission (CVC) Circular 04/04/21**: Prohibition of nomination-based awards without open, non-restrictive competition.
4. **Article 14 of the Constitution of India**: Equal opportunity in public procurement through open access and transparent scoring.
