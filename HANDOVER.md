# Sales Tool — Agent Handover

**Last updated:** June 6, 2026  
**Project path:** `/Users/goce/Documents/sales-tool`  
**Canvas preview:** `/Users/goce/.cursor/projects/Users-goce-Documents/canvases/sales-tool-preview.canvas.tsx`

---

## What this is

MVP demo for **PlugPV** door-to-door solar sales reps. Lightweight follow-up tool — not a full CRM. Validates whether follow-up sequencing is the right product wedge.

**Rep name hardcoded:** `Arial` (in `src/lib/types.ts` as `REP_NAME`)

**Platform:** Mobile only — Expo (React Native) for iOS + Android. Primary test target: iPhone via Expo Go.

**Not in scope (demo):** User accounts, cloud sync, Twilio/auto-send, web production build.

---

## How to run (user still needs to do this)

Node.js was **not available** on the agent's machine during build. The codebase is complete but **never `npm install` / `expo start` was verified** in this session.

```bash
cd ~/Documents/sales-tool
npm install
npm start
```

Then scan QR with **Expo Go** (App Store) on iPhone. Mac + phone on same Wi‑Fi.

Dependencies include: `expo` ~52, `expo-sqlite`, `react-native-svg`, `@expo-google-fonts/inter`, `react-native-pager-view`, etc. See `package.json`.

---

## App structure

### Bottom tab bar (`src/components/BottomTabBar.tsx`)

DocuSign-inspired layout:

| Position | Item | Behavior |
|----------|------|----------|
| **Left** | Pipeline | People icon, pager index `0` |
| **Center** | **+** FAB | Black circle, sticks above bar (`marginTop: -28`). Opens Add Lead modal. Not a tab. |
| **Right** | Follow-Ups | Send-arrow icon, pager index `1`, **default screen** |

- Icons sit in fixed **36×36 slots** for alignment; labels have `marginTop: 5`, `lineHeight: 13`
- **No** active indicator line above tabs (user rejected it)
- Icon sizes: Pipeline **32px**, Follow-Ups **24px** (arrow viewBox is huge so it looks balanced)

