# Codebase Audit Report: Udyam Sandhi
**Generated**: September 29, 2026  
**Status**: Factual Codebase Review (Active Code vs. Architecture Claims)  
**Target Repository**: `mudit-code/Udyam-Sandhi` (Smart India Hackathon 2026 - PS SIH_26136)

---

## 1. ROLES

In `prisma/schema.prisma` (lines 32–46), `Role` is modeled as a dynamic relation table (`model Role { id String, name String @unique }`), rather than a static Prisma enum.

There is a fundamental discrepancy between the **roles seeded for demo personas** and the **roles enforced in server action authorization guards**.

### A. Seeded Roles (`prisma/seed.ts` & `src/components/RoleSelect.tsx`)
1. **`DEPARTMENT_ADMIN`**:
   - **Real code responsibilities**: Can review applications for their assigned department (`src/app/actions/application.ts:131`), assign evaluators (`src/app/actions/evaluation.ts:9`), shortlist applications and create pilots (`src/app/actions/evaluation.ts:119`), **exclusively process milestone payments** (`src/app/actions/pilot.ts:98`), and submit post-pilot procurement reviews (`src/app/actions/pilot.ts:203`).
   - **What it cannot do**: Cannot publish challenges (hard-blocked by `src/app/actions/challenge.ts:81`).
2. **`CHALLENGE_OWNER`**:
   - **Real code responsibilities**: Can open the challenge creation wizard (`src/app/(dashboard)/studio/new/page.tsx:7`), draft and submit challenges (`src/app/actions/challenge.ts:47`), and **approve/reject pilot milestones** (`src/app/actions/pilot.ts:46`).
   - **What it cannot do**: Cannot publish challenges, evaluate applications, or process payments.
3. **`PILOT_MANAGER`**:
   - **Real code responsibilities**: **Effectively zero operational authority.** There is no permission check for `PILOT_MANAGER` anywhere in the server action logic. Milestone approvals are checked against `CHALLENGE_OWNER` or `GOVERNMENT_APPROVER`, not `PILOT_MANAGER`.
4. **`PROCUREMENT_OFFICER`**:
   - **Real code responsibilities**: **Effectively zero operational authority.** There is no permission check for `PROCUREMENT_OFFICER` in any server action. Milestone payouts are locked to `DEPARTMENT_ADMIN` (`src/app/actions/pilot.ts:98`), validation reviews are locked to `VALIDATOR` (`src/app/actions/pilot.ts:138`), and procurement sign-offs are locked to `DEPARTMENT_ADMIN` / `GOVERNMENT_APPROVER` (`src/app/actions/pilot.ts:203`).
5. **`STARTUP`**:
   - **Real code responsibilities**: Can initialize applications (`src/app/actions/application.ts:8`), save drafts, submit proposals, restart applications upon rejection, and upload milestone evidence (`src/app/actions/pilot.ts:10`).
   - **UI Disconnect**: Multiple dashboard pages (`src/app/(dashboard)/discovery/[id]/page.tsx:36`, `src/app/(dashboard)/applications/page.tsx:11`, `src/app/(dashboard)/pilots/page.tsx:12`) check for role strings `'STARTUP_ADMIN'` or `'STARTUP_TEAM_MEMBER'`, hiding the "Apply" CTA for accounts seeded strictly with `'STARTUP'`.

### B. Ghost / Unseeded Roles (Checked in code, missing from seed script)
6. **`GOVERNMENT_APPROVER`**: Hardcoded as the **only** role permitted to publish challenges (`src/app/actions/challenge.ts:81`) and access the review screen (`src/app/(dashboard)/studio/[id]/review/page.tsx:8`).
7. **`VALIDATOR`**: Hardcoded as the **only** role permitted to submit independent validation reviews (`src/app/actions/pilot.ts:138`).

---

## 2. REMOVED ROLES

**Neither "Independent Validator" nor "Government Approver" was removed from the active codebase.** Both are actively checked and required by server action guards:

- **`GOVERNMENT_APPROVER`**:
  - Enforced in `src/app/actions/challenge.ts:81` (`r.role.name === 'GOVERNMENT_APPROVER'`)
  - Enforced in `src/app/(dashboard)/studio/[id]/review/page.tsx:8`
  - Enforced as an allowed actor in `src/app/actions/pilot.ts:46`, `src/app/actions/pilot.ts:203`, `src/app/actions/evaluation.ts:9`, `src/app/actions/evaluation.ts:119`, and `src/app/actions/application.ts:131`.
