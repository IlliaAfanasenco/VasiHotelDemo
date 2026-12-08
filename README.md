# VASI Management System — Phase 02 (UI/UX redesign)

Interactive, backend-free demo of the internal management system for VASI Hotel (Vlorë, Albania). It is the foundation that will grow into the production application.

> Roles, permissions and the user switcher are a **simulation** (Demo Mode). All data lives in the browser (LocalStorage). Nothing here is a security mechanism and none of it is production authentication.

## Run

Requires Node 20+ and pnpm.

```bash
pnpm install
pnpm dev                 # http://localhost:3000
```

```bash
pnpm lint                # ESLint
pnpm exec tsc --noEmit   # TypeScript (strict)
pnpm build               # production build
pnpm start               # serve the production build
```

### Open on a phone

1. Phone and computer must be on the same Wi‑Fi.
2. Find the computer's address (macOS: `ipconfig getifaddr en0`) and open `http://<that-address>:3000` on the phone. **Not** `localhost` — on a phone that is the phone itself.
3. The dev server only serves other devices if their address is allowed. `next.config.ts` sets `allowedDevOrigins` for the usual private ranges (`192.168.*.*`, `10.*.*.*`, `172.*.*.*`, `*.local`); add your own if your network differs.

#### Why the app used to load forever on a phone

Diagnosed, not assumed. Two independent causes were reproduced:

1. **Dev server blocked the phone's origin.** Next.js 16 refuses dev assets from any host other than `localhost` unless it is listed in `allowedDevOrigins`. The HTML and script files were delivered, but React never hydrated, so the server-rendered "Loading demo…" stayed on screen with no error. Fix: `allowedDevOrigins` (above).
2. **Persistence layer could hang silently.** With zustand `persist`, unreadable saved data (corrupt JSON) or unavailable `localStorage` means hydration never completes, so the loader never goes away. Fix: persistence was rewritten (below).

## Deploy to Railway

No database, environment variables or runtime services are needed. Railway installs with pnpm (`packageManager`), uses Node 24 (`engines`), runs `pnpm build` and then `pnpm start`. `next start` listens on `0.0.0.0` and reads Railway's `PORT`. The build downloads the two Google fonts once; the running app serves them itself.

There is deliberately no `railway.json`: Railway has deprecated that format.

