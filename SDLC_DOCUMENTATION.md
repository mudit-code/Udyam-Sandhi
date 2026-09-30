# UdyamSandhi — Complete SDLC Documentation

**Smart India Hackathon 2026 · Problem Statement SIH26136 · Government of Maharashtra**
**Team: Code Forgers_01 · Document Version: 1.0**

This document follows standard Software Development Life Cycle documentation structure: Software Requirements Specification (SRS), System Design Document (SDD), Test Plan, Risk Register, Deployment Plan, and Maintenance Plan. It is the authoritative technical record of the project — where it disagrees with any marketing-facing slide or summary README, this document reflects the actual, current state of the system.

---

## Table of Contents

**PART A — Software Requirements Specification (SRS)**
A1. Introduction · A2. Overall Description · A3. Functional Requirements · A4. Non-Functional Requirements · A5. Use Cases · A6. External Interface Requirements

**PART B — System Design Document (SDD)**
B1. Architecture Overview · B2. High-Level Design · B3. Low-Level Design · B4. Database Design (ER Model) · B5. State Machine Design · B6. Server Action (API) Specification

**PART C — Legal & Compliance Design**

**PART D — Test Plan**
D1. Test Strategy · D2. Test Case Register

**PART E — Deployment Plan**

**PART F — Maintenance Plan**

**PART G — Risk Register**

**PART H — Project Management**
H1. Work Breakdown Structure · H2. Change Log

**PART I — User Manual Summaries**

**PART J — Glossary**

---

# PART A — Software Requirements Specification (SRS)

## A1. Introduction

### A1.1 Purpose
This document specifies the functional and non-functional requirements for UdyamSandhi, a platform that structures the journey between a government department's operational problem and a lawful, evidence-based procurement outcome from an eligible startup.

### A1.2 Scope
The system covers challenge definition, startup discovery, staged eligibility and quality-weighted evaluation, pilot execution with milestone tracking, independent validation, and handoff to existing procurement systems (GeM, MahaTenders). It explicitly does not replace those systems, does not process real payments, and does not make legal or procurement decisions autonomously.

### A1.3 Definitions, Acronyms, Abbreviations
| Term | Meaning |
|---|---|
| PS | Problem Statement |
| GFR | General Financial Rules, 2017 |
| CVC | Central Vigilance Commission |
| DPIIT | Department for Promotion of Industry and Internal Trade |
| QCBS | Quality and Cost Based Selection |
| MSInS | Maharashtra State Innovation Society |
| RBAC | Role-Based Access Control |
| SoD | Segregation of Duties |
| VPR | Verified Pilot Record |

### A1.4 Intended Audience
Government evaluation panels, the development team, future maintainers, and (if the platform is adopted) department IT staff and nodal-agency administrators.

## A2. Overall Description

### A2.1 Product Perspective
A standalone web application. It is a new system with no legacy predecessor; it is designed to interoperate with, not replace, GeM and MahaTenders.

### A2.2 Product Functions (Summary)
Challenge authoring, startup application intake, two-stage evaluation, pilot milestone tracking with cryptographic integrity sealing, payment status tracking, independent validation, procurement specification generation, and a searchable knowledge repository.

### A2.3 User Classes
Visitor, Department Admin, Challenge Owner, Pilot Manager, Procurement Officer, Startup/Vendor. (Full responsibilities in Section A5 and Part B.)

### A2.4 Operating Environment
Modern web browsers (desktop and mobile), Node.js runtime, PostgreSQL 15+, containerized via Docker for local/dev environments.

### A2.5 Design and Implementation Constraints
- Must not process real government payments (tracking only).
- Must not claim or implement sole-source/nomination-basis procurement.
- Must not use AI for eligibility, evaluation, validation, or procurement decisions.
- Must operate within existing Indian procurement law; introduces no new legal authority.

### A2.6 Assumptions and Dependencies
Assumes departments have basic internet access and at least one designated Department Admin per participating department. Assumes DPIIT recognition status is self-declared by startups at this stage (live registry verification is a roadmap item, see Part F).

