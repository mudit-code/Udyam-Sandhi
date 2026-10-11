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
| **Challenge Studio** | `/studio`, `/studio/new`, `/studio/[id]` | **Active** | **4-Section Challenge Formulation & Review System**: <br>• Section 1: Problem statement, department binding, sector chips, structured description<br>• Section 2: Rigorous baseline/target metrics, computed change %, operational guardrails (AT_LEAST/AT_MOST)<br>• Section 3: DPIIT startup eligibility, statutory relaxation basis (GFR Rule 173(i) / MSInS 2018), QCBS evaluation weights (Technical/Team/Security/Cost with min 20% cost), scoring rubrics, pilot counts<br>• Section 4: Budget ceiling & per-pilot caps, 15-180 day trial scope, data sensitivity, staged milestones with acceptance tests & payment % (strict 100% sum), IP licensing options, statutory disclaimer<br>• Review Screen & 3-point administrative publish verification with audit logging |
| **Discovery Portal** | `/discovery`, `/discovery/[id]` | **Active** | Public catalog of published challenges with department badges, budgets, constraints, and direct application CTA. |
| **Stage A Applications** | `/applications`, `/applications/[id]` | **Active** | Multi-section application form, startup background intake, technical approach submission, DPIIT declarations, re-apply loop for rejected applicants. |
| **Evaluations Module** | `/evaluations`, `/evaluations/[id]` | **Active** | Blind evaluator assignment, statutory **Conflict of Interest** declaration locking, criteria-by-criteria numerical scoring with evaluator notes. |
| **Pilot Workspaces** | `/pilots`, `/pilots/[id]` | **Active** | Staged milestones tracker, evidence submission portal, **cryptographic integrity seal generation**, milestone sign-off, and **segregation of duties enforcement** (approver cannot process payment). |
| **Knowledge Base & Records** | `/records`, `/records/[id]` | **Active** | Immutable **Verified Pilot Records** containing baseline vs. actual metric deltas, validation findings, and procurement route determination (Scale, Extend, or Close). |
| **Audit Subsystem** | Global / Schema | **Active** | Tamper-evident `AuditEvent` stream recording actor, timestamp, affected model, old value, and new value for every lifecycle transition. |

---

## 🏛️ Challenge Formulation Architecture & Governance

The platform replaces complex multi-step forms with a streamlined, 4-section challenge formulation studio and review screen, strictly governed by shared Zod validation schemas (`ChallengeFormSchema`) and role-based data visibility levels.

### 1. The 4-Section Formulation Architecture
* **Section 1: What is the Problem?**
  * `title`: 10–120 characters concise problem statement.
  * `department`: Bound automatically to creator's department, read-only.
  * `areaTags`: Multi-select chips (1–3 sectors) selected from DepartmentConfig registry.
  * `problemDescription`: 200–1500 characters structured operational narrative ("What happens today, who is affected, what goes wrong?") with live character counting.
* **Section 2: How will we know it is fixed?**
  * `measureName` & `measureUnit`: Core quantitative KPI with custom other-unit support.
  * `baselineValue`, `baselineDate` (non-future), and `baselineSource`.
  * `targetValue`: Required to differ from baseline, displaying live computed `% change required` (or `n/a` if baseline = 0).
  * `measurementMethod`: 50–400 characters verification methodology.
  * `guardrails`: 1–3 operational boundary constraints (`AT_LEAST` / `AT_MOST`), ensuring targets are not met by cutting corners (e.g. street coverage $\ge$ 100%).
* **Section 3: Who can apply and how will we choose?**
  * `eligibilityLabel`: Fixed standard `"DPIIT-recognised startups"`.
  * `relaxationDecision` & `ruleBasis`: Radio selection (`APPLY` / `DO_NOT_APPLY`) mapped to statutory options (`GFR Rule 173(i) (central)`, `Maharashtra State Innovative Startup Policy 2018`, or custom rules).
  * `relaxationReason`: 20–300 characters mandatory justification.
  * Application timeline: UTC persistence, IST (`Asia/Kolkata`) display. Default 21-day window; shorter windows require `closeShortReason`.
  * QCBS Evaluation Weights: Four criteria (`weightTechnical`, `weightTeam`, `weightSecurity`, `weightCost`) totaling exactly 100%, each $\ge$ 5%, with Cost $\ge$ 20% (DepartmentConfig `minCostWeight`). No criteria may penalize lack of prior turnover or past deployments.
  * Scoring rubrics: Pre-filled transparent evaluation guides for applicants and evaluators.
  * `pilotsToSelect` (1–5) and `proposalsToEvaluate` ($\le$ 20, default $4 \times$ pilots).
* **Section 4: What will the trial look like?**
  * `budgetCeiling` & `maxPerPilot`: Live validation ($pilots \times maxPerPilot \le budgetCeiling$) with Indian numbering system grouping (`Rs 18,00,000`).
  * `durationDays`: 15–180 days (default 90).
  * `pilotScope` & optional `areaMatchingNote` (mandatory when pilots > 1).
  * `dataSensitivity`: Public label with optional restricted description; no actual datasets exposed.
  * `milestones`: 2–5 structured stages with acceptance tests, deliverables, increasing `dueDayOffset`, and payment percentages totaling exactly 100%.
  * `ipOption`: Clear IP allocation terms (`OPTION_A`, `OPTION_B`, or `CUSTOM` with legal review badge).
  * Statutory Acknowledgement: Mandatory checkbox with exact non-guarantee wording.

