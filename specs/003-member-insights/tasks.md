# Tasks: Member Insights & Venture Lead

**Input**: Design documents from `/specs/003-member-insights/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓, contracts/api.md ✓, quickstart.md ✓

**Note**: No automated testing frameworks or test suites are required per project constitution. Focus on feature implementation and manual verification.

**Organization**: Tasks are grouped by user story to enable independent implementation of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Exact file paths included in all descriptions

---

## Phase 1: Setup

*No additional setup required — existing Express + React project with all dependencies installed. Infrastructure is ready.*

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Extend existing models, add types, and add validation schemas. All 3 user stories depend on these changes. All tasks edit different files and can be executed in parallel.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T001 [P] Add `ventureleadId?: mongoose.Types.ObjectId` to `IProject` interface and Mongoose schema with `projectSchema.index({ ventureleadId: 1 })` in `backend/src/models/Project.ts`
- [X] T002 [P] Add `ownedProjectId?: mongoose.Types.ObjectId` to `IUser` interface and Mongoose schema in `backend/src/models/User.ts`
- [X] T003 [P] Add compound index `taskSchema.index({ assignedTo: 1, projectId: 1, status: 1 })` in `backend/src/models/Task.ts`
- [X] T004 [P] Add `ventureleadId?: string` to `ProjectResponse` and `ventureleadId?: string | null` to `UpdateProjectRequest` in `backend/src/types/project.ts`
- [X] T005 [P] Create `backend/src/types/insights.ts` with exported interfaces: `MemberInsightRow`, `ProjectMember`, `ProjectDetail`, `DepartmentMVPProgress`, `MVPProgressData` (shapes defined in `specs/003-member-insights/data-model.md`)
- [X] T006 [P] Add `assignVentureLead: Joi.object({ ventureleadId: Joi.string().allow(null).required() })` to `validationSchemas` in `backend/src/schemas/validation.ts`

**Checkpoint**: Foundation complete — all model types and schemas are ready.

---

## Phase 3: User Story 1 — Venture Lead Assignment (Priority: P1) 🎯 MVP

**Goal**: GM can assign/change/remove a Venture Lead on any project from the new `/projects/:id` detail page. All users can see the VL badge. Workers and Founders have read-only access.

**Independent Test**: Log in as GM → open `/projects/:id` → assign a member as Venture Lead → badge appears → assign different member → badge moves → remove → badge gone. Log in as Worker → see badge but no controls.

### Implementation for User Story 1 — Backend

- [X] T007 [US1] Add `getProjectDetail(projectId: string): Promise<ProjectDetail>` static method to `backend/src/services/ProjectService.ts` — fetches project, populates `memberIds` with `{ name, email, role, departmentId }` + nested `departmentId → { name }`, populates `ventureleadId`, maps each member to `ProjectMember` shape with `isVentureLead: member._id.equals(project.ventureleadId)`
- [X] T008 [US1] Add `assignVentureLead(projectId: string, ventureleadId: string | null): Promise<ProjectDetail>` to `backend/src/services/ProjectService.ts` — validates that `ventureleadId` is in `project.memberIds` if not null, sets field, saves, returns `getProjectDetail()`; also extend `updateProject()` with FR-009 auto-clear: after applying new `memberIds`, if `project.ventureleadId` is no longer in the new array, set it to `null`
- [X] T009 [US1] Add three routes to `backend/src/api/routes/projects.ts`: `GET /:id/detail` (any auth — call `ProjectService.getProjectDetail()`), `PATCH /:id/venture-lead` (import and apply `onlyGM` middleware — call `ProjectService.assignVentureLead()` with validated body), `DELETE /:id/venture-lead` (`onlyGM` — call `ProjectService.assignVentureLead(id, null)`); import `onlyGM` from `../../middleware/roleCheck`; use `responseBuilder.success()` and `next(err)` pattern

### Implementation for User Story 1 — Frontend

- [X] T010 [P] [US1] Add `ventureleadId?: string`, `ProjectMember` interface, and `ProjectDetail` interface to `frontend/src/features/projects/types/Project.ts` — match shapes in `specs/003-member-insights/data-model.md §ProjectMember` and `§ProjectDetail`
- [X] T011 [P] [US1] Add `getProjectDetail(id: string): Promise<ProjectDetail>`, `assignVentureLead(projectId: string, ventureleadId: string): Promise<ProjectDetail>`, and `removeVentureLead(projectId: string): Promise<ProjectDetail>` to `frontend/src/features/projects/services/ProjectService.ts` — use `api.get/patch/delete`, unwrap `response.data.data`
- [X] T012 [US1] Create `frontend/src/features/projects/hooks/useProjectDetail.ts` — export `useProjectDetail(projectId: string)` returning `{ detail: ProjectDetail | null, loading: boolean, error: string | null, refresh: () => void }` using `useCallback` + `useEffect` pattern matching existing hooks
- [X] T013 [P] [US1] Create `frontend/src/features/projects/components/VentureLeadBadge.tsx` — small inline badge: star icon (⭐ or SVG) + "Venture Lead" text in `text-xs font-semibold` with `bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 rounded-full px-2 py-0.5` styling; props: none (renders unconditionally when shown)
- [X] T014 [US1] Create `frontend/src/features/projects/components/MemberRow.tsx` — props: `member: ProjectMember`, `isGM: boolean`, `onAssign: (userId: string) => void`, `onRemove: () => void`; renders: avatar initial circle, name, role chip, department name, `<VentureLeadBadge />` (conditional on `member.isVentureLead`), and GM-only controls: "Assign as Lead" button (hidden if already VL) and "Remove Lead" button (visible only on VL row); dark/light mode aware
- [X] T015 [US1] Create `frontend/src/features/projects/pages/ProjectDetailPage.tsx` — uses `useParams<{ id: string }>()` and `useProjectDetail(id)`; renders: project name + status header, member count, scrollable member list using `<MemberRow />` for each member, empty state "No members assigned" if list is empty; calls `assignVentureLead` / `removeVentureLead` on GM actions then calls `refresh()`; shows `<LoadingSpinner />` while loading and `<ErrorAlert />` on error; `useAuth()` to determine `isGM = user?.role === 'General Manager'`
- [X] T016 [US1] Add `<Route path="projects/:id" element={<ProjectDetailPage />} />` inside the authenticated layout routes in `frontend/src/App.tsx`; also update `frontend/src/features/projects/pages/ProjectsPage.tsx` to make each project card/row a clickable link using React Router `<Link to={`/projects/${project.id}`}>` or wrapping with `useNavigate`

**Checkpoint**: US1 fully functional — project detail page at `/projects/:id` shows member list with VL badge; GM controls work.

---

## Phase 4: User Story 2 — GM Member Insights Dashboard (Priority: P2)

**Goal**: GM-only `/insights` page shows all members ranked by tasks completed (desc) with task counts, completion rate, and VL badge. Filterable by project and department.

**Independent Test**: Log in as GM → click Insights in sidebar → see ranked list of all members with task counts → filter by project → list scopes correctly → filter by department → narrows further → Worker login → `/insights` redirected/blocked.

### Implementation for User Story 2 — Backend

- [X] T017 [US2] Create `backend/src/services/InsightsService.ts` — export `InsightsService` class with `static async getMemberInsights({ projectId?, departmentId? }: { projectId?: string; departmentId?: string }): Promise<MemberInsightRow[]>`; pipeline: (1) if `projectId` given, fetch `project.memberIds` to constrain user set; (2) `Task.aggregate([{ $match: matchStage }, { $group: { _id: '$assignedTo', tasksCompleted: {$sum:{$cond:[{$eq:['$status','Done']},1,0]}}, tasksInProgress: {$sum:{$cond:[{$eq:['$status','In Progress']},1,0]}}, tasksInReview: {$sum:{$cond:[{$eq:['$status','In Review']},1,0]}}, totalTasks:{$sum:1} }}])`; (3) fetch all Users (scoped by project/dept if filtered) and populate `departmentId`; (4) fetch Projects to find `ventureleadId` mappings; (5) merge: users with no tasks get zero counts; (6) sort by `tasksCompleted DESC`; (7) add 1-based `rank`; import types from `../types/insights`
- [X] T018 [P] [US2] Create `backend/src/api/routes/insights.ts` — new `Router()`; `GET /members` with `onlyGM` middleware: validate optional query params `projectId` and `departmentId` (valid ObjectId strings or omitted), call `InsightsService.getMemberInsights()`, return `responseBuilder.success()`; use `next(err)` for errors
- [X] T019 [US2] Mount `insightsRouter` at `/api/insights` in `backend/src/app.ts` — import from `./api/routes/insights` and add `app.use('/api/insights', insightsRouter)` after auth middleware and before the 404 handler

### Implementation for User Story 2 — Frontend

- [X] T020 [P] [US2] Create `frontend/src/features/insights/types/Insights.ts` — export `MemberInsightRow` interface matching `data-model.md §MemberInsightRow`
- [X] T021 [P] [US2] Create `frontend/src/features/insights/services/InsightsService.ts` — export `InsightsService` with `static async getInsights({ projectId?, departmentId? }: { projectId?: string; departmentId?: string }): Promise<MemberInsightRow[]>` — builds query string, calls `api.get('/insights/members', { params })`, unwraps `response.data.data`
- [X] T022 [P] [US2] Create `frontend/src/features/insights/components/InsightsFilters.tsx` — props: `projects: { id: string; name: string }[]`, `departments: { id: string; name: string }[]`, `selectedProjectId: string`, `selectedDepartmentId: string`, `onProjectChange`, `onDepartmentChange`; renders two `<select>` dropdowns with "All projects" / "All departments" defaults; dark/light mode styled consistently with existing form inputs
- [X] T023 [US2] Create `frontend/src/features/insights/hooks/useMemberInsights.ts` — manages `projectId` and `departmentId` filter state; fetches via `InsightsService.getInsights()`; re-fetches when filters change; returns `{ rows, loading, error, projectId, setProjectId, departmentId, setDepartmentId }`
- [X] T024 [US2] Create `frontend/src/features/insights/components/MemberInsightsTable.tsx` — props: `rows: MemberInsightRow[]`, `loading: boolean`; renders table with columns: Rank, Name, Department, Role, Venture Lead (badge if `isVentureLead`), Tasks Done, In Progress, Completion %; shows `<LoadingSpinner />` while loading; shows "No members found" empty state; rank column shows `#N` in muted text
- [X] T025 [US2] Create `frontend/src/features/insights/pages/InsightsPage.tsx` — uses `useMemberInsights()`; also fetches project list via `ProjectService.listProjects()` and department list via `DepartmentService.listDepartments()` for filter dropdowns; if `user.role !== 'General Manager'` render null or redirect to `/`; renders page heading "Member Insights", `<InsightsFilters />`, `<MemberInsightsTable />`
- [X] T026 [US2] Add `<Route path="insights" element={<InsightsPage />} />` inside authenticated layout routes in `frontend/src/App.tsx`
- [X] T027 [US2] Add Insights nav item to `frontend/src/shared/components/Sidebar.tsx` — import `useAuth` from `../../context/AuthContext`; add `{ name: 'Insights', path: '/insights', icon: '📊' }` to the nav items array conditionally rendered only when `user?.role === 'General Manager'`