## A3. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | System shall allow a Challenge Owner to draft a challenge via an 8-step guided wizard | Must |
| FR-02 | System shall reject a challenge submission if the target outcome does not contain a measurable value | Must |
| FR-03 | System shall reject a challenge submission if evaluation criteria weights do not sum to 100% | Must |
| FR-04 | System shall suggest, but never auto-apply, a DPIIT startup exemption under GFR Rule 173(i) | Must |
| FR-05 | System shall require an authorized role to approve a challenge before publication | Must |
| FR-06 | System shall display published challenges publicly without requiring login | Must |
| FR-07 | System shall allow a Startup to maintain one reusable profile across multiple applications | Must |
| FR-08 | System shall perform an eligibility check on every application and record a pass/fail reason | Must |
| FR-09 | System shall allow a rejected applicant to view the specific rejection reason and re-apply within the window | Should |
| FR-10 | System shall compute a Combined Score from Technical and Cost sub-scores per QCBS methodology | Must |
| FR-11 | System shall lock an evaluator's score once submitted, preventing silent modification | Must |
| FR-12 | System shall allow a Pilot Manager to define milestones with a due date and payment percentage | Must |
| FR-13 | System shall compute and display a SHA-256 integrity seal upon milestone approval | Must |
| FR-14 | System shall provide a function to re-verify a sealed record's integrity on demand | Must |
| FR-15 | System shall auto-generate a payment request the moment a milestone is approved | Must |
| FR-16 | System shall prevent the user who approved a milestone from being the same user who processes its payment | Must |
| FR-17 | System shall prevent a pilot's Pilot Manager from also acting as that pilot's independent validator | Must |
| FR-18 | System shall record every state-changing action to an immutable audit log (actor, action, object, timestamp, old/new value) | Must |
| FR-19 | System shall generate a Verified Pilot Record upon successful validation, searchable by other departments | Should |
| FR-20 | System shall never present a specific, unverified statistic in user-facing content | Must (content policy) |

## A4. Non-Functional Requirements

| Category | Requirement |
|---|---|
| Performance | Human evaluator review effort must not scale linearly with applicant volume — automated screening filters before human review in every case |
| Security | Role-based access control enforced server-side on every state-changing action, not merely hidden in the UI |
| Auditability | Every approval, rejection, and payment status change must be independently traceable to an actor and timestamp |
| Usability | Challenge creation must not require the Challenge Owner to have any software/technical background |
| Portability | Local development environment must be reproducible via a single Docker Compose command |
| Compliance | No feature may imply or grant procurement authority beyond what GFR/CVC rules already provide |
| Data Integrity | Pilot evidence, once sealed, must be tamper-evident; any post-seal alteration must be detectable |

## A5. Use Cases

**UC-01: Publish a Challenge**
- Actor: Challenge Owner, Department Admin
- Preconditions: Challenge Owner has been assigned by a Department Admin
- Flow: Challenge Owner drafts challenge via wizard → submits for review → Department Admin reviews, confirms exemption applicability if suggested → approves and publishes, or returns with remarks
- Postcondition: Challenge is publicly visible and open for applications

**UC-02: Apply to a Challenge**
- Actor: Startup
- Flow: Startup discovers challenge → submits application → system runs automated eligibility check → startup sees pass/fail with reason
- Alternate flow: If ineligible, startup may correct and resubmit within the application window

**UC-03: Evaluate and Shortlist**
- Actor: Challenge Owner
- Flow: Challenge Owner (and optionally invited reviewers) score eligible applications against published weighted criteria → system computes Combined Score → ranked list generated → top N (declared pre-application) selected as pilot-eligible

**UC-04: Execute and Approve a Pilot Milestone**
- Actor: Startup, Pilot Manager
- Flow: Startup submits milestone evidence → Pilot Manager reviews → approves (system generates integrity seal, triggers payment request) or rejects with reason

