# Mester Recruit

The **Mester Roofing Recruiting OS** — a mobile-first, installable PWA built on
React + Firebase, with real-time sync between Jason Mester, Scotti Sentes, and
their recruiting team. Everything one person changes, everyone sees instantly:
recruits, calls, notes, statuses — all in Firestore with live listeners.

This is not a CRM. It opens to a Command Center that answers *"who do I call
next?"* in three seconds.

> **New to GitHub and Firebase?** Follow **`SETUP-CHECKLIST.md`** — a plain-English,
> step-by-step guide written for a first-timer using iPhone, GitHub, and Firebase.
> The sections below are the same process with more technical detail.

---

## What's inside

```
mester-recruit/
├─ index.html                 PWA shell, iOS install + splash tags
├─ vite.config.js             build config (set base for GitHub Pages)
├─ package.json
├─ firestore.rules            role + status security (admin/recruiter/viewer/pending)
├─ firestore.indexes.json
├─ firebase.json
├─ .github/workflows/deploy.yml   auto-deploy to GitHub Pages
├─ public/
│  ├─ manifest.webmanifest    installable app metadata
│  ├─ sw.js                   service worker (offline app shell)
│  ├─ icon-192/512/maskable   app icons (real Mester logo)
│  ├─ apple-touch-icon.png    iOS home-screen icon
│  ├─ splash.png              iOS launch splash (real logo)
│  ├─ logo-full / logo-mark   transparent logo assets (+ white variants)
│  └─ 404.html                SPA fallback for Pages
├─ scripts/
│  ├─ gen_assets.py           regenerate icons/splash from the logo
│  └─ seedFirestore.mjs       create admins + load starter data
└─ src/
   ├─ main.jsx                entry, providers, SW registration
   ├─ App.jsx                 shell: topbar, nav, search, FAB, role routing
   ├─ assets/                 processed real-logo images
   ├─ styles/                 tokens.css (brand system) + app.css
   ├─ lib/                    firebase, store, score, seed, seedUsers,
   │                          constants, permissions, demoAuth
   ├─ context/                Auth, Data (live), App (UI state)
   ├─ components/             Brand, ui, RecruitCard, Sheets
   └─ pages/                  Login, AccessGate, CommandCenter, Dashboard,
                              SearchScreen, Pipeline, Reports,
                              RecruitProfile, UserManagement
```

## Demo mode (runs with zero setup)

If Firebase isn't configured yet, the app runs in **demo mode**: an in-memory +
localStorage store stands in for Firestore so every screen, role, and workflow
is fully usable. Demo accounts (password `mester` for all):

| Email | Role | Notes |
|---|---|---|
| jason@mesterroofing.com | Owner | permanent, full access + Team management |
| coachsentes@gmail.com | Owner | permanent, full access + Team management |
| dana@mesterroofing.com | Admin | full access; manages recruiters/viewers only |
| mike.sorrento@gmail.com | Recruiter | add/edit/log/notes, no user mgmt |
| chris.vogel@gmail.com | Viewer | read-only |

There are also two **pending** accounts seeded so you can try the approval flow
in the **Team** tab. New sign-ups land as *pending* and see an "Account pending
approval" screen until an owner or admin approves them. Try signing in as Dana
(admin) — you'll see you can't disable or re-role the two owners.

```bash
npm install
npm run dev
```

---

## Core workflow

The app is built around one execution loop: **Find → Call → Log Call →
Schedule Follow-Up → Schedule Ride Along → Next recruit.** Tapping a phone
number anywhere launches the native dialer and, on return, offers **Log Call?**
with the six outcomes (Connected, Left Voicemail, No Answer, Interested, Not
Interested, Follow Up Required), notes, and a follow-up date.

**Ride alongs** are a first-class milestone, not a note. Each recruit carries a
`rideAlongStatus` (Not Scheduled / Scheduled / Completed / Cancelled) and a
`rideAlongDate`. Schedule, Reschedule, Mark Complete, and Cancel live on the
recruit profile and in search; scheduling logs the timeline + activity feed and
advances the pipeline stage. **Upcoming Ride Alongs** (Recruit · Date · Owner ·
Status) appear on both the Dashboard and the Command Center.

**Current career** (what the recruit does today — Factory Worker, Teacher, Pest
Control, etc.) is captured on Add and is editable later. **Any recruit** —
manually added, seeded, imported, or uploaded — is fully editable via the
**Edit** button on the profile: name, phone, email, market, status, owner,
current career, and notes.

Follow-ups are color-coded everywhere: **green** = due today, **amber** = due
this week, **red** = overdue.

---

## Access control model

Five roles, enforced in the UI **and** in `firestore.rules`:

| Role | Recruits | Calls / Notes | Stage | Dashboard | Manage users | Protected |
|---|---|---|---|---|---|---|
| **Owner** | view, edit, delete | yes | yes | yes | yes | **permanent** |
| **Admin** | view, edit, delete | yes | yes | yes | yes (recruiters/viewers only) | no |
| **Recruiter** | view, edit | yes | yes | yes | no | no |
| **Viewer** | view | no | no | yes | no | no |
| **Pending** | — no access until approved — | | | | | |

**Owner is the top role and is permanent.** Jason Mester and Scotti Sentes are
seeded as owners. From inside the app, an owner:

- cannot be disabled by anyone (including other owners),
- cannot have their role changed by anyone,
- has full access to everything, can approve users, assign roles, disable
  admins/recruiters/viewers, export all data, and manage Firestore-backed access.

