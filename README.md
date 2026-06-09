# Sales Tool

Lightweight door-to-door sales follow-up demo for PlugPV reps. Kanban pipeline + daily follow-up queue with native SMS send.

## Quick start (Web demo — live link)

Best for sharing with a sales rep: no install, no Apple Developer account.

### Run locally

```bash
npm install
npm run web
```

Opens at `http://localhost:8081` in your browser. Works on iPhone Safari too — send that URL on the same network, or deploy below.

### Deploy to Vercel (free live link)

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import the repo
3. Vercel reads `vercel.json` automatically (`npm run build:web` → `dist/`)
4. Deploy → copy the URL (e.g. `https://sales-tool.vercel.app`) and send it to your rep

The rep opens the link on iPhone Safari and can demo Pipeline, Follow-Ups, and add leads. Data is stored in the browser on that device.

> **Send button on web:** opens the native Messages app on iPhone via `sms:` links. On desktop it may not work.

---

## Quick start (iPhone via Expo Go)

### 1. Install Node.js

Download from [nodejs.org](https://nodejs.org/) (LTS), then restart Terminal.

### 2. Install dependencies

```bash
cd ~/Documents/sales-tool
npm install
```

### 3. Install Expo Go on your iPhone

Search **Expo Go** in the App Store and install it. This is the companion app that runs your project on your phone during development — no App Store build required for the demo.

### 4. Start the dev server

```bash
npm start
```

A QR code appears in the terminal. Open the **Camera** app on your iPhone, scan it, and tap the banner to open in Expo Go.

> Phone and Mac must be on the same Wi‑Fi. If the QR code fails, press `s` in the terminal to switch to Expo tunnel mode.

## How it works

- **Follow-Ups** (default tab): Pending messages sorted by urgency — overdue first, then due today, then upcoming. Tap message to edit, tap **Send** to mark sent and open Messages pre-filled.
- **Pipeline** (Kanban): Swipe or tap the right tab. Tap any lead card to move stages. Moving stages resets the follow-up sequence timer.
- **+** (center): Add a lead (first name, last name, US phone). Lands in **New Lead**.

**Sale Closed** stops all follow-ups for that lead.

Rep name is hardcoded as **Arial** in follow-up copy.

## Icons

Tab bar icons are inline SVG — send from [SVG Repo right-arrow](https://www.svgrepo.com/svg/94447/right-arrow), pipeline from [SVG Repo people-community](https://www.svgrepo.com/svg/311057/people-community). Edit `src/components/icons/paths.ts` to swap.

## Tech

- Expo SDK 52 + React Native (iOS, Android, Web)
- SQLite (`expo-sqlite`) for local persistence
- Inter typography, minimal Apple/Notion-inspired UI
