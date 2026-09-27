# उद्यम संधि (Udyam Sandhi)
### *Bridging Emerging Innovators with Government Scale through De-risked Pilots and Direct Procurement*

---

## 📌 Executive Summary

**Udyam Sandhi** is a purpose-built GovTech and Civic Innovation platform developed for **Smart India Hackathon (SIH 2026 - Problem Statement SIH_26136)**. It addresses the systemic friction that prevents innovative Indian startups and MSMEs from participating in public procurement.

Instead of traditional, rigid tendering processes requiring years of prior turnover and prohibitive credentials, **Udyam Sandhi** establishes a **two-stage, sandbox-to-procurement lifecycle**:
1. **Challenge-to-Pilot Pipeline**: Government departments publish operational challenges with baseline metrics. Startups apply with lean Stage A proposals and DPIIT exemptions.
2. **Milestone-Driven Execution & Validation**: Shortlisted startups execute funded, phased pilots with strict milestone verification, cryptographic integrity seals, and role-segregated financial payouts.
3. **Verified Record & Direct Procurement Fast-Track**: Successful field trials generate immutable **Verified Pilot Records**, enabling procurement officers to transition directly to scale under government procurement rules.

---

## 🔄 Problem to Procurement — End-to-End Process & Workflow

The platform implements a transparent, multi-stage governance lifecycle that transitions government problems into validated, legally compliant open procurements.

```mermaid
flowchart TD
    %% Styling & Class Definitions
    classDef stage fill:#1e293b,stroke:#475569,stroke-width:2px,color:#f8fafc;
    classDef admin fill:#0284c7,stroke:#0369a1,color:#ffffff;
    classDef co fill:#6366f1,stroke:#4f46e5,color:#ffffff;
    classDef startup fill:#10b981,stroke:#059669,color:#ffffff;
    classDef pilot fill:#f59e0b,stroke:#d97706,color:#ffffff;
    classDef proc fill:#ec4899,stroke:#db2777,color:#ffffff;
    classDef system fill:#334155,stroke:#64748b,color:#f8fafc;
    classDef decision fill:#854d0e,stroke:#ca8a04,color:#ffffff;

    %% STAGE 1: PROBLEM FORMULATION & APPROVAL
    subgraph S1 ["Stage 1: Problem Formulation & Approval (Solves Vague Requirements)"]
        A1["Dept Admin: Pre-PS Discussion & Task Assignment to CO"]:::admin --> B1["CO: Formulates PS using Structured Template\n(Baseline, Target, Constraints, Pilot Count)"]:::co
        B1 --> B2["CO: Defines Published Weighted Criteria\n(Tech <= 80%, Cost >= 20% — GFR Rule 192 iv)"]:::co
        B2 --> A2{"Dept Admin Review:\nApproved or Revisions Needed?"}:::decision
        A2 -- "Revisions Needed" --> B1
        A2 -- "Approved" --> A3["Dept Admin: Approves & Publishes PS"]:::admin
        A3 --> PUB1["PS Published Live across Platform\n(Open for Submissions)"]:::system
    end

    %% STAGE 2: APPLICATION, SCREENING & SELECTION
    subgraph S2 ["Stage 2: Application, Screening & Selection (Solves Unfair Screening & L1 Bias)"]
        PUB1 --> ST1["Startups: Discover PS, Eligibility & Judging Rules\n(Submit Application + Light Capability Statement)"]:::startup
        ST1 --> SYS1{"System Automated Eligibility Check\n(DPIIT Status, Sector Match)"}:::decision
        
        SYS1 -- "Ineligible" --> ST_RE["Exact Reason Shown\nAllowed to Re-apply"]:::startup
        ST_RE -.-> ST1

        SYS1 -- "Eligible" --> SYS2["Shortlisted to Pre-declared Longlist Size"]:::system
        SYS2 --> CO_EVAL["CO + Invited Reviewers: Score Longlist\n(Combined Technical + Cost Weights)"]:::co
        CO_EVAL --> JUS{"Off-ranking Pick?"}:::decision
        JUS -- "Yes" --> LOG_JUS["Mandatory Written Justification Logged"]:::system
        JUS -- "No" --> RANK["Ranked List Generated"]:::system
        LOG_JUS --> RANK

        RANK --> CONFIRM["Dept Admin: Confirms Top-N Final List\n(Pilot-Eligible Candidates)"]:::admin
    end

    %% STAGE 3: CONTROLLED PILOT EXECUTION
    subgraph S3 ["Stage 3: Controlled Pilot Execution (Solves Execution Drift & Payment Delays)"]
        CONFIRM --> APPOINT["Dept Admin: Appoints Pilot Manager\n(Rule: Selection != Execution; Pilot Manager != CO)"]:::admin
        APPOINT --> PM1["Pilot Manager: Finalizes Exact Milestone Dates\n& Sandboxed Data Access per Startup"]:::pilot
        PM1 --> PM_EXEC["Parallel Sandbox Trials Run"]:::pilot

        PM_EXEC --> ST_EVI["Startup Executes & Uploads Milestone Evidence"]:::startup
        ST_EVI --> PM_REV{"Pilot Manager Review:\nMilestone Verification"}:::decision

        PM_REV -- "Delay / Deficiency" --> CURE["Cure Period Granted\n(Grace Period Before Termination)"]:::pilot
        CURE --> ST_EVI

        PM_REV -- "Approved" --> SEAL["Integrity Seal Generated\n(Tamper-evident Hash on Evidence)"]:::system
        SEAL --> PAY_REQ["Payment Request Auto-Triggered"]:::system

        PAY_REQ --> PO_PAY["Procurement Officer (Segregated Role):\nProcesses Payment (Requested -> Paid)"]:::proc
    end

    %% STAGE 4: EVIDENCE-BASED PROCUREMENT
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

        OUTCOME --> REPO["Record Added to Verified Pilot Record\n& Future Department Knowledge Repository"]:::system
    end
```