**UC-05: Process Payment**
- Actor: Procurement Officer
- Precondition: Procurement Officer is not the Pilot Manager who approved the milestone
- Flow: Views pending payment requests → marks status Processing → Paid

**UC-06: Independently Validate a Pilot**
- Actor: Procurement Officer
- Precondition: Procurement Officer is not the Pilot Manager for that pilot
- Flow: Reviews full Pilot Evidence Package → issues verdict (Validated / Conditionally Validated / Not Validated)

**UC-07: Generate Procurement Handoff**
- Actor: Procurement Officer
- Flow: For a validated pilot, drafts an evidence-based tender specification → hands off to GeM/MahaTenders (external, out of system scope) → records outcome (Scale/Extend/Close) against the Verified Pilot Record

## A6. External Interface Requirements

| Interface | Status | Notes |
|---|---|---|
| DPIIT Registry Verification API | Not implemented (roadmap) | Currently self-declared by startup at application time |
| GeM / MahaTenders tender submission | Not implemented (roadmap) | Tender specification is generated within the system; submission is manual/external |
| Payment gateway / PFMS | Explicitly out of scope | System tracks status only, never moves funds |
| Email/SMS notification service | Not implemented (roadmap) | |

---

# PART B — System Design Document (SDD)

## B1. Architecture Overview

```
Client (Web/Mobile Browser)
        │
        ▼
Web Application (React + TypeScript, Next.js App Router)
        │
        ▼
Application Layer (Next.js Server Actions — no separate REST API tier)
        │
        ▼
Data Layer (PostgreSQL via Prisma ORM)
```

Authentication currently uses cookie-based sessions with bcrypt password hashing (a simulation-friendly approach appropriate for a hackathon prototype). Production-grade session management (Auth.js) is a roadmap item, documented in Part F.

## B2. High-Level Design

| Module | Responsibility | Primary Actors |
|---|---|---|
| Challenge Studio | Challenge authoring, validation, review workflow | Challenge Owner, Department Admin |
| Discovery | Public and authenticated browsing of published challenges | Visitor, Startup |
| Application Funnel | Intake, eligibility screening, re-application handling | Startup, Department Admin |
| Evaluation Engine | Scoring, ranking, shortlisting | Challenge Owner |
| Pilot Workspace | Milestone definition, evidence submission, approval, sealing | Pilot Manager, Startup |
| Payment Tracker | Payment request lifecycle status | Procurement Officer |
| Validation & Procurement Bridge | Independent verdict, tender specification generation | Procurement Officer |
| Knowledge Repository | Cross-department search of Verified Pilot Records | All authenticated roles |
| Audit Subsystem | Immutable event logging | Cross-cutting (all modules) |

## B3. Low-Level Design — Key Flows

**Milestone Approval → Payment Trigger (sequence)**
```
Startup                Pilot Manager            System                  Procurement Officer
   │  submit evidence        │                     │                          │
   ├─────────────────────────▶                     │                          │
   │                         │  review              │                          │
   │                         ├────────────────────▶ │                          │
   │                         │  approve             │  compute SHA-256 seal    │
   │                         ├────────────────────▶ │  create PaymentRequest  │
   │                         │                      │  (status: REQUESTED)    │
   │                         │                      ├─────────────────────────▶
   │                         │                      │                          │ review & process
   │                         │                      │                          ├──▶ PAID
```

**Segregation-of-Duty Check (pseudocode)**
```
function processPayment(paymentRequestId, actingUser):
    milestone = getMilestoneFor(paymentRequestId)
    if milestone.approvedById == actingUser.id:
        reject("Segregation of Duties violation: cannot process a payment you approved")
    proceed()
```

**Conflict-of-Interest Check for Independent Validation (specified; see Part D for current implementation status)**
```
function submitValidation(pilotId, actingUser):
    pilot = getPilot(pilotId)
    if pilot.pilotManagerId == actingUser.id:
        reject("Conflict of Interest: Pilot Manager cannot validate their own pilot")
    proceed()
```

