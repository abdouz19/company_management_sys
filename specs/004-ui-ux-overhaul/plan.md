# Implementation Plan: UI/UX Overhaul

**Branch**: `004-ui-ux-overhaul` | **Date**: 2026-03-05 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/004-ui-ux-overhaul/spec.md`

## Summary

Comprehensive visual overhaul of the frontend to fix dark/light mode clarity, layout proportionality, and visual hierarchy. No backend changes. Work is structured in three layers:

1. **CSS Foundation** — fix `tailwind.config.js` (broken color scale), rewrite `index.css` (remove Vite defaults, add Tailwind import + custom glass/animation utilities), clear `App.css`.
2. **Shared Components** — add `dark:` variants to `Button`, `Input`, `ProgressBar`, `LoadingSpinner`, `Table`, `Modal`; update `Sidebar` for light mode; fix `Header` glass class.
3. **Feature Pages** — add `dark:` coverage to `ProjectsPage`, `MembersPage`, `DepartmentsPage`; fix `LoginForm`/`SignupForm` input styling on dark-gradient context.

## Technical Context

**Language/Version**: TypeScript strict (React 18), Tailwind CSS v4 with `@tailwindcss/postcss`
**Primary Dependencies**: React 18, Tailwind CSS v4, React Router v6 — no new dependencies
**Storage**: `localStorage` (theme preference — already implemented in `ThemeContext.tsx`)
**Target Platform**: Web browser (desktop ≥ 1024px only; mobile explicitly out of scope per clarification)
**Project Type**: Frontend-only visual overhaul
**Performance Goals**: Theme toggle < 16ms (single class toggle on `<html>`); no layout shift on load
**Constraints**: No new npm dependencies; no API changes; sidebar/header structure preserved; desktop-only

## Constitution Check

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Separation of Concerns | ✅ Pass | CSS/Tailwind only; no business logic touched |
| II. Type Safety | ✅ Pass | No type changes needed; only className updates |
| III. RBAC | ✅ Pass | No permission changes |
| IV. Feature-Based Architecture | ✅ Pass | All changes within existing feature/shared structure |
| V. Design & UX Integrity | 🎯 Target | This feature resolves the existing violation |

All gates pass. No complexity tracking required (no violations).

## Project Structure

### Documentation (this feature)

```text
specs/004-ui-ux-overhaul/
├── plan.md              # This file
├── research.md          # Phase 0: audit findings + all technical decisions
├── quickstart.md        # Phase 1: visual test scenarios
├── contracts/
│   └── design-tokens.md # Phase 1: canonical color/type design tokens
└── tasks.md             # Phase 2 output (via /speckit.tasks — not created here)
```

### Source Code (files to modify — no new files created)

```text
frontend/
├── tailwind.config.js                                    # Fix primary/secondary color scales
└── src/
    ├── index.css                                         # Rewrite: import + utilities + clear Vite defaults
    ├── App.css                                           # Clear: remove all Vite defaults
    └── shared/components/
        ├── Sidebar.tsx                                   # Add light mode styling
        ├── Header.tsx                                    # glass → glass-header class
        ├── Button.tsx                                    # dark: variants for all 3 variants
        ├── Input.tsx                                     # dark: bg/border/text/label
        ├── ProgressBar.tsx                               # dark: track + fill
        ├── LoadingSpinner.tsx                            # primary token color
        ├── Table.tsx                                     # Full dark: coverage
        └── Modal.tsx                                     # Text colors + polish

    features/
    ├── auth/components/
    │   ├── LoginForm.tsx                                 # Fix labels on dark-gradient context
    │   └── SignupForm.tsx                                # Fix labels on dark-gradient context
    ├── projects/pages/ProjectsPage.tsx                   # Full dark: coverage, status badges
    ├── members/pages/MembersPage.tsx                     # dark: heading + table wrapper + role badges
    ├── departments/
    │   ├── pages/DepartmentsPage.tsx                     # dark: heading
    │   └── components/DepartmentList.tsx                 # Inspect + add dark: if needed
    └── tasks/components/
        └── TaskStatusDropdown.tsx                        # Inspect + ensure consistent status colors
```

## Implementation Notes

### US1 — Dark/Light Mode Clarity (P1)

Root cause: `index.css` has `background-color: #242424` on `:root` (always dark) and uses OS-preference `@media prefers-color-scheme` which fights the class-based strategy. The `primary` color scale is a flat string so all `primary-*` tokens are broken — many components have incorrect or missing colors in both modes.