Icons are **inline SVG** via `src/components/TabIcon.tsx` + `src/components/icons/paths.ts`:
- **Follow-Ups:** [SVG Repo right-arrow](https://www.svgrepo.com/svg/94447/right-arrow) — `SEND_ICON_PATH`, viewBox `0 0 492.013 492.013`
- **Pipeline:** [SVG Repo people-community](https://www.svgrepo.com/svg/311057/people-community) — `GROUP_ICON_PATH`, viewBox `0 0 28 28`

Raw SVG files also in `assets/icons/` (`right-arrow.svg`, `people-community.svg`, `send.svg`, `group.svg`).

### Screens

1. **Follow-Ups** (`src/components/FollowUpsScreen.tsx`) — default
   - Title + total pending count
   - **Segmented switch:** Overdue (red) | Now (green) | Upcoming (amber) — tap to filter
   - List of `FollowUpCard` for active filter only
   - Sorting engine in `src/lib/followups.ts`: overdue first, then now, then upcoming

2. **Pipeline / Kanban** (`src/components/KanbanScreen.tsx`)
   - Horizontal scroll, 7 columns from `STAGES` in `src/lib/types.ts`
   - Tap card → bottom sheet to pick new stage
   - Small status dot on cards (overdue/now/upcoming)
   - **Sale Closed** → no follow-ups (`FOLLOW_UP_SEQUENCES` has no entry)

3. **Add Lead** (`src/components/AddLeadModal.tsx`)
   - Fields: first name, last name, phone (US format), **pipeline stage**
   - **Custom inline dropdown** — same 44px field as inputs; expands list below (NOT native iOS picker, NOT chip buttons)
   - Black **Add lead** button
   - Saves to chosen stage; triggers that stage's follow-up sequence

### Navigation wiring (`App.tsx`)

- `PagerView`: page 0 = Kanban, page 1 = Follow-Ups, `initialPage={1}`
- `activeIndex` state synced with tab bar
- Fonts loaded: Inter 400/500/600/700 via `@expo-google-fonts/inter`

---

## Data model

**SQLite** (`src/lib/database.ts`), file `sales_tool.db`:

```sql
leads (id, first_name, last_name, phone, stage, created_at, stage_entered_at)
sent_followups (id, lead_id, stage, sequence_index, sent_at, message_text)
```

**Context** (`src/context/DataContext.tsx`): `leads`, `sentFollowUps`, `followUps`, `addLead`, `moveLead`, `sendFollowUp`, `refresh`

- `addLead(first, last, phone, stage?)` — stage defaults to `'New Lead'`
- `moveLead(id, stage)` — resets `stage_entered_at` to now
- `sendFollowUp(item, messageText)` — logs sent follow-up, then opens SMS

---

## Follow-up logic

**Sequences:** `src/lib/sequences.ts` — hardcoded per stage, 2–3 messages each with `day` offset from `stage_entered_at`.

Stages with sequences: New Lead, Demo Scheduled, Demo Done, Credit Check, Credit Fail, Reschedule.  
**No sequences for Sale Closed.**

**Urgency** (`src/lib/followups.ts`):
- `overdue` — past due date
- `today` — due now (label: "Due now")
- `upcoming` — future (still shown in Upcoming tab; user can send early)

**SMS flow** (`src/components/FollowUpCard.tsx`):
- Tap message to edit inline (Notion-style, no gray box)
- **Send via SMS** → marks sent in DB first, then `Linking.openURL('sms:+1...?body=...')`
- Black button, not blue

---

## Design system

**Font:** Inter everywhere via `src/lib/fonts.ts`:
```ts
regular: 'Inter_400Regular'
medium: 'Inter_500Medium'
semibold: 'Inter_600SemiBold'
bold: 'Inter_700Bold'
```
Every `Text`/`TextInput` sets `fontFamily` explicitly. No DM Sans left.

**Colors** (`src/lib/theme.ts`):
- Monochrome base: `#0A0A0A` text, `#FAFAFA` bg, `#FFFFFF` surface
- **No blue** — user was explicit
- Primary CTA = `colors.primary` (`#0A0A0A` black)
- Filter colors: `filterOverdue`, `filterNow`, `filterUpcoming` (+ bg variants)

**Form fields** (Add Lead):
- Height **44px**, font **15px**, labels **13px**
- Shared field styling in AddLeadModal (`FIELD_HEIGHT`, `FIELD_FONT`)

---

## Canvas preview (Cursor IDE)

Interactive phone mock for demo without Node/Expo Go.

- Path: `~/.cursor/projects/Users-goce-Documents/canvases/sales-tool-preview.canvas.tsx`
- Uses `cursor/canvas` components + `useCanvasState` for persistence
- Mirrors app UX: tabs, follow-up filter switch, kanban, add lead with custom dropdown
- Inter via CSS `fontFamily`
- **Do not** use `<img src="/absolute/path">` for icons — breaks. Use inline SVG paths (same as app)
- Seed data in canvas `SEED` constant

User opens via link in chat or file tree.

---

## Key files map

```
sales-tool/
├── App.tsx                          # Fonts, PagerView, providers
├── package.json
├── app.json
├── README.md
├── HANDOVER.md                      # This file
├── assets/icons/                    # SVG sources
└── src/
    ├── components/
    │   ├── AddLeadModal.tsx
    │   ├── BottomTabBar.tsx
    │   ├── FollowUpCard.tsx
    │   ├── FollowUpsScreen.tsx
    │   ├── KanbanScreen.tsx
    │   ├── TabIcon.tsx
    │   └── icons/paths.ts
    ├── context/DataContext.tsx
    └── lib/
        ├── database.ts
        ├── followups.ts
        ├── fonts.ts
        ├── phone.ts
        ├── sequences.ts
        ├── theme.ts
        └── types.ts                 # STAGES, REP_NAME, types
```

---

## User preferences (important for future work)

1. **Minimal, premium** — Attio / Notion / Apple aesthetic; not legacy sales UI
2. **Black CTAs**, no blue
3. **Center + FAB** like DocuSign; Pipeline left, Follow-Ups right
4. **Custom dropdown** for stage select — same shape/size as inputs, expands below
5. **Segmented switch** for follow-up filters — not separate stat cards
6. **SMS manual send** for demo; Twilio bulk send is future v2
7. **US phones only** for now
8. **Sale Closed** stops all follow-ups
9. Only create git commits when user asks

---

## Known gaps / next steps

| Item | Status |
|------|--------|
| `npm install` + run on device | **Not verified** by agent |
| Sample/seed leads in real app | Not added (canvas has seed data only) |
| Drag-and-drop Kanban | Uses tap-to-move; user didn't insist on drag |
| Edit lead / delete lead | Not built |
| "Sent" history tab | Discussed, not built |
| SVG Repo / Flaticon attribution | Mentioned in README if shipping publicly |
| `react-native-svg` in package.json | Added; needs install on user machine |

---

## Conversation arc (for context)

1. Built full Expo app from PRD (SQLite, sequences, Kanban, follow-ups, SMS)
2. User couldn't run locally initially → built **Cursor Canvas** preview
3. Iterated UI from DocuSign references: tab layout, colors, icons, filter switch
4. Fixed broken PNG icons → inline SVG from SVG Repo
5. Add Lead: chips → native-style picker → **custom inline dropdown** + smaller balanced fields
6. Font: DM Sans → **Inter** app-wide
7. Tab alignment fixes (icon slots, spacing)

---

## For the next agent

1. Read this file + skim `src/lib/types.ts`, `sequences.ts`, `App.tsx`
2. If user reports runtime errors, run `npm install` and fix dependency/version issues
3. Keep canvas preview in sync when changing UX (same file path under `canvases/`)
4. Don't reintroduce blue, chip stage pickers, or Apple bottom-sheet pickers without asking
5. Test changes on canvas first if Node unavailable; otherwise Expo Go on iPhone
