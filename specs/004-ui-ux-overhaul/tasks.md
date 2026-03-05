---
description: "Task list for UI/UX Overhaul"
---

# Tasks: UI/UX Overhaul

**Input**: Design documents from `/specs/004-ui-ux-overhaul/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, contracts/design-tokens.md ✓, quickstart.md ✓

**Note**: No automated testing frameworks required per project constitution. Manual verification via `quickstart.md` scenarios.

**Organization**: Tasks grouped by user story. No new files — all tasks modify existing files. No backend changes.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story this belongs to (US1, US2, US3)
- Exact file paths in all descriptions

---

## Phase 1: Setup

**Purpose**: Confirm no new npm dependencies are needed and the Tailwind v4 PostCSS pipeline is intact.

- [X] T001 Verify `frontend/postcss.config.js` uses `@tailwindcss/postcss` and `frontend/tailwind.config.js` has `darkMode: 'class'` — no file changes needed, confirm only

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Fix the CSS foundation that is causing ALL visual bugs. Every user story depends on this. No user story work can begin until T002–T004 are complete.

**⚠️ CRITICAL**: The `index.css` Vite defaults (`background-color: #242424` on `:root`, `body { display: flex; place-items: center }`, `button { background-color: #1a1a1a }`) are the root cause of dark/light mode confusion and layout centering bugs. The `primary` flat-string color breaks every `primary-*` Tailwind class in the codebase.

- [X] T00_ Update `frontend/tailwind.config.js` — replace `primary: '#3b82f6'` with a full scale object (50–950, blue palette) and `secondary: '#8b5cf6'` with a full violet scale object. Keep `darkMode: 'class'` and `plugins: [require('@tailwindcss/forms')]`. Reference scale values from `plan.md` Implementation Notes section.

- [X] T00_ Rewrite `frontend/src/index.css` — complete rewrite with these exact sections:
  1. First line: `@import "tailwindcss";`
  2. Smooth theme transition block: `*, *::before, *::after { transition-property: background-color, border-color, color; transition-duration: 150ms; transition-timing-function: ease; }`
  3. `@layer utilities` block defining: `glass` (bg-white/10 backdrop-blur-md border border-white/20 — dark-gradient frosted card for login page), `glass-panel` (bg-white border border-slate-200/80 shadow-sm — for main app, with `.dark .glass-panel` override for dark: bg-slate-800/70 border-slate-700/50 backdrop-blur-sm), `glass-header` (bg-white/90 backdrop-blur-md border-b border-slate-200 — for header, with `.dark .glass-header` override for dark: bg-slate-950/90 border-slate-800), `btn-primary` (bg-primary-600 text-white hover:bg-primary-700 font-semibold rounded-lg)
  4. Animation utilities block in `@layer utilities`: `.animate-in` (animation-fill-mode: both; timing: cubic-bezier(0.4,0,0.2,1)), `.fade-in` (animation-name: fadeIn), `.slide-in-from-bottom-4` (animation-name: slideInFromBottom4), `.slide-in-from-top-2` (animation-name: slideInFromTop2), `.fill-mode-forwards` (animation-fill-mode: forwards), `.duration-200/.duration-300/.duration-500` (animation-duration values)
  5. `@keyframes` block defining: `fadeIn` (opacity 0→1), `slideInFromBottom4` (opacity 0 + translateY(16px) → opacity 1 + translateY(0)), `slideInFromTop2` (opacity 0 + translateY(-8px) → opacity 1 + translateY(0))
  6. Remove ALL Vite defaults: `:root { color... background-color... }`, `body { display: flex; place-items: center... }`, `h1 { font-size: 3.2em }`, `button { background-color: #1a1a1a }`, `@media (prefers-color-scheme: light)` block, `a { }`, `a:hover { }`

- [X] T00_ Rewrite `frontend/src/App.css` — remove all Vite boilerplate. The file should contain only an empty comment `/* App-level styles — use Tailwind utilities in components */`. Remove: `#root { max-width: 1280px; margin: 0 auto; padding: 2rem; text-align: center; }`, `.logo`, `@keyframes logo-spin`, `.card`, `.read-the-docs`.