## B4. Database Design (Entity-Relationship Model)

```mermaid
erDiagram
    USER ||--o{ USER_ROLE : has
    ROLE ||--o{ USER_ROLE : assigned
    DEPARTMENT ||--o{ USER : employs
    DEPARTMENT ||--o{ CHALLENGE : owns
    USER ||--o{ CHALLENGE : "owns (Challenge Owner)"
    CHALLENGE ||--o{ APPLICATION : receives
    STARTUP ||--o{ APPLICATION : submits
    APPLICATION ||--o{ ELIGIBILITY_REVIEW : "screened by"
    APPLICATION ||--o| PILOT : "shortlisted into"
    PILOT ||--o{ PILOT_MILESTONE : contains
    PILOT_MILESTONE ||--o| PAYMENT_REQUEST : triggers
    PILOT ||--o| VERIFIED_PILOT_RECORD : produces
    USER ||--o{ AUDIT_EVENT : performs

    USER {
        string id PK
        string name
        string email
        string passwordHash
    }
    ROLE {
        string id PK
        string name
    }
    CHALLENGE {
        string id PK
        string title
        string baselineMetric
        string targetMetric
        int budgetCeiling
        bool exemptionConfirmed
        string status
    }
    APPLICATION {
        string id PK
        string status
    }
    ELIGIBILITY_REVIEW {
        string id PK
        bool passed
        string[] reasonCodes
    }
    PILOT_MILESTONE {
        string id PK
        string description
        int paymentPct
        string status
        string approvedById
        string integritySeal
    }
    PAYMENT_REQUEST {
        string id PK
        string status
        string processedById
    }
    AUDIT_EVENT {
        string id PK
        string actorId
        string action
        string objectType
        datetime timestamp
    }
```

### Normalization Note
The schema is in Third Normal Form (3NF): role assignment is modeled as a many-to-many join (`USER_ROLE`) rather than a static enum, allowing a user to hold multiple roles without data duplication; audit events reference objects by ID and type rather than embedding duplicated state.

## B5. State Machine Design

```
DRAFT → UNDER_REVIEW → APPROVED → PUBLISHED → APPLICATION_WINDOW_CLOSED
  → ELIGIBILITY_SCREENING → PROPOSAL_EVALUATION → SHORTLIST → PILOT_SELECTION
  → PILOT → VALIDATION → PROCUREMENT_REVIEW → SCALED / EXTENDED / CLOSED
```

Milestone sub-state machine: `NOT_STARTED → IN_PROGRESS → SUBMITTED → UNDER_REVIEW → APPROVED / REJECTED`
Payment sub-state machine: `NOT_TRIGGERED → REQUESTED → PROCESSING → PAID`

## B6. Server Action (API) Specification — Representative Sample

| Action | Input | Output | Authorization |
|---|---|---|---|
| `createChallengeDraft` | title, department, baseline, target, constraints | Challenge (DRAFT) | Challenge Owner |
| `submitChallengeForReview` | challengeId | Challenge (UNDER_REVIEW) | Challenge Owner |
| `publishChallengeAction` | challengeId | Challenge (PUBLISHED) | Authorized approving role (see Part D for current status) |
| `submitApplication` | challengeId, startupId, proposal | Application (SUBMITTED) | Startup |
| `reviewEligibility` | applicationId, decision, reasonCodes | EligibilityReview | Department Admin |
| `submitEvaluationScore` | applicationId, criterionScores | Evaluation (locked) | Challenge Owner / assigned reviewer |
| `approveMilestone` | milestoneId, evidenceRef | PilotMilestone (APPROVED), integritySeal, PaymentRequest (REQUESTED) | Role responsible for pilot execution (see Part D) |
| `processPayment` | paymentRequestId | PaymentRequest (PAID) | Role responsible for payments, excluding milestone approver |
| `submitValidation` | pilotId, verdict | VerifiedPilotRecord | Independent validating role, excluding that pilot's Pilot Manager |

