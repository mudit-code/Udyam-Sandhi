Viewed UdyamSandhi%20%E2%80%94%20Full%20Technical%20Architecture.html:35-100
Viewed UdyamSandhi%20%E2%80%94%20Full%20Technical%20Architecture.html:120-220

Udyam Sandhi portal par **5 alag-alag Roles** hain. Har ek role ka ek specific purpose aur **Separation of Duties (SoD)** compliance hai, jisse koi bhi single user pure process ko akele manipulate na kar sake.

Aapke login page par dropdown mein ye **5 roles** hain:

1. **Startup (Innovator)**
2. **Department Admin (Govt)**
3. **Challenge Owner (Govt)**
4. **Pilot Manager (Govt)**
5. **Procurement Officer (Govt)**

Neeche har ek role ka **Login Credentials**, **Dashboard Features**, **Screens/Routes**, aur **Step-by-Step Kaam karne ka tareeka** simple Hindi/Hinglish mein detail mein explain kiya gaya hai:

---

## 1. 🚀 Role: Startup (Innovator)

> **Login Details:**
>
> - **Role Dropdown:** `Startup`
> - **Email:** `startup@example.com`
> - **Password:** `password123`

### Is Role ka Maqsad (Purpose):

Tech startups, innovators aur DPIIT-recognized MSMEs jo Government challenges ke liye innovate karte hain aur pilot deploy karte hain.

### Startup Dashboard par kya-kya dikhta hai:

1. **Active Profile & DPIIT Context:** Startup ka naam (e.g. _Astra Robotics_), DPIIT registration status, registered sector aur current TRL level.
2. **AI Profile & TRL Parser (New Feature):**
   - Startup yahan apna pitch deck ya product summary paste karta hai.
   - **"Run AI Parse"** par click karne par AI turant auto-extract karta hai:
     - **TRL Level (1–9)** (Technology Readiness Level)
     - **Domain/Sector** (e.g., Defence, Drone Robotics, Agritech)
     - **Technology Tags** (e.g., `Computer Vision`, `Obstacle Avoidance`)
   - Ye tags automatically startup ke profile mein save ho jaate hain.
3. **Discover Challenges (`/discovery`):**
   - Government departments dwara post kiye gaye operational challenges ki list.
   - Startups eligibility criteria (DPIIT exemption, turnover relaxation, GFR 170/173 rules) check karke direct Stage A application submit kar sakte hain bina kisi EMD (Earned Money Deposit) ke.
4. **My Applications (`/applications`):**
   - Apni submit ki hui applications ka status dekh sakte hain (Pending, Shortlisted, Selected for Pilot).
5. **Pilot Workspaces (`/pilots`):**
   - Jab startup pilot ke liye select ho jaata hai, to yahan milestone tracking hoti hai.
   - Har milestone ka deliverable/evidence (PDF report, video, code, sensor log) upload karna.
   - Har milestone ke saath **SHA-256 cryptographic seal** generate hota hai.
   - Milestone approve hone par payment release request track hoti hai.
6. **Cure Period Hub (New Feature):**
   - Agar Pilot Manager kisi evidence ko reject karta hai, to startup ko 14 din ka **Cure Period** milta hai jisme wo corrected evidence submit karke apna milestone pass kar sakta hai.
7. **Proven Solutions Directory (`/solutions`):**
   - Pure portal par verified pilots aur success stories dekh sakte hain.

---

## 2. 🛡️ Role: Department Admin (Govt)

> **Login Details:**
>
> - **Role Dropdown:** `Department Admin`
> - **Email:** `admin@gov.in`
> - **Password:** `password123`

### Is Role ka Maqsad (Purpose):

Department (Ministry) ka administrative head jo overall governance, roles assignment aur integrity audit dekhta hai.

### Department Admin Dashboard par kya-kya dikhta hai:

1. **Manage Roles (`/roles`):**
   - **Separation of Duties (SoD) Governance:** Admin decide karta hai ki kaun Challenge Owner hoga, kaun Pilot Manager aur kaun Procurement Officer.
   - GFR guidelines ke mutabiq ek hi vyakti Challenge create aur usi ka pilot approve nahi kar sakta, Admin ye rules enforce karta hai.
2. **System Activity Ledger / Audit Activity (`/dashboard/activity`) (New Feature):**
   - Real-time immutable audit trail.
   - Portal par hone wali har ek activity chronological order mein timestamps ke saath dikhti hai:
     - Kab Challenge create hua
     - Kab GFR exemption confirm hui
     - Kab Evaluation score submit hua
     - Kab Milestone verify hua
     - Kab Verified Pilot Record (VPR) generate hua
   - Auto-refresh har 30 seconds mein naye audit logs dikhata hai.
3. **Startup Comparison Matrix (`/evaluations/compare`) (New Feature):**
   - Kisi bhi challenge ke top 2 ya 3 competing startups ko side-by-side table mein compare kar sakte hain:
     - Sector & Tech Stack overlap
     - Aggregate Tech Evaluation Score
     - GFR 170/173 Eligibility
     - Past Verified Pilots (VPR count)
4. **Citation Adoption & Solutions Directory (`/solutions`):**
   - Doosri ministries ke successful verified solutions ko dekhkar apni department mein directly adopt karne ka decision lena (GFR non-tender scale-up).

---

## 3. 📋 Role: Challenge Owner (Govt)

> **Login Details:**
>
> - **Role Dropdown:** `Challenge Owner`
> - **Email:** `owner@gov.in`
> - **Password:** `password123`

### Is Role ka Maqsad (Purpose):

Field department ka officer jo ground reality ke problem statement ko define karta hai aur startups ko shortlist karta hai.

### Challenge Owner Dashboard par kya-kya dikhta hai:

1. **Create Challenge Studio (`/studio/new`):**
   - Naya government problem statement draft karna.
   - **Legal Sandbox / GFR Exemption Basis select karna:**
     - _Rule 161(iv) GFR 2017:_ Innovation sandbox pilots.
     - _Rule 194:_ Swiss challenge / innovative unsolicited proposals.
   - Evaluation Criteria define karna (e.g. Technical Feasibility 40%, Operational Resilience 30%, Cost Efficiency 30%).
   - Budget cap, duration aur DPIIT criteria set karna.
2. **AI Smart Shortlist / Matching Engine (`/evaluations/matches/[challengeId]`) (New Feature):**
   - Jab startups apply karte hain, to AI Matching Engine sabhi startups ko automatically rank karta hai:
     - **Domain Alignment:** Challenge requirement ke saath tech domain match.
     - **TRL Fit:** Challenge ke pilot duration ke mutabiq startup ka TRL level check karna.
     - **GFR & DPIIT Eligibility:** Exemption rules check karna.
     - **Past VPR Track Record:** Agar startup ne pehle koi pilot successfully complete kiya hai to bonus points.
   - **Explainable AI Reasoning:** Officer ko har score ka reason bullet points mein dikhata hai taaki decision unbiased rahe.
3. **Evaluate Startups (`/evaluations`):**
   - Stage A applications ko criteria-wise score dena (/100).
   - Conflict of interest declaration submit karna.

---

## 4. ⚙️ Role: Pilot Manager (Govt)

> **Login Details:**
>
> - **Role Dropdown:** `Pilot Manager`
> - **Email:** `pilot@gov.in`
> - **Password:** `password123`

### Is Role ka Maqsad (Purpose):

Ground pilot trial ko execute aur monitor karne wala in-charge. Real-world testing ko supervise karta hai.

### Pilot Manager Dashboard par kya-kya dikhta hai:

1. **Pilot Workspaces (`/pilots/[id]`):**
   - Active pilot projects ka live tracker.
   - Startups dwara submit kiye gaye milestones ke deliverables check karna.