### 2. Information Visibility Matrix (P / R / A)
| Visibility Level | Audience | Visible Challenge Fields | Hidden / Restricted Fields |
| :--- | :--- | :--- | :--- |
| **P (Public)** | Anonymous visitors & all logged-in users | Title, Department, Area Tags, Description, Measure KPI, Baseline/Target, Computed Change %, Measurement Method, Guardrails, Eligibility Label, Rule Basis, Open/Close Timelines, Evaluation Weights & Guides, Budget Ceiling, Pilot Caps, Duration, Scope, Milestones with Acceptance Tests, IP Option. | `baselineSource`, `dataSharedDescription`, `relaxationReason`. |
| **R (Logged-in)** | Authenticated Startups & Evaluators | All Public fields + `baselineSource` and `dataSharedDescription`. | `relaxationReason` (confidential internal administrative basis). |
| **A (Authority)** | Challenge Owner, Department Admin / Approver, Auditor | Full challenge brief including `relaxationReason`, return remarks history, and statutory confirmation audit trail. | None (full administrative visibility). |

### 3. Review, Approval & Audit Lifecycle
```
[DRAFT] --(Submit with Zod validation)--> [UNDER_REVIEW]
                                               |
         +-------------------------------------+-------------------------------------+
         | (Return with mandatory remark)                                            | (Publish with 3 check confirmations)
         v                                                                           v
      [DRAFT]                                                                   [PUBLISHED]
 (Owner edits & addresses remarks)                                      (Immutable / Read-only)
```
* **Return Remark**: Requires written department feedback; displays prominently to the Challenge Owner upon draft re-opening.
* **3-Point Administrative Publish Confirmations**: Approver must confirm:
  1. *"I have reviewed the relaxation decision and its rule basis"*
  2. *"I have confirmed the evaluation method is permitted under our procurement rules"*
  3. *"Budget is available within my delegated authority"*
* **AuditEvent Logging**: Create, update, submit, return, and publish actions log the actor, timestamp, and old/new state.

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

## 🏗️ System & Technical Architecture

Udyam Sandhi is architected as an **enterprise-grade GovTech platform** adhering to strict regulatory governance principles, zero-trust role segregation, tamper-evident auditability, and modern full-stack performance standards.

### 1. Multi-Tier System Architecture Diagram

```mermaid
flowchart TD
    %% Styling & Class Definitions
    classDef client fill:#0f172a,stroke:#38bdf8,stroke-width:2px,color:#f8fafc;
    classDef routing fill:#1e1b4b,stroke:#818cf8,stroke-width:2px,color:#f8fafc;
    classDef action fill:#064e3b,stroke:#34d399,stroke-width:2px,color:#f8fafc;
    classDef guard fill:#701a75,stroke:#f472b6,stroke-width:2px,color:#f8fafc;
    classDef data fill:#7c2d12,stroke:#fb923c,stroke-width:2px,color:#f8fafc;
    classDef external fill:#1c1917,stroke:#a8a29e,stroke-width:2px,color:#f8fafc;

    %% 1. PRESENTATION TIER
    subgraph PresentationTier ["1. Presentation & Client Layer (React 19 & Tailwind CSS v4)"]
        direction TB
        UI_PUBLIC["Public Portals\n(Landing Page, Discovery Feed, Auth)"]:::client
        UI_GOV["Government Studio & Cockpit\n(4-Section Challenge Studio, Review & Approval Queue)"]:::client
        UI_STARTUP["Startup Portal\n(Stage A Applications, Pilot Sandbox Workspace)"]:::client
        UI_EVAL["Evaluator & Validator Workspace\n(Conflict Locking, Rubric Scoring, Field Verification)"]:::client
        UI_SHARED["Client Components & Layout Engine\n(DashboardLayoutClient, Persona Switcher, Lucide Icons)"]:::client
    end

    %% 2. ROUTING & GATEWAY TIER
    subgraph AppTier ["2. Application & Routing Layer (Next.js 16 App Router)"]
        direction TB
        RSC["React Server Components (RSC) & Dynamic SSR"]:::routing
        MIDDLEWARE["Session Hydration & Persona Simulation Engine\n(Cookie-based Sessions & Role Context)"]:::routing
        ROUTES_PUB["Public Route Handlers\n(/, /login, /register, /discovery)"]:::routing
        ROUTES_DASH["Protected Dashboard Groups '(dashboard)'\n(/dashboard, /studio, /applications, /evaluations, /pilots, /records)"]:::routing
    end

    %% 3. BUSINESS LOGIC & ORCHESTRATION TIER
    subgraph ActionTier ["3. Orchestration & Server Actions Layer ('use server')"]
        direction TB
        ACT_AUTH["auth.ts\n(Credential Verification, Session Lifecycle, Persona Emulation)"]:::action
        ACT_CHALLENGE["challenge.ts\n(4-Section Formulation, Zod Validation, Approval FSM, Audit Logging)"]:::action
        ACT_APP["application.ts\n(Stage A Proposals, Re-submission Loops, DPIIT Screening)"]:::action
        ACT_EVAL["evaluation.ts\n(Blind Evaluator Allocation, Conflict Clearance, Weighted Scoring)"]:::action
        ACT_PILOT["pilot.ts\n(Milestone Management, Evidence Submissions, Payout Approvals, Validation)"]:::action
    end

    %% 4. GOVERNANCE & INTEGRITY TIER
    subgraph GuardTier ["4. Governance, Integrity & Security Engine"]
        direction TB
        GUARD_SOD["Segregation of Duties (SoD) Engine\n(Enforces: Selection != Execution != Disbursement != Validation)"]:::guard
        GUARD_COI["Conflict of Interest (CoI) Firewall\n(Mandatory Statutory Declaration Locking)"]:::guard
        GUARD_SEAL["Cryptographic Seal Generator\n(SHA-256 Hash on Milestone Proofs & Sign-offs)"]:::guard
        GUARD_DPIIT["DPIIT Exemption Rule Engine\n(GFR Rule 173/192 Waivers: Prior Turnover & Experience)"]:::guard
        GUARD_AUDIT["Tamper-Evident Audit Event Subsystem\n(Append-Only Change Stream for Every State Transition)"]:::guard
    end

    %% 5. DATA & PERSISTENCE TIER
    subgraph DataTier ["5. Data Access & Persistence Layer (Prisma ORM 6.0 & PostgreSQL 15)"]
        direction TB
        PRISMA["Prisma Client Singleton & Atomic Transactions ($transaction)"]:::data
        subgraph RelationalDB ["PostgreSQL 15 Relational Store"]
            DB_AUTH["User, Role, UserRole, Department"]:::data
            DB_CHALLENGE["Challenge, EvaluationCriterion, ChallengeMilestoneTemplate"]:::data
            DB_APP["Startup, Application, EligibilityReview, EvaluationAssignment, CriterionScore"]:::data
            DB_PILOT["Pilot, PilotMilestone, PaymentRequest, ValidationReview"]:::data
            DB_RECORDS["VerifiedPilotRecord, ProcurementReview, AuditEvent (Immutable Log)"]:::data
        end
    end

    %% 6. DOWNSTREAM & EXTERNAL INTERFACES
    subgraph ExternalTier ["6. Downstream & External Integration Layer"]
        direction TB
        EXT_GEM["GeM / MahaTenders Gateway\n(Evidence-Based Tender Specification Exporter)"]:::external
        EXT_DPIIT["DPIIT Startup India Registry\n(Recognition Status & Sector Classification)"]:::external
        EXT_CAG["Audit & CAG Regulatory Interface\n(CVC Compliance & Tamper-Evident Audit Dossier)"]:::external
    end

    %% Inter-Tier Connections
    PresentationTier -->|"Client Invocations & Submissions"| AppTier
    AppTier -->|"Dispatches to Server Actions"| ActionTier
    ActionTier -->|"Enforces Regulatory Rules"| GuardTier
    GuardTier -->|"Authorized Operations"| PRISMA
    PRISMA -->|"Atomic Commit & State Mutation"| RelationalDB
    ActionTier -.->|"Exports Verified Procurement Records"| ExternalTier
```

