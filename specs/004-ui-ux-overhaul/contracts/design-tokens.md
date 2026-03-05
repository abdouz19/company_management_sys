# Design Token Contract: UI/UX Overhaul

**Branch**: `004-ui-ux-overhaul` | **Date**: 2026-03-05

This document defines the canonical Tailwind class tokens to use for each semantic role. All components and pages MUST use these tokens; no component should introduce a new colour outside this system.

---

## Backgrounds

| Role | Light Mode | Dark Mode |
|------|-----------|-----------|
| App shell / page bg | `bg-slate-50` | `dark:bg-slate-900` |
| Card / panel bg | `bg-white` | `dark:bg-slate-800` |
| Card (glass, elevated) | `glass-panel` | (built into utility) |
| Sidebar bg | `bg-white` | `dark:bg-slate-950` |
| Header bg | `glass-header` | (built into utility) |
| Input bg | `bg-white` | `dark:bg-slate-800` |
| Table header bg | `bg-slate-50` | `dark:bg-slate-800/50` |
| Modal bg | `bg-white` | `dark:bg-slate-800` |
| Overlay/backdrop | `bg-black/40` | `bg-black/60` |

---

## Text

| Role | Light Mode | Dark Mode |
|------|-----------|-----------|
| Page title (h1) | `text-slate-900` | `dark:text-white` |
| Section heading (h2/h3) | `text-slate-800` | `dark:text-slate-100` |
| Body / description | `text-slate-600` | `dark:text-slate-400` |
| Metadata / timestamps | `text-slate-500` | `dark:text-slate-500` |
| Placeholder | `placeholder-slate-400` | `dark:placeholder-slate-500` |
| Link (primary) | `text-primary-600` | `dark:text-primary-400` |
| Muted / disabled | `text-slate-400` | `dark:text-slate-600` |

---

## Borders

| Role | Light Mode | Dark Mode |
|------|-----------|-----------|
| Card border | `border-slate-200` | `dark:border-slate-700` |
| Input border (default) | `border-slate-300` | `dark:border-slate-600` |
| Input border (error) | `border-red-500` | `dark:border-red-500` |
| Input border (focus) | `border-primary-500` | (same) |
| Table border | `border-slate-200` | `dark:border-slate-700` |
| Sidebar border-right | `border-slate-200` | `dark:border-slate-800/50` |
| Divider | `border-slate-100` | `dark:border-slate-700/50` |

---

## Interactive Elements

### Buttons

| Variant | Light Mode | Dark Mode |
|---------|-----------|-----------|
| Primary | `bg-primary-600 text-white hover:bg-primary-700` | (same — primary-600 is vivid on both) |
| Secondary | `bg-slate-100 text-slate-700 hover:bg-slate-200` | `dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600` |
| Danger | `bg-red-600 text-white hover:bg-red-700` | (same) |
| Disabled | `opacity-50 cursor-not-allowed` | (same) |

### Inputs

| State | Light Mode | Dark Mode |
|-------|-----------|-----------|
| Default | `bg-white border-slate-300 text-slate-900` | `dark:bg-slate-800 dark:border-slate-600 dark:text-white` |
| Focus | `border-primary-500 ring-2 ring-primary-500/20` | (same) |
| Error | `border-red-500` | (same) |
| Label | `text-slate-700 font-medium` | `dark:text-slate-300` |

---

## Status Badges

### Task Status

| Status | Light Mode | Dark Mode |
|--------|-----------|-----------|
| Todo | `bg-slate-100 text-slate-700` | `dark:bg-slate-800 dark:text-slate-300` |
| In Progress | `bg-blue-100 text-blue-700` | `dark:bg-blue-900/30 dark:text-blue-400` |
| In Review | `bg-amber-100 text-amber-700` | `dark:bg-amber-900/30 dark:text-amber-400` |
| Done | `bg-emerald-100 text-emerald-700` | `dark:bg-emerald-900/30 dark:text-emerald-400` |

### Project / Sprint Status

| Status | Light Mode | Dark Mode |
|--------|-----------|-----------|
| Planning | `bg-slate-100 text-slate-700` | `dark:bg-slate-800 dark:text-slate-300` |
| Active | `bg-blue-100 text-blue-700` | `dark:bg-blue-900/30 dark:text-blue-400` |
| Completed / Closed | `bg-emerald-100 text-emerald-700` | `dark:bg-emerald-900/30 dark:text-emerald-400` |

### Member Roles

| Role | Light Mode | Dark Mode |
|------|-----------|-----------|
| Founder | `bg-purple-100 text-purple-700` | `dark:bg-purple-900/30 dark:text-purple-400` |
| General Manager | `bg-blue-100 text-blue-700` | `dark:bg-blue-900/30 dark:text-blue-400` |
| Worker | `bg-emerald-100 text-emerald-700` | `dark:bg-emerald-900/30 dark:text-emerald-400` |

---

## Typography Scale

| Role | Class |
|------|-------|
| Page title | `text-3xl font-bold` |
| Section header | `text-lg font-semibold` |
| Card title | `text-base font-semibold` |
| Body | `text-sm` |
| Metadata / caption | `text-xs` |
| Label (form) | `text-sm font-medium` |

---

## Sidebar Nav States

| State | Light Mode | Dark Mode |
|-------|-----------|-----------|
| Active link bg | `bg-blue-50` | `dark:bg-gradient-to-r dark:from-blue-600/20 dark:to-indigo-600/10` |
| Active link text | `text-blue-600` | `dark:text-blue-400` |
| Active link border | `border border-blue-200` | `dark:border-blue-500/20` |
| Inactive link text | `text-slate-600` | `dark:text-slate-400` |
| Inactive link hover bg | `hover:bg-slate-100` | `dark:hover:bg-slate-900` |
| Inactive link hover text | `hover:text-slate-900` | `dark:hover:text-slate-200` |

---

## Custom CSS Utilities (defined in index.css)

| Class | Purpose | Notes |
|-------|---------|-------|
| `glass` | Frosted glass for dark-gradient contexts (login page) | `bg-white/10 backdrop-blur-md border border-white/20` |
| `glass-panel` | Theme-adaptive card for main app areas | Light: white/border; Dark: slate-800/backdrop |
| `glass-header` | Theme-adaptive sticky header | Light: white/90; Dark: slate-950/90 |
| `animate-in` | Animation base class | Sets fill-mode and timing |
| `fade-in` | Fade-in animation | Combine with `animate-in duration-200` |
| `slide-in-from-bottom-4` | Slide up from bottom | Combine with `animate-in` |
| `slide-in-from-top-2` | Slide down from top | Combine with `animate-in` |
| `btn-primary` | Legacy alias for primary button style | Avoid new usage; prefer `Button` component |

---

## Minimum Contrast Ratios (SC-005)

All text/bg combinations in this token system MUST achieve ≥ 4.5:1 contrast:

- `slate-900` on `white` = 16.8:1 ✅
- `slate-100` on `slate-800` = 12.1:1 ✅
- `primary-600` on `white` = 4.5:1 ✅ (minimum)
- `primary-400` on `slate-800` = 4.8:1 ✅
- `blue-400` on `blue-900/30` on `slate-800` bg = verify during implementation
- `emerald-400` on `emerald-900/30` on `slate-800` bg = verify during implementation
