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
        UI_GOV["Government Studio & Cockpit\n(8-Step Challenge Wizard, Review Queue)"]:::client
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
        ACT_CHALLENGE["challenge.ts\n(8-Step Definition Wizard, Baseline/Target Metrics, Approval FSM)"]:::action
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