**Checkpoint**: After T002–T004, start the dev server (`npm run dev` in `frontend/`). The app should load with correct light mode appearance (white/slate background, no forced dark), and the Tailwind primary color tokens should resolve correctly. Confirm `primary-600` button blue is visible.

---

## Phase 3: User Story 1 — Dark/Light Mode Clarity (Priority: P1) 🎯 MVP

**Goal**: Every shared component and navigation element renders correctly in both dark and light mode. Switching the theme (🌙/🌞 toggle) instantly and completely changes the UI — no component retains stale colours.

**Independent Test**: Toggle the theme on any page — Dashboard, Projects, Members, Departments. Verify sidebar, header, cards, buttons, inputs, tables, and modals all switch instantly. Verify no white-on-white or dark-on-dark contrast failures. Run Quickstart Scenarios 2 and 3.

### Implementation for User Story 1

- [X] T00_ [P] [US1] Update `frontend/src/shared/components/Sidebar.tsx` — change container from `bg-slate-950` to `bg-white dark:bg-slate-950`; add `border-r border-slate-200 dark:border-slate-800/50`; change text from `text-slate-300` to `text-slate-700 dark:text-slate-300`. Active NavLink: add `bg-blue-50 dark:bg-gradient-to-r dark:from-blue-600/20 dark:to-indigo-600/10` and `text-blue-600 dark:text-blue-400` and `border border-blue-200 dark:border-blue-500/20`. Inactive NavLink: `text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-200`. Logo/brand text: keep existing gradient text but ensure wrapper `div` has no hardcoded dark bg. System Status card: keep existing dark styling (`bg-gradient-to-br from-slate-900 to-slate-800`) — looks good in both modes as an inset dark chip.

- [X] T00_ [P] [US1] Update `frontend/src/shared/components/Header.tsx` — replace `glass` with `glass-header` in the header's className. No other changes needed — dark: variants already correct on interactive elements.

- [X] T00_ [P] [US1] Update `frontend/src/shared/components/Button.tsx` — change secondary variant from `bg-gray-300 text-gray-800 hover:bg-gray-400` to `bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600`. Ensure primary (`bg-blue-600 text-white hover:bg-blue-700`) and danger (`bg-red-600 text-white hover:bg-red-700`) are unchanged — these read correctly in both modes already.

- [X] T00_ [P] [US1] Update `frontend/src/shared/components/Input.tsx` — change input element classes to: `bg-white dark:bg-slate-800 border rounded-lg px-3 py-2 w-full text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-colors`. Border: `dark:border-slate-600` on default, `border-red-500` on error. Label: add `text-slate-700 dark:text-slate-300` to the label className. Error text: add `dark:text-red-400` alongside existing `text-red-600`.

- [X] T00_ [P] [US1] Update `frontend/src/shared/components/ProgressBar.tsx` — change track from `bg-gray-200` to `bg-slate-200 dark:bg-slate-700`; change fill from `bg-blue-600` to `bg-primary-500 dark:bg-primary-400`.

- [X] T0__ [P] [US1] Update `frontend/src/shared/components/LoadingSpinner.tsx` — change `text-blue-600` to `text-primary-600 dark:text-primary-400`.

- [X] T0__ [P] [US1] Update `frontend/src/shared/components/Table.tsx` — add to `<table>` wrapper: `w-full divide-y divide-slate-200 dark:divide-slate-700`. Change `<thead>` row: `bg-slate-50 dark:bg-slate-800/50`. Change `<th>`: add `text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider font-semibold`. Change `<tbody>` data rows: add `divide-y divide-slate-200 dark:divide-slate-700 bg-white dark:bg-slate-800`. Change "No data" cell: add `dark:text-slate-500`. Remove `border border-gray-200` from the table element — use the divide utilities instead.

- [X] T0__ [P] [US1] Update `frontend/src/shared/components/Modal.tsx` — change wrapper div from `bg-black bg-opacity-40` to `bg-black/50`. Change inner panel from `bg-white dark:bg-gray-800 rounded shadow-lg` to `bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700`. Change `h2` from no text color to `text-slate-900 dark:text-white`. Change close button from `text-gray-500 hover:text-gray-700` to `text-slate-400 hover:text-slate-600 dark:hover:text-slate-200`. Change `min-w-[320px]` to `min-w-[360px]`.