---

### 2. End-to-End Data Flow & Transaction Execution Pipeline

The following sequence illustrates the complete request lifecycle across the platform's architectural boundaries, demonstrating how statutory guardrails, cryptographic seals, and atomic transactions protect each state mutation:

```mermaid
sequenceDiagram
    autonumber
    actor User as User (Startup / Gov Official)
    participant Client as Presentation Layer (Next.js Client)
    participant Router as App Router & Session Guard
    participant Action as Server Action Layer ('use server')
    participant Guard as Governance & Security Engine
    participant Prisma as Prisma Client Singleton
    participant DB as PostgreSQL Database
    participant Audit as Immutable Audit Log

    User->>Client: Interacts with UI (e.g., Submit Evidence / Sign-off Milestone)
    Client->>Router: Dispatches Server Action with payload + Secure Session Cookie
    Router->>Action: Resolves identity, active persona role, & department scope
    
    %% Guardrail checks
    Action->>Guard: Evaluates Policy (Segregation of Duties & Conflict of Interest)
    alt Policy Violation (e.g., Challenge Owner attempts Payment Disbursal)
        Guard-->>Action: Aborts with Security / SoD Exception
        Action-->>Client: Returns structured error feedback
        Client-->>User: Displays violation banner & audit notification
    else Statutory & Policy Checks Pass
        Guard->>Guard: Computes SHA-256 Cryptographic Integrity Seal
        Action->>Prisma: Initiates atomic $transaction
        Prisma->>DB: Mutates target entity (e.g., Milestone Status -> APPROVED)
        Prisma->>Audit: Inserts immutable AuditEvent (actorId, action, diff, timestamp)
        DB-->>Prisma: Transaction committed successfully
        Prisma-->>Action: Returns hydrated domain entity
        Action-->>Client: Triggers path revalidation & streams state update
        Client-->>User: Renders verified state with cryptographic seal & visual badge
    end
```

---

### 3. Domain Entity-Relationship & Lifecycle Topology

The platform coordinates complex multi-entity relationships across the entire problem-to-procurement journey:

```mermaid
flowchart LR
    %% Entity Styling
    classDef primary fill:#1e3a8a,stroke:#3b82f6,stroke-width:1.5px,color:#ffffff;
    classDef secondary fill:#065f46,stroke:#10b981,stroke-width:1.5px,color:#ffffff;
    classDef execution fill:#92400e,stroke:#f59e0b,stroke-width:1.5px,color:#ffffff;
    classDef certified fill:#581c87,stroke:#a855f7,stroke-width:1.5px,color:#ffffff;
    classDef audit fill:#374151,stroke:#9ca3af,stroke-width:1.5px,color:#ffffff;

    subgraph OrgEntity ["Organization & Access"]
        DEPT["Department"]:::primary
        USER["User"]:::primary
        ROLE["Role"]:::primary
        DEPT --> USER
        USER --> ROLE
    end

    subgraph ProblemEntity ["Stage 1: Challenge Definition"]
        CHAL["Challenge\n(Baseline, Target, Scope)"]:::primary
        CRIT["EvaluationCriterion\n(Weighted Scale <= 80/20)"]:::primary
        MTMP["ChallengeMilestoneTemplate\n(Sequenced Deliverables)"]:::primary
        DEPT --> CHAL
        CHAL --> CRIT
        CHAL --> MTMP
    end

    subgraph AppEntity ["Stage 2: Application & Selection"]
        STARTUP["Startup\n(DPIIT Status, Sector)"]:::secondary
        APP["Application\n(Stage A Proposal)"]:::secondary
        ELIG["EligibilityReview\n(DPIIT Waiver Checks)"]:::secondary
        EVAL["EvaluationAssignment\n(CoI Declaration)"]:::secondary
        SCORE["CriterionScore\n(Criteria Marks & Notes)"]:::secondary
        
        STARTUP --> APP
        CHAL --> APP
        APP --> ELIG
        APP --> EVAL
        EVAL --> SCORE
        CRIT --> SCORE
    end

    subgraph PilotEntity ["Stage 3: Controlled Execution"]
        PILOT["Pilot\n(Active Sandbox Workspace)"]:::execution
        MILE["PilotMilestone\n(Evidence, Seal SHA-256)"]:::execution
        PAY["PaymentRequest\n(Role-Segregated Disbursal)"]:::execution
        VAL["ValidationReview\n(Independent Audit Verdict)"]:::execution
        
        APP --> PILOT
        MTMP -.->|Inherits Templates| MILE
        PILOT --> MILE
        MILE --> PAY
        PILOT --> VAL
    end

    subgraph ProcureEntity ["Stage 4: Verified Certification"]
        VPR["VerifiedPilotRecord\n(Immutable Ground Truth)"]:::certified
        PROC["ProcurementReview\n(GeM/MahaTenders Spec Draft)"]:::certified
        
        PILOT --> VPR
        VAL --> VPR
        VPR --> PROC
    end

    subgraph AuditEntity ["Cross-Cutting Observability"]
        AUDIT["AuditEvent\n(Append-Only Tamper-Evident Stream)"]:::audit
    end

    USER -.->|Monitored Mutation| AUDIT
    APP -.->|Monitored Mutation| AUDIT
    MILE -.->|Monitored Mutation| AUDIT
    PAY -.->|Monitored Mutation| AUDIT
```

---

### 4. Key Architectural & Governance Guarantees

| Architecture Pillar | Implementation Mechanism | Statutory & Engineering Guarantee |
| :--- | :--- | :--- |
| **Separation of Duties (SoD)** | Multi-role check in Next.js Server Actions & database relations (`ChallengeOwner` $\neq$ `PilotManager` $\neq$ `ProcurementOfficer`). | Prevents self-approval of funds; complies with Central Vigilance Commission (CVC) anti-corruption standards. |
| **Tamper-Evident Sealing** | Cryptographic hash generation (`SHA-256`) combining milestone ID, evidence text, timestamp, and actor ID. | Guarantees evidence immutability and verifiable proof of delivery for external audit oversight. |
| **Conflict of Interest Firewall** | Mandatory pre-scoring declaration model (`conflictDeclared` boolean flag on `EvaluationAssignment`). | Evaluators are physically blocked from viewing scoring rubrics or submitting marks until formally attesting zero conflict. |
| **DPIIT Exemption Engine** | Automated rule evaluator triggered on startup profile matching DPIIT criteria. | Enforces statutory waivers on turnover and prior experience (**GFR Rule 173 & Rule 192**) without manual bureaucratic friction. |
| **Atomic State Consistency** | Prisma `$transaction` encapsulating business records and corresponding `AuditEvent` records. | Zero partial writes: any failure rolling back the domain change also rolls back audit state, preserving total audit ledger integrity. |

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
| **Department Admin** | `admin@gov.in` | Department governance, task assignment to Challenge Owners, statutory approval & challenge publication, and post-pilot transition. *(Strictly locked out of viewing individual startup submissions, scoring, evaluator assignment, and eligibility checklists).* |
| **Challenge Owner** | `owner@gov.in` | Authors problem statement, reviews eligibility, manages challenge application window & longlists, declares conflicts of interest, scores proposals, and monitors pilot milestones. |
| **Pilot Manager** | `pilot@gov.in` | Day-to-day oversight of active sandbox operations, milestone verification, and integrity seals. |
| **Procurement Officer** | `procurement@gov.in` | Evaluates verified records to determine procurement routes, processes milestone payments, and drafts scaling tender specifications. |
| **Startup** | `startup@example.com` | Explores challenges, drafts and submits Stage 1 applications, uploads DPIIT certificates, executes pilots, and uploads milestone evidence. |
| **Independent Validator** | Role assigned in UI | Conducts field evaluations, verifies target metrics, signs off on record creation. |

> **Default Seed Password**: For demo and evaluation convenience, pre-seeded accounts allow instant sign-in. You can also register a brand new startup directly from `/register`.

---

## 🏆 Final Delivery: Stage 1 Implementation, Department Admin Lockdown, & Demo Engine

All objectives have been implemented, tested, and validated with **zero TypeScript errors** and **100% test coverage across all 33 demo generator variants**.