---

### 📋 Role-Based Stages Breakdown

#### **Stage 1: Problem Formulation & Approval**
* **Solves**: *Vague Requirements and Ill-defined Problem Statements*
* **Step 1**: Dept Admin assigns task to Challenge Owner (CO) to formulate the challenge after pre-PS operational discussions.
* **Step 2**: CO formulates the Problem Statement (PS) using a structured template (background, baseline metrics, target criteria, constraints, and pre-declared pilot-eligible count). Sets evaluation criteria and weights (Technical weight $\le$ 80%, Cost weight $\ge$ 20% pursuant to **GFR Rule 192(iv)**). Sends draft to Dept Admin for review.
* **Step 3**: Dept Admin reviews PS &rarr; Approves & Publishes or returns for revisions. Once approved, PS is published live across the platform, open for submissions.

#### **Stage 2: Application, Screening & Selection**
* **Solves**: *Unfair Screening & Cost-Only (L1) Bias*
* **Step 1**: Startups discover published PS, inspect published eligibility criteria and judging rules, and submit application + light capability statement.
* **Step 2**: Automated system eligibility screening (DPIIT recognition status, sector match). Ineligible applicants receive specific rationale and are allowed to remediate and re-apply. Eligible candidates are shortlisted into the pre-declared longlist.
* **Step 3**: CO and invited reviewers score longlisted applicants against published weighted criteria. Any off-ranking selection requires a mandatory written justification recorded in the tamper-evident audit log.
* **Step 4**: Top-N candidates (count declared upfront in Stage 1) qualify as Pilot-Eligible Candidates. Dept Admin confirms the final shortlist.

