# Udyam Sandhi (उद्यम संधि) — System Architecture Documentation

> **Smart India Hackathon (SIH 2026) — Problem Statement SIH_26136**  
> *Bridging Emerging Innovators with Government Scale through De-risked Pilots and Direct Procurement*

---

## 1. Executive & System Architecture Overview

**Udyam Sandhi** is a purpose-built GovTech and civic innovation governance platform designed to eliminate systemic friction between innovative startups/MSMEs and public procurement bodies. Traditional government tendering typically relies on rigid turnover criteria and pre-qualification hurdles that disproportionately favor legacy vendors. 

Udyam Sandhi implements a **two-stage, sandbox-to-procurement lifecycle**:
1. **Challenge Formulation & Selection**: Government departments articulate operational pain points with quantifiable baseline metrics and invite lean Stage A proposals.
2. **Controlled Milestone Pilots**: Shortlisted startups execute sandbox trials under strict milestone oversight, tamper-evident cryptographic evidence sealing, and role-segregated financial disbursals.
3. **Evidence-Based Tender Bridge**: Verified outcomes generate immutable **Verified Pilot Records (VPR)**, empowering procurement officers to draft open tender specifications grounded in proven operational metrics rather than speculative promises.

---

## 2. High-Level Architecture Diagram

The system follows a multi-tier, decoupled architecture separating user personas, authentication, client presentation, server business actions, relational persistence, external integration surfaces, security governance, and deployment infrastructure.

```mermaid
flowchart TB
    subgraph L1["1. User & Access Layer"]
        Visitor["Visitor<br/>Browse & Register"]
        Startup["Startup/Vendor<br/>Apply & Submit Evidence"]
        DA["Dept Admin<br/>Assign Roles & Approve"]
        CO["Challenge Owner<br/>Define & Shortlist"]
        PM["Pilot Manager<br/>Track & Seal Evidence"]
        PO["Procurement Officer<br/>Validate & Draft Tender"]
    end

    subgraph Auth["Authentication Gateway"]
        Sess["Session Authentication<br/>Encrypted Sessions & Credentials"]
        AuthJS["Auth.js / SSO<br/>Prisma-Integrated Identity & OIDC"]
        RBAC["Role-Based Access Control<br/>Action-Level Authorization"]
    end

    subgraph L2["2. Application Layer — React + TypeScript"]
        CS["Challenge Studio<br/>Create & Publish Challenges"]
        EE["Evaluation Engine<br/>Screen & Score Applications"]
        PW["Pilot Workspace<br/>Manage Trials & Track Evidence"]
        PB["Procurement Bridge<br/>Pilot Evidence to Tender Specs"]
        KR["Knowledge Repository<br/>Verified Records & Search"]
    end

    subgraph L3["3. Core Services — Next.js Server Actions"]
        WF["Workflow & Approval Engine"]
        RA["Role & Access Management"]
        DE["Document & Evidence Service"]
        AL["Audit & Event Logging"]
        NS["Notification Service"]
    end

    subgraph L4["4. Data & Evidence Layer"]
        PG[("PostgreSQL + Prisma")]
        AE[("Evidence & Audit Trail<br/>SHA-256 Integrity Seals")]
        Redis[("Redis<br/>Cache & Queues")]
        Search[("Search Index<br/>Vector & Text Search")]
        ObjStore[("Object Storage<br/>S3-Compatible Evidence")]
    end

    subgraph L5["5. External Integrations"]
        GeM["GeM / MahaTenders"]
        Doc["eSign / Document Services"]
        Pay["PFMS / Finance Systems"]
        DPIIT["DPIIT Registry Verification"]
    end

    subgraph L6["6. Security & Governance"]
        SG1["Segregation-of-Duty Guards"]
        SG2["Audit Logging & Traceability"]
        SG3["Encryption at Rest & Transit"]
        SG4["Secrets Management"]
    end

    subgraph L7["7. DevOps & Deployment"]
        DO1["Docker Containers"]
        DO2["CI/CD Automation"]
        DO3["Cloud Deployment"]
        DO4["Monitoring & Telemetry"]
        DO5["Backup & Recovery"]
    end

    L1 --> Auth --> L2 --> L3 --> L4
    L4 --> L5
    L3 -.-> L6
    L4 -.-> L7
```

---

## 3. Comprehensive Layer Breakdown

### Layer 1: User & Access Layer

The User Layer models the primary stakeholders of the public procurement and civic innovation ecosystem. To guarantee governance integrity, the system implements **Segregation of Duties (SoD)**: no single official holds authority across the entire lifecycle.