**Checkpoint**: US2 fully functional — `/insights` visible only to GMs in sidebar, shows ranked member table with working filters.

---

## Phase 5: User Story 3 — Founder MVP Progress View (Priority: P3)

**Goal**: Founder's dashboard gains an "MVP Progress" section below the active sprint breakdown, showing per-department task completion (done / total + %) aggregated across ALL sprints in their owned project.

**Independent Test**: Log in as Founder → dashboard shows "MVP Progress" section below sprint stats → mark a task Done elsewhere → refresh dashboard → the dept's done count increments → department at 100% shows "Complete" indicator.

### Implementation for User Story 3 — Backend

- [X] T028 [P] [US3] Add `static async getMVPProgress(founderId: string): Promise<MVPProgressData | null>` to `backend/src/services/DashboardService.ts` — imports `MVPProgressData`, `DepartmentMVPProgress` from `../types/insights`; looks up `user.ownedProjectId` (return null if none); aggregates `Task.aggregate([{ $match: { projectId } }, { $group: { _id: '$departmentId', totalTasks: { $sum: 1 }, doneTasks: { $sum: { $cond: [{ $eq: ['$status', 'Done'] }, 1, 0] } } } }])`; fetches `Department` names for all dept IDs found; returns `{ projectId, projectName, departments: DepartmentMVPProgress[] }` sorted by department name
- [X] T029 [P] [US3] Add `GET /mvp-progress` route with `onlyFounder` middleware to `backend/src/api/routes/dashboard.ts` — calls `DashboardService.getMVPProgress(req.user!.userId)`, returns `responseBuilder.success(data, req.requestId)`

