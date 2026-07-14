# KBao Field Collection Portal

A mobile field app for debt-collection agents (odometer/trip tracking, GPS-tagged visit logging)
plus an executive dashboard (KPIs, map, leaderboard, per-employee trip log, Excel export).

Implemented from the design in `project/Field Collection Portal.dc.html` (see "Design bundle" below
for the original handoff notes and chat transcript this was built from).

## Deploy it live

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/ankkung/field-debt-collection-tracking-)

Click the button, sign in with GitHub, and click **Apply** — Render reads `render.yaml` at the repo
root and builds + starts both the client and server as one web service (a few minutes for the first
build). You'll land on a real URL with the real backend: real login, real SQLite database, real GPS,
real Excel export. The free plan spins the service down after 15 minutes idle and spins back up on
the next request (takes ~30s to wake), and its disk is ephemeral — demo data reseeds automatically
on each cold start (see `npm run seed`'s idempotency guard in `server/src/seed.js`).

To enable real OCR instead of the manual-entry fallback, open the service in the Render dashboard →
**Environment** → set `ANTHROPIC_API_KEY`.

## Stack

- `server/` — Node/Express + SQLite (`better-sqlite3`), JWT auth, real file uploads, real `.xlsx`
  export (`exceljs`), OCR adapter backed by the Claude API (vision).
- `client/` — React + Vite. One app; after login it routes to the field mobile UI or the exec
  dashboard based on the logged-in user's role. Real browser GPS (`navigator.geolocation`) and
  real camera capture (`<input capture="environment">`).

## Running it

```bash
# Backend
cd server
cp .env.example .env      # then fill in JWT_SECRET (openssl rand -hex 32) and optionally ANTHROPIC_API_KEY
npm install
npm run seed              # creates demo users + sample historical data
npm run dev                # http://localhost:4000

# Frontend (separate terminal)
cd client
npm install
npm run dev                # http://localhost:5173 (proxies /api and /uploads to :4000)
```

### Demo accounts

Seeded by `npm run seed` (password for all: `kbao1234`):

| Employee code | Role  | Name |
|---|---|---|
| CJ-40271 | field | กิตติพงษ์ วัฒนา (main demo login — starts the day fresh) |
| CJ-40188, CJ-40209, CJ-40233, CJ-40261 | field | other agents, pre-seeded with a full day's data for the leaderboard/dashboard |
| EXEC-001 | exec | ผู้บริหาร ฝ่ายติดตามหนี้ |

## OCR

The odometer/document photo reading is wired to the Claude API's vision capability
(`server/src/ocr.js`). Without `ANTHROPIC_API_KEY` set, OCR calls return `not_configured` and the
UI falls back to manual entry — nothing breaks, the agent just types the value in. Swapping to a
different OCR provider (Google Vision, Textract, etc.) only means rewriting `server/src/ocr.js`;
nothing else in the app depends on which provider is behind it.

## What's real vs. simplified

- **Real**: auth (JWT + bcrypt), database persistence (SQLite), photo uploads, browser GPS capture,
  Excel export generated from live data, all dashboard aggregations computed from the DB.
- **Simplified**: the "map" on the exec dashboard and in the GPS-capture step is the same stylized
  grid/pin visual from the design (not embedded map tiles) — pins are positioned from real GPS
  coordinates projected into that stylized frame, not from a mapping SDK. No offline-sync queue for
  the mobile app yet (network required for each submit).

## Design bundle

This is a **handoff bundle** from Claude Design (claude.ai/design). A user mocked up designs in
HTML/CSS/JS using an AI design tool, then exported this bundle so a coding agent could implement
the designs for real.

- `chats/` — conversation transcript between the user and the design assistant, showing how the
  design evolved (scope, field-entry flow, dashboard KPIs).
- `project/Field Collection Portal.dc.html` — the original interactive HTML/CSS/JS prototype this
  app was built from, plus its design system (`project/_ds/`), logo asset, and reference uploads.