| Stakeholder / Persona | Primary Responsibilities | System Interface & Touchpoints |
| :--- | :--- | :--- |
| **Visitor** | Discovers open civic challenges, browses verified pilot registries, reviews public problem statements, and initiates vendor/startup registration. | Public Portal (`/`, `/discovery`) |
| **Startup / Vendor** | Discovers eligible problem statements, submits Stage A proposals with DPIIT credentials, executes milestone tasks, uploads evidentiary artifacts, and requests milestone disbursements. | Vendor Portal (`/discovery`, `/applications`, `/pilots/[id]`) |
| **Department Admin (DA)** | Oversees departmental problem pipelines, reviews and approves formulated challenges, assigns internal roles, and appoints independent Pilot Managers. | Admin Console (`/studio`, `/dashboard`) |
| **Challenge Owner (CO)** | Formulates problem statements with quantifiable baseline & target metrics, defines GFR 192(iv) evaluation criteria weights, scores applications, and logs justification for off-rank selections. | Challenge Studio & Evaluation Hub (`/studio`, `/evaluations`) |
| **Pilot Manager (PM)** | Manages sandboxed trial execution, reviews uploaded evidence per milestone, issues cure periods for deficiencies, and validates milestone completion (generating cryptographic seals). | Pilot Workspace (`/pilots`, `/pilots/[id]`) |
| **Procurement Officer (PO)** | Conducts independent post-pilot verification audits, releases milestone payments upon approval, drafts evidence-based tender specs, and orchestrates scale/tender transitions. | Procurement Bridge (`/records`, `/records/[id]`) |

---

### Authentication Gateway

The platform enforces zero-trust boundaries at the route, component, and server-action levels:

* **Session Authentication**: Encrypted HTTP-only cookie sessions with bcrypt password hashing and secure credential lifecycles.
* **Auth.js / SSO**: Prisma-integrated identity provider supporting OpenID Connect (OIDC) and SAML 2.0 with Government SSO systems (**MeriPehchan**, **DigiLocker**, **e-Pramaan**).
* **Role-Based Access Control (RBAC)**: Fine-grained permission verification enforced per server action and per resource, preventing unauthorized privilege escalation.
* **Segregation of Duties (SoD) Matrix**:
  - **Selection != Execution**: The Challenge Owner (CO) who selects the startup cannot be appointed as the Pilot Manager (PM) for that pilot.
  - **Execution != Procurement Audit**: The Pilot Manager cannot perform the final Procurement Officer (PO) independent validation.
  - **Payment Segregation**: Milestone Approvers cannot disburse funds; payments are independently released by the Procurement/Finance Officer.
  - **Conflict of Interest Declaration**: Evaluators must explicitly declare no conflict of interest before scoring applications.

---

### Layer 2: Application Layer (React + TypeScript / Next.js App Router)

Built on **Next.js App Router** with modern React server and client components, providing a responsive, state-synchronized user experience.

* **Challenge Studio (`/studio`)**:
  - A structured multi-step wizard guiding departmental officials from raw operational issues to quantifiable problem statements.
  - Formulates Baseline Metrics, Target Improvement Thresholds, Budget Ceilings, Data Sensitivity Classifications, and Startup Eligibility Filters (DPIIT exemptions).
* **Evaluation Engine (`/evaluations`)**:
  - Double-blind and rubric-based evaluation interfaces.
  - Automatically bounds technical evaluation to $\le 80\%$ and commercial/cost evaluation to $\ge 20\%$ to comply with **General Financial Rules (GFR 2017) Rule 192 (iv)**.
  - Mandatory justification logger if an evaluator deviates from rubric rank order.
* **Pilot Workspace (`/pilots`)**:
  - Real-time milestone tracker displaying pilot timelines, deliverable states, and financial disbursement schedules.
  - Interactive cure-period management interface allowing startups to rectify defects prior to formal termination.
  - Visual validation indicator displaying cryptographic SHA-256 integrity seal hashes.
* **Procurement Bridge (`/records`)**:
  - Houses the **Verified Pilot Record (VPR)** repository.
  - Interactive tender specification generator translating pilot outcomes (baseline $\rightarrow$ target $\rightarrow$ actual achieved) into compliant public tender draft clauses.
* **Knowledge Repository (`/discovery`)**:
  - Searchable repository of public challenges, technological taxonomy, and pilot case studies to prevent duplicate government R&D spending.

---

### Layer 3: Core Services (Next.js Server Actions)

The core domain logic is implemented via type-safe Next.js Server Actions (`src/app/actions/`), maintaining transactional integrity and audit logging across all state transitions.