**From GitHub:** push to a private repository → [railway.com/new](https://railway.com/new) → *Deploy from GitHub repo* → *Deploy* → service *Settings → Networking → Generate Domain*.

**From this folder, without GitHub:**

```bash
brew install railway
railway login
railway up --new --name vasi-demo
railway domain
```

The link is public to anyone who has it (search engines are asked not to index it). Demo data lives in each visitor's browser, so testers do not see each other's changes.

## Startup and storage (robustness)

- `src/stores/safe-storage.ts` — a LocalStorage wrapper that never throws; if storage is blocked, missing or full it falls back to memory (the app still works; a banner says changes will not survive closing the page).
- `src/stores/demo-store.ts` — explicit `status: idle | ready | error`. `initialize()` validates saved data (version, Zod shape, consistency). Damaged or outdated data is replaced with the seed and a visible notice explains it. A thrown error shows the real message with **Try again** and **Clear saved data and retry** — the loader is never hidden by a timer.
- `src/app/layout.tsx` — a tiny pre‑React diagnostics script. If the app has not reported ready after 8 s (e.g. scripts blocked) it reveals a panel with captured script errors, the origin and user agent, and a Reload / Clear data link. It never fakes readiness.

Verified: first launch, refresh, valid saved data, corrupt JSON, wrong-shape JSON, old version, blocked storage and full storage (scripted).

## Two workspaces, one data model

| | Employee Workspace | Management Workspace |
| --- | --- | --- |
| Who | Roles with `self` scope (employees) | General Manager, Department Managers, Team Leaders |
| Layout | Phone-first centred column, bottom tabs (Home · Tasks · Reports · Chat · Profile) | Sidebar on desktop; bottom tabs (Home · Tasks · Requests · Chat · More) on phones |
| Home | Greeting and day progress, next task, quick actions, new messages | Attention list, four task counters, departments, team right now, reports, activity |

`config/workspace.ts` picks the workspace from the role. Both read the same store through the same services.

The first launch shows a welcome screen with four suggested roles; the role chip in the header switches between all 22 demo people at any time.

### Demonstrated workflows

- **Task:** Lena Bardhi → *Start task* → tick steps → photo / video / voice note / comment → *Complete task* → confirmation screen → Sara Noli (team leader) approves or returns it → Lena is notified.
- **Help:** employee taps *I need help* → task is parked, leader is notified → leader reassigns or lets it continue.
- **New task:** any manager or team leader creates and assigns a task (limited to their role scope).
- **Problem:** *Report a problem* → Maintenance approves and marks it completed.
- **Report:** *Send report* → leader/manager reads it, marks it as read, replies in chat.
- Checklists, room status (leaders and managers), requests, notifications, team and private messages.

### Messenger

Confidential conversations are participant-only everywhere: lists, titles, previews, notifications (generic text), activity history and badges.

## Design system and brand

- Tokens (colour, type, radius, shadow, motion) are all in `src/app/globals.css`.
- Typefaces are the hotel's own from vasidhermi.com: Marcellus (headings) and Jost (text), self-hosted by `next/font` (the first build needs network access to fetch them).
- Logo and photos live in `public/brand/` and are mapped in `src/config/brand.ts`. They come from vasidhermi.com and are used with the client's permission; confirm that permission before any public release.

## Demo data

- Timestamps follow the real calendar (`lib/rebase-dates.ts`), so today's tasks are always today's.
- Photos are kept in LocalStorage; videos and voice notes in IndexedDB (`lib/media-store.ts`). Nothing is uploaded.
- Voice recording needs a secure origin (https or localhost). Over `http://<computer-ip>` the app says so instead of recording.

## Architecture

```
src/
├── app/            Routes only (thin pages) + manifest and icons
├── components/
│   ├── ui/         Design-system primitives (touch-sized by default)
│   ├── layout/     Shell, navigation, welcome screen, demo switcher, modals
│   ├── employee/   Employee shell
│   └── shared/     Page guard, screen bar, photo picker, attachment gallery
├── features/       Per-module UI (dashboard, tasks, reports, messages, departments, team, profile, …)
├── domain/         Pure types, Zod schemas, access-simulation rules
├── repositories/   Data-access contract + mock implementation over the store
├── services/       Business logic (tasks, messages, requests, scope, notifications)
├── mocks/          Fictional seed data
├── stores/         demo-store (persisted), ui-store, toast-store, safe-storage
├── platform/       Browser capability hooks (online status, on-screen keyboard)
├── config/         brand, modules, workspace, routes, department profiles
├── i18n/           Typed dictionary, translate(), useT()
└── lib/            cn, format, image, id, media-store, rebase-dates
```

Layering: `UI → hooks → services → repositories → store`. Replace `createMockRepository` in `src/repositories/index.ts` with API‑backed repositories to go to production.

### Mobile-first rules (apply to all future work)

- Touch targets ≥ 48 px on phones (`Button`, `IconButton`, fields, nav, chips); desktop tightens from the `lg` breakpoint.
- No hover‑dependent interactions; lists instead of tables; modals are bottom sheets on phones.
- Inputs use 16 px text on phones (no iOS zoom‑on‑focus). `touch-action: manipulation` removes tap delay.
- Safe areas via `viewport-fit=cover` and `env(safe-area-inset-*)`; bottom chrome hides while the keyboard is open (`useKeyboardOpen`); `interactive-widget=resizes-content` for Android.
- Primary action is one large button, in the same place on every screen.
- Evaluate every feature at 320–430 px first.

### Localization

`src/i18n/en.ts` is the source of truth. Keys are typed dotted paths (`t("shell.resetDemo")`); other locales are partial with English fallback; components use `useT()`. **Convention:** no new inline UI strings. Still inline (written by services into stored data): notification and activity texts, relative times, form validation messages.

### PWA and offline groundwork

Present now: web app manifest (`/manifest.webmanifest`, standalone, portrait, shortcuts), generated icons (`/icon/192`, `/icon/512`, Apple touch icon), theme colour, Apple web‑app meta, safe‑area handling, online/offline banner.
Not built (later phase, by design): service worker, offline cache, install prompt, background sync. The seam for offline writes is the repository layer — a queued, API‑backed repository can replace the mock without touching services or UI.

## Access simulation

Roles: General Manager (organization scope), Department Manager (department), Team Leader (team), Employee (self). Permissions are data (`mocks/seed.ts`). Visibility uses `can()` and `getScopedData()`. Employees have `reports.view`, which their `self` scope limits to reports they wrote. The General Manager cannot send confidential messages (they receive them).

## Known limits

- Tested in the in-app Chromium browser with emulated widths, not on a physical phone or in Safari. Camera and microphone capture were not exercised on real hardware.
- Employees use the same centred layout on desktop.
- No shift scheduling: "Team right now" is derived from tasks.
- A department manager does not see problems their staff send to Maintenance (existing scope rule; the team leader does).
- English only. No automated test suite.

## Not in this phase

Backend API, database, real authentication, WebSockets, cloud storage, AI, payments, real notification delivery.
# VasiHotelDemo