#### **Stage 3: Controlled Pilot Execution**
* **Solves**: *Unclear Milestones, Payment Delays & Unproven Claims*
* **Step 1**: Dept Admin appoints an independent Pilot Manager (**Strict Guardrail**: Selection $\neq$ Execution; Pilot Manager must be a separate person from the CO).
* **Step 2**: Pilot Manager finalizes milestone dates per startup, configures sandboxed/restricted data access, and initiates parallel sandbox trials.
* **Step 3**: Startups execute and submit milestone evidence. Pilot Manager reviews and approves/rejects. On approval, a cryptographic **Integrity Seal** (tamper-evident SHA-256 hash) is minted. In case of delay, a structured **Cure Period** is granted before termination.
* **Step 4**: Milestone approval automatically triggers a payment request. The Procurement Officer (independent from Pilot Manager) verifies and processes payment from `Requested` &rarr; `Paid`.

#### **Stage 4: Evidence-Based Procurement**
* **Solves**: *The "Pilot Trap" — Validated Work No Longer Dies Before Procurement*
* **Step 1**: Procurement Officer independently audits pilot evidence (honesty check) and issues a formal verdict: `Validated`, `Conditionally Validated`, or `Not Validated`.
* **Step 2**: Statutory Compliance Rule: Direct or nomination-basis awards are prohibited (**Article 14 of the Constitution of India & CVC Circular 04/04/21**). No direct contract is awarded to the pilot startup.
* **Step 3**: Procurement Officer drafts an **Evidence-Based Tender Specification** using proven baseline-to-target actuals from the pilot, uploaded to existing procurement channels (**GeM / MahaTenders**).
* **Step 4**: Open tender is floated. The market competes, while the original startup bids with a proven pilot track record and edge under quality-cost weighted scoring (Tech $\le$ 80%).
* **Step 5**: Tender outcome (`Scale`, `Extend`, or `Close`) is permanently written to the **Verified Pilot Record** and indexed into the searchable Department Knowledge Repository.

---

### 👥 Role Architecture — Who Does What

| Role | Operational Scope & Capabilities | Strict Separation of Duties Guardrail |
| :--- | :--- | :--- |
| **Visitor** *(Public)* | Browse live Problem Statements, review goals and evaluation rubrics, initiate Startup or Department onboarding. No login required. | Read-only public access. |
| **Department Admin** | Problem sponsor with operational domain authority. Appoints CO, Pilot Manager, and Procurement Officer. Reviews/approves PS, confirms DPIIT exemptions, confirms final Top-N pilot shortlist. | Cannot serve as Challenge Owner, Pilot Manager, or Procurement Officer for the same PS. |
| **Challenge Owner (CO)** | Subject matter/technical expert. Formulates PS with structured template, sets evaluation criteria & weights (Tech $\le$ 80%), declares pilot candidate count, scores applicants with reviewers. | **Selection $\neq$ Execution**: Strictly prohibited from running or managing the pilot execution phase. |
| **Pilot Manager** | Appointed post-selection. Finalizes exact milestones and delivery dates, provisions sandboxed data access, tracks execution, approves milestones, issues Integrity Seals, grants cure periods. | **Execution $\neq$ Finance/Tender**: Strictly prohibited from processing financial payouts or drafting tender specifications. |
| **Procurement Officer** | Independent post-pilot authority. Audits pilot evidence, issues Validation Verdict, clears payment disbursals, drafts Evidence-Based Tender Specifications for GeM/MahaTenders. | Must be independent of the Pilot Manager. Ensures compliance with Article 14 and CVC guidelines. |
| **Startup** | Maintains universal company profile, discovers published PS, applies with light capability statements, executes sandbox pilot, uploads milestone proofs, bids in open tender. | Independent applicant entity; receives no nomination-basis contracts, competing fairly in open tender with proven pilot advantage. |

---

## ⚙️ Core Platform Modules & Current State