* **Workflow & Approval Engine**:
  - Implements a deterministic Finite State Machine (FSM):
    - Challenge: `DRAFT` $\rightarrow$ `UNDER_REVIEW` $\rightarrow$ `APPROVED` $\rightarrow$ `PUBLISHED`
    - Application: `DRAFT` $\rightarrow$ `SUBMITTED` $\rightarrow$ `ELIGIBLE` / `INELIGIBLE` $\rightarrow$ `SHORTLISTED`
    - Milestone: `PENDING` $\rightarrow$ `SUBMITTED` $\rightarrow$ `APPROVED` / `REJECTED`
    - Payment: `REQUESTED` $\rightarrow$ `PROCESSED` / `PAID`
    - Procurement Review: `REVIEW_REQUIRED` $\rightarrow$ `ROUTE_IDENTIFIED` $\rightarrow$ `PROCUREMENT_INITIATED` $\rightarrow$ `SCALED`
* **Role & Access Management (RA)**:
  - Guard clauses validating authenticated user persona, department tenancy, and role privileges before any database mutation.
* **Document & Evidence Service (DE)**:
  - Handles artifact upload metadata, validates file payload checksums, and produces cryptographic integrity seals (`sha256:digest`) upon milestone approval.
* **Audit & Event Logging (AL)**:
  - Every mutation writes an immutable row to `AuditEvent`:
    ```typescript
    {
      actorId: string;
      action: string;       // e.g., 'MILESTONE_APPROVED', 'JUSTIFICATION_LOGGED'
      objectType: string;   // e.g., 'PilotMilestone', 'Challenge'
      objectId: string;
      oldValue?: string;
      newValue?: string;
      timestamp: DateTime;
    }
    ```
* **Notification Service**:
  - Multi-channel delivery engine dispatching transactional email and SMS alerts for milestone deadlines, review alerts, cure-period notices, and payment releases.

---

### Layer 4: Data & Evidence Layer

The persistence tier combines relational consistency with append-only auditability and high-performance caching:

* **PostgreSQL + Prisma**:
  - Strongly typed relational schema managing core entities: `User`, `Role`, `Department`, `Challenge`, `EvaluationCriterion`, `Startup`, `Application`, `Pilot`, `PilotMilestone`, `PaymentRequest`, `ValidationReview`, and `VerifiedPilotRecord`.
  - Referential integrity and foreign key cascades to ensure clean lifecycle management.
* **Evidence & Audit Trail**:
  - Immutable historical audit logging (`AuditEvent` table) capturing all critical state transitions.
  - Cryptographic integrity seals linking milestone deliverables, timestamps, and approver identifiers to prevent retrospective tampering of pilot performance evidence.
* **Redis**:
  - High-performance in-memory cache for fast challenge lookups, distributed locks, real-time status sync, and background task queues.
* **Search Index**:
  - Elasticsearch and vector search indexing enabling semantic matchmaking between unstructured departmental problem descriptions and startup solution repositories.
* **Object Storage**:
  - S3-compatible bucket storage for scalable, encrypted storage of milestone trial evidence, compliance certifications, and PDF audit records.

---

### Layer 5: External Integrations

Seamless integration surfaces connecting the platform with national digital infrastructure:

* **GeM / MahaTenders**:
  - Direct tender specification handoff, enabling procurement officers to push verified pilot specifications directly into open bidding workflows on national/state procurement portals.
* **eSign & Document Services**:
  - DigiLocker and Aadhaar-based eSign integration (via CDAC / NSDL) for legally binding milestone sign-offs, cure notices, and tripartite sandbox agreements.
* **Payment & Finance Systems (PFMS)**:
  - Integration with the Public Financial Management System (PFMS) for automated milestone disbursement reference, reconciliation, and payment status tracking.
* **DPIIT Registry Verification**:
  - Live API verification against the DPIIT startup database for instantaneous validation of startup recognition, age, turnover, and eligibility exemptions.

---

### Layer 6: Security & Governance

Comprehensive protection designed around public procurement standards:

* **Session Authentication**: Secure HTTP-only cookies, anti-CSRF protection, and rate-limited endpoints.
* **RBAC Authorization**: Granular role enforcement at both presentation and Server Action execution layers.
* **Audit Logging & Traceability**: Append-only tamper-evident timeline tracking all human decisions and state changes.
* **Segregation-of-Duty Guards**: Programmatic enforcement ensuring Approver $\ne$ Payer and Pilot Manager $\ne$ Procurement Officer.
* **Encryption at Rest & Transit**: TLS 1.3 for all external communication and AES-256 encryption for data at rest.
* **Secrets Management**: Isolated environment configurations, cryptographic key management, and regular credential rotation.

---

### Layer 7: DevOps & Deployment

Enterprise-grade delivery and operational reliability:

* **Docker Containers**: Containerized deployment ensuring environment parity across development, staging, and production.
* **CI/CD Pipelines**: Automated linting, type-checking, database migrations, and regression testing via GitHub Actions.
* **Cloud Deployment**: Resilient cloud hosting on modern container and serverless platforms with automatic scaling.
* **Monitoring & Telemetry**: Centralized application logging, health-check endpoints, latency monitoring, and anomaly detection.
* **Backup & Recovery**: Automated periodic database snapshots, transaction log archiving, and point-in-time recovery capabilities.

---

## 4. Client Access & Legal Grounding

### Client Access Channels
* **Responsive Web Application**: High-performance, accessible desktop interface for complex administrative workflows, evaluations, and tender drafting.
* **Mobile Browser (PWA-Ready)**: Streamlined, touch-optimized portal enabling startups and field managers to review alerts and submit milestone proof from mobile devices.

### Legal Grounding & Regulatory Architecture
The entire platform architecture is engineered to enforce compliance with public procurement statutory frameworks:
* **GFR Rule 173(i) & 170(i)**: Exemption of recognized DPIIT startups and MSMEs from prior turnover, prior experience, and Earnest Money Deposit (EMD) requirements.
* **GFR Rule 192(iv)**: Strict algorithmic enforcement of Quality and Cost Based Selection (QCBS) weighting limits (technical $\le 80\%$, cost $\ge 20\%$).
* **CVC Circular 04/04/21 & Article 14**: Strict prohibition against single-vendor nomination awards; verified pilot metrics form the objective benchmark for subsequent open competitive tenders.

---

## 5. End-to-End Operational Lifecycle

```
Stage 1: Problem Formulation & Approval
Dept Admin ──> Challenge Owner (CO) ──> Formulate PS (Baseline + Target) ──> Admin Approval ──> Published

Stage 2: Startup Application & Evaluation
Startup ──> Submit Stage A ──> DPIIT Eligibility Verification ──> Evaluators Rubric Scoring ──> Shortlist Top-N

Stage 3: Sandboxed Pilot & Integrity Sealing
Admin Appoints PM ──> Sandbox Milestones ──> Startup Submits Evidence ──> PM Validates ──> SHA-256 Seal ──> Payment Released

Stage 4: Post-Pilot Independent Audit & Tender Bridge
Procurement Officer ──> Independent Audit ──> Verified Pilot Record (VPR) ──> Open Tender Spec Auto-Generated (GeM)
```

---

## 6. Full Technology Architecture Summary

| Layer | Component | Functionality |
| :--- | :--- | :--- |
| **Layer 1: User & Access** | Multi-Stakeholder Roles | 6 dedicated personas: Visitor, Startup, Dept Admin, CO, PM, PO |
| **Gateway: Auth** | Session Authentication & Auth.js | Encrypted session handling, credential auth, and OIDC Gov SSO |
| **Gateway: Auth** | RBAC Engine | Action-level authorization & Segregation of Duties |
| **Layer 2: Application** | Challenge Studio & Evaluation Hub | Multi-step problem formulation, rubric scoring, GFR weighting |
| **Layer 2: Application** | Pilot Workspace & Procurement Bridge | Milestone tracking, cure periods, VPR generation, tender drafting |
| **Layer 3: Core Services** | Workflow Engine & Document Service | Finite State Machine transitions, file management, SHA-256 sealing |
| **Layer 3: Core Services** | Audit Logger & Notification Service | Append-only event history, multi-channel email/SMS alerting |
| **Layer 4: Data & Evidence** | PostgreSQL & Prisma ORM | Relational schema with referential integrity |
| **Layer 4: Data & Evidence** | Evidence Trail & Cryptographic Seals | Tamper-evident SHA-256 milestone digests |
| **Layer 4: Data & Evidence** | Redis Cache & Object Storage | In-memory cache, background queues, and S3-compatible evidence storage |
| **Layer 4: Data & Evidence** | Search Index | Vector & text indexing for challenge-startup matchmaking |
| **Layer 5: Integrations** | GeM / MahaTenders Adapter | Direct tender specification export & bidding integration |
| **Layer 5: Integrations** | eSign & Digital Document Services | Aadhaar eSign & DigiLocker compliance contracts |
| **Layer 5: Integrations** | PFMS / Financial Gateway | Milestone disbursement reconciliation & payment tracking |
| **Layer 5: Integrations** | DPIIT Verification API | Real-time startup recognition & exemption validation |
| **Layer 6: Security** | Security & Governance Suite | SoD guards, TLS 1.3, AES-256 encryption, audit timeline |
| **Layer 7: DevOps** | Container & Cloud Infrastructure | Docker, GitHub Actions CI/CD, cloud scaling, telemetry, backups |