### Implementation for User Story 3 — Frontend

- [X] T030 [P] [US3] Add `DepartmentMVPProgress` and `MVPProgressData` interfaces to `frontend/src/features/dashboard/types/Dashboard.ts` — matching `data-model.md §DepartmentMVPProgress`
- [X] T031 [P] [US3] Add `getMVPProgress(): Promise<MVPProgressData | null>` to `frontend/src/features/dashboard/services/DashboardService.ts` — calls `api.get('/dashboard/mvp-progress')`, unwraps `response.data.data`, returns null if data is null
- [X] T032 [US3] Create `frontend/src/features/dashboard/hooks/useMVPProgress.ts` — returns `{ data: MVPProgressData | null, loading: boolean, error: string | null }` using `useEffect` + `useCallback` pattern; calls `DashboardService.getMVPProgress()`
- [X] T033 [US3] Create `frontend/src/features/dashboard/components/MVPProgressSection.tsx` — props: `data: MVPProgressData | null`, `loading: boolean`; renders a `glass-panel` section titled "MVP Progress"; if `data === null` renders "No project assigned" empty state; if `data.departments` is empty shows "No tasks yet"; for each dept renders: dept name, `X / Y tasks`, `<ProgressBar value={completionPercent} />`, percentage text, and a "Complete ✓" badge in green if `isComplete`; "Not started" muted label if `totalTasks === 0`
- [X] T034 [US3] Import `<MVPProgressSection />` and `useMVPProgress` into `frontend/src/features/dashboard/components/FounderDashboard.tsx` — call `useMVPProgress()`, render `<MVPProgressSection data={mvpData} loading={mvpLoading} />` as a new section below the existing `<SprintStatsPanel />` output (or below the last sprint-related element)