- [X] T0__ [US1] Update `frontend/src/features/auth/components/LoginForm.tsx` — add `text-slate-100` to the `<form>` element's className (so all child text including Input labels inherits a light colour on the dark gradient). Verify `<Input>` components render with visible labels on the dark background after this change. The `glass` class on the form will now render as `bg-white/10 backdrop-blur-md border border-white/20` (from the new index.css definition). Ensure the error/success alert `text` colours (`text-green-100`, `text-red-100`) remain correct.

- [X] T0__ [US1] Update `frontend/src/features/auth/components/SignupForm.tsx` — same as T013: add `text-slate-100` to the `<form>` className. The custom department `<select>` inside SignupForm already has correct dark mode classes — verify they still work correctly.

**Checkpoint**: Toggle dark/light on every page. Run Quickstart Scenarios 1–3 (login form, theme toggle, sidebar light mode). Every shared component should now be visually correct in both modes.

---

## Phase 4: User Story 2 — Layout & Spacing Proportionality (Priority: P2)

**Goal**: Feature pages (Projects, Members, Departments) are fully dark-mode aware and have proportionate layouts. No oversized containers, no white cards on dark backgrounds, no select elements stretching to full width unnecessarily.

**Independent Test**: With dark mode active, visit `/projects`, `/members`, `/departments`. Every page should have dark-mode themed cards, correct text contrast, and proportionate spacing. Run Quickstart Scenarios 4 and 5.

### Implementation for User Story 2

- [X] T0__ [P] [US2] Update `frontend/src/features/projects/pages/ProjectsPage.tsx` — make the following changes throughout:
  - Page heading `text-gray-900` → `text-slate-900 dark:text-white`
  - Subtitle `text-gray-600` → `text-slate-600 dark:text-slate-400`
  - Status filter `<select>`: add classes `bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-500/30` — remove or override the existing `rounded-md border-gray-300 shadow-sm` classes
  - Project card wrapper: change from `bg-white rounded-lg shadow-sm border border-gray-200` to `bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700`
  - Card title `text-gray-800` → `text-slate-800 dark:text-slate-100`
  - Card description `text-gray-600` → `text-slate-600 dark:text-slate-400`
  - Status badges: update inline conditional with dark: variants per design-tokens.md: `active` = `bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400`; `completed` = `bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400`; default `planning` = `bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300`
  - Progress label `text-gray-700` → `text-slate-700 dark:text-slate-300`; `text-gray-500` → `text-slate-500 dark:text-slate-400`
  - Inline progress bar: `bg-gray-200` → `bg-slate-200 dark:bg-slate-700`; `bg-blue-600` → `bg-primary-500`
  - Card bottom border: `border-gray-100` → `border-slate-100 dark:border-slate-700/50`
  - Error banner: `bg-red-50 border-l-4 border-red-400 p-4 mb-8 text-red-700` → add `dark:bg-red-900/20 dark:text-red-400`
  - Empty state: `bg-gray-50 border-dashed border-gray-200` → `bg-slate-50 dark:bg-slate-800/50 border-dashed border-slate-200 dark:border-slate-700`; empty state text: add `dark:text-slate-400`
  - Outer padding: keep `p-8 max-w-7xl mx-auto` — proportionate already

- [X] T0__ [P] [US2] Update `frontend/src/features/members/pages/MembersPage.tsx` — make the following changes:
  - Page heading `text-gray-900` → `text-slate-900 dark:text-white`
  - Subtitle `text-gray-600` → `text-slate-600 dark:text-slate-400`
  - Table wrapper: change from `bg-white rounded-lg shadow overflow-hidden` to `bg-white dark:bg-slate-800 rounded-xl shadow border border-slate-200 dark:border-slate-700 overflow-hidden`
  - Error banner: add `dark:bg-red-900/20 dark:text-red-400`
  - Empty state card: `bg-white rounded-lg shadow border border-gray-200` → `bg-white dark:bg-slate-800 rounded-xl shadow border border-slate-200 dark:border-slate-700`; text colors: `text-gray-900` → `text-slate-900 dark:text-white`; `text-gray-500` → `text-slate-500 dark:text-slate-400`
  - Role badges in `renderCell`: update `roleColors` record to include dark mode — use tailwind JIT-safe full class strings: `Founder: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'`; `General Manager: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'`; `Worker: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'`
  - Name cell `text-gray-900` → `text-slate-900 dark:text-white font-medium`
  - Email cell `text-gray-600` → `text-slate-600 dark:text-slate-400`
  - Last login cell `text-gray-500` → `text-slate-500 dark:text-slate-400`

