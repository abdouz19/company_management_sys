# Tasks: Founder Project Dashboard

**Input**: Design documents from `/specs/002-founder-dashboard/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓, contracts/ ✓, quickstart.md ✓

**Organization**: Tasks grouped by user story — US1 (Department Progress), US2 (Sprint Stats), US3 (Shared Resources). No automated tests required (per constitution).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: US1 / US2 / US3 mapping to spec user stories
- Paths: `backend/src/` and `frontend/src/` (web application layout per plan.md)

---

## Phase 1: Setup

**Purpose**: Verify dev environment and demo data are ready before any implementation begins.

- [X] T001 Run `npm run seed:demo` from `backend/` to populate demo data; confirm `founder@company.com` can log in at `http://localhost:5173`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Data model change and backend dashboard endpoint — MUST complete before any user story frontend work can be verified end-to-end.

**⚠️ CRITICAL**: No user story frontend work can be meaningfully tested until this phase is complete.

- [X] T002 [P] Add `ownedProjectId` optional field (`ObjectId`, ref: `Project`, sparse index) to the User schema in `backend/src/models/User.ts`
- [X] T003 [P] Update `seed-demo.ts` to set `ownedProjectId` on the `founder@company.com` user pointing to the "Platform Redesign" project after all projects are created in `backend/src/scripts/seed-demo.ts`
- [X] T004 [P] Add `ownedProjectId?: string` to the `User` interface and the decoded user shape in `frontend/src/context/AuthContext.tsx`
- [X] T005 Create `DashboardService.ts` with a static `getDashboardData(founderId: string)` method that: (1) looks up `User.ownedProjectId`, (2) fetches the project, (3) finds the active sprint, (4) queries all tasks grouped by department, (5) computes dept breakdown (todo/inProgress/inReview/done/completionPercent per dept), (6) computes sprint summary totals and daysRemaining, (7) fetches the most recent closed sprint and its final completion %, (8) returns typed `DashboardData` — in `backend/src/services/DashboardService.ts`
- [X] T006 Create `dashboard.ts` Express router with `GET /` using `onlyFounder` middleware that calls `DashboardService.getDashboardData(req.user.userId)` and returns the result via `responseBuilder.success()` in `backend/src/api/routes/dashboard.ts`
- [X] T007 Register the dashboard router in `backend/src/app.ts` as `app.use('/api/dashboard', dashboardRoutes)` after the existing auth middleware

**Checkpoint**: `GET http://localhost:3000/api/dashboard` with a Founder token returns full department breakdown + sprint stats JSON. Re-run `npm run seed:demo` after T003 to set `ownedProjectId`.

---

## Phase 3: User Story 1 — Department Progress Overview (Priority: P1) 🎯 MVP

**Goal**: Founder navigates to `/dashboard` and sees a per-department task breakdown (To-do / In Progress / In Review / Done counts + completion %) for the active sprint.

**Independent Test**: Log in as `founder@company.com`, go to `/dashboard` — verify department cards appear with correct task counts matching the seeded data.