- **`VALIDATOR` ("Independent Validator")**:
  - Enforced in `src/app/actions/pilot.ts:138` (`r.role.name === 'VALIDATOR'`)
  - Enforced in `src/app/actions/application.ts:143`
  - Enforced in `src/app/(dashboard)/pilots/[id]/page.tsx:30` and `src/app/(dashboard)/dashboard/page.tsx:12`.

**Finding**: When the seed data and UI persona switcher were updated to the 5 standard roles (`DEPARTMENT_ADMIN`, `CHALLENGE_OWNER`, `PILOT_MANAGER`, `PROCUREMENT_OFFICER`, `STARTUP`), the backend server action guards were not updated. Neither role was absorbed cleanly by `DEPARTMENT_ADMIN` or `PROCUREMENT_OFFICER`.

---

## 3. APPROVAL AUTHORITY

The only role account with permission to approve and publish a challenge in the running code is **`GOVERNMENT_APPROVER`**.

### Enforcing Code Locations
1. **Server Action Guard** (`src/app/actions/challenge.ts:79–83`):
```typescript
export async function publishChallengeAction(challengeId: string) {
  const user = await getSimulationUser();
  if (!user || !user.roles.some(r => r.role.name === 'GOVERNMENT_APPROVER')) {
    throw new Error("Unauthorized: Only Approvers can publish challenges.");
  }
```

2. **Studio Review Route Guard** (`src/app/(dashboard)/studio/[id]/review/page.tsx:7–9`):
```typescript
if (!user || !user.roles.some(r => r.role.name === 'GOVERNMENT_APPROVER')) {
  redirect('/studio');
}
```

**Consequence**: Users seeded as `DEPARTMENT_ADMIN` (e.g., Alice) are blocked from approving and publishing challenges.

---

## 4. CONFLICT-OF-INTEREST ENFORCEMENT

**Plainly, NO.** There is no code anywhere in the project that prevents the same user from acting as both the Pilot Manager and the Procurement Officer on the same challenge or pilot.

### What Actually Exists:
1. **Milestone Approver vs. Payment Processor** (`src/app/actions/pilot.ts:110–112`):
```typescript
if (payment.milestone.approvedById === user.id) {
  throw new Error("Segregation of Duties Violation: You cannot process a payment for a milestone you approved.");
}
```
2. **Evaluator Self-Declared Conflict Lock** (`src/app/actions/evaluation.ts:78`):
```typescript
if (assignment.conflictDeclared) throw new Error("Cannot submit with conflict");
```
3. **Unimplemented Guardrail Comment** (`src/app/actions/pilot.ts:149–150`):
```typescript
// Independence check: Validator cannot be CO, Evaluator etc.
// We just rely on role segregation for MVP.
```

---

## 5. WHAT'S ACTUALLY WORKING END TO END

| Stage | Functional Status | Details & Broken / Stubbed Points |
| :--- | :--- | :--- |
| **Stage 1: Challenge Definition** | **Working (with publishing block)** | The 8-step wizard (`ChallengeWizard.tsx`) works end-to-end (budget caps, metric definitions, milestone templates, draft/submit). However, approving and publishing is blocked because it requires `GOVERNMENT_APPROVER` rather than `DEPARTMENT_ADMIN`. |
| **Stage 2: Discovery & Stage A Proposal** | **Working (with role mismatch)** | Published challenges render on `/discovery`. Startups can draft, save, and submit proposals. However, `/discovery/[id]` checks for `STARTUP_ADMIN`/`STARTUP_TEAM_MEMBER`, hiding the "Apply" CTA for accounts seeded as `STARTUP`. |
| **Stage 3: Eligibility Screening** | **Half-Built (100% Manual)** | The claimed "Automated DPIIT Screening Engine" does not exist in code. It is an entirely manual admin click action (`reviewEligibility`). Re-application upon ineligibility is functional. |
| **Stage 4: Evaluation & Pilot Shortlisting** | **Working** | Blind evaluator assignment, conflict-of-interest locking, and rubric scoring work. Shortlisting an application creates a `Pilot` record and clones milestone templates. |
| **Stage 5: Milestone Execution & Sealing** | **Working** | Startups upload milestone evidence strings/links. Milestone approval mints a real SHA-256 seal (`sha256:...`) and generates a `PaymentRequest` in `REQUESTED` status. |
| **Stage 6: Payment Disbursal** | **Working** | `DEPARTMENT_ADMIN` can process payments to `PAID` with segregation of duties enforced (payer $\neq$ approver). |
| **Stage 7: Independent Validation** | **Half-Built / Blocked** | Blocked because `submitValidation` demands the unseeded `VALIDATOR` role. Additionally, `src/app/actions/pilot.ts:173` hardcodes `departmentName: 'Mock Department'` into `VerifiedPilotRecord`. |
| **Stage 8: Post-Pilot Procurement Review** | **Partially Working** | `/records/[id]` allows recording procurement outcomes (`SCALED`, `EXTENDED`, `CLOSED`) and route decisions. GeM/MahaTenders export is purely simulated UI text; no real external API or file exporter exists. |

