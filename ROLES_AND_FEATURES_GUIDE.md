# Udyam Sandhi — Platform Roles, Features & Workflow Guide

> **Project Reference:** SIH 2026 (Problem Statement: SIH26136)  
> **Platform:** Udyam Sandhi — Startup-Friendly Public Procurement & Innovation Platform  
> **Document Purpose:** Complete operational documentation of all platform roles, features, workflows, and regulatory compliance frameworks.

---

## 📑 Table of Contents
1. [Executive Summary & Core Philosophy](#1-executive-summary--core-philosophy)
2. [Role-Based Access Control & Separation of Duties (SoD)](#2-role-based-access-control--separation-of-duties-sod)
3. [Complete Guide to All 5 Roles](#3-complete-guide-to-all-5-roles)
   - [Role 1: Startup (Innovator)](#role-1-startup-innovator)
   - [Role 2: Department Admin (Govt)](#role-2-department-admin-govt)
   - [Role 3: Challenge Owner (Govt)](#role-3-challenge-owner-govt)
   - [Role 4: Pilot Manager (Govt)](#role-4-pilot-manager-govt)
   - [Role 5: Procurement Officer (Govt)](#role-5-procurement-officer-govt)
4. [Newly Added Specialized Features](#4-newly-added-specialized-features)
5. [End-to-End Operational Lifecycle (Workflow)](#5-end-to-end-operational-lifecycle-workflow)
6. [Regulatory & Legal Compliance Framework](#6-regulatory--legal-compliance-framework)

---

## 1. Executive Summary & Core Philosophy

**Udyam Sandhi** is a digital procurement innovation platform engineered to eliminate structural barriers that prevent emerging Indian tech startups from deploying solutions for government departments.

Under traditional General Financial Rules (GFR 2017), startups face critical bottlenecks:
- Mandatory prior annual turnover requirements (often crores of rupees).
- Mandatory prior experience requirements (e.g., 3–5 years of government execution).
- Upfront Earned Money Deposit (EMD) financial lock-in.

Udyam Sandhi operationalizes legal GFR sandbox exemptions (**Rule 161(iv)**, **Rule 170**, **Rule 173**, **Rule 192(iv)**, and **Rule 194**) to provide:
1. **Pilot Sandbox Trials:** Low-risk, milestone-based funded deployments.
2. **Cryptographically Sealed Evidence:** SHA-256 integrity hashes on field deliverables.
3. **Verified Pilot Records (VPR):** Non-repudiable proof of success.
4. **Citation Adoption:** Direct scale-up procurement across ministries without restarting fresh tender cycles.

---

## 2. Role-Based Access Control & Separation of Duties (SoD)

To eliminate corruption risks and audit objections, Udyam Sandhi strictly enforces **Separation of Duties (SoD)**:
- **Challenge Creator cannot evaluate or approve their own pilot.**
- **Evaluators cannot approve financial milestone disbursements.**
- **Pilot Managers cannot issue final Verified Pilot Records (VPRs) or commercial contracts.**
- **Department Admins govern role assignments to eliminate conflicts of interest.**

---

## 3. Complete Guide to All 5 Roles

---

### Role 1: Startup (Innovator)

| Attribute | Details |
|:---|:---|
| **Role Group** | Innovator / Vendor Ecosystem |
| **Login Email** | `startup@example.com` |
| **Login Password** | `password123` |
| **Primary Responsibility** | Discover operational challenges, apply without EMD, execute sandbox trials, submit verifiable milestone deliverables |

#### Key Features & How They Work:
1. **Startup Profile & DPIIT Context:**
   - Displays DPIIT recognition badge, Sector binding (*Defence & Aerospace, Agritech, Smart Cities*), and current TRL (Technology Readiness Level).
2. **AI Profile & TRL Parser:**
   - **Location:** Startup Dashboard (Bottom section).
   - **Functionality:** Startups paste raw text from their pitch deck, product documentation, or technical abstract.
   - **Action:** Clicking **"Run AI Parse"** triggers algorithmic extraction of:
     - **Estimated TRL Level (TRL 1–9)** with reasoning.
     - **Primary Tech Domain / Sector** (e.g., `DroneRobotics`, `CleanEnergy`).
     - **Technology Tags** (e.g., `[Computer Vision]`, `[Obstacle Avoidance]`, `[Edge AI]`).
   - Automatically synchronizes with the startup's live profile for challenge matching.
3. **Discover Challenges (`/discovery`):**
   - Browse challenges published by Central Ministries and State Departments.
   - Filter by domain, GFR exemption type, pilot duration, and budget.
4. **Stage A Application Submission:**
   - Apply without Earned Money Deposit (EMD) or prior revenue requirements (via GFR 170/173 exemptions).
   - Submit technical approach, milestone schedule, and budget breakdown.
5. **Pilot Workspace (`/pilots`):**
   - Real-time milestone tracker for awarded pilots.
   - Deliverable upload: Upload PDF technical logs, test telemetry, sensor data.
   - Automatic SHA-256 cryptographic seal generation upon submission.
   - Track payment release status per milestone.
6. **Cure Period Hub (`/pilots/[id]/cure`):**
   - If a milestone is rejected by the Pilot Manager, a 14-day cure period ticket is opened.
   - Startups can submit rectified evidence without immediate project cancellation or disqualification.

---

### Role 2: Department Admin (Govt)

| Attribute | Details |
|:---|:---|
| **Role Group** | Ministry / Department Leadership |
| **Login Email** | `admin@gov.in` |
| **Login Password** | `password123` |
| **Primary Responsibility** | Departmental governance, SoD enforcement, system audit monitoring, inter-ministry citation adoption |

#### Key Features & How They Work:
1. **Role Governance (`/roles`):**
   - Appoints and revokes department roles: Challenge Owners, Pilot Managers, and Procurement Officers.
   - Audits conflict of interest declarations across departmental personnel.
2. **System Activity Ledger (`/dashboard/activity`):**
   - Complete immutable audit trail of all platform events.
   - Tracks challenge creation, exemption declarations, evaluation submissions, milestone decisions, payment releases, and VPR generation.
   - Auto-refreshes every 30 seconds for live audit oversight.
3. **Startup Comparison Matrix (`/evaluations/compare`):**
   - Select multiple shortlisted startups on the same challenge.
   - Side-by-side analytical comparison of:
     - Aggregate Technical Evaluation Score.
     - Sector & Technology Tags Overlap.
     - GFR 170/173 Statutory Eligibility.
     - Historical Verified Pilot Records (VPR count).
4. **Solutions Directory (`/solutions`):**
   - Explore verified solutions from peer departments.
   - Initiate formal Citation Adoption requests to scale proven innovations into their own ministry.

---

### Role 3: Challenge Owner (Govt)

| Attribute | Details |
|:---|:---|
| **Role Group** | Department Operational Division |
| **Login Email** | `owner@gov.in` |
| **Login Password** | `password123` |
| **Primary Responsibility** | Formulate problem statements, define evaluation criteria, select GFR legal basis, shortlist applicants |

#### Key Features & How They Work:
1. **Challenge Studio (`/studio/new`):**
   - Draft operational challenge statements.
   - **Legal Sandbox Selection:**
     - *Rule 161(iv) GFR 2017:* Pilot trials and innovation testing.
     - *Rule 194 GFR 2017:* Swiss Challenge / innovative unsolicited proposals.
   - Evaluation Criteria builder with customizable weights (e.g., Tech Feasibility 40%, Resilience 30%, Cost 30%).
   - Define baseline metrics, target pilot metrics, budget caps, and timeline.
2. **AI Smart Shortlist / Matching Engine (`/evaluations/matches/[challengeId]`):**
   - Automatically scores and ranks all applicants using the multi-factor matching engine:
     - `Match Score = Domain(30) + TRL(25) + GFR(20) + Tags(15) + VPR(10)`
   - Displays Explainable AI reasoning bullets explaining why each startup received their score.
3. **Application Evaluations (`/evaluations`):**
   - Score Stage A proposals against weighted criteria.
   - Sign digital conflict of interest declarations prior to evaluation.

---

### Role 4: Pilot Manager (Govt)

| Attribute | Details |
|:---|:---|
| **Role Group** | Field Operations & Sandbox Supervision |
| **Login Email** | `pilot@gov.in` |
| **Login Password** | `password123` |
| **Primary Responsibility** | Supervise real-world sandbox execution, verify milestone deliverables, provide field feedback |

#### Key Features & How They Work:
1. **Pilot Workspace (`/pilots/[id]`):**
   - Oversee execution of awarded pilot projects.
   - Inspect milestone deliverables, telemetry, and evidence documents submitted by startups.
2. **Milestone Verification Decisions:**
   - **Approve:** Validates deliverable meets specifications; triggers milestone payment request.
   - **Reject with Cure Period:** If deliverable fails test parameters, opens a Cure Period Ticket (default 14 days) with specific remediation instructions.
3. **Field Feedback Module (`/pilots/[id]/feedback`):**
   - Submit field evaluation scores (1 to 5 stars) across standard categories:
     - *Overall*, *Usability*, *Reliability*, *Speed*, *Accuracy*.
   - Log qualitative field observations (e.g., thermal sensor performance, flight endurance).
   - Generates category breakdown analytics and average ratings.
4. **Payment Release Trigger:**
   - Authorizes milestone tranches (e.g., 25%, 35%, 40%) upon deliverable verification.

---

### Role 5: Procurement Officer (Govt)

| Attribute | Details |
|:---|:---|
| **Role Group** | Finance & Commercial Contracting |
| **Login Email** | `procurement@gov.in` |
| **Login Password** | `password123` |
| **Primary Responsibility** | Regulatory compliance audit, VPR issuance, Audit Dossier PDF generation, citation procurement |

#### Key Features & How They Work:
1. **Verified Pilot Records (VPR) (`/records`):**
   - Access completed pilots that have passed all milestones and independent validation.
   - Inspect cryptographic SHA-256 integrity seals for each milestone deliverable.
2. **Audit & Compliance Dossier PDF (`/records/[id]/dossier`):**
   - Formal procurement dossier for CVC (Central Vigilance Commission) and CAG audit compliance:
     - **Section 1:** CVC Circular 04/04/21 Compliance Declaration (DPIIT single-source justification).
     - **Section 2:** QCBS (Quality & Cost Based Selection) Scorecard under GFR Rule 192(iv).
     - **Section 3:** Cryptographic Integrity Seal Ledger (SHA-256 hashes of deliverables).
     - **Section 4:** Milestone Completion Timeline & Disbursement Audit.
     - **Section 5:** VPR Outcome Summary & Validation Verdict.
   - **"Download / Print PDF" Button:** Direct print/export to PDF for physical and digital records.
3. **Citation Adoption Management (`/solutions/[id]`):**
   - Review and approve Citation Adoption requests from other ministries.
   - Enables legally compliant procurement without running a duplicate RFP/tender cycle.

---

## 4. Newly Added Specialized Features

| Feature | Primary Route | User Roles | Description |
|:---|:---|:---|:---|
| **AI Profile & TRL Parser** | `/dashboard` | Startup | Auto-extracts TRL (1–9), domain, and keywords from pitch decks using NLP heuristic parsing |
| **Algorithmic Matching Engine** | `/evaluations/matches/[challengeId]` | Challenge Owner, Dept Admin | Ranks startups based on Domain, TRL, DPIIT status, and past VPR track records with Explainable AI |
| **Citation Adoption Directory** | `/solutions` & `/solutions/[id]` | All Roles | Public portal of proven solutions with SHA-256 verification and inter-departmental adoption requests |
| **Audit Dossier PDF Export** | `/records/[id]/dossier` | Procurement Officer, Dept Admin | Printable, comprehensive compliance dossier meeting CVC Circular 04/04/21 & GFR Rule 192(iv) standards |
| **Startup Comparison Matrix** | `/evaluations/compare` | Challenge Owner, Dept Admin | Side-by-side analytical matrix of competing startup proposals and technical metrics |
| **Field Feedback Module** | `/pilots/[id]/feedback` | Pilot Manager, Dept Admin | 5-star multi-category feedback widget with category-wise performance analytics |
| **Cure Period Hub** | `/pilots/[id]` | Startup, Pilot Manager | 14-day remediation mechanism allowing startups to rectify rejected milestones |
| **Multilingual Interface** | Header Toggle (`[EN] [HI] [MR]`) | All Roles | Real-time English, Hindi, and Marathi translations across core portal components |
| **System Activity Ledger** | `/dashboard/activity` | Dept Admin, Challenge Owner | Immutable chronological audit trail of all platform events with 30-second live auto-refresh |

---

## 5. End-to-End Operational Lifecycle (Workflow)

```
[Phase 1: Challenge Definition]
  Challenge Owner creates challenge in Studio
  → Selects GFR Exemption (Rule 161(iv) or 194)
  → Defines evaluation criteria & target TRL
  → Challenge published on portal

[Phase 2: Discovery & Application]
  Startup uses AI Profile Parser to update TRL & tags
  → Discovers Challenge on /discovery
  → Submits Stage A proposal without EMD (GFR 170/173)

[Phase 3: Evaluation & Shortlisting]
  AI Matching Engine ranks applicants (/evaluations/matches/[id])
  → Evaluators submit scores & conflict declarations
  → Dept Admin reviews Startup Comparison Matrix (/evaluations/compare)
  → Winning startup selected for Pilot Sandbox

[Phase 4: Pilot Execution & Milestone Tracking]
  Pilot Workspace activated (/pilots/[id])
  → Startup uploads deliverable evidence → SHA-256 seal generated
  → Pilot Manager inspects deliverable
      ├─ APPROVED → Milestone payment released
      └─ REJECTED → 14-Day Cure Period ticket opened → Startup cures deliverable
  → Pilot Manager logs Field Feedback (/pilots/[id]/feedback)

[Phase 5: Validation, VPR & Audit Dossier]
  Independent Validator submits final review
  → Verified Pilot Record (VPR) generated with tamper-evident hashes
  → Procurement Officer exports Audit & Compliance Dossier PDF (/records/[id]/dossier)
  → Complies with CVC Circular 04/04/21 & GFR Rule 192(iv)

[Phase 6: Citation Adoption & Scale]
  Proven solution listed on Solutions Directory (/solutions)
  → Other government departments adopt via Citation Adoption
  → Direct procurement contract without duplicate tender cycle
```

---

## 6. Regulatory & Legal Compliance Framework

Udyam Sandhi is designed in strict compliance with the following statutory provisions:

1. **GFR 2017 Rule 161(iv) — Special Methods of Procurement:**
   - Authorizes execution of innovation pilots and trial contracts without standard restrictive tender conditions.
2. **GFR 2017 Rule 170 — Earned Money Deposit (EMD) Waiver:**
   - Fully exempts DPIIT-recognized startups and MSMEs from bid security / EMD requirements.
3. **GFR 2017 Rule 173 — Prior Experience & Turnover Relaxation:**
   - Waives requirements for prior turnover and past operational years for DPIIT-recognized startups.
4. **GFR 2017 Rule 192(iv) — Quality and Cost Based Selection (QCBS):**
   - Provides legal framework for weighted technical-cum-commercial evaluation scorecards.
5. **GFR 2017 Rule 194 — Swiss Challenge Method:**
   - Permits consideration of innovative unsolicited technological solutions.
6. **CVC Circular No. 04/04/21 (dated 15 March 2021):**
   - Central Vigilance Commission directive permitting single-source / non-competitive commercial scale-up for products successfully proven through verified government pilot programmes.