- [X] T008 [P] [US1] Create `Dashboard.ts` types file defining `DashboardData`, `ActiveSprintData`, `DepartmentProgress`, `SprintComparison`, `ClosedSprintSummary`, and `ProjectInfo` interfaces (matching the contract in `contracts/dashboard.md`) in `frontend/src/features/dashboard/types/Dashboard.ts`
- [X] T009 [P] [US1] Create frontend `DashboardService.ts` with a single `getDashboard(): Promise<DashboardData>` function calling `GET /dashboard` via the shared `api` axios instance in `frontend/src/features/dashboard/services/DashboardService.ts`
- [X] T010 [US1] Create `useFounderDashboard.ts` custom hook managing `loading`, `error`, and `data: DashboardData | null` state; expose a `refresh()` function; call `DashboardService.getDashboard()` on mount in `frontend/src/features/dashboard/hooks/useFounderDashboard.ts`
- [X] T011 [P] [US1] Create `NoProjectState.tsx` component that renders a centred empty state with a message "You are not assigned to a project yet" and a subtle icon, supporting dark mode in `frontend/src/features/dashboard/components/NoProjectState.tsx`
- [X] T012 [P] [US1] Create `DepartmentProgressCard.tsx` component that accepts a `DepartmentProgress` prop and renders: department name, four status count badges (To-do / In Progress / In Review / Done), overall completion % text, and a `<ProgressBar />` (from shared components) — dark/light mode aware in `frontend/src/features/dashboard/components/DepartmentProgressCard.tsx`
- [X] T013 [US1] Create `FounderDashboard.tsx` layout component that: (1) calls `useFounderDashboard`, (2) shows `<LoadingSpinner />` while loading, (3) shows `<NoProjectState />` when `data.project` is null, (4) renders a project header (name + status badge), (5) renders a department breakdown section with one `<DepartmentProgressCard />` per entry in `data.activeSprint.departmentBreakdown` (or empty state when no active sprint), in `frontend/src/features/dashboard/components/FounderDashboard.tsx`
- [X] T014 [US1] Update `DashboardPage.tsx` to import and render `<FounderDashboard />` when `user?.role === 'Founder'`, keeping the existing `MyProjectsWidget` visible for other roles in `frontend/src/features/dashboard/pages/DashboardPage.tsx`

**Checkpoint**: Founder dashboard shows department cards. Other roles (Worker, GM) still see the original dashboard.

---

## Phase 4: User Story 2 — Sprint Stats & Comparisons (Priority: P2)

**Goal**: Above the department cards, the Founder sees a sprint stats panel: sprint name, dates, days remaining, task totals, overall completion %, and a comparison row showing the previous sprint's final completion % alongside the current %.

**Independent Test**: With closed Sprint 1 (100% done) and active Sprint 2 (seed data), verify the panel shows "Sprint 1: 100% — Current: ~17%" and days remaining ≥ 0.

- [X] T015 [US2] Create `SprintStatsPanel.tsx` component accepting `activeSprint: ActiveSprintData | null` and `lastClosedSprint: ClosedSprintSummary | null` props; render: (a) when `activeSprint` is not null — sprint name + date range chip, days remaining badge, three stat tiles (Total / Done / In Progress tasks), a `<ProgressBar />` for completion %, and a comparison row "Last sprint (SprintName): X% done" (or "No previous sprint" if `comparison.previousCompletionPercent` is null); (b) when `activeSprint` is null — render the `lastClosedSprint` summary with a "No active sprint" notice; dark/light mode aware in `frontend/src/features/dashboard/components/SprintStatsPanel.tsx`
- [X] T016 [US2] Integrate `<SprintStatsPanel />` into `FounderDashboard.tsx`, placed between the project header and the department breakdown section, passing `data.activeSprint` and `data.lastClosedSprint` in `frontend/src/features/dashboard/components/FounderDashboard.tsx`

**Checkpoint**: Founder dashboard now shows sprint health + comparison above department cards in a single scrollable page.

---

## Phase 5: User Story 3 — Shared Resources Panel (Priority: P3)

**Goal**: Any project member can post a resource link (URL + label) via the Sprint Board. All members see the resources on the board; the Founder also sees them on the dashboard. Delete allowed for poster or Founder/GM.

**Independent Test**: Log in as Alice, open Sprint Board for "Platform Redesign", click "Add Resource", submit a Figma URL. Log in as Founder — resource appears in the resources panel on the dashboard with the Figma type badge.

### Backend