**Checkpoint**: US3 fully functional — Founder dashboard shows MVP Progress section with per-dept progress bars.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T035 [P] Verify dark mode rendering on all new pages and components (`ProjectDetailPage`, `InsightsPage`, `MVPProgressSection`) — fix any missing `dark:` Tailwind classes or hardcoded colours
- [X] T036 [P] Run quickstart.md API smoke tests from `specs/003-member-insights/quickstart.md` to verify all 5 endpoints respond correctly; fix any routing or auth issues found

---

## Dependencies & Execution Order

### Phase Dependencies

- **Foundational (Phase 2)**: No dependencies — start immediately. All T001–T006 are parallel.
- **US1 (Phase 3)**: Requires Phase 2 complete. Backend (T007–T009) then Frontend (T010–T016).
- **US2 (Phase 4)**: Requires Phase 2 complete. Independent of US1 (no shared new files). Backend (T017–T019) then Frontend (T020–T027).
- **US3 (Phase 5)**: Requires Phase 2 complete. Independent of US1 and US2. Backend (T028–T029) parallel, then Frontend (T030–T034).
- **Polish (Phase 6)**: Requires all desired stories complete.

### User Story Dependencies

- **US1 (P1)**: Depends only on Foundational. No dependency on US2 or US3.
- **US2 (P2)**: Depends only on Foundational. Reads `ventureleadId` from Project (set in US1) but degrades gracefully (no VL badge if none assigned).
- **US3 (P3)**: Depends only on Foundational (`ownedProjectId` on User). Completely independent of US1 and US2.