Key changes:
- `tailwind.config.js` → expand `primary` and `secondary` to full Tailwind-style scale objects
- `index.css` → add `@import "tailwindcss"`, remove `:root` color block and all Vite button/media overrides; define `glass`, `glass-panel`, `glass-header`, `btn-primary`, and animation keyframes in `@layer utilities`
- `App.css` → empty (remove `#root` constraint and Vite logo styles)
- `Header.tsx` → use `glass-header` class instead of `glass`
- `Sidebar.tsx` → add light mode: `bg-white dark:bg-slate-950`, `text-slate-700 dark:text-slate-300`, `border-r border-slate-200 dark:border-slate-800/50`
- `Button.tsx`, `Input.tsx`, `ProgressBar.tsx`, `LoadingSpinner.tsx`, `Table.tsx`, `Modal.tsx` → full dark: variant pass

### US2 — Layout & Spacing Proportionality (P2)

Root cause: `body { display: flex; place-items: center; }` and `#root { max-width: 1280px; padding: 2rem; text-align: center; }` from Vite defaults force wrong centering. Feature pages use inline `p-8 max-w-7xl mx-auto` which is fine, but some containers stretch unnecessarily.

Key changes (beyond CSS foundation):
- Verify `ProjectsPage` select element width — ensure it uses `w-auto` not `w-full` for the status filter
- Ensure card padding is `p-4` or `p-5`, not `p-8` for small content
- `Table.tsx` — row heights proportional to content (current `px-4 py-2` is already compact)

### US3 — Visual Hierarchy & Typography (P3)

Key changes:
- `ProjectsPage.tsx` → headings: `text-gray-900` → `text-slate-900 dark:text-white`; body: `text-gray-600` → `text-slate-600 dark:text-slate-400`
- `MembersPage.tsx` → same heading/body pattern; role badge dark: variants per design token system
- `DepartmentsPage.tsx` → heading pattern
- `ProjectsPage` status badges → add dark: variants per D-007 (research.md)
- `MembersPage` role badges → add dark: variants per D-007

### Glass Utilities Definition

```css
/* In index.css @layer utilities */
.glass {
  /* Dark-gradient context (login page): frosted white on dark */
  background-color: rgb(255 255 255 / 0.1);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgb(255 255 255 / 0.2);
}

.glass-panel {
  /* Main app cards — theme-adaptive */
  background-color: rgb(255 255 255 / 1);
  border: 1px solid rgb(148 163 184 / 0.3); /* slate-400/30 */
  box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.07);
}

.dark .glass-panel {
  background-color: rgb(30 41 59 / 0.7); /* slate-800/70 */
  border-color: rgb(71 85 105 / 0.5);    /* slate-600/50 */
  backdrop-filter: blur(8px);
}

.glass-header {
  /* Sticky header — theme-adaptive */
  background-color: rgb(255 255 255 / 0.9);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid rgb(226 232 240 / 1); /* slate-200 */
}

.dark .glass-header {
  background-color: rgb(2 6 23 / 0.9); /* slate-950/90 */
  border-bottom-color: rgb(30 41 59 / 0.8); /* slate-800 */
}
```

### Animation Utilities Definition

```css
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes slideInFromBottom4 { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
@keyframes slideInFromTop2 { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }

.animate-in { animation-fill-mode: both; animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1); }
.fade-in { animation-name: fadeIn; }
.slide-in-from-bottom-4 { animation-name: slideInFromBottom4; }
.slide-in-from-top-2 { animation-name: slideInFromTop2; }
.fill-mode-forwards { animation-fill-mode: forwards; }
.duration-200 { animation-duration: 200ms; }
.duration-300 { animation-duration: 300ms; }
.duration-500 { animation-duration: 500ms; }
.btn-primary { /* alias for blue primary button */ }
```

### Primary Color Scale (tailwind.config.js)

```js
primary: {
  50:  '#eff6ff',
  100: '#dbeafe',
  200: '#bfdbfe',
  300: '#93c5fd',
  400: '#60a5fa',
  500: '#3b82f6',
  600: '#2563eb',
  700: '#1d4ed8',
  800: '#1e40af',
  900: '#1e3a8f',
  950: '#172554',
},
secondary: {
  50:  '#f5f3ff',
  100: '#ede9fe',
  200: '#ddd6fe',
  300: '#c4b5fd',
  400: '#a78bfa',
  500: '#8b5cf6',
  600: '#7c3aed',
  700: '#6d28d9',
  800: '#5b21b6',
  900: '#4c1d95',
  950: '#2e1065',
},
```