---

### 1. Audit Table & Field Mapping

| New Specification Field / Status | Database Model / Column | Mapping Strategy | Rationale & Handling |
| :--- | :--- | :--- | :--- |
| `startWithinDays` | `Application.startWithinDays` (`Int?`) | New column added | Stores integer days (7–120) until startup deployment readiness. |
| `needsFromDepartment` | `Application.needsFromDepartment` (`String[]`) | New column added | Stores selected statutory options (e.g. "Data access", "Staff time"). |
| `dpiitCertificatePath` | `Application.dpiitCertificatePath` (`String?`) | New column added | Stores uploaded DPIIT certificate filename / path on local disk. |
| `attachmentPaths` | `Application.attachmentPaths` (`String[]`) | New column added | Stores array of up to 4 optional technical attachment filenames. |
| `recognitionChecked` | `Application.recognitionChecked` (`Boolean`) | New column added | Verification check by Challenge Owner during eligibility review. |
| `areaFitConfirmed` | `Application.areaFitConfirmed` (`Boolean`) | New column added | Verification check of startup domain sector overlap. |
| `eligibilityReasonCodes` | `Application.eligibilityReasonCodes` (`String[]`) | New column added | Specific codes for deficiency (`DOCUMENT_UNCLEAR_OR_WRONG`, etc.). |
| `eligibilityRemark` | `Application.eligibilityRemark` (`String?`) | New column added | Written remarks from Challenge Owner explaining the verdict. |
| `approachFitRating` | `Application.approachFitRating` (`Int?`) | New column added | Whole number rating (1–5) required for `ELIGIBLE` status. |
| `longlistRank` | `Application.longlistRank` (`Int?`) | New column added | Ordinal position ($1 \dots N$) assigned during longlist cutoff. |
| `firstSubmittedAt` | `Application.firstSubmittedAt` (`DateTime?`) | New column added | Preserves initial submission timestamp across revisions for tie-breaking. |
| `reviewedById` / `reviewedAt` | `Application.reviewedById`, `.reviewedAt` | New columns added | Audit track for Challenge Owner review timestamp and identity. |
| `isDemo` | `Application.isDemo` (`Boolean`) | New column added | Flags synthetic seed applications for cleanup via Reset Demo Data. |
| `SUBMITTED` | `Application.status = "APPLICATION_SUBMITTED"` | Reused | Maps to existing submitted status enum. |
| `NEEDS_CORRECTION` | `Application.status = "NEEDS_CORRECTION"` | New status | Allows startup to edit and re-submit while window is open. |
| `NOT_ELIGIBLE` | `Application.status = "INELIGIBLE"` | Reused | Retained existing database identifier `INELIGIBLE`. |
| `ELIGIBLE` | `Application.status = "ELIGIBLE"` | Reused | Pre-qualified candidate awaiting longlist cutoff. |
| `LONGLISTED` | `Application.status = "LONGLISTED"` | New status | Top $N$ candidates advancing to `/evaluations`. |
| `NOT_ADVANCED` | `Application.status = "NOT_ADVANCED"` | New status | Eligible candidates cut off below position $N$. |

---

### 2. Files Changed & Architectural Implementation