### Within Each User Story

- Backend service → Backend route → Frontend type → Frontend service → Frontend hook → Frontend component → Frontend page → App.tsx route

### Parallel Opportunities

- All Phase 2 tasks (T001–T006): All different files → fully parallel
- US1 T010 + T011 + T013: Different files → parallel
- US2 T020 + T021 + T022: Different files → parallel
- US3 T028 + T029: Different files → parallel
- US3 T030 + T031: Different files → parallel
- Polish T035 + T036: Fully parallel

---

## Parallel Example: User Story 1 (Backend)

```text
T007 — getProjectDetail() in ProjectService.ts
T008 — assignVentureLead() + FR-009 in ProjectService.ts   [sequential after T007, same file]
T009 — routes in projects.ts                                [sequential after T008]

Then in parallel:
T010 — Project types (frontend)
T011 — ProjectService (frontend)
T013 — VentureLeadBadge component
```

## Parallel Example: User Story 2 (Frontend)

```text
In parallel:
T020 — Insights types
T021 — InsightsService
T022 — InsightsFilters component

Then:
T023 — useMemberInsights hook  (depends on T021)
T024 — MemberInsightsTable     (depends on T020)

Then:
T025 — InsightsPage            (depends on T023, T024, T022)

Then in parallel:
T026 — App.tsx route
T027 — Sidebar nav item
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 2: Foundational (T001–T006)
2. Complete Phase 3: US1 — Venture Lead (T007–T016)
3. **STOP and VALIDATE**: Test `/projects/:id` independently using quickstart.md §US1 scenarios
4. Demo to stakeholders — Venture Lead concept is live

### Incremental Delivery

1. Foundation (Phase 2) → ready
2. US1: Project Detail + Venture Lead → test independently → demo
3. US2: GM Insights → test independently → demo
4. US3: MVP Progress → test independently → demo
5. Polish (Phase 6)

### Parallel Team Strategy

After Phase 2 completes:
- Developer A: US1 (T007–T016)
- Developer B: US2 (T017–T027)
- Developer C: US3 (T028–T034)

All three stories merge cleanly — they touch distinct files except:
- `App.tsx`: receives new `<Route>` entries from US1 (T016) and US2 (T026) — coordinate edits
- `Sidebar.tsx`: US2 T027 adds one nav item — isolated change

---

## Notes

- `import type` required for all type-only imports (verbatimModuleSyntax: true in tsconfig)
- `onlyGM` middleware: check `backend/src/middleware/roleCheck.ts` — use existing named export
- `responseBuilder.success(data, req.requestId)` pattern for all route responses
- Frontend services unwrap `response.data.data` (Axios response → API envelope → data field)
- Custom hooks pattern: `useCallback` + `useEffect`, return `{ data, loading, error, refresh }`
- All new components must support dark mode via `dark:` Tailwind classes
- ProgressBar component already exists at `frontend/src/shared/components/ProgressBar.tsx`
- LoadingSpinner and ErrorAlert already exist in `frontend/src/shared/components/`