- [X] T0__ [P] [US2] Update `frontend/src/features/departments/pages/DepartmentsPage.tsx` — change heading `text-gray-900` → `text-slate-900 dark:text-white`; subtitle `text-gray-600` → `text-slate-600 dark:text-slate-400`; error banner: add `dark:bg-red-900/20 dark:text-red-400`.

- [X] T0__ [P] [US2] Inspect and update `frontend/src/features/departments/components/DepartmentList.tsx` — read the file, identify any `gray-*` text/bg/border classes without dark: variants, and apply the standard slate-based dark mode tokens from design-tokens.md. If the component uses cards (`bg-white`, `border-gray-*`, `text-gray-*`), apply: card bg → `bg-white dark:bg-slate-800`, border → `border-slate-200 dark:border-slate-700`, title text → `text-slate-900 dark:text-white`, body text → `text-slate-600 dark:text-slate-400`.

- [X] T0__ [US2] Inspect and update `frontend/src/shared/components/AssignMemberModal.tsx` — read the file, apply dark mode tokens (modal bg, input styling, button variants) consistent with the updated `Modal.tsx` and `Input.tsx` components. The shared `Modal` wrapper already handles dark mode after T012; focus on any inline styled elements inside `AssignMemberModal`.

**Checkpoint**: With dark mode active, visit `/projects`, `/members`, `/departments`. All page backgrounds should be dark-themed, cards should have dark backgrounds and light text, badges should be correctly coloured. Run Quickstart Scenarios 4 and 5.

---

## Phase 5: User Story 3 — Visual Hierarchy & Typography (Priority: P3)

**Goal**: Status badges across all pages use the canonical design token system (consistent colours, dark mode variants). Task status and sprint status components are visually consistent. Typography hierarchy is clear on all pages.

**Independent Test**: On the Sprint Board in dark mode, all task cards show status badges with sufficient contrast. On the Members page, role badges are clearly colour-coded. On Projects page, status badges are consistent. Run Quickstart Scenarios 7 and 8.

### Implementation for User Story 3

- [X] T0__ [P] [US3] Inspect and update `frontend/src/features/tasks/components/TaskStatusDropdown.tsx` — read the file. The dropdown controls task status changes. Ensure: the `<select>` element has dark mode classes (`bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300`). If there are colour-coded badge options per status, apply the canonical colours from design-tokens.md (Todo=slate, In Progress=blue, In Review=amber, Done=emerald) with dark: variants.

- [X] T0__ [P] [US3] Inspect and update `frontend/src/features/sprints/components/SprintBadge.tsx` — read the file. Apply canonical sprint status badge colours per design-tokens.md: `active` = `bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400`; `closed`/`completed` = `bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400`; `planning`/default = `bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300`. Ensure badge text is legible in both modes.

- [X] T0__ [P] [US3] Inspect and update `frontend/src/features/sprints/components/SprintSelector.tsx` — read the file. Apply dark mode classes to the `<select>` element: `bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30`.

- [X] T0__ [P] [US3] Inspect and update `frontend/src/features/dashboard/components/DepartmentProgressCard.tsx` — read the file. Verify the status count badges (todo/inProgress/inReview/done) use the canonical status colours from design-tokens.md with dark: variants. If they use `bg-gray-*` or non-canonical colours, update them to the design token system.

- [X] T0__ [P] [US3] Inspect and update `frontend/src/shared/components/Breadcrumb.tsx` — read the file. Apply dark mode tokens: breadcrumb text `text-slate-500 dark:text-slate-400`, active item `text-slate-900 dark:text-white`, separator `text-slate-400 dark:text-slate-600`, hover `hover:text-slate-700 dark:hover:text-slate-200`.

**Checkpoint**: Run Quickstart Scenarios 7 (button/badge visibility) and 8 (sprint board dark mode). All status badges should be consistently styled. Sprint and task status colours should match the design token system.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final validation, edge cases, and any missed components.