| Module | Route | Status | Key Capabilities & Enforced Rules |
| :--- | :--- | :--- | :--- |
| **Landing Portal** | `/` | **Active** | Brand identity, value proposition showcase, fast entry points for startups and government bodies. |
| **Auth & Simulation** | `/login`, `/register` | **Active** | Role-based credential authentication + instant persona simulation switcher for hackathon demonstration. |
| **Mission Control** | `/dashboard` | **Active** | Context-aware overview tailored dynamically to whether the user is Government, Startup, Evaluator, or Auditor. |
| **Challenge Studio** | `/studio`, `/studio/new` | **Active** | **8-Step Challenge Definition Wizard**: <br>• Problem background & stakeholder mapping<br>• Baseline metric definition<br>• Target metrics & success criteria<br>• Budget ceiling & data sensitivity (Public/Restricted/Confidential)<br>• DPIIT exemption triggers<br>• Evaluation criteria weighting (strict 100% sum)<br>• Staged pilot milestone schedule (strict 100% payment percentage sum)<br>• Approver review & publication workflow |
| **Discovery Portal** | `/discovery`, `/discovery/[id]` | **Active** | Public catalog of published challenges with department badges, budgets, constraints, and direct application CTA. |
| **Stage A Applications** | `/applications`, `/applications/[id]` | **Active** | Multi-section application form, startup background intake, technical approach submission, DPIIT declarations, re-apply loop for rejected applicants. |
| **Evaluations Module** | `/evaluations`, `/evaluations/[id]` | **Active** | Blind evaluator assignment, statutory **Conflict of Interest** declaration locking, criteria-by-criteria numerical scoring with evaluator notes. |
| **Pilot Workspaces** | `/pilots`, `/pilots/[id]` | **Active** | Staged milestones tracker, evidence submission portal, **cryptographic integrity seal generation**, milestone sign-off, and **segregation of duties enforcement** (approver cannot process payment). |
| **Knowledge Base & Records** | `/records`, `/records/[id]` | **Active** | Immutable **Verified Pilot Records** containing baseline vs. actual metric deltas, validation findings, and procurement route determination (Scale, Extend, or Close). |
| **Audit Subsystem** | Global / Schema | **Active** | Tamper-evident `AuditEvent` stream recording actor, timestamp, affected model, old value, and new value for every lifecycle transition. |

---

## 🛡️ Governance, Integrity & Compliance Features

1. **Segregation of Duties (SoD)**:
   - A Challenge Owner who approves a milestone is strictly prohibited from disbursing the corresponding payment request.
   - Payout processing is restricted exclusively to authorized financial roles (`DEPARTMENT_ADMIN`).
2. **Conflict of Interest Barrier**:
   - Evaluators must formally record a non-conflict confirmation before scoring any candidate application. If a conflict is flagged, scoring is immediately locked.
3. **Cryptographic Proof of Delivery**:
   - Approved milestones generate a unique tamper-evident verification seal combining milestone identity, evidence content, timestamp, and approver signature.
4. **Independent Validation Separation**:
   - The pilot validator is decoupled from the challenge owner and evaluation team to ensure impartial ground-truth verification of metrics.
5. **DPIIT Startup Exemption Engine**:
   - Automated flag triggers for recognized startups to waive traditional turnover and prior-experience barriers in accordance with public procurement guidelines.

---

## 💻 Tech Stack

