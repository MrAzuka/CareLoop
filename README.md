# CareLoop

A symptom logging app for patients and a review dashboard for clinicians, built with Next.js 16 (App Router), React 19, Tailwind CSS v4 and Firebase (Authentication and Cloud Firestore).

Patients sign in, log how they feel (symptoms, a 1–10 severity score, how long it has lasted and an optional comment) and see their own history as a timeline. Clinicians sign in and see every patient's entries in one dashboard. They can filter by patient, severity or review status, and mark entries as reviewed. The patient then sees "Reviewed by clinician" on that entry.


---

## Table of contents

1. [Project overview](#1-project-overview)
2. [Technology stack](#2-technology-stack)
3. [Project architecture](#3-project-architecture)
4. [Features and functionality](#4-features-and-functionality)
5. [Backend and database](#5-backend-and-database)
6. [Frontend implementation](#6-frontend-implementation)
7. [Environment and configuration](#7-environment-and-configuration)
8. [Installation and setup](#8-installation-and-setup)
9. [Testing and validation](#9-testing-and-validation)
10. [Team and contribution workflow](#10-team-and-contribution-workflow)

---

## 1. Project overview

### The problem

Between appointments, a clinician has little visibility into how a patient is doing. Symptoms that get worse may not be reported until the next visit, and what a patient remembers in the appointment is less reliable than notes taken on the day.

### What CareLoop does

CareLoop closes that loop with two sides of one app:

| Side          | Who       | What they can do                                                                                                                                                                                   |
| ------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Patient**   | Patients  | Log symptoms from a checklist (or add their own), rate severity 1–10, add duration and comments; view their own history as a timeline with a severity trend; see which entries a clinician has reviewed. |
| **Clinician** | Clinicians | See all patients' entries in one list; filter by patient, by high severity (7 or more) or by "needs review"; mark entries as reviewed, which is saved to the database.                                  |

### Objectives 

- Separate experiences per role, with role-based routing after login.
- One shared data model: a patient's entry is the same Firestore document the clinician reviews.
- Clear severity signals: the same Mild / Moderate / Severe thresholds and colours everywhere (badge, sidebar dot, timeline dot, form bar).

### Intended users

- **Patients** recording symptoms at home.
- **Clinicians** monitoring a group of patients.

> **Not verifiable :** any clinical requirements, target organisation, compliance targets (for example PHIPA or HIPAA), or user research. The repo contains no product documents. This is a team project; the owners of each area are listed in [section 10](#10-team-and-contribution-workflow).

---

## 2. Technology stack

All versions are taken from `package.json` and `package-lock.json`.

### Languages

| Language                 | Where                                                                                         |
| ------------------------ | --------------------------------------------------------------------------------------------- |
| JavaScript (ES modules, JSX) | All application code (`.js`, plus one `.jsx`: `src/context/AuthContext.jsx`). No TypeScript. |
| CSS                      | `src/app/globals.css` (a single Tailwind import); everything else is Tailwind utility classes. |

### Runtime dependencies

| Package     | Version (lockfile) | Used for                                                                                  |
| ----------- | ------------------ | ----------------------------------------------------------------------------------------- |
| `next`      | 16.4.5             | Framework: App Router, Server and Client Components, routing, layouts                     |
| `react`     | 19.3.0             | UI                                                                                         |
| `react-dom` | 19.3.0             | DOM rendering                                                                              |
| `firebase`  | 13.2.0             | Firebase JS SDK: `firebase/app`, `firebase/auth`, `firebase/firestore`                    |

### Development dependencies

| Package                      | Version | Used for                                                                    |
| ---------------------------- | ------- | --------------------------------------------------------------------------- |
| `tailwindcss`                | ^4      | Utility-first styling                                                        |
| `@tailwindcss/turbopack`     | 4.3.5   | Tailwind loader for Turbopack, configured in `next.config.mjs` (there is no PostCSS config) |
| `babel-plugin-react-compiler`| 1.0.0   | React Compiler (`reactCompiler: true` in `next.config.mjs`)                  |
| `eslint`                     | ^9      | Linting                                                                      |
| `eslint-config-next`         | 16.4.5  | Next.js lint rules (`core-web-vitals` preset)                               |

### Services

| Service                           | Used for                                                                                       |
| --------------------------------- | ---------------------------------------------------------------------------------------------- |
| **Firebase Authentication**       | Email and password accounts (`createUserWithEmailAndPassword`, `signInWithEmailAndPassword`, `signOut`, `onAuthStateChanged`) |
| **Cloud Firestore**               | User profiles and symptom logs (see [section 5](#5-backend-and-database))                       |

There are **no** server API routes, no third-party REST APIs, no state-management library, no form library, no UI kit, and no test framework.

### Tooling

- Node.js **20.9.0 or later**: the `engines` minimum for Next.js 16.4.5 in the lockfile.
- npm. The lockfile is `package-lock.json`; there is no yarn, pnpm or bun lockfile.
- Path alias `@/*` → `./src/*` (`jsconfig.json`).

---

## 3. Project architecture

### 3.1 System overview

CareLoop has **no backend server of its own**. The browser (and, for one page, the Next.js server) talks directly to Firebase using the Firebase JS SDK. All Firestore access goes through small functions in `src/lib/`.

```mermaid
flowchart LR
    subgraph Browser
        P[Patient pages<br/>/patient/log<br/>/patient/history]
        C[Clinician page<br/>/clinician/dashboard<br/>client part]
        A[AuthContext<br/>useAuth]
    end

    subgraph NextServer[Next.js server]
        S[clinician/dashboard/page.js<br/>async Server Component]
    end

    subgraph lib[src/lib - data access layer]
        L1[getClinicianEntries]
        L2[getPatientEntries]
        L3[postSymptomLog]
        L4[postReviewedToggle]
        L5[getPatientName / getClinicianName]
    end

    subgraph Firebase
        FA[(Firebase Auth)]
        FS[(Cloud Firestore)]
    end

    A -->|login / signup / logout<br/>onAuthStateChanged| FA
    A -->|read / create profile| FS
    P --> L2 & L3 & L5
    C --> L4 & L5
    S --> L1
    L1 & L2 & L3 & L4 & L5 --> FS
```

### 3.2 Rendering model

| Route                    | Server or Client                                                                                                                                       | How it gets data                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| `/`                      | Client (`"use client"`)                                                                                                                                | Reads `useAuth()` and redirects                                                         |
| `/login`, `/signup`      | Client                                                                                                                                                  | `useAuth().login` / `signup`                                                            |
| `/patient/log`           | Server `page.js` renders a Client form                                                                                                                  | Writes with `postSymptomLog` from the browser                                           |
| `/patient/history`       | Server `page.js` renders a Client component                                                                                                             | `getPatientEntries(patientId)` in a `useEffect`, in the browser                         |
| `/clinician/dashboard`   | **Async Server Component** (`page.js`) renders `ClinicianDashboardHeader` (client) and `DashboardClient` (client)                                       | `await getClinicianEntries()` **on the server**, passed down as the `entries` prop     |

Two consequences of this mix:

1. The clinician entry list is fetched on the Next.js server using the Firebase **client** SDK. That server-side call has **no signed-in user**, because Firebase Auth state lives in the browser. So Firestore rules have to allow that read without a signed-in user (see [5.5](#55-firestore-security-rules)).
2. Everything else reads and writes Firestore from the browser as the signed-in user.

### 3.3 Authentication and role routing

`AuthProvider` (in the root layout) wraps every page. On every auth change it loads the user's profile from Firestore. It checks `patients/{uid}` first, then `users/{uid}`, and exposes `role` and `patientId`.

```mermaid
flowchart TD
    Start([User opens any URL]) --> Auth{AuthContext:<br/>loading?}
    Auth -->|yes| Loading[Show 'Loading...']
    Auth -->|no| User{Signed in?}
    User -->|no| Login["/login"]
    User -->|yes| Role{profile.role}
    Role -->|patient| PLog["/patient/log"]
    Role -->|clinician| CDash["/clinician/dashboard"]
    Role -->|missing| NoRole["'Your account has no role set up'<br/>+ Log out button"]
```

The same decision is made in three places:

- `src/app/page.js` redirects `/` to the right home.
- `src/app/login/page.js` and `src/app/signup/page.js` redirect away if you are already signed in.
- `src/components/auth/RequireRole.js` is used by `src/app/patient/layout.js` (`role="patient"`) and `src/app/clinician/layout.js` (`role="clinician"`). It sends a signed-out user to `/login` and a user with the wrong role to their own home.

The role → home mapping is one constant, exported from `AuthContext.jsx`:

```js
export const HOME_BY_ROLE = {
  patient: "/patient/log",
  clinician: "/clinician/dashboard",
};
```

> `RequireRole` is a **Client Component**. It hides pages in the browser; it does not stop the server from rendering them. The dashboard's data is fetched on the server before this check runs.

### 3.4 End-to-end data flow

How one symptom entry travels through the system:

```mermaid
sequenceDiagram
    actor Pat as Patient
    participant Form as SymptomForm (client)
    participant FS as Firestore
    participant Srv as dashboard/page.js (server)
    participant Dash as DashboardClient (client)
    actor Doc as Clinician
    participant Hist as PatientHistoryClient (client)

    Pat->>Form: picks symptoms, severity, duration, comment
    Form->>FS: postSymptomLog → addDoc(patients/{uid}/symptomLogs)<br/>reviewed:false, reviewedBy:""
    FS-->>Form: new doc id
    Form-->>Pat: "Symptom entry saved!" + link to history

    Doc->>Srv: opens /clinician/dashboard
    Srv->>FS: getClinicianEntries → collectionGroup("symptomLogs")
    FS-->>Srv: all logs, every patient
    Srv-->>Dash: entries prop (createdAt normalised to Date)
    Doc->>Dash: clicks "Mark as Reviewed"
    Dash->>Dash: optimistic update (button shows "Saving...")
    Dash->>FS: postReviewedToggle → updateDoc(patients/{patientId}/symptomLogs/{id})<br/>reviewed:true, reviewedBy: clinician uid
    alt write fails
        Dash->>Dash: roll back + show error
    end

    Pat->>Hist: opens /patient/history
    Hist->>FS: getPatientEntries(uid)
    FS-->>Hist: own logs
    Hist-->>Pat: timeline, entry shows "✓ Reviewed by clinician"
```

There is **no real-time sync**. The dashboard reads once per page load, and the history page reads once per mount. A clinician sees a new entry only after reloading the dashboard.

### 3.5 Directory structure

```text
CareLoop/
├─ public/
│  ├─ images/CareLoopLogo.png      # logo used in PatientHeader
│  └─ file.svg, globe.svg, next.svg, vercel.svg, window.svg   # create-next-app leftovers, unused
├─ src/
│  ├─ app/                          # App Router: every folder with page.js is a route
│  │  ├─ layout.js                  # root <html>/<body>, imports globals.css, wraps app in <AuthProvider>
│  │  ├─ globals.css                # @import "tailwindcss";
│  │  ├─ page.js                    # "/" — redirects by auth state and role
│  │  ├─ login/page.js              # "/login"
│  │  ├─ signup/page.js             # "/signup" — includes the patient/clinician role picker
│  │  ├─ patient/
│  │  │  ├─ layout.js               # <RequireRole role="patient">
│  │  │  ├─ log/
│  │  │  │  ├─ page.js              # "/patient/log"
│  │  │  │  └─ PaitentLogForm.js    # page body (note the filename typo)
│  │  │  └─ history/
│  │  │     ├─ page.js              # "/patient/history"
│  │  │     └─ PatientHistoryClient.js
│  │  └─ clinician/
│  │     ├─ layout.js               # <RequireRole role="clinician">
│  │     └─ dashboard/
│  │        ├─ page.js              # "/clinician/dashboard" — async Server Component
│  │        ├─ DashboardClient.js   # owns all dashboard state
│  │        ├─ FilterChips.js
│  │        └─ mockData.js          # UNUSED since Firestore was wired in (kept as a schema example)
│  ├─ components/
│  │  ├─ auth/          AccountMenu.js, RequireRole.js
│  │  ├─ clinician/     ClinicianDashboardHeader.js, PatientEntryList.js, PatientSidebar.js,
│  │  │                 ReviewButton.js, SeverityBadge.js
│  │  └─ patient/       EntryCard.js, PatientHeader.js, SeveritySelector.js, SymptomForm.js, TimelineList.js
│  ├─ context/
│  │  └─ AuthContext.jsx            # AuthProvider, useAuth, HOME_BY_ROLE
│  └─ lib/                          # all Firebase access lives here
│     ├─ firebase.js                # initializeApp (hot-reload safe), exports db and auth
│     ├─ getClinicianEntries.js     # every patient's logs (collection group)
│     ├─ getPatientEntries.js       # one patient's logs
│     ├─ postSymptomLog.js          # create a log
│     ├─ postReviewedToggle.js      # update reviewed / reviewedBy
│     ├─ getPatientName.js          # patients/{uid}.name
│     └─ getClinicianName.js        # users/{uid}.name
├─ eslint.config.mjs
├─ jsconfig.json                    # "@/*" → "./src/*"
├─ next.config.mjs
└─ package.json
```

---

## 4. Features and functionality

Each feature below was checked in code. "Verified in code" means the implementation exists and is wired up end to end; it does not mean it was exercised against a live Firebase project.

### 4.1 Sign up (verified in code)

`src/app/signup/page.js` → `useAuth().signup`

- Fields: role (patient/clinician radio buttons styled as tiles), full name, email, password, confirm password.
- Client checks before calling Firebase: name not empty, password at least 6 characters, passwords match.
- `signup()` creates the Firebase Auth user, then writes the profile:

  ```js
  const collectionName = role === "patient" ? "patients" : "users";
  await setDoc(doc(db, collectionName, cred.user.uid), {
    name, email, role, createdAt: serverTimestamp(),
  });
  ```

- Redirects straight to `HOME_BY_ROLE[role]`.
- Firebase errors are mapped to friendly text (`email-already-in-use`, `invalid-email`, `weak-password`, `network-request-failed`).

### 4.2 Log in, routing and log out (verified in code)

- `/login`: email and password, with friendly messages (`invalid-credential`, `wrong-password` and `user-not-found` all show "Email or password is incorrect"). It does not redirect in the submit handler; a `useEffect` redirects once the profile and role have loaded.
- If a signed-in account has no profile document, the user sees "Your account has no role set up. Please contact the team.", and `/` also offers a Log out button.
- `AccountMenu` in both headers handles **Log out** (`signOut`, then `/login`) and shows an error if logout fails.

### 4.3 Patient: log symptoms (verified in code)

`/patient/log` → `PaitentLogForm.js` → `SymptomForm` + `SeveritySelector`

| Field      | Implementation                                                                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Symptoms   | Pill toggles from 10 defaults (Fever, Cough, Headache, Fatigue, Nausea, Swelling, Pain, Confusion, Chills, Dizziness), sorted alphabetically. **+ Add other** adds a custom symptom (trimmed, first letter capitalised, case-insensitive duplicate check) and selects it. At least one is required. |
| Severity   | `<select>` 1–10 (default 5) with a coloured fill bar and a Mild/Moderate/Severe label                                                                    |
| Duration   | Free text, for example "5 hours". Optional (not validated)                                                                                              |
| Comment    | Optional textarea                                                                                                                                         |

On submit it calls `postSymptomLog({ patientId, entry })` with `createdAt: new Date()`, `reviewed: false` and `reviewedBy: ""`. On success the form resets and shows "Symptom entry saved!" with a link to the history page; on failure it shows an error. Custom symptoms last only for that visit: they are not saved as options.

### 4.4 Patient: history timeline (verified in code)

`/patient/history` → `PatientHistoryClient` → `TimelineList` → `EntryCard`

- Loads `getPatientEntries(patientId)` once auth has resolved, converts Firestore Timestamps to ISO strings, and sorts **newest first**.
- **Summary and trend banner:** the entry count, plus a trend that compares the average severity of the newer half of the entries with the older half. A difference of 0.5 or more is "trending up" (red) or "trending down" (teal); otherwise "steady". With fewer than 2 entries it shows "Log more entries to see trends". The label says "this week", but the calculation covers **all** entries, not just the last week.
- **Timeline:** a coloured dot per entry (same thresholds as the badge) joined by a vertical line.
- **EntryCard:** date ("Nov 8"), duration, `SeverityBadge`, symptom chips, comment (truncated, expands on click), and "✓ Reviewed by clinician" when `reviewed` is true.
- Loading, error and empty states are all handled.

### 4.5 Clinician: dashboard (verified in code)

`/clinician/dashboard` → `page.js` (server) → `ClinicianDashboardHeader` + `DashboardClient` → `FilterChips`, `PatientSidebar`, `PatientEntryList` → `SeverityBadge`, `ReviewButton`

- **Data:** every `symptomLogs` document across all patients (`collectionGroup`), with `createdAt` normalised to `Date`. The list is **not sorted**: entries appear in whatever order Firestore returns them.
- **Patient sidebar:** one row per unique `patientId`, with a dot coloured by that patient's highest severity. Clicking a patient filters the list; clicking again clears the filter.
- **Filter chips:** All / High Severity (`severity >= 7`) / Needs Review (`!reviewed`). These combine with the patient filter using **AND**: selecting "Sarah Chen" and "High Severity" shows only Sarah's high-severity entries.
- **Entry row:** initials avatar, name, symptoms and duration, comment, relative timestamp ("Today, …", "Yesterday, …", or "Nov 8, …"), `SeverityBadge` ("Severe · 9/10"), and a red tint for severity ≥ 7.
- **Review toggle:** "Mark as Reviewed" ↔ "✓ Reviewed". It updates instantly, then saves to Firestore, and rolls back with "Unable to update review status. Please try again." if the save fails. Un-reviewing sets `reviewedBy` to `""`.
- **Header:** "Clinician dashboard", "Dr. {last name}", and the account menu.

### 4.6 Shared severity scale

The same thresholds are applied in five places:

| Score | Label    | Colour |
| ----- | -------- | ------ |
| 1–3   | Mild     | Green  |
| 4–6   | Moderate | Orange |
| 7–10  | Severe   | Red    |

They appear in `SeverityBadge.js`, `PatientSidebar.js`, `TimelineList.js`, `SeveritySelector.js` and (as `SEVERITY_THRESHOLD = 7`) in both `DashboardClient.js` and `PatientEntryList.js`. Each file has its own copy of the rule: there is no shared constant, so changing a threshold means editing all of them.

### How the features connect

```mermaid
flowchart LR
    Signup[Sign up<br/>role chosen] --> Profile[(Profile doc<br/>patients/ or users/)]
    Profile --> Routing[Role routing<br/>HOME_BY_ROLE]
    Routing --> Log[Log symptoms]
    Routing --> Dash[Clinician dashboard]
    Log -->|creates| Logs[(patients/uid/symptomLogs)]
    Logs -->|collection group read| Dash
    Dash -->|reviewed / reviewedBy| Logs
    Logs -->|own logs| Hist[Patient history]
    Hist -->|shows 'Reviewed by clinician'| Patient((Patient))
```

---

## 5. Backend and database

### 5.1 There is no custom backend

The repo has **no Route Handlers (`route.js`), no Server Actions, no API server and no Cloud Functions**. The "backend" is Firebase. All reads and writes use the Firebase JS SDK through `src/lib/*`, from the browser, except `getClinicianEntries`, which runs inside the dashboard's Server Component on the Next.js server.

### 5.2 Firestore data model

Derived from every `doc()`, `collection()`, `collectionGroup()`, `setDoc`, `addDoc` and `updateDoc` call in the code.

```mermaid
erDiagram
    PATIENTS ||--o{ SYMPTOM_LOGS : "subcollection symptomLogs"
    USERS ||--o{ SYMPTOM_LOGS : "reviews (reviewedBy = uid)"

    PATIENTS {
        string docId "= Firebase Auth uid"
        string name
        string email
        string role "always 'patient'"
        timestamp createdAt "serverTimestamp()"
    }
    USERS {
        string docId "= Firebase Auth uid (clinicians)"
        string name
        string email
        string role "'clinician'"
        timestamp createdAt "serverTimestamp()"
    }
    SYMPTOM_LOGS {
        string docId "auto id"
        string patientId "= parent patient uid"
        string patientName "copied at write time"
        array symptoms "string[]"
        number severity "1-10"
        string duration "free text, may be empty"
        string comment "may be empty"
        timestamp createdAt "client Date at submit"
        boolean reviewed
        string reviewedBy "clinician uid, or empty string"
    }
```

Paths:

```text
patients/{uid}                              # patient profile
patients/{uid}/symptomLogs/{logId}          # that patient's entries
users/{uid}                                 # clinician profile
```

Notes:

- `patientName` is **copied into each log** at write time, so the dashboard needs no join. If a patient's name changes, old logs keep the old name.
- `createdAt` is the **client's clock** (`new Date()`), not `serverTimestamp()`.
- `mockData.js` uses `reviewedBy: null`; the real code writes `""`. Treat both as "not reviewed by anyone".
- The profile `role` is not checked against the collection it lives in. In practice, patients live in `patients/` and clinicians in `users/`.

### 5.3 Data access layer (`src/lib`)

| Function                                                     | Firestore operation                                                                        | Called from                                 | Errors                              |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------ | ------------------------------------------- | ----------------------------------- |
| `getClinicianEntries()`                                      | `getDocs(collectionGroup(db, "symptomLogs"))`, then `{...data, id}`, then normalise `createdAt` → `Date` | `clinician/dashboard/page.js` (**server**)  | Not caught; it propagates            |
| `getPatientEntries(patientId)`                               | `getDocs(collection(db, "patients", patientId, "symptomLogs"))`                            | `PatientHistoryClient`                      | Logged and rethrown                  |
| `postSymptomLog({ patientId, entry })`                       | `addDoc(collection(db, "patients", patientId, "symptomLogs"), {...})` → returns the new id   | `SymptomForm`                               | Logged and rethrown                  |
| `postReviewedToggle({ patientId, logId, reviewed, clinicianId })` | `updateDoc(doc(db, "patients", patientId, "symptomLogs", logId), { reviewed, reviewedBy })` | `DashboardClient`                           | Logged and rethrown                  |
| `getPatientName(patientId)`                                  | `getDoc(doc(db, "patients", patientId))` → `.get("name")`                                  | `PatientHeader`                             | Logged and rethrown                  |
| `getClinicianName(userId)`                                   | `getDoc(doc(db, "users", userId))` → `.get("name")`                                        | `ClinicianDashboardHeader`                  | Logged and rethrown                  |

Example: the normalisation boundary that let the dashboard switch from mock data to Firestore without component changes:

```js
// src/lib/getClinicianEntries.js
function normalizeEntry(entry) {
  return {
    ...entry,
    createdAt: entry.createdAt?.toDate
      ? entry.createdAt.toDate()
      : new Date(entry.createdAt),
  };
}

export async function getClinicianEntries() {
  const snapshot = await getDocs(collectionGroup(db, "symptomLogs"));
  return snapshot.docs.map((d) => normalizeEntry({ ...d.data(), id: d.id }));
}
```

### 5.4 Authentication

- **Provider:** Firebase Authentication, **Email/Password** only.
- **Session:** handled by the Firebase SDK in the browser. `onAuthStateChanged` drives `user`, `profile` and `loading`.
- **Profile resolution** (`AuthContext.jsx`): read `patients/{uid}`; if it does not exist, read `users/{uid}`; otherwise the profile is `null`.
- **Exposed values:** `user`, `profile`, `role` (`profile.role`), `patientId` (`user.uid` when the role is `patient`, else `null`), `loading`, `login`, `signup` and `logout`.
- **Authorisation:** role checks happen **only in client components** (`RequireRole`, `/`, `/login`, `/signup`).

### 5.5 Firestore security rules

> **Not verifiable from the repo.** There is no `firestore.rules`, `firebase.json` or `firestore.indexes.json`. Whatever rules the live project has were set in the Firebase console and are not version-controlled.

What the code requires of the rules, which also exposes a conflict:

| Operation                                    | Who performs it                                          | Requirement                                                     |
| -------------------------------------------- | -------------------------------------------------------- | --------------------------------------------------------------- |
| Create `patients/{uid}` or `users/{uid}`     | Newly signed-up user                                     | Allow create on own uid                                         |
| Read own profile                             | Signed-in user                                           | Allow read on own uid                                           |
| Create and read `patients/{uid}/symptomLogs` | The patient                                              | Allow on own uid                                                |
| Update `reviewed` / `reviewedBy`             | Clinician, from the browser                              | Allow for clinicians                                            |
| **Collection group read of `symptomLogs`**   | **The Next.js server, with no signed-in user**           | Works only if the rules allow **unauthenticated** reads of every patient's logs |

The last row means one of two things is true for the live project: either the rules are open (all symptom data is publicly readable), or the dashboard's data fetch fails with a permission error.

### 5.6 Business logic summary

| Rule                                    | Where                                               |
| --------------------------------------- | --------------------------------------------------- |
| Severity 1–3 Mild, 4–6 Moderate, 7–10 Severe | `SeverityBadge` and the copies listed in 4.6       |
| "High severity" = `severity >= 7`       | `DashboardClient`, `PatientEntryList`               |
| Patient's sidebar colour = max severity | `DashboardClient` (`reduce` into a `Map`)           |
| Trend = newer-half average vs older-half average, ±0.5 | `PatientHistoryClient.getSeverityTrend`  |
| At least one symptom required           | `SymptomForm.handleSubmit`                          |
| Password ≥ 6 characters, confirmation must match | `signup/page.js` (Firebase also enforces 6)  |
| Un-reviewing clears `reviewedBy`        | `postReviewedToggle`                                |

---

## 6. Frontend implementation

### 6.1 Route map

| URL                    | File                                       | Guard                           | Purpose                     |
| ---------------------- | ------------------------------------------ | ------------------------------- | --------------------------- |
| `/`                    | `src/app/page.js`                          | None (redirects itself)         | Role-based redirect         |
| `/login`               | `src/app/login/page.js`                    | Redirects away if signed in     | Log in                      |
| `/signup`              | `src/app/signup/page.js`                   | Redirects away if signed in     | Create account and choose role |
| `/patient/log`         | `src/app/patient/log/page.js`              | `RequireRole role="patient"`    | Log symptoms                |
| `/patient/history`     | `src/app/patient/history/page.js`          | `RequireRole role="patient"`    | Timeline                    |
| `/clinician/dashboard` | `src/app/clinician/dashboard/page.js`      | `RequireRole role="clinician"`  | Review entries              |

`/patient/log` and `/patient/history` export `instant = false`. The comment in `history/page.js` explains why: it opts out of Next.js 16 instant-navigation validation because `RequireRole` waits for client-side Firebase Auth before rendering children.

### 6.2 Layout and component tree

```mermaid
flowchart TD
    Root["app/layout.js<br/>html + body + AuthProvider"] --> Home["/ page.js"]
    Root --> Login["/login"]
    Root --> Signup["/signup"]
    Root --> PL["patient/layout.js<br/>RequireRole patient"]
    Root --> CL["clinician/layout.js<br/>RequireRole clinician"]

    PL --> LogPage["log/page.js → PaitentLogForm"]
    LogPage --> PH1[PatientHeader]
    LogPage --> SF[SymptomForm]
    SF --> SS[SeveritySelector]

    PL --> HistPage["history/page.js → PatientHistoryClient"]
    HistPage --> PH2[PatientHeader]
    HistPage --> TL[TimelineList]
    TL --> EC[EntryCard]
    EC --> SB1[SeverityBadge]

    PH1 & PH2 --> AM1[AccountMenu]

    CL --> DashPage["dashboard/page.js (server)"]
    DashPage --> CDH[ClinicianDashboardHeader]
    CDH --> AM2[AccountMenu]
    DashPage --> DC[DashboardClient]
    DC --> FC[FilterChips]
    DC --> PS[PatientSidebar]
    DC --> PEL[PatientEntryList]
    PEL --> SB2[SeverityBadge]
    PEL --> RB[ReviewButton]
```

### 6.3 Components

| Component                     | Type   | Responsibility                                                                                         |
| ----------------------------- | ------ | ------------------------------------------------------------------------------------------------------ |
| `RequireRole`                 | Client | Redirects a signed-out user or wrong role; shows "Loading..." until allowed                            |
| `AccountMenu`                 | Client | Initials button, dropdown with Log out, closes on outside click or Escape                              |
| `PatientHeader`               | Client | Logo, "Hi {first name}", account menu, Log Symptoms / My History tabs (active tab underlined)          |
| `SymptomForm`                 | Client | The whole logging form and its submit                                                                   |
| `SeveritySelector`            | Client | 1–10 select with a coloured bar and label                                                              |
| `TimelineList`                | No directive | Dots and connecting line; empty state                                                       |
| `EntryCard`                   | Client | One history entry; click to expand the comment                                                         |
| `ClinicianDashboardHeader`    | Client | Title, "Dr. {last name}", account menu                                                                 |
| `DashboardClient`             | Client | **Owns all dashboard state** (see 6.4)                                                                 |
| `FilterChips`                 | Client | Three chips; reports the selected key up                                                               |
| `PatientSidebar`              | Client | Patient list with severity dots; reports clicks up                                                     |
| `PatientEntryList`            | No directive (rendered inside `DashboardClient`) | Renders entry rows; receives callbacks                                                      |
| `ReviewButton`                | Client | Controlled button: `reviewed`, `disabled`, `onToggle`                                                  |
| `SeverityBadge`               | No directive | Label and colour from one function; shared by the dashboard and the history page            |

### 6.4 State management

There is no global store. State lives in React Context for auth and in local component state for everything else.

| State                                             | Owner                   | Notes                                                                                       |
| ------------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------- |
| `user`, `profile`, `loading`                      | `AuthProvider`          | Shared app-wide through `useAuth()`                                                         |
| `selectedPatientId`, `selectedView`               | `DashboardClient`       | Lifted state; `FilterChips` and `PatientSidebar` are controlled                             |
| `reviewedMap` `{ [entryId]: boolean }`            | `DashboardClient`       | Starts from the server data; the source of truth for the toggle and the "Needs Review" filter |
| `pendingEntryIds` (Set), `reviewError`            | `DashboardClient`       | Disables buttons during saves; error banner                                                 |
| Form fields, `submitting`, `submitted`, `errorMessage` | `SymptomForm`      | Reset after a successful submit                                                             |
| `entries`, `fetching`, `errorMessage`             | `PatientHistoryClient`  | Fetched after auth resolves; `cancelled` flag prevents setting state after unmount           |

The dashboard uses a "coordinator" pattern: one parent owns the state, and its children only display it and report events.

```jsx
// DashboardClient.js (simplified)
let filteredEntries = entriesWithCurrentStatus;
if (selectedPatientId) filteredEntries = filteredEntries.filter((e) => e.patientId === selectedPatientId);
if (selectedView === "highSeverity") filteredEntries = filteredEntries.filter((e) => e.severity >= 7);
else if (selectedView === "needsReview") filteredEntries = filteredEntries.filter((e) => !e.reviewed);
```

### 6.5 Styling

- Tailwind CSS v4, loaded by `@import "tailwindcss";` in `globals.css` and compiled by the `@tailwindcss/turbopack` loader (`next.config.mjs`). There is no `tailwind.config.js` and no PostCSS config.
- The main palette is teal (patient side, chips, avatars), with green, orange and red for severity. The login and signup pages use blue for their buttons.
- No custom fonts are loaded (the original create-next-app Geist setup is not used). Note: the logo is a plain `<img>`, not `next/image`.

---

## 7. Environment and configuration

### 7.1 Environment variables

All six come from the Firebase console: **Project settings → Your apps → Web app config**. They go in **`.env.local`** at the project root.

| Variable                                    | Used in            |
| ------------------------------------------- | ------------------ |
| `NEXT_PUBLIC_FIREBASE_API_KEY`              | `src/lib/firebase.js` |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`          | `src/lib/firebase.js` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID`           | `src/lib/firebase.js` |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`       | `src/lib/firebase.js` |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`  | `src/lib/firebase.js` |
| `NEXT_PUBLIC_FIREBASE_APP_ID`               | `src/lib/firebase.js` |

```bash
# .env.local
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

- `.env*` is gitignored (with an exception for `.env.example`), so real values are never committed.
- `NEXT_PUBLIC_` values are compiled into the browser bundle. Firebase web config is designed to be public; **access control has to come from Firestore Security Rules**, not from hiding these values.
- **`.env.example` is missing.** It was deleted in `a642f7e`, although `lib/firebase.js` still refers to it. Restore it with the block above.

### 7.2 Configuration files

| File                 | What it does                                                                                                                                         |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `next.config.mjs`    | `cacheComponents: true`, `partialPrefetching: true`, `reactCompiler: true`; Turbopack rule that runs `*.css` through `@tailwindcss/turbopack`       |
| `jsconfig.json`      | `@/*` → `./src/*`                                                                                                                                    |
| `eslint.config.mjs`  | Flat config: `eslint-config-next/core-web-vitals`; ignores `.next/`, `out/`, `build/`, `next-env.d.ts`                                               |
| `.gitignore`         | Next.js defaults plus `.env*` (allowing `.env.example`) and `.vercel`                                                                               |
| `package.json`       | Scripts: `dev`, `build`, `start`, `lint`                                                                                                             |

### 7.3 External services required

| Service                      | Required setup                                                                                                   |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Firebase project             | A Web app registered (for the six config values)                                                                 |
| Firebase Authentication      | **Email/Password** provider enabled                                                                              |
| Cloud Firestore              | Database created. Rules must allow the operations in [5.5](#55-firestore-security-rules)                         |

No Firestore composite index is needed for the current queries. The collection group query has no filters or ordering, and the per-patient read is a plain collection listing.

---

## 8. Installation and setup

### Prerequisites

- Node.js 20.9.0 or later, and npm
- A Firebase project you can configure (or the team's existing project's web config)

### Steps

```bash
# 1. Clone
git clone https://github.com/MrAzuka/CareLoop.git
cd CareLoop

# 2. Install exact versions from the lockfile
npm ci          # or: npm install

# 3. Configure Firebase
#    create .env.local with the six NEXT_PUBLIC_FIREBASE_* values (section 7.1)

# 4. Run
npm run dev
# open http://localhost:3000
```

### Firebase console setup (new project)

1. Create a project at <https://console.firebase.google.com>.
2. **Add a Web app** and copy its config values into `.env.local`.
3. **Authentication → Sign-in method → Email/Password → Enable.**
4. **Firestore Database → Create database.** Then set rules that allow the operations in [5.5](#55-firestore-security-rules). The team's actual rules are not in the repo.
5. Restart `npm run dev` after editing `.env.local`. Next.js reads it only at startup.

### First run walkthrough

1. Open `/`. You are sent to `/login`. Click **Sign up**.
2. Create a **patient** account. You land on `/patient/log`. Submit an entry, then open **My History**.
3. Log out from the initials menu. Create a **clinician** account. You land on `/clinician/dashboard` and see the patient's entry.
4. Mark it reviewed. Log back in as the patient: the history shows "✓ Reviewed by clinician".

### Scripts

| Command          | What it does                       |
| ---------------- | ---------------------------------- |
| `npm run dev`    | Dev server at `localhost:3000`     |
| `npm run build`  | Production build                   |
| `npm start`      | Serve the production build         |
| `npm run lint`   | ESLint (Next core-web-vitals rules) |

---

## 9. Testing and validation

### Automated tests

**There are none.** The repo has no test framework (Jest, Vitest, Playwright, Cypress or Testing Library), no test files, and no `test` script.

### Static checks available

```bash
npm run lint     # ESLint with eslint-config-next/core-web-vitals
npm run build    # also catches build-time errors (for example Server/Client Component misuse)
```

> **Not run while writing this document.** Lint is likely to flag `<img>` in `PatientHeader.js` (`@next/next/no-img-element`), but that has not been confirmed.

### Validation built into the app

| Where             | Validation                                                                                     |
| ----------------- | ---------------------------------------------------------------------------------------------- |
| Signup            | Name required; password at least 6 characters; passwords match; HTML `required`/`type="email"`; Firebase error codes mapped to messages |
| Login             | HTML `required`; Firebase error codes mapped to messages                                       |
| Symptom form      | At least one symptom; custom symptom trimmed and de-duplicated case-insensitively              |
| Review toggle     | Requires a signed-in user; button disabled while saving; rolls back if the write fails          |
| Date handling     | `createdAt` accepted as a Firestore Timestamp or a string; `EntryCard` shows "Unknown date" for invalid dates |

### Manual test checklist

Derived from the code paths above, so each feature can be checked before a demo:

- [ ] Signed-out visit to `/`, `/patient/log` or `/clinician/dashboard` redirects to `/login`.
- [ ] Wrong password shows "Email or password is incorrect."; an existing email at signup shows the "already exists" message.
- [ ] A patient visiting `/clinician/dashboard` is redirected to `/patient/log`, and a clinician visiting `/patient/*` is redirected to the dashboard.
- [ ] Submitting with no symptoms shows "Please select at least one symptom."
- [ ] "+ Add other" with "fever" selects the existing **Fever** instead of adding a duplicate.
- [ ] After submitting, the entry appears at the top of **My History** with the correct badge.
- [ ] The trend banner reads "Log more entries…" with fewer than 2 entries, and changes with higher or lower recent scores.
- [ ] Dashboard: sidebar dot colour = patient's worst severity; patient and chip filters combine; clicking the selected patient clears the filter.
- [ ] Review toggle shows "Saving...", persists after a reload, and appears as "Reviewed by clinician" for the patient.
- [ ] Log out from both headers returns to `/login`.
- [ ] An account whose profile document has been deleted sees the "no role set up" message.

---

## 10. Team and contribution workflow

### Lanes

From the previous README's lane table, `// Owner:` file headers and commit authorship:

| Lane                         | Owner   | Main folders                                                                                   |
| ---------------------------- | ------- | ---------------------------------------------------------------------------------------------- |
| Auth & app shell             | David   | `src/app/login`, `src/app/signup`, `src/app/page.js`, `src/context`, `src/components/auth/RequireRole.js`, role layouts |
| Patient logging              | Cody    | `src/app/patient/log`, `SymptomForm`, `SeveritySelector`, `PatientHeader` (initial)          |
| Patient history              | Wallace | `src/app/patient/history`, `TimelineList`, `EntryCard`                                         |
| Clinician dashboard          | Vincent | `src/app/clinician/dashboard`, `src/components/clinician/*` (UI)                              |
| Data layer & integrations    | Jon     | `src/lib/*`, Firestore structure, `AccountMenu`, `ClinicianDashboardHeader`, review persistence |