- [X] T017 [P] [US3] Add `createResource` Joi validation schema (fields: `label` — string 1–100 chars, `url` — string 1–2000 chars, must start with `http://` or `https://`) to `backend/src/schemas/validation.ts`
- [X] T018 [P] [US3] Create `ProjectResource` Mongoose model with fields `projectId` (ObjectId ref Project, required), `addedBy` (ObjectId ref User, required), `label` (String, 1–100, trimmed, required), `url` (String, 1–2000, required), `type` (String enum: `'gitlab' | 'figma' | 'notion' | 'doc' | 'pdf' | 'other'`, required), timestamps; add indexes `{ projectId: 1, createdAt: -1 }` and `{ addedBy: 1 }` in `backend/src/models/ProjectResource.ts`
- [X] T019 [US3] Create `ResourceService.ts` with: (1) `detectType(url: string): ResourceType` — pure function matching domains per research.md rules, (2) `listResources(projectId, requestUserId)` — verifies user is project member then returns `ProjectResource.find({ projectId }).sort({ createdAt: -1 }).limit(50)` with `addedBy` populated (name only), (3) `addResource(projectId, data, requestUser)` — membership check + `detectType` + create + return formatted resource, (4) `deleteResource(projectId, resourceId, requestUser)` — fetch resource, check poster === requestUser OR role is Founder/GM, then delete in `backend/src/services/ResourceService.ts`
- [X] T020 [US3] Create `resources.ts` Express router with: `GET /:projectId/resources` → `ResourceService.listResources()`, `POST /:projectId/resources` → validate with `createResource` schema then `ResourceService.addResource()` (status 201), `DELETE /:projectId/resources/:resourceId` → `ResourceService.deleteResource()` — all with standard try/catch + `responseBuilder.success()` in `backend/src/api/routes/resources.ts`
- [X] T021 [US3] Register the resource router in `backend/src/app.ts` as `app.use('/api/projects', resourceRoutes)` (the router handles `/:projectId/resources` internally, mounted alongside the existing project routes)

### Frontend

- [X] T022 [P] [US3] Create `Resource.ts` types file defining `ProjectResource` interface (id, projectId, addedBy: {id, name}, label, url, type, createdAt) and `ResourceType` union type in `frontend/src/features/sprints/types/Resource.ts`
- [X] T023 [P] [US3] Create frontend `ResourceService.ts` with `listResources(projectId)`, `addResource(projectId, data)`, `deleteResource(projectId, resourceId)` static methods using the shared `api` axios instance, all unwrapping `response.data.data` in `frontend/src/features/sprints/services/ResourceService.ts`
- [X] T024 [US3] Create `useResources.ts` custom hook accepting `projectId: string`; expose `resources`, `loading`, `error`, `addResource(label, url)`, `deleteResource(resourceId)`, and `refresh()` — call `ResourceService` methods and update local state optimistically in `frontend/src/features/sprints/hooks/useResources.ts`
- [X] T025 [P] [US3] Create `AddResourceModal.tsx` form modal with two controlled inputs (Label and URL), a submit button, validation error display, and a cancel button; accepts `onSubmit(label, url)` and `onClose` props; uses the shared `<Modal />` component in `frontend/src/features/sprints/components/AddResourceModal.tsx`
- [X] T026 [US3] Create `ResourcesSection.tsx` component that: (1) calls `useResources(projectId)`, (2) renders a collapsible "Resources" section header with an "Add Resource" button (shown to all members), (3) on click opens `<AddResourceModal />`, (4) renders a grid of resource chips each showing a type icon/badge (GitLab / Figma / Notion / Doc / PDF / Other), the label as a clickable link opening in a new tab, poster name, and a delete button (shown only if `user.userId === resource.addedBy.id || user.role !== 'Worker'`); dark/light mode aware in `frontend/src/features/sprints/components/ResourcesSection.tsx`
- [X] T027 [US3] Update `SprintBoardPage.tsx` to render `<ResourcesSection projectId={projectId} />` below the task columns (after the department sections) in `frontend/src/features/sprints/pages/SprintBoardPage.tsx`
- [X] T028 [P] [US3] Create `ResourcesPanel.tsx` dashboard component (Founder view) that accepts `resources: ProjectResource[]` props and renders a filterable resource grid with type filter tabs (All / GitLab / Figma / Notion / Doc / PDF / Other); each resource shown as a card with type icon, label (link), poster name, and timestamp; dark/light mode aware in `frontend/src/features/dashboard/components/ResourcesPanel.tsx`
- [X] T029 [US3] Extend `useFounderDashboard.ts` hook (or create a separate `useProjectResources` call) to also fetch `GET /projects/:projectId/resources` using `projectId` from `data.project.id`; pass the resources to `FounderDashboard.tsx` in `frontend/src/features/dashboard/hooks/useFounderDashboard.ts`
- [X] T030 [US3] Integrate `<ResourcesPanel />` into `FounderDashboard.tsx` below the department breakdown section, passing the resources fetched in T029 in `frontend/src/features/dashboard/components/FounderDashboard.tsx`