---

# PART C — Legal & Compliance Design

| Provision | Application in System Design |
|---|---|
| GFR Rule 173(i) | Exemption suggestion surfaced at challenge creation; requires explicit human confirmation (FR-04); confirmation event is audit-logged |
| GFR Rule 170(i) | EMD exemption flag surfaced alongside 173(i) suggestion for DPIIT-recognized applicants |
| GFR Rule 192(iv) | Enforced structurally via FR-03 (criteria weights sum to 100%) and the Combined Score formula in B3/FR-10, capping cost's share of the decision |
| CVC Circular 04/04/21 | No server action exists, or will exist, that grants a direct/sole-source award; UC-07's procurement handoff explicitly produces a specification for an external open tender, not a contract |

---

# PART D — Test Plan

## D1. Test Strategy

Three levels: **unit** (individual server action logic, e.g., score computation, hash generation), **integration** (multi-step flows, e.g., milestone approval through payment trigger), and **user acceptance** (full role-by-role walkthrough of the golden path, as would be demonstrated live).

## D2. Test Case Register

This register reflects actual results from an internal codebase audit conducted prior to submission. Statuses are reported honestly, including current failures, consistent with the project's documentation standards.

| Test ID | Description | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| TC-01 | Department Admin attempts to publish an approved challenge | Publish succeeds | Blocked — publish action currently authorizes a different role than Department Admin | **FAIL — remediation scoped** |
| TC-02 | Startup account attempts to apply to a published challenge | Apply action available and functional | UI in some views checks for legacy sub-roles not present in current seed data, hiding the action | **FAIL — remediation scoped** |
| TC-03 | Pilot Manager attempts to approve a milestone | Approval succeeds, seal generated | Blocked — approval currently authorized to a different role | **FAIL — remediation scoped** |
| TC-04 | User who approved a milestone attempts to process its payment | Action blocked with Segregation of Duties error | Correctly blocked | **PASS** |
| TC-05 | Evaluator with a declared conflict of interest attempts to submit a score | Submission blocked | Correctly blocked | **PASS** |
| TC-06 | Milestone evidence is altered after sealing; integrity is re-verified | Hash mismatch detected | SHA-256 sealing confirmed functional; mismatch detection confirmed | **PASS** |
| TC-07 | Same user attempts to act as both Pilot Manager and independent validator on one pilot | Action blocked | No enforcement currently exists for this specific case | **FAIL — remediation scoped, see B3** |
| TC-08 | Challenge submitted with evaluation weights summing to 95% | Submission rejected | Confirmed rejected | **PASS** |
| TC-09 | Challenge submitted with a non-numeric target outcome | Submission rejected | Confirmed rejected | **PASS** |

**Remediation status:** TC-01, TC-02, TC-03, and TC-07 correspond to a known role-permission migration gap, fully scoped with exact file-and-line fixes, pending application and re-verification.

---

# PART E — Deployment Plan

| Environment | Purpose | Configuration |
|---|---|---|
| Local/Development | Feature development, this hackathon submission | Docker Compose (local PostgreSQL), `npm run dev` |
| Staging (roadmap) | Pre-production verification | Containerized deployment, seeded with anonymized representative data |
| Production (roadmap) | Live departmental use | Managed PostgreSQL, Vercel or equivalent hosting, Auth.js with real SSO, object storage for evidence files |

**Current deployment steps:** see the public README's "Getting Started" section. **Rollback strategy:** not yet formalized — a roadmap item alongside CI/CD (Part F).

---

# PART F — Maintenance Plan

| Category | Plan |
|---|---|
| Bug fixes | Role-permission remediation (Part D) is first priority; tracked against the exact file/line locations identified in the internal audit |
| Roadmap features | DPIIT/GeM live integration, object storage, Auth.js migration, search-at-scale (Redis/Elasticsearch) — each to be scoped as its own change before implementation, not bundled |
| Versioning | Semantic versioning recommended once the platform moves beyond hackathon-submission status |
| Documentation upkeep | This document's Part D (Test Plan) and Known Issues sections must be updated whenever a fix is applied — never silently removed, to preserve an honest project history |