- [X] T0__ [P] Inspect and update `frontend/src/features/projects/components/CreateProjectModal.tsx` — read the file. Apply dark mode classes (modal bg, input fields, label text, button variants) consistent with the updated shared components from US1.

- [X] T0__ [P] Inspect and update `frontend/src/features/tasks/components/CreateTaskModal.tsx` — read the file. Apply dark mode classes consistent with updated shared components.

- [X] T0__ [P] Inspect and update `frontend/src/features/tasks/components/EditTaskModal.tsx` — read the file. Apply dark mode classes consistent with updated shared components.

- [X] T0__ Run full quickstart.md validation — manually verify all 10 scenarios from `specs/004-ui-ux-overhaul/quickstart.md`. Document any remaining issues as follow-up items. Mark each passing scenario in the quickstart file.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — verify only, instant
- **Foundational (Phase 2, T002–T004)**: Depends on Phase 1 confirmation — BLOCKS all user stories. Must complete before any component work.
- **US1 (Phase 3, T005–T014)**: Depends on Foundational (T002–T004). Shared components must be fixed before feature pages.
- **US2 (Phase 4, T015–T019)**: Depends on Phase 3 (shared Input, Button, Table, Modal must be dark-mode aware before feature pages use them)
- **US3 (Phase 5, T020–T024)**: Depends on Phase 2 (Tailwind primary scale). Independent from US1/US2 on different component files.
- **Polish (Phase 6)**: Depends on US1 + US2 + US3 completion

### User Story Dependencies

- **US1 (P1)**: Depends only on Foundational. Can start immediately after T004.
- **US2 (P2)**: Depends on US1 shared component fixes (Input, Button, Table used inside feature pages)
- **US3 (P3)**: Depends only on Foundational (T002 for primary color scale). Can run in parallel with US1/US2 on different files.

### Within Each Phase

- All [P] tasks in US1 can run in parallel (T005–T012 each touch different files)
- All [P] tasks in US2 can run in parallel (T015–T019 each touch different files)
- All [P] tasks in US3 can run in parallel (T020–T024 each touch different files)

---

## Parallel Execution Example: User Story 1

```bash
# All of these can run simultaneously (different files):
Task: T005 — Update Sidebar.tsx
Task: T006 — Update Header.tsx
Task: T007 — Update Button.tsx
Task: T008 — Update Input.tsx
Task: T009 — Update ProgressBar.tsx
Task: T010 — Update LoadingSpinner.tsx
Task: T011 — Update Table.tsx
Task: T012 — Update Modal.tsx

# Then sequentially (depends on Input.tsx being done):
Task: T013 — Update LoginForm.tsx
Task: T014 — Update SignupForm.tsx
```

---

## Implementation Strategy

### MVP First (US1 Only — Dark/Light Mode Clarity)

1. Complete Phase 2: Foundational (T001–T004) — CSS foundation fixes
2. Complete Phase 3: US1 (T005–T014) — shared component dark mode
3. **STOP and VALIDATE**: Toggle theme on every page. Login form readable. Header/sidebar themed.
4. Ship as a dark mode fix — immediate user-visible improvement

### Incremental Delivery

1. Phase 2 → Theme toggle works, primary colors are correct → Foundation ready
2. Phase 3 → All shared components adapt to theme → Login, Header, Sidebar correct ✓
3. Phase 4 → Feature pages themed → Projects, Members, Departments correct ✓
4. Phase 5 → Badge system unified → Status indicators consistent ✓
5. Phase 6 → All modal/form flows themed → Polish complete ✓

---

## Notes

- **No new files** — every task modifies an existing file
- **No backend changes** — pure frontend CSS/component updates
- **[P] tasks** = different files, safe to run in parallel
- Each `[US*]` label maps to spec.md user story for traceability
- After T002–T003, restart the dev server to pick up new Tailwind config and CSS
- Use browser devtools to manually add/remove `dark` class on `<html>` to verify dark mode without clicking the toggle
- Design token reference: `specs/004-ui-ux-overhaul/contracts/design-tokens.md`
- Visual test reference: `specs/004-ui-ux-overhaul/quickstart.md`