---

## 6. WHAT'S NOT BUILT YET (From Claimed Tier 0 / Core Scope)

1. **Automated DPIIT / Startup India Screening Engine**: Claimed as automated verification; in reality, it is 100% manual admin review via `reviewEligibility`.
2. **Cure Period Workflow**: Claimed in README diagrams and descriptions ("Cure Period Granted before Termination"); no schema models, fields, server actions, or UI components exist.
3. **Pilot Manager Authority**: Claimed to schedule trials and approve milestones; active code checks `CHALLENGE_OWNER` or `GOVERNMENT_APPROVER`.
4. **Procurement Officer Authority**: Claimed to validate pilots, audit evidence, and draft specifications; active code locks validation to `VALIDATOR` and payouts to `DEPARTMENT_ADMIN`.
5. **Real External Integrations**: GeM tender exporter, DPIIT API sync, and CAG regulatory export are non-existent external mocks.
6. **Binary File Storage Pipeline**: Milestone evidence accepts a text string/link; no S3/Blob file upload infrastructure exists.
7. **Production Auth / SSO**: The platform uses mock simulation cookies (`auth_persona_id`) and bcrypt hashes, not government SSO or Auth.js.

---

## 7. DEVIATIONS (Active Code vs. README.md)

1. **Challenge Publishing Authority**:
   - *README*: *"Dept Admin reviews PS -> Approves & Publishes"*
   - *Code*: `src/app/actions/challenge.ts:81` strictly enforces `GOVERNMENT_APPROVER`, rejecting `DEPARTMENT_ADMIN`.
2. **Milestone Approver**:
   - *README*: *"Pilot Manager reviews and approves/rejects"*
   - *Code*: `src/app/actions/pilot.ts:46` strictly enforces `CHALLENGE_OWNER || GOVERNMENT_APPROVER`, locking out `PILOT_MANAGER`.
3. **Pilot Validation Authority**:
   - *README*: *"Procurement Officer: Independent Audit of Pilot Evidence"*
   - *Code*: `src/app/actions/pilot.ts:138` strictly enforces `VALIDATOR`, locking out `PROCUREMENT_OFFICER`.
4. **Payment Disbursal Role**:
   - *README*: *"Procurement Officer (Segregated Role): Processes Payment"*
   - *Code*: `src/app/actions/pilot.ts:98` strictly enforces `DEPARTMENT_ADMIN`, locking out `PROCUREMENT_OFFICER`.
5. **Role Naming Inconsistencies**:
   - Seed script creates `STARTUP`; UI pages look for `STARTUP_ADMIN` and `STARTUP_TEAM_MEMBER`.
   - Seed script creates `DEPARTMENT_ADMIN`, `PILOT_MANAGER`, `PROCUREMENT_OFFICER`; server actions check `GOVERNMENT_APPROVER` and `VALIDATOR`.
6. **Hardcoded Mock Department**:
   - `src/app/actions/pilot.ts:173` hardcodes `departmentName: 'Mock Department'` into `VerifiedPilotRecord` instead of resolving the actual department relation.
7. **Conflict-of-Interest Claims**:
   - README claims strict automated separation of duties (`ChallengeOwner != PilotManager != ProcurementOfficer`). In active code, no check prevents one user from holding or executing these roles simultaneously.
