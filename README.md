# VendorSim

A fully client-side Source-to-Pay (S2P) procurement workflow simulator. Built for demos, learning, and showcasing how modern procurement automation works — no backend, no database, no auth required.

**Live demo:** *(add Vercel URL after deployment)*

---

## Architecture

```mermaid
graph TD
    A[User / Persona Switcher] -->|Requester| B[Requisition Screen]
    A -->|Approver| C[Approval Screen]
    A -->|AP Analyst| D[PO · Vendor · Invoice Screens]

    B -->|Submit| E{Approval Router}
    E -->|Amount ≤ Threshold| F[Level 1 Approval]
    E -->|Amount > Threshold| G[Level 1 + Level 2 Approval]
    F -->|Approved| H[Purchase Order Screen]
    G -->|Both Approved| H

    H -->|Send PO| I[Vendor Onboarding Screen]
    I -->|Vendor Registered| J[Invoice Match Screen]
    J -->|3-Way Match| K{Match Result}
    K -->|Full Match| L[Invoice Approved ✓]
    K -->|Discrepancy| M[Manual Review Flag]

    subgraph State["React Context (AppContext)"]
        N[persona]
        O[workflow state]
        P[notifications]
        Q[company config]
    end

    subgraph Features["Cross-cutting Features"]
        R[Guided Walkthrough]
        S[Process Comparison Modal]
        T[PDF Export · jsPDF]
        U[Plausible Analytics]
        V[Simulated Notifications]
    end

    B & C & H & I & J --> State
    State --> Features
```

---

## Screenshots

| Requisition Form | Approval Workflow |
|---|---|
| *(screenshot 1)* | *(screenshot 2)* |

| Purchase Order | Invoice Match |
|---|---|
| *(screenshot 3)* | *(screenshot 4)* |

---

## Features

- **5-screen S2P workflow** — Requisition → Approval → PO → Vendor Onboarding → Invoice Match
- **3 personas** — Requester, Approver, AP Analyst. Each unlocks different UI actions.
- **Approval threshold logic** — amounts above the configurable threshold auto-route to 2-level approval
- **Guided walkthrough** — tooltip overlay with progress rail, highlights each feature
- **Process comparison** — side-by-side current vs. optimized view with metrics
- **Simulated notifications** — mocked Slack + email notifications per workflow event
- **PDF export** — client-side via jsPDF + html2canvas
- **Plausible analytics** — tracks step completions, persona switches, exports
- **Configurable company profile** — name, approval threshold, PO prefix

---

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Set `VITE_PLAUSIBLE_SITE_ID` after deploying to Vercel (leave blank for local dev — analytics gracefully no-ops).

### Running Tests

```bash
npm test              # run with coverage
npm run test:watch    # watch mode
```

Coverage target: **65%** of `src/lib/` business logic.

---

## Deployment

Deployed on Vercel. `vercel.json` handles SPA routing (all paths → `index.html`).

```bash
vercel --prod
```

After first deploy, add `VITE_PLAUSIBLE_SITE_ID` in Vercel → Project Settings → Environment Variables, then redeploy.

---

## Design Decisions

### No backend, no database

VendorSim is a **simulator**, not a production system. All state lives in React Context. The goal is to demonstrate the *shape* of an S2P workflow — the data model, approval logic, persona boundaries, and 3-way match — without infrastructure overhead.

This means:
- Zero cold-start latency
- Self-contained: works offline after first load
- No auth complexity — focus is on the workflow, not login screens
- Easy to fork and customize for different demo contexts

Trade-off: state resets on page refresh. For a persistent version, a simple Supabase or PlanetScale backend + Clerk auth would be the natural V2.

### React Context over Zustand/Redux

The state shape is well-defined and changes predictably — a single `useReducer` with typed actions is readable and avoids a dependency. If this grew to 10+ screens with cross-cutting concerns, a dedicated store would be worth it.

### Tailwind CSS without shadcn/ui CLI

Components are authored directly with Tailwind classes. This keeps the bundle lean and avoids the shadcn/ui installation ceremony in a project where the component surface is small and stable.

### jsPDF + html2canvas for PDF

Client-side only, no server-side rendering. Trade-off: PDF quality depends on browser rendering. For production, a headless Chrome approach (Puppeteer/Playwright) or a service like DocRaptor would give better output.

---

## V2 Ideas

- **Persistent state** — Supabase Postgres + Row Level Security, Clerk auth
- **Real Slack/email** — Resend for email, Slack API for notifications
- **Multi-company** — tenant isolation, invite-based team access
- **Vendor portal** — separate view for vendors to complete onboarding and upload invoices
- **Audit trail** — immutable event log of every workflow action
- **Approval rules engine** — configurable routing rules (by department, category, vendor risk)
- **ERP integration mock** — simulate sync to NetSuite / SAP
- **Mobile app** — React Native for approver-on-the-go

---

## Tech Stack

| Layer | Choice |
|---|---|
| UI | React 18 + Tailwind CSS |
| State | React Context + useReducer |
| PDF | jsPDF + html2canvas |
| Analytics | Plausible (privacy-first) |
| Build | Vite |
| Tests | Jest + Testing Library |
| Deploy | Vercel |