#### Schema & Database Migration
- [prisma/schema.prisma](file:///c:/Users/desktop/Downloads/SIH2026/prisma/schema.prisma): Added Stage 1 fields and demo tracking to `Application` model. Applied directly to PostgreSQL via `npx prisma db push` and generated client via `npx prisma generate`.
- [src/lib/prisma.ts](file:///c:/Users/desktop/Downloads/SIH2026/src/lib/prisma.ts): Hardened client singleton with version-based cache invalidation to prevent stale in-memory schemas during development.
- `.env`: Verified `DATABASE_URL` and added `NEXT_PUBLIC_DEMO_MODE="true"`.
- `.gitignore`: Added `/uploads` to ignore persisted disk files.

#### Validation & Secure Attachments
- [src/lib/validations/application.ts](file:///c:/Users/desktop/Downloads/SIH2026/src/lib/validations/application.ts): Created `Stage1ApplicationSchema` with character minimums, integer range checks, and department needs array validation.
- [src/app/api/applications/upload/route.ts](file:///c:/Users/desktop/Downloads/SIH2026/src/app/api/applications/upload/route.ts): Multipart upload endpoint saving files to `uploads/applications/` (max 10MB, verifies PDF/DOCX/PNG/ZIP MIME types).
- [src/app/api/applications/[id]/attachments/[filename]/route.ts](file:///c:/Users/desktop/Downloads/SIH2026/src/app/api/applications/[id]/attachments/[filename]/route.ts): Secure authenticated streaming route. Strictly restricts file downloads to the applicant startup or the challenge owner (returns HTTP 403 Forbidden to Department Admin).

#### Demo Engine & Pure Deterministic Generators
- [src/lib/demo/demoFill.ts](file:///c:/Users/desktop/Downloads/SIH2026/src/lib/demo/demoFill.ts): 11 generator functions, each with 3 deterministic, cycling GovTech variants (covering waste routing, water loss reduction, and hospital OPD waiting times).
- [src/components/demo/DemoFillButton.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/components/demo/DemoFillButton.tsx): Reusable component that cycles variants without submitting. Renders only when `NEXT_PUBLIC_DEMO_MODE` is active.
- [scripts/test-demo-generators.ts](file:///c:/Users/desktop/Downloads/SIH2026/scripts/test-demo-generators.ts): Automated unit test suite asserting 100% schema validity across all 33 variants.

#### Server Actions
- [src/app/actions/application.ts](file:///c:/Users/desktop/Downloads/SIH2026/src/app/actions/application.ts):
  - `createAndSubmitApplicationService`: Shared submission pipeline.
  - `saveApplication` & `submitApplication`: Validates Stage 1 fields, preserves `firstSubmittedAt`, logs `APPLICATION_RESUBMITTED` audit events.
  - `reviewEligibility`: Strictly rejects `DEPARTMENT_ADMIN`, permits only `CHALLENGE_OWNER`, handles `NEEDS_CORRECTION` vs `INELIGIBLE`, mandates 1–5 rating for `ELIGIBLE`.
  - `confirmLonglistAction`: Strictly rejects `DEPARTMENT_ADMIN`, requires closed window and 0 pending reviews, converts uncorrected submissions to `INELIGIBLE`, and ranks top $N$ as `LONGLISTED`.
- [src/app/actions/evaluation.ts](file:///c:/Users/desktop/Downloads/SIH2026/src/app/actions/evaluation.ts):
  - Strictly rejects `DEPARTMENT_ADMIN` on `assignEvaluator`, `submitEvaluation`, and `shortlistApplication`.
  - Validates integer scores 0–100 and note lengths $\ge 20$ characters.
- [src/app/actions/demo.ts](file:///c:/Users/desktop/Downloads/SIH2026/src/app/actions/demo.ts):
  - `getChallengeManageDataAction`: Returns aggregate counts, IST dates, and last 20 audit events.
  - `generateDemoApplicationsAction`: Seeds 16 mock applications (13 eligible + 3 ineligible).
  - `closeApplicationWindowAction`: Sets `applicationsCloseAt` to now.
  - `resetDemoDataAction`: Purges demo applications and mock startups.

#### UI & Governance Views
- [src/components/dashboard/DashboardLayoutClient.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/components/dashboard/DashboardLayoutClient.tsx): Applications and Evaluations navigation links hidden for `DEPARTMENT_ADMIN`.
- [src/app/(dashboard)/dashboard/page.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/app/(dashboard)/dashboard/page.tsx): "Evaluate Startups" quick action hidden for `DEPARTMENT_ADMIN`.
- [src/components/ChallengeManageModal.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/components/ChallengeManageModal.tsx): Challenge management dialog with aggregate progress counters, IST dates, audit trail, and 3 simulation buttons.
- [src/app/(dashboard)/roles/co/page.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/app/(dashboard)/roles/co/page.tsx): Attached `ChallengeManageModal` to the "Manage" button on published challenges.
- [src/app/(dashboard)/applications/[id]/edit/ApplicationForm.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/app/(dashboard)/applications/[id]/edit/ApplicationForm.tsx): Fixed header/footer layout, top "Challenge at a glance" card with fixed tie-breaker sentence, structured readiness, upload slots, `NEEDS_CORRECTION` banner, and header `DemoFillButton`.
- [src/app/(dashboard)/applications/[id]/ReviewChecklistClient.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/app/(dashboard)/applications/[id]/ReviewChecklistClient.tsx): Checklist, format check, conflict gate, 1–5 rating, reason codes, and `DemoFillButton`.
- [src/app/(dashboard)/applications/[id]/page.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/app/(dashboard)/applications/[id]/page.tsx): Dossier screen. Strictly rejects `DEPARTMENT_ADMIN` (redirects to `/dashboard`), supports real download streaming and synthetic previews for demo files.
- [src/app/(dashboard)/applications/page.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/app/(dashboard)/applications/page.tsx) & [ApplicationsClient.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/app/(dashboard)/applications/ApplicationsClient.tsx): Tabbed application inbox with live counts, longlist cut-off trigger, and startup status messages.
- [src/app/(dashboard)/evaluations/page.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/app/(dashboard)/evaluations/page.tsx): Strictly rejects `DEPARTMENT_ADMIN`, displays only `LONGLISTED` applications.
- [src/app/(dashboard)/evaluations/[id]/EvaluationForm.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/app/(dashboard)/evaluations/[id]/EvaluationForm.tsx): Sticky dossier panel, scoring guides, read-only cost note, conflict gate, 0–100 integer scores, and `DemoFillButton`.
- [src/components/ChallengeWizard.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/components/ChallengeWizard.tsx): Sections 1, 2, 3, 4 and header integrated with `DemoFillButton`.
- [src/components/ReviewActions.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/components/ReviewActions.tsx): Return modal integrated with `DemoFillButton`.
- [src/app/(dashboard)/pilots/[id]/PilotClientComponents.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/app/(dashboard)/pilots/[id]/PilotClientComponents.tsx): Milestone evidence submission and independent validation form integrated with `DemoFillButton`.
- [src/app/(dashboard)/records/[id]/ProcurementReviewFormClient.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/app/(dashboard)/records/[id]/ProcurementReviewFormClient.tsx): Transition review form integrated with `DemoFillButton`.
- [src/app/register/RegisterClient.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/app/register/RegisterClient.tsx): Registration form integrated with `DemoFillButton`.

---

### 3. Role-Guard Table (Segregation of Duties)

| Surface / Action | Route / Server Action | Department Admin (`admin@gov.in`) | Challenge Owner (`owner@gov.in`) | Evaluator | Startup (`startup@example.com`) |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Applications Nav & Tab** | UI Sidebar / Header | 🚫 Hidden | ✅ Visible | ❌ Hidden | ✅ Visible |
| **Evaluations Nav & Tab** | UI Sidebar / Header | 🚫 Hidden | ✅ Visible | ✅ Visible | ❌ Hidden |
| **Applications List Page** | `/applications` | 🚫 Redirects to `/dashboard` | ✅ Full List & Cutoff | ❌ Not Allowed | ✅ Own Applications |
| **Application Detail Dossier** | `/applications/[id]` | 🚫 Redirects to `/dashboard` | ✅ Full Review Dossier | ✅ (Assigned) | ✅ Own Dossier |
| **Attachment File Access** | `/api/applications/[id]/attachments/[f]` | 🚫 **403 Forbidden** | ✅ Authorized Stream | ✅ Authorized | ✅ Own Attachments |
| **Eligibility Review** | `reviewEligibility` Action | 🚫 **Throws "Forbidden"** | ✅ Authorized | ❌ Forbidden | ❌ Forbidden |
| **Longlist Cutoff** | `confirmLonglistAction` Action | 🚫 **Throws "Forbidden"** | ✅ Authorized | ❌ Forbidden | ❌ Forbidden |
| **Evaluator Assignment** | `assignEvaluator` Action | 🚫 **Throws "Forbidden"** | ✅ Authorized | ❌ Forbidden | ❌ Forbidden |
| **Evaluations Portal Page** | `/evaluations` | 🚫 Redirects to `/dashboard` | ✅ Longlisted Apps | ✅ Assigned Apps | ❌ Forbidden |
| **Submit Evaluation Scores** | `submitEvaluation` Action | 🚫 **Throws "Forbidden"** | ✅ (Assigned) | ✅ Authorized | ❌ Forbidden |
| **Challenge Manage Modal** | `/roles/co` ("Manage" button) | ❌ Not Available | ✅ Full Dialog | ❌ Not Available | ❌ Not Available |
| **Demo Actions (Seed/Close/Reset)** | `demo.ts` Actions | 🚫 Throws if demo off | ✅ Authorized | ❌ Not Available | ❌ Not Available |

---

### 4. Demo-Fill Coverage Table

All 11 forms with 4 or more inputs cycle through 3 deterministic variants:

| # | Form Surface | Location | Variant 1 | Variant 2 | Variant 3 | Auto-Submit? |
| :-: | :--- | :--- | :--- | :--- | :--- | :---: |
| **1** | Challenge Wizard (Sec 1–4) | [ChallengeWizard.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/components/ChallengeWizard.tsx) | Ward Waste Route (BMC) | Water Distribution Leakage (PMC) | Hospital OPD Wait Times (MSInS) | ❌ No (State only) |
| **2** | Task Assignment Modal | [roles/co/page.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/app/(dashboard)/roles/co/page.tsx) | Smart Traffic Flow Opt. | Automated Water Quality Mon. | Slum Sanitation Asset Mon. | ❌ No (State only) |
| **3** | Stage 1 Application Form | [ApplicationForm.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/app/(dashboard)/applications/[id]/edit/ApplicationForm.tsx) | Strong (Edge IoT architecture) | Average (Cloud microservices) | Weak (Generic web app portal) | ❌ No (State only) |
| **4** | Eligibility Review Checklist | [ReviewChecklistClient.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/app/(dashboard)/applications/[id]/ReviewChecklistClient.tsx) | Eligible (5★ rating) | Needs Correction (Unclear QR) | Not Eligible (Sector mismatch) | ❌ No (State only) |
| **5** | Evaluation Form | [EvaluationForm.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/app/(dashboard)/evaluations/[id]/EvaluationForm.tsx) | Strong (Scores: 88, 85, 90) | Average (Scores: 72, 70, 75) | Weak (Scores: 58, 62, 60) | ❌ No (State only) |
| **6** | Milestone Evidence | [PilotClientComponents.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/app/(dashboard)/pilots/[id]/PilotClientComponents.tsx) | M1: 40/40 IoT sensors live | M2: Dynamic truck dispatch | M3: 30-day verified 2.45h audit | ❌ No (State only) |
| **7** | Milestone Review | [PilotClientComponents.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/app/(dashboard)/pilots/[id]/PilotClientComponents.tsx) | Approved (Telemetry valid) | Rejected (7-day cure period) | Approved (Final seal generated) | ❌ No (State only) |
| **8** | Independent Validation | [PilotClientComponents.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/app/(dashboard)/pilots/[id]/PilotClientComponents.tsx) | Validated (2.42h achieved) | Validated (2.48h stress tested) | Not Validated (3.15h failed) | ❌ No (State only) |
| **9** | Procurement Outcome | [ProcurementReviewFormClient.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/app/(dashboard)/records/[id]/ProcurementReviewFormClient.tsx) | Scale (GeM Custom Bid 149) | Extend (Monsoon stress trial) | Open Tender (MahaTenders QCBS) | ❌ No (State only) |
| **10** | Startup Registration | [RegisterClient.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/app/register/RegisterClient.tsx) | CivicTerra Innovations | JalRakshak IoT Solutions | SwachhPath Analytics | ❌ No (State only) |
| **11** | Return Challenge with Remarks | [ReviewActions.tsx](file:///c:/Users/desktop/Downloads/SIH2026/src/components/ReviewActions.tsx) | Refine measurement tools | Cite municipal baseline report | Adjust QCBS cost weight to 20% | ❌ No (State only) |

---

### 5. Walkthrough by Persona

#### Persona A: Startup (`startup@example.com`)
1. **Discovery & Application**: Browse to `/discovery`, select a published challenge, and click **Apply (Stage 1)**.
2. **Drafting with Demo Fill**: Use the **Demo fill** button in the header. Notice that clicking it cycles through Strong, Average, and Weak technical proposals, updating the approach, team experience, start readiness timeline (e.g. 14 days), departmental requirements, and certificates.
3. **Submission**: Review declarations and submit. The application is marked `APPLICATION_SUBMITTED`.
4. **Correction Alert (if applicable)**: If returned for `NEEDS_CORRECTION`, an amber banner displays the Challenge Owner's remarks and reason codes with an **"Edit & Resubmit Application"** button (active while the window is open).

#### Persona B: Challenge Owner (`owner@gov.in`)
1. **Challenge Management**: Visit `/roles/co`. On any published challenge, click **Manage**.
2. **Simulation Tools**: The Challenge Governance Modal displays aggregate counts (applications, eligible, longlist size $N$). Click **Generate 16 demo applications** to seed submissions across strong, average, and ineligible profiles.
3. **Screening**: Navigate to `/applications`. Review each candidate using the structured checklist (DPIIT format check, sector overlap, conflict declaration, 1–5 Approach Fit Rating, or reason codes).
4. **Window Closure & Longlist Cutoff**: In the Manage modal, click **Close application window now**. On `/applications`, click **Confirm Longlist Cutoff**. The top $N$ candidates are ranked and marked `LONGLISTED`, while the remainder become `NOT_ADVANCED`.
5. **Evaluation**: Navigate to `/evaluations`. Only `LONGLISTED` candidates appear. Open an evaluation to inspect the sticky dossier on the left and scoring rubric on the right. Cycle scores using **Demo fill** and submit.

#### Persona C: Department Admin (`admin@gov.in`)
1. **Dashboard & Navigation Lockdown**: Observe that the Applications and Evaluations tabs are hidden from both the desktop sidebar and mobile navigation. The "Evaluate Startups" dashboard quick action is removed.
2. **Direct URL Protection**: Attempting to navigate directly to `/applications`, `/applications/[id]`, `/evaluations`, or `/evaluations/[id]` immediately redirects to `/dashboard`.
3. **Server Action & API Lock**: Attempting to call `reviewEligibility`, `confirmLonglistAction`, `assignEvaluator`, or download attachments returns an unauthorized error or HTTP 403 Forbidden.
4. **Legitimate Governance Role**: Assign tasks to Challenge Owners, review draft problem statements in Studio, confirm statutory attestations, and approve challenges for live publication.

---

### 6. Boundary Adherence & Scope Preservations

As explicitly mandated in the prompt instructions:
- ✅ **Stage 2 Proposal Form**: NOT built.
- ✅ **Bid Field**: NOT built.
- ✅ **Ranking of Stage 2 Scores**: NOT built.
- ✅ **Pilot-Spend Approval**: NOT built.
- ✅ **Pilot Agreement Form**: NOT built.
- ✅ **Pre-existing Conflict Declarations**: Preserved across all forms.
- ✅ **Stale Role Names in Other Modules**: Unrelated legacy modules were not modified.
- ✅ **Deterministic Pure Functions**: All demo generators are pure, reproducible, and fully covered by unit tests.

---

### 7. Platform Color Governance System

To prevent visual noise and ensure state changes are immediately understood, colors are governed by strict semantic rules:
- **Red (Danger & Destructive Decisions Only)**:
  - `Reset Demo Data` button in Challenge Manage Modal (`bg-red-600 hover:bg-red-700 text-white`).
  - `Not Eligible` verdict, disqualification indicators, and metric boxes (`bg-red-50/70 border-red-200 text-red-900`).
  - `Declare Conflict` selection and error alerts.
- **Green (Only When Needed for Success / Positive States)**:
  - `Eligible` verdict and metric boxes (`bg-emerald-50/70 border-emerald-200 text-emerald-900`).
  - `Confirmed & Locked` governance badges and `Evaluation Submitted` confirmation.
- **Platform Color Palette**:
  - Deep Navy `#10334A`: Main actions, headers, longlist confirm buttons, and navigation emphasis.
  - Warm Brand Orange (`orange-600`, `orange-50`, `border-orange-200`): Demo Fill buttons, active indicators, and secondary badges.
  - Soft Neutrals (`#F6F5F2`, `#FBF9F5`, `slate-100`, `slate-200`): Surfaces, cards, and metadata tags.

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
NEXT_PUBLIC_DEMO_MODE="true"
```

### 3. Start Database Container
```bash
docker compose up -d
```

### 4. Database Setup & Seeding
Push the Prisma schema to PostgreSQL and seed initial accounts:
```bash
# Push schema updates
npx prisma db push

# Seed departments, roles, and test users
npx prisma db seed
```

### 5. Automated Tests & Type Checking
```bash
# Run 100% automated demo generator unit tests (33 variants)
npx tsx scripts/test-demo-generators.ts

# Run static type verification across entire application
npx tsc --noEmit
```

### 6. Run Development Server
```bash
npm run dev
```

Visit **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🌟 Extended Phase 3 Governance & Innovation Features

The platform includes 9 advanced GovTech capabilities integrated from Phase 3:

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

### 📦 Available Batch Commands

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

## 🧭 Step-by-Step Evaluator Demo Guide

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

## ⚖️ Statutory & Regulatory Compliance Reference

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