---

# PART G — Risk Register

| ID | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R-01 | Officers resist adoption due to cultural risk-aversion around startups | High | High | Platform framed and built as audit-ready protection for the officer, not surveillance |
| R-02 | Startups distrust a new, unproven platform | Medium | Medium | Recommend launch through an established trusted body (MSInS) for inherited credibility |
| R-03 | Evidence exaggerated or gamed by an applicant | Medium | High | Independent validation (separate from Pilot Manager) plus SHA-256 tamper-evident sealing |
| R-04 | Departments lack technical capacity to operate the platform | Medium | Medium | Guided step-by-step wizards; no technical expertise required |
| R-05 | Live GeM/DPIIT integration delayed or denied | High | Low | Platform delivers full core value standalone; integrations are additive, not a dependency |
| R-06 | Usage grows faster than current architecture | Low | Medium | Caching and search-at-scale already identified as roadmap items, not unplanned gaps |
| R-07 | Role-permission implementation drift (as found in internal audit) | Realized | High | Fully scoped remediation; test cases re-run after fix; documented in Part D rather than hidden |

---

# PART H — Project Management

## H1. Work Breakdown Structure (Tiered Build Scope)

| Tier | Scope | Status |
|---|---|---|
| Tier 0 | Challenge creation, application, eligibility screening, pilot milestone tracking, payment status, audit trail | Built (role-permission fix pending, see Part D) |
| Tier 1 | Startup registry, tag-based discovery, simplified evaluation scoring | Built |
| Tier 2 | Independent validation UI, procurement transition, knowledge repository | Partially built |
| Tier 3 | Live external integrations, AI-assisted drafting features, advanced ML recommendation | Not started (roadmap) |

## H2. Change Log

| Date | Change |
|---|---|
| — | Initial 10-role model designed (Department Admin, Challenge Owner, Government Approver, Procurement Officer, Evaluator, Pilot Manager, Validator, Startup Admin, Startup Team Member, Auditor) |
| — | Role model simplified to 5 roles (Department Admin, Challenge Owner, Pilot Manager, Procurement Officer, Startup) at seed-data and UI level |
| — | Internal audit identified server-side permission checks had not been migrated to match the simplified role model |
| — | Remediation scoped (exact file/line changes); pending application and re-verification |
| — | Overclaim identified and corrected in pitch materials regarding automated eligibility screening (was manual; corrected to reflect actual state) |

---

# PART I — User Manual Summaries

**As a Challenge Owner:** Log in, navigate to Challenge Studio, complete the 8-step wizard, submit for review. Once approved, monitor applications and score shortlisted candidates.

**As a Department Admin:** Approve or return challenge drafts with remarks. Assign team members to roles within your department.

**As a Startup:** Create your profile once. Browse published challenges, apply, and track your application status. If shortlisted, submit pilot milestone evidence as work progresses.

**As a Pilot Manager:** Define concrete milestone dates once a pilot begins. Review submitted evidence and approve or reject each milestone.

**As a Procurement Officer:** Process payment requests (never for a milestone you approved yourself). Independently review completed pilots and issue a validation verdict. Generate the procurement handoff specification for validated pilots.

---

# PART J — Glossary

| Term | Definition |
|---|---|
| Pilot Trap | The documented gap where a successfully piloted, validated solution has no legal pathway into a scaled procurement contract, due to open-tendering requirements |
| Sandhi Patra | The platform's term for a hash-sealed Verified Pilot Record — "accord document" |
| QCBS | Quality and Cost Based Selection — an evaluation methodology weighting technical quality alongside cost, rather than cost alone |
| Tamper-evident | A property where any alteration to a record after sealing is detectable, distinct from "legally immutable" |
| Golden path | The single, fully demonstrable end-to-end user journey used for live demonstration |
