# Visual Testing Quickstart: UI/UX Overhaul

**Branch**: `004-ui-ux-overhaul` | **Date**: 2026-03-05

This document defines the visual acceptance tests for the UI/UX overhaul. All tests are manual — run the dev server (`npm run dev` in `frontend/`) and verify each scenario.

## Prerequisites

```bash
# Terminal 1 — backend
cd backend && npm run dev

# Terminal 2 — frontend
cd frontend && npm run dev

# Demo credentials
# Founder: founder@company.com / Password123
# Worker:  any seeded member / Password123
```

---

## Scenario 1 — Dark Mode Baseline (FR-001, SC-001, SC-005)

**Steps**:
1. Load `http://localhost:5173/login`
2. If light mode is active (no `dark` class on `<html>`), note the background colour

**Expected (light mode)**:
- Login page: dark gradient (`from-blue-900 via-indigo-800 to-purple-900`) — deep blue/purple
- Form card: frosted glass on the gradient — clearly distinct from bg
- Form labels/inputs: visible text, readable borders
- No grey-on-grey anywhere

**Expected (dark mode — toggle via browser devtools: add `dark` class to `<html>`)**:
- Login page: same gradient (unaffected by theme class)
- Form card: still legible

---

## Scenario 2 — Theme Toggle (FR-003, SC-002)

**Steps**:
1. Log in as Founder
2. Navigate to Dashboard
3. Click the 🌙/🌞 toggle in the header
4. Toggle from light → dark, then dark → light

**Expected**:
- Entire interface updates instantly (< 200ms subjectively)
- No component retains stale colour after toggle
- Header: light = white/translucent; dark = near-black/translucent
- Sidebar: light = white bg, dark text; dark = slate-950 bg, light text
- Main content area: light = `slate-50` bg; dark = `slate-900` bg
- Cards/panels: light = white border; dark = slate-800 bg
- Preference saved — refreshing the page keeps the same mode

---

## Scenario 3 — Sidebar Light Mode (FR-008, D-006)

**Steps**:
1. Switch to light mode
2. Navigate through Dashboard, Projects, Members, Departments

**Expected**:
- Sidebar bg: white (not dark grey or black)
- Sidebar nav text: dark (`slate-700`)
- Active link: light blue bg (`blue-50`), blue text
- Inactive link hover: very light grey bg
- Sidebar border-right: visible light border against main content area
- No black-on-black or invisible contrast issues

---

## Scenario 4 — Projects Page Dark Mode (FR-002, SC-003, D-007)

**Steps**:
1. Switch to dark mode
2. Navigate to `/projects`

**Expected**:
- Page heading `Projects`: white text on dark background — clearly readable
- Page subtitle: muted slate-400 text
- Project cards: `slate-800/dark-bg` card with `slate-700` border (NOT pure white cards on dark)
- Status badges: `active` = blue-400 text on blue-900/30 bg; `completed` = emerald; `planning` = slate
- Status filter `<select>`: dark bg, light text, not a white box on dark background
- Progress bars: dark track (`slate-700` or similar), blue fill
- Error state: red banner adapts to dark mode
- "No projects" empty state: slate-800 bg, not white

---

## Scenario 5 — Members Page Dark Mode (FR-002, D-007)

**Steps**:
1. Stay in dark mode
2. Navigate to `/members`

**Expected**:
- Page heading `Members`: white
- Table wrapper: NOT a pure white box on dark background
- Table header row: dark bg (`slate-800` or `slate-900`)
- Table rows: alternating or flat dark rows
- Role badges: Founder = purple-400 text on purple-900/30; GM = blue; Worker = green
- "Name" column: `slate-100` or white, clearly bold
- "Email" column: muted `slate-400`
- Delete/Edit buttons: dark mode aware

---

## Scenario 6 — Form Inputs Dark Mode (FR-009, D-008)

**Steps**:
1. In dark mode, navigate to `/projects`
2. Open the "Create Project" modal (if admin)
3. Observe the inputs

**Expected**:
- Input background: dark (`slate-800`) — NOT browser-default white
- Input border: `slate-600` — visible but not harsh
- Input text: white
- Label: `slate-300`
- Focus ring: `primary-500` blue ring
- Error state border: red, text below is readable

**Also test on Login page** (always-dark context):
- Input labels: visible against the dark gradient (should be `slate-200` or `white`)
- Input bg on login: slightly frosted appearance or explicit dark bg

---

## Scenario 7 — Primary Button Visibility (FR-006, SC-004)

**Steps**:
1. Test both light and dark mode on the Projects page

**Expected**:
- Primary button (`Create Project`): `primary-600` blue bg, white text — clearly dominant
- Secondary button (`Sprint Board`, `Assign`): `slate-100/slate-200` in light, `slate-700/slate-800` in dark
- Danger button (`Delete`): red bg, white text in both modes
- Disabled state: reduced opacity but still legible

---

## Scenario 8 — Sprint Board Dark Mode (FR-002, FR-007)

**Steps**:
1. Navigate to any active project's sprint board in dark mode

**Expected**:
- Department groups: `glass-panel` card with dark-mode-appropriate bg/border
- Task cards: `slate-800` bg with `slate-700` border — NOT white cards
- Task status badge `Done`: emerald-400 on emerald-900/30
- `In Progress` / `In Review` / `Todo`: correct badge colours per D-007
- Status dropdown: dark-mode themed, not white dropdown on dark card
- Resources section: clearly styled

---

## Scenario 9 — Loading States

**Steps**:
1. Simulate slow connection (devtools network throttling)
2. Navigate between pages in both modes

**Expected**:
- `LoadingSpinner`: blue spinner visible on both dark and light backgrounds (uses `primary-600 dark:primary-400`)
- No pure white spinner on white background, no invisible spinner on dark background

---

## Scenario 10 — Full Theme Persistence

**Steps**:
1. Set dark mode, navigate to several pages
2. Close the browser tab / refresh
3. Reopen `http://localhost:5173`

**Expected**:
- Theme restored from `localStorage` before first paint (or very quickly via the `useEffect` in ThemeContext)
- No flash of incorrect theme (FOIT — Flash of Incorrect Theme)
- `localStorage.getItem('darkMode')` returns `"true"` in browser console

---

## Pass Criteria Summary

| # | Scenario | Criteria |
|---|----------|----------|
| 1 | Login dark mode | Form visible, no grey-on-grey |
| 2 | Theme toggle | Instant full-interface switch |
| 3 | Sidebar light | White bg, dark text, visible border |
| 4 | Projects dark | Cards themed, badges coloured |
| 5 | Members dark | Table themed, role badges coloured |
| 6 | Inputs dark | Dark bg, visible text, themed focus |
| 7 | Buttons | All variants readable in both modes |
| 8 | Sprint board dark | Cards + badges themed |
| 9 | Loading spinner | Visible in both modes |
| 10 | Theme persistence | Survives page reload |