**Admins** have full recruiting access and can approve/disable **recruiters and
viewers only** — they cannot disable owners, change an owner's role, promote
anyone to owner, or create other admins. Only an owner can grant Admin. This
prevents the company from ever accidentally locking out ownership while still
letting the team grant access to other people.

`users` documents follow the spec schema: `uid, name, email, role, status,
createdAt, approvedBy, approvedAt`. Admins approve/reject/disable users and
assign roles from the **Team** screen.

---

## Going production with Firebase

1. **Create a Firebase project** at <https://console.firebase.google.com>.
2. **Enable Authentication → Email/Password.**
3. **Create the two owners** under Authentication → Users:
   - coachsentes@gmail.com
   - jason@mesterroofing.com

   Note each account's **UID**.
4. **Create a Firestore database** (production mode).
5. **Add your web config** to `src/lib/firebase.js` (Project Settings → Your
   apps → Web). The moment real values replace the placeholders, `DEMO_MODE`
   turns off and the app talks to Firestore live.
6. **Deploy rules + indexes:**
   ```bash
   npm i -g firebase-tools
   firebase login
   firebase use --add            # pick your project
   firebase deploy --only firestore:rules,firestore:indexes
   ```
7. **Create the owner role docs + seed data:**
   - Project Settings → Service accounts → Generate new private key →
     save as `scripts/serviceAccount.json`.
   - Put the two real Auth UIDs into `OWNERS` in `scripts/seedFirestore.mjs`.
   - Run it:
     ```bash
     npm i firebase-admin
     node scripts/seedFirestore.mjs
     ```
   This writes `users/{uid}` docs with `role: owner, status: approved` for
   Scotti and Jason, plus the starter recruits, calls, notes, and activity.

### How new teammates join

They open the app, **Create account**, and are written to `users/{uid}` as
`role: pending, status: pending` (the app self-provisions this on first sign-in;
the security rules only allow a user to create *their own* pending doc — they
can't self-grant a role). An admin then opens **Team**, approves them, and
assigns Recruiter / Viewer / Admin. Access is instant via the live listener.

### Firestore collections

| Collection | Purpose | Key fields |
|---|---|---|
| `recruits` | the pipeline | name, phone, email, market, employer, salesExperience, wrestling, stage, owner, source, scores{}, recruitScore, nextFollowUp, lastContact, notes, statusHistory[] |
| `calls` | immutable call log | recruitId, recruitName, outcome, notes, user, at |
| `notes` | immutable notes | recruitId, recruitName, text, user, at |
| `activity` | live feed (win flag) | type, text, recruitId, user, at, win |
| `users` | directory + access | uid, name, email, role, status, createdAt, approvedBy, approvedAt |

### Security model (`firestore.rules`)

- Reads require an **approved** account (owner/admin/recruiter/viewer).
- Writes to recruits require **editor** (owner/admin/recruiter); deletes are
  owner/admin only.
- `calls`, `notes`, `activity` are **append-only** (create + read, no edits).
- A user may create only their own `users/{uid}` doc, only as pending/pending.
  Role/status changes require admin or owner; **owner docs are immutable in-app**
  and **nobody can be promoted to owner** through the app — owners are only set
  by the seed script (service-account) or directly in the Firebase console.

---

## Deploy to GitHub Pages

1. Set the repo name in two places:
   - `vite.config.js` → `base: "/<repo-name>/"`
   - `package.json` → `homepage`
2. Push to `main`. The included GitHub Action builds and publishes to Pages.
   (Repo Settings → Pages → Source: **GitHub Actions**.) Or deploy manually:
   ```bash
   npm run deploy        # builds + pushes dist/ via gh-pages
   ```
3. Firebase Auth → Settings → **Authorized domains**: add `username.github.io`.

---

## Install on a phone

**iPhone (Safari):** open the site → Share → **Add to Home Screen**. Launches
full-screen with the Mester icon and splash, no browser chrome.

**Android (Chrome):** open the site → menu → **Install app**.

Offline: the service worker caches the app shell, and Firestore's IndexedDB
persistence keeps data available and queues writes until reconnect.

---

## Build validation

This project was authored in an environment without npm network access, so the
production bundle could not be compiled here. Before shipping, run:

```bash
npm install      # pulls react, firebase, vite
npm run build    # vite production build → dist/
npm run dev      # local dev server for a smoke test
```

If anything fails, the most likely spots to check:

- **`src/lib/firebase.js`** — must contain your real config, or stay on the
  placeholders to remain in demo mode (both are valid).
- **Logo image imports** in `src/components/Brand.jsx` — Vite resolves
  `../assets/*.png` to URLs; ensure the four PNGs exist in `src/assets/`.
- **`vite.config.js` base** must match the GitHub Pages repo name, or asset
  URLs 404 on Pages (works fine at the root in local dev).
- **Node 18+** for both Vite and `seedFirestore.mjs` (uses top-level await).

Everything is plain React + ESM with no exotic dependencies, so a clean
`npm install && npm run build` is expected to succeed.

---

## Regenerating brand assets

Icons and the splash are generated from the real Mester Roofing logo:

```bash
python3 scripts/gen_assets.py
```

It removes the white background, isolates the roof mark, builds white variants
for dark headers, and renders all icon sizes + the splash. The brand palette
lives in `src/styles/tokens.css`.