2. **Milestone Review & Verification:**
   - **Approve:** Deliverable satisfactory hai to approve karta hai, jisse milestone ka **Payment Release Request** trigger ho jaata hai.
   - **Reject with Cure Period (New Feature):** Agar evidence mein kami hai, to startup ko direct disqualify karne ke bajaye _Cure Period Ticket_ issue karta hai (with 14 days timer) aur rejection reason likhta hai.
3. **Field Feedback Module (`/pilots/[id]/feedback`) (New Feature):**
   - Real-world field testing ke dauran ground performance ka 5-star rating dena:
     - Categories: _Overall_, _Usability_, _Reliability_, _Speed_, _Accuracy_.
     - Detailed field notes likhna (e.g., "Drone sustained 45 km/h winds without packet loss").
     - Average rating aur analytics progress bar real-time calculate hota hai.
4. **Milestone Payment Approval:**
   - Milestone pass hone par finance/procurement ko payment processing ke liye initiate karta hai.

---

## 5. 🏅 Role: Procurement Officer (Govt)

> **Login Details:**
>
> - **Role Dropdown:** `Procurement Officer`
> - **Email:** `procurement@gov.in`
> - **Password:** `password123`

### Is Role ka Maqsad (Purpose):

Final procurement compliance, audit clearance aur commercial contracting ka officer (GFR 192(iv) & CVC Guidelines compliance).

### Procurement Officer Dashboard par kya-kya dikhta hai:

1. **Verified Pilot Records (VPR) (`/records`):**
   - Jo pilots successfully complete ho chuke hain, unka cryptographic record check karna.
   - Har milestone ka SHA-256 integrity seal verify karna ki evidence ke saath koi chhedchhad nahi hui hai.
2. **Audit & Compliance Dossier PDF Export (`/records/[id]/dossier`) (New Feature):**
   - Complete formal procurement dossier:
     - **Section 1:** CVC Circular 04/04/21 Compliance Declaration (DPIIT single-source procurement attestation).
     - **Section 2:** QCBS (Quality & Cost Based Selection) Scorecard (Rule 192 iv).
     - **Section 3:** Cryptographic Integrity Seals (tamper-evident evidence ledger).
     - **Section 4:** Milestone Completion Timeline & Payment releases.
     - **Section 5:** VPR Outcome summary & Validation Verdict.
   - **Download / Print PDF Button:** One-click print/save for CVC, CAG audit, aur department files.
3. **Citation Adoption Approval (`/solutions/[id]`) (New Feature):**
   - Agar kisi doosri department ko ye solution adopt karna hai to unki Citation Request ko review aur formally approve karna, jisse startup ko bina naye tender ke commercial contract mil sake.

---

## 🔄 Complete Step-by-Step Flow (Kaise pura system kaam karta hai)

```mermaid
graph TD
    A[1. Challenge Owner: Creates Challenge under GFR Sandbox] --> B[2. Startup: Uses AI Parser & Applies via Stage A without EMD]
    B --> C[3. Challenge Owner: Uses AI Smart Shortlist & Evaluates Startups]
    C --> D[4. Dept Admin: Compares Startups in Comparison Matrix & Approves Pilot]
    D --> E[5. Pilot Manager: Runs Pilot Sandbox, reviews Milestones & Submits Field Feedback]
    E --> F[6. Startup: Submits Milestone Evidence / Cures discrepancies]
    F --> G[7. Procurement Officer: Validates Pilot & Generates Sealed VPR + Audit Dossier]
    G --> H[8. Other Departments: Adopt verified solution via Citation Adoption]
```

### Multilingual Feature (Sabhi Roles ke liye available):

Dashboard ke top-right corner mein `[EN]` (English), `[HI]` (Hindi), aur `[MR]` (Marathi) button hai. Kisi bhi role mein login hone ke baad language change karke portal ko apni bhasha mein chala sakte hain.