### Frontend & Application Layer
- **Framework**: [Next.js 16](https://nextjs.org/) (App Router, Server Actions, Server Components, Route Handlers)
- **Runtime & UI**: [React 19](https://react.dev/), [TypeScript 5](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) with `@tailwindcss/postcss`
- **Iconography**: [Lucide React](https://lucide.dev/)
- **UI Components**: Custom atomic design system with glassmorphism, responsive sidebar layout, and semantic tokens.

### Backend & Persistence Layer
- **Database Engine**: [PostgreSQL 15+](https://www.postgresql.org/)
- **ORM**: [Prisma ORM 6.0](https://www.prisma.io/) (Declarative schema, relation modeling, migration management, and type-safe client)
- **Transactions**: Atomic `$transaction` blocks for state changes involving audit logging and multi-record creation.
- **Security & Passwords**: `bcryptjs` password hashing and cookie-based secure sessions.

### DevOps & Infrastructure
- **Containerization**: `docker-compose.yml` for zero-setup PostgreSQL service with persistent named volumes.
- **Database Seeding**: `tsx` executing `prisma/seed.ts` for automated multi-department and multi-role bootstrapping.

---

## 📂 Project Structure

```text
SIH2026/
├── .env                              # Environment configuration (DATABASE_URL)
├── docker-compose.yml                # Local PostgreSQL 15 alpine container definition
├── package.json                      # Scripts and package dependencies
├── tsconfig.json                     # TypeScript compilation configuration
├── next.config.ts                    # Next.js runtime configuration
├── prisma/
│   ├── schema.prisma                 # Domain data models, relations, and audit schemas
│   └── seed.ts                       # Database seeding script (Departments, Roles, Users)
└── src/
    ├── app/                          # Next.js App Router root
    │   ├── (dashboard)/              # Protected Dashboard Route Group
    │   │   ├── layout.tsx            # Dashboard shell & persona state hydration
    │   │   ├── dashboard/page.tsx    # Context-aware role-based home dashboard
    │   │   ├── studio/               # Challenge creation studio & approval queue
    │   │   │   ├── page.tsx          # Department challenge catalog & status filters
    │   │   │   ├── new/page.tsx      # Multi-step Challenge Wizard launcher
    │   │   │   └── [id]/review/      # Approver review & publication screen
    │   │   ├── discovery/            # Public challenge exploration for Startups
    │   │   │   ├── page.tsx          # Filterable challenge feed
    │   │   │   └── [id]/page.tsx     # Challenge details & Stage A apply trigger
    │   │   ├── applications/         # Stage A Application tracking & review
    │   │   │   ├── page.tsx          # Application inbox (Startup vs Gov view)
    │   │   │   └── [id]/             # Review, eligibility verdict, evaluator assignment
    │   │   │       ├── page.tsx      # Application dossier & management
    │   │   │       └── edit/page.tsx # Startup drafting & re-submission form
    │   │   ├── evaluations/          # Scoring & evaluation portal
    │   │   │   ├── page.tsx          # Assigned evaluations list
    │   │   │   └── [id]/page.tsx     # Conflict declaration & score sheet
    │   │   ├── pilots/               # Active Pilot Execution Workspaces
    │   │   │   ├── page.tsx          # Active pilots directory
    │   │   │   └── [id]/page.tsx     # Milestone tracking, evidence, payouts, & validation
    │   │   └── records/              # Verified Pilot Records & Knowledge Base
    │   │       ├── page.tsx          # Directory of completed & certified pilots
    │   │       └── [id]/page.tsx     # Performance audit & procurement route review
    │   ├── actions/                  # Type-Safe Next.js Server Actions
    │   │   ├── auth.ts               # Login, registration, session, and role switching
    │   │   ├── challenge.ts          # Challenge drafting, updating, and publication
    │   │   ├── application.ts        # Stage A submission, eligibility review, re-apply
    │   │   ├── evaluation.ts         # Conflict declaration, scoring, and pilot shortlisting
    │   │   └── pilot.ts              # Evidence upload, milestone approval, payments, validation
    │   ├── login/                    # Authentication page with persona credentials
    │   ├── register/                 # Startup registration portal
    │   ├── globals.css               # Global theme tokens, typography, and styling
    │   ├── layout.tsx                # Root HTML layout with Geist font integration
    │   └── page.tsx                  # Public landing page with split hero and bento features
    ├── components/                   # Reusable UI & Business Components
    │   ├── ChallengeWizard.tsx       # 8-Step stateful challenge creation wizard
    │   ├── Logo.tsx                  # Udyam Sandhi brand icon and typography
    │   ├── LogoutButton.tsx          # Client logout button with session invalidation
    │   ├── RoleSelect.tsx            # Dropdown selector for role assignment
    │   ├── dashboard/
    │   │   └── DashboardLayoutClient.tsx  # Collapsible sidebar, profile dropdown, header slot
    │   └── ui/                       # Base utility UI primitives
    └── lib/                          # Core Utilities & Singletons
        ├── auth.ts                   # Simulation & session extraction utilities
        ├── prisma.ts                 # PrismaClient singleton instance
        └── utils.ts                  # Classnames and utility helpers
```

---

## 👥 Personas & Pre-Seeded Roles

The platform comes pre-configured with realistic personas across leading municipal corporations and state innovation societies:

| Role Name | Demo Email | Typical Responsibilities |
| :--- | :--- | :--- |
| **Department Admin** | `admin@gov.in` | Department-wide oversight, evaluator assignment, financial payout processing. |
| **Challenge Owner** | `owner@gov.in` | Authors problem statement, reviews technical milestone submissions. |
| **Pilot Manager** | `pilot@gov.in` | Day-to-day oversight of active sandbox operations and deliverables. |
| **Procurement Officer** | `procurement@gov.in` | Evaluates verified records to determine procurement routes and scaling tenders. |
| **Startup** | `startup@example.com` | Applies to challenges, executes pilots, uploads milestone evidence, receives payments. |
| **Independent Validator** | Role assigned in UI | Conducts field evaluations, verifies target metrics, signs off on record creation. |

> **Default Seed Password**: For demo and evaluation convenience, pre-seeded accounts allow instant sign-in. You can also register a brand new startup directly from `/register`.

---

## 🚀 Getting Started Locally

### 1. Prerequisites
- [Node.js 20+](https://nodejs.org/)
- [Docker & Docker Compose](https://www.docker.com/) (or a local PostgreSQL instance)
- `npm` or `pnpm`

### 2. Environment Configuration
Create or verify `.env` in the project root:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/udyamsandhi?schema=public"
```

### 3. Start Database Container
```bash
docker compose up -d
```

### 4. Database Setup & Seeding
Push the Prisma schema to the database and populate seed data:
```bash
# Push the schema to PostgreSQL
npx prisma db push

# Seed the database with departments, roles, and test users
npx prisma db seed
```

### 5. Run Development Server
```bash
npm run dev
```

Visit **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🔄 Recommended Demo Flow for Evaluators

1. **Step 1: Explore Landing Page (`/`)**: Review the problem framing, live metrics showcase, and public portal overview.
2. **Step 2: Sign In as Challenge Owner (`owner@gov.in`)**:
   - Navigate to `/studio/new`.
   - Complete the **8-step wizard**: formulate an urban mobility or water monitoring problem statement, set evaluation weights (totaling 100%), define staged milestones, and submit.
3. **Step 3: Publish Challenge**:
   - Log in as **Department Admin / Approver** (`admin@gov.in`), review the submitted draft, confirm DPIIT exemptions, and click **Publish**.
4. **Step 4: Startup Discovery & Application**:
   - Log in as **Startup** (`startup@example.com`), browse `/discovery`, view the published challenge, and submit a **Stage A Application**.
5. **Step 5: Eligibility & Scoring**:
   - As **Department Admin**, mark the application as `ELIGIBLE` and assign an evaluator.
   - As Evaluator, confirm non-conflict and score the criteria at `/evaluations`.
   - As Approver, click **Shortlist for Pilot** (instantiates `/pilots/[id]` and inherits milestones).
6. **Step 6: Milestone Evidence & Payout Execution**:
   - As Startup, submit milestone evidence.
   - As Challenge Owner, review evidence and approve (seals generated).
   - As Department Admin, verify SoD enforcement and execute payment disbursal (`PAID`).
7. **Step 7: Validation & Procurement Transition**:
   - As Validator, log validation findings and certify baseline vs. actual metric achievement.
   - Access `/records/[id]` to review the generated **Verified Pilot Record** and sign off on direct procurement transition.