**Checkpoint**: Any member can add resources from the Sprint Board; Founder sees them on dashboard. Type icons/badges appear correctly. Delete works per RBAC rules.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T031 Run all 7 quickstart scenarios from `specs/002-founder-dashboard/quickstart.md` manually and confirm each passes
- [X] T032 Mark all checklist items in `specs/002-founder-dashboard/checklists/requirements.md` as complete `[X]`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — BLOCKS all user story frontend integration
- **US1 (Phase 3)**: Depends on Phase 2 (T002–T007) complete
- **US2 (Phase 4)**: Depends on Phase 3 complete (reuses `useFounderDashboard` hook and `FounderDashboard.tsx`)
- **US3 (Phase 5)**: Depends on Phase 2 (T002 — User model); can start backend independently from Phase 3
- **Polish (Phase 6)**: Depends on all user stories complete

### User Story Dependencies

- **US1 (P1)**: Requires Phase 2 backend complete; no dependency on US2 or US3
- **US2 (P2)**: Requires US1 complete (adds `SprintStatsPanel` into existing `FounderDashboard`)
- **US3 (P3)**: Backend (T017–T021) can run in parallel with US1/US2; frontend (T022–T030) requires Phase 2 complete

### Within Each Phase

- Models before services (T018 before T019)
- Services before routes (T019 before T020)
- Routes before app.ts registration (T020 before T021)
- Types before services before hooks (T008 → T009 → T010)
- Leaf components before layout components (T011, T012 before T013)

### Parallel Opportunities

- T002, T003, T004 can all run in parallel (different files, no deps between them)
- T008, T009, T011, T012 can start in parallel (different files)
- T017, T018 can run in parallel
- T022, T023 can run in parallel
- T025, T028 can run in parallel (different components, different features)

---

## Parallel Example: Phase 2 Foundational

```bash
# These three can run simultaneously:
Task T002: Add ownedProjectId to User model (backend/src/models/User.ts)
Task T003: Update seed-demo.ts (backend/src/scripts/seed-demo.ts)
Task T004: Update AuthContext User interface (frontend/src/context/AuthContext.tsx)

# Then sequentially:
Task T005: DashboardService.ts → T006: dashboard route → T007: register in app.ts
```

## Parallel Example: US3 Backend vs Frontend

```bash
# Once Phase 2 is complete, US3 backend and US1/US2 frontend can run simultaneously:
Stream A (US1 + US2): T008 → T009 → T010 → T011/T012 → T013 → T014 → T015 → T016
Stream B (US3 backend): T017/T018 → T019 → T020 → T021
# Then US3 frontend (T022–T030) after T021 and after T010
```

---

## Implementation Strategy

### MVP (User Story 1 Only)

1. Complete Phase 1: Setup (T001)
2. Complete Phase 2: Foundational (T002–T007)
3. Complete Phase 3: US1 (T008–T014)
4. **STOP and VALIDATE**: Quickstart Scenario 1 — department cards appear on Founder dashboard
5. Demo to stakeholders

### Incremental Delivery

1. Setup + Foundational → Founder gets raw JSON from API
2. US1 → Founder dashboard shows department cards (MVP)
3. US2 → Sprint stats + comparison added above department cards
4. US3 → Team can share links on Sprint Board; Founder sees them on dashboard
5. Each increment is independently demoable

---

## Notes

- No new npm dependencies required (plan.md constraint)
- Re-run `npm run seed:demo` after T003 to apply the `ownedProjectId` update
- `ResourceService.detectType()` is a pure function — test it manually with the 6 URL types in quickstart Scenario 5
- The `FounderDashboard.tsx` component is modified in T013, T016, and T030 — execute sequentially
- `useFounderDashboard.ts` is modified in T010 and T029 — execute sequentially
- `app.ts` is modified in T007 and T021 — execute sequentially
