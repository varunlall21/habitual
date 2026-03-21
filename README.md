# Habitual

A minimal, offline-first desktop habit tracker. Track daily habits, watch your streaks grow, and dig into your consistency with charts and heatmaps — no account, no internet, no data leaving your machine.

![Habitual](src/assets/hero.png)

## What it does

- **Daily tracking** — Simple grid interface. Click to complete a day, right-click to mark a rest day (rest days won't break your streak).
- **Streaks** — Current streak and all-time best for every habit, calculated automatically.
- **Analytics** — Completion rates, weekly/monthly trend lines, day-of-week breakdown, 52-week GitHub-style heatmap, consistency score, and a level progression system.
- **Habit profiles** — Dedicated page per habit with its own history calendar, streak timeline, and day-of-week chart.
- **Views** — Toggle between 1-week, 2-week, and full month layouts.
- **Dark mode** — Detects your system preference, or toggle it manually. Persists across sessions.
- **Demo data** — Load sample habits with one click to explore the app before adding your own.
- **100% local** — Everything lives in localStorage. Nothing phones home.

## Tech stack

| | |
|---|---|
| Frontend | React 19 · TypeScript · TailwindCSS 4 |
| Charts | Recharts |
| Routing | React Router v7 |
| Dates | date-fns |
| Desktop | Tauri 2 (Rust) |
| Build | Vite 8 |
| Tests | Playwright |

## Setup

**Requirements:** Node 18+, and the [Rust toolchain](https://www.rust-lang.org/tools/install) if you want the desktop build.

```bash
git clone https://github.com/varunlall21/habitual.git
cd habitual
npm install
```

### Development

```bash
# Web — runs at http://localhost:5173
npm run dev

# Desktop (Tauri window)
npm run tauri:dev
```

### Production build

```bash
# Web → ./dist
npm run build

# Native app (.dmg on macOS, .exe on Windows)
npm run tauri:build
```

## Project layout

```
src/
├── components/
│   ├── analytics/    # Charts, heatmap, achievements, scores
│   ├── layout/       # Header, calendar popup, reminders
│   ├── tracker/      # Habit grid, rows, day cells, form
│   ├── profile/      # Per-habit detail views
│   └── ui/           # Shared primitives
├── context/          # HabitContext, ThemeContext
├── hooks/            # useHabits, useAnalytics
├── lib/              # Storage layer, analytics engine, date helpers
├── pages/            # Dashboard, HabitProfile
└── types/            # TypeScript interfaces

src-tauri/            # Tauri / Rust desktop shell
tests/                # Playwright E2E suite
```

## License

MIT
