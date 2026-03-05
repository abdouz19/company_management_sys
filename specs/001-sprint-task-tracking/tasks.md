# Tasks: Sprint Task Tracking

**Input**: Design documents from `/specs/001-sprint-task-tracking/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓, contracts/ ✓

**Tests**: Not included — constitution specifies manual verification only. No automated tests required.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no blocking dependencies)
- **[Story]**: Which user story this task belongs to (US1–US4)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create new feature folder structures before any implementation begins

- [X] T001 Create frontend feature folder skeleton: `frontend/src/features/sprints/` (components/, hooks/, pages/, services/, types/) and `frontend/src/features/tasks/` (components/, hooks/, services/, types/) with empty index placeholder files

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Backend model changes and type definitions that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T002 Modify Sprint model — add `status: 'active' | 'closed'` (default `'active'`), add `createdBy: ObjectId` (ref: User, required), add compound index `{ projectId: 1, status: 1 }` in `backend/src/models/Sprint.ts`
- [X] T003 [P] Modify Task model — add `projectId: ObjectId` (ref: Project, required), add `createdBy: ObjectId` (ref: User, required), normalize TaskStatus enum to `'In Progress'` (was `'In-progress'`) and `'In Review'` (was `'In review'`), add indexes `{ projectId: 1, sprintId: 1 }` and `{ sprintId: 1, departmentId: 1 }` in `backend/src/models/Task.ts`
- [X] T004 [P] Create Sprint backend types — `SprintResponse` and `CreateSprintRequest` interfaces in `backend/src/types/sprint.ts`
- [X] T005 [P] Create Task backend types — `TaskResponse`, `CreateTaskRequest`, and `UpdateTaskRequest` interfaces in `backend/src/types/task.ts`
- [X] T006 [P] Create Sprint frontend types — `Sprint` and `SprintStatus` interfaces mirroring backend response in `frontend/src/features/sprints/types/Sprint.ts`
- [X] T007 [P] Create Task frontend types — `Task`, `TaskStatus` enum (`'To-do' | 'In Progress' | 'In Review' | 'Done'`), and `SprintBoard` interfaces in `frontend/src/features/tasks/types/Task.ts`
- [X] T008 Add Joi validation schemas `createSprint` (name, startDate), `createTask` (title, description), and `updateTask` (status, title, description — all optional) to `backend/src/schemas/validation.ts`

**Checkpoint**: Models updated, types defined, validation schemas ready — user story implementation can begin

---

## Phase 3: User Story 1 — Member Creates a Task in Active Sprint (Priority: P1) 🎯 MVP

**Goal**: Any member can create a task in the active sprint of a project. The task auto-populates the member's department and starts in "To-do" status. Sprint board page exists and shows created tasks.

**Independent Test**: Log in as a Worker → navigate to a project → view active sprint board → click "Add Task" → fill title → submit → task appears in the list under the correct department with status "To-do". Creating a task when no sprint is active shows a blocking message.

### Implementation for User Story 1

- [X] T009 [US1] Implement SprintService — `listSprints(projectId)`, `getActiveSprint(projectId)` (returns 404 with code `NO_ACTIVE_SPRINT` if none), `createSprint(projectId, data, createdByUserId)` (validates no existing active sprint, computes endDate = startDate + 7 days), `closeSprint(sprintId)` in `backend/src/services/SprintService.ts`
- [X] T010 [US1] Create sprint routes registered at `/api/projects/:projectId/sprints`: `GET /` (list sprints), `GET /active` (get active sprint), `POST /` (create sprint — `onlyFounderOrGM`), `PATCH /:sprintId/close` (close sprint — `onlyFounderOrGM`) in `backend/src/api/routes/sprints.ts`
- [X] T011 [US1] Implement `TaskService.createTask(sprintId, data, requestUser)` — validates sprint is active, auto-populates `projectId` from sprint, `createdBy` and `assignedTo` from requestUser, `departmentId` from user's department (returns 400 with `NO_DEPARTMENT` if user has no department), saves and returns TaskResponse in `backend/src/services/TaskService.ts`
- [X] T012 [US1] Implement `TaskService.getTaskById(taskId)` — fetches task, returns TaskResponse with 404 if not found in `backend/src/services/TaskService.ts`
- [X] T013 [US1] Add task routes: `POST /api/sprints/:sprintId/tasks` (create task — any authenticated user) and `GET /api/tasks/:taskId` (get single task) in `backend/src/api/routes/tasks.ts`
- [X] T014 [US1] Register sprint routes at `/api/projects/:projectId/sprints` and task routes (`/api/sprints`, `/api/tasks`) in the protected route block in `backend/src/app.ts`
- [X] T015 [P] [US1] Implement frontend SprintService — `listSprints(projectId)`, `getActiveSprint(projectId)`, `createSprint(projectId, data)`, `closeSprint(projectId, sprintId)` using the existing `api` axios instance in `frontend/src/features/sprints/services/SprintService.ts`
- [X] T016 [P] [US1] Implement `useSprints(projectId)` hook (fetches all sprints, loading/error state) in `frontend/src/features/sprints/hooks/useSprints.ts` and `useActiveSprint(projectId)` hook in `frontend/src/features/sprints/hooks/useActiveSprint.ts`
- [X] T017 [P] [US1] Implement frontend TaskService — `createTask(sprintId, data)`, `getTaskById(taskId)` API calls in `frontend/src/features/tasks/services/TaskService.ts`
- [X] T018 [P] [US1] Implement `useTaskMutations` hook with `createTask(sprintId, data)` mutation (optimistic update, error handling) in `frontend/src/features/tasks/hooks/useTaskMutations.ts`
- [X] T019 [US1] Implement CreateTaskModal — form with required title field (1–200 chars), optional description textarea (max 2000 chars), submit/cancel buttons, shows loading state during submission, displays API error messages in `frontend/src/features/tasks/components/CreateTaskModal.tsx`
- [X] T020 [US1] Implement SprintBoardPage skeleton — sprint name/date header, sprint status indicator, "Add Task" button (disabled and replaced with "No active sprint" notice when sprint is closed), flat task list showing title, creator name, and status badge, empty state when no tasks exist in `frontend/src/features/sprints/pages/SprintBoardPage.tsx`
- [X] T021 [US1] Add route `/projects/:projectId/sprints/:sprintId` → SprintBoardPage in `frontend/src/App.tsx`; add "View Sprint Board" button to each project card that navigates to the active sprint (or shows "No active sprint" if none) in `frontend/src/features/projects/pages/ProjectsPage.tsx`

**Checkpoint**: US1 fully functional — members can create tasks and view them on the sprint board

---

## Phase 4: User Story 2 — Member Advances Task Status (Priority: P2)

**Goal**: Any authenticated member can change the status of any task between To-do, In Progress, and In Review in any direction. Status changes are immediately reflected on the sprint board.

**Independent Test**: Create a task → it appears with "To-do" status → any member can open the status dropdown on the task card → select "In Progress" → status updates immediately on the board → can move back to "To-do" → cannot see or select "Done" as a Worker.

### Implementation for User Story 2

- [X] T022 [US2] Implement `TaskService.updateTask(taskId, data, requestUser)` — handles status transitions between To-do/In Progress/In Review for any authenticated user; blocks editing of title/description if `requestUser.userId !== task.createdBy` (returns 403 with `EDIT_FORBIDDEN`); blocks all changes if `task.status === 'Done'` (returns 403 with `TASK_LOCKED`) in `backend/src/services/TaskService.ts`
- [X] T023 [US2] Add `PATCH /api/tasks/:taskId` route (any authenticated user; field-level authorization enforced in TaskService) in `backend/src/api/routes/tasks.ts`
- [X] T024 [P] [US2] Implement TaskStatusDropdown — dropdown menu showing To-do, In Progress, In Review options always visible; currently selected status highlighted; calls `onStatusChange` callback on selection; disabled when sprint is closed; uses role from `useAuth()` to conditionally render Done option (Founders/GMs only) in `frontend/src/features/tasks/components/TaskStatusDropdown.tsx`
- [X] T025 [P] [US2] Implement TaskCard — displays task title, creator full name, `TaskStatusDropdown` component, edit button (pencil icon, visible only when `currentUser.id === task.createdBy` and `task.status !== 'Done'`) in `frontend/src/features/tasks/components/TaskCard.tsx`
- [X] T026 [US2] Implement `useSprintTasks(sprintId, departmentId?)` hook — fetches flat task list for sprint, refetches on mutation in `frontend/src/features/tasks/hooks/useSprintTasks.ts`
- [X] T027 [US2] Add `updateTaskStatus(taskId, status)` and `updateTaskDetails(taskId, data)` to frontend TaskService in `frontend/src/features/tasks/services/TaskService.ts`
- [X] T028 [US2] Extend `useTaskMutations` hook with `updateStatus(taskId, status)` and `updateDetails(taskId, data)` mutations in `frontend/src/features/tasks/hooks/useTaskMutations.ts`
- [X] T029 [US2] Update SprintBoardPage to render TaskCards (replacing plain task list from T020), wire `useSprintTasks` for data and `useTaskMutations` for status change callbacks in `frontend/src/features/sprints/pages/SprintBoardPage.tsx`

**Checkpoint**: US2 fully functional — any member can change task status (first 3) from the board; UI shows correct current status

---

## Phase 5: User Story 3 — Founder or General Manager Marks Task as Done (Priority: P3)

**Goal**: Only Founders and General Managers can transition a task to "Done". Once Done, the task is permanently locked and shows a distinct completed visual state. Workers see no "Done" option.

**Independent Test**: Log in as Founder/GM → find a task in "In Review" → open dropdown → "Done" option is visible → select it → task shows "Done" badge with lock icon, dropdown is gone → log in as Worker → same task shows no dropdown, only "Done" badge.

### Implementation for User Story 3

- [X] T030 [US3] Extend `TaskService.updateTask` — add Done gate: if `data.status === 'Done'` and `requestUser.role` is not `'Founder'` or `'General Manager'`, return 403 with `DONE_FORBIDDEN` error code and message "Only Founders and General Managers can mark a task as Done." in `backend/src/services/TaskService.ts`
- [X] T031 [US3] Add Done task locked visual state to TaskCard — when `task.status === 'Done'`: replace `TaskStatusDropdown` with a non-interactive "Done" badge, add lock icon, apply grayed/muted card styling to indicate no further changes are possible in `frontend/src/features/tasks/components/TaskCard.tsx`
- [X] T032 [P] [US3] Implement EditTaskModal — pre-populated form with current title and description, submit updates via `updateTaskDetails`, cancel button, only renderable for task creator on non-Done tasks in `frontend/src/features/tasks/components/EditTaskModal.tsx`
- [X] T033 [US3] Wire EditTaskModal into TaskCard — clicking the edit (pencil) button opens EditTaskModal; modal close triggers task list refresh in `frontend/src/features/tasks/components/TaskCard.tsx`

**Checkpoint**: US3 fully functional — Founders/GMs can mark tasks Done; Workers cannot; Done tasks are visually locked

---

## Phase 6: User Story 4 — View Sprint Task Board by Department (Priority: P4)

**Goal**: All members see the sprint board with tasks organized into department sections. Past sprint boards are accessible in read-only mode. A department filter allows scoping the view.

**Independent Test**: Navigate to a sprint with tasks from 3 departments → board shows 3 department sections, each with their tasks → use department filter → only filtered department's tasks shown → navigate to a closed sprint → board is read-only, "Add Task" button is gone, status dropdowns are disabled.

### Implementation for User Story 4

- [X] T034 [US4] Implement `TaskService.getSprintBoard(sprintId, departmentId?)` — fetches all tasks for sprint, populates creator name and department name via joins, groups by department (sorted alphabetically), returns structured response matching `contracts/tasks.md` sprint board shape; applies optional department filter in `backend/src/services/TaskService.ts`
- [X] T035 [US4] Add `GET /api/sprints/:sprintId/tasks` route (optional `?departmentId` query param, any authenticated user) in `backend/src/api/routes/tasks.ts`
- [X] T036 [P] [US4] Implement SprintBadge component — pill badge with "Active" (green) or "Closed" (gray) label based on sprint status, supports both light and dark mode in `frontend/src/features/sprints/components/SprintBadge.tsx`
- [X] T037 [P] [US4] Implement SprintSelector component — dropdown listing all sprints for a project (name + date range), highlights active sprint, triggers navigation to selected sprint's board in `frontend/src/features/sprints/components/SprintSelector.tsx`
- [X] T038 [US4] Add `getSprintBoard(sprintId, departmentId?)` to frontend TaskService in `frontend/src/features/tasks/services/TaskService.ts`
- [X] T039 [US4] Update `useSprintTasks` hook to call `getSprintBoard` endpoint and return department-grouped data structure in `frontend/src/features/tasks/hooks/useSprintTasks.ts`
- [X] T040 [US4] Update SprintBoardPage with full department-grouped layout — render each department as a named section header with its TaskCards, add department filter dropdown (calls `useSprintTasks` with departmentId), integrate SprintBadge in header, integrate SprintSelector for sprint history navigation in `frontend/src/features/sprints/pages/SprintBoardPage.tsx`
- [X] T041 [US4] Implement closed sprint read-only mode in SprintBoardPage — when `sprint.status === 'closed'`: hide "Add Task" button, pass `sprintClosed=true` prop to all TaskStatusDropdowns to disable them, show "Sprint Closed" banner in `frontend/src/features/sprints/pages/SprintBoardPage.tsx`

**Checkpoint**: US4 fully functional — full department-grouped board with sprint history navigation and read-only closed sprint view

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Accessibility, dark mode, edge states, and consistency pass across all new components

- [X] T042 [P] Verify dark/light mode support on all new components (TaskCard, TaskStatusDropdown, CreateTaskModal, EditTaskModal, SprintBoardPage, SprintBadge, SprintSelector) — confirm ThemeContext class applies correctly to all new elements in `frontend/src/features/sprints/` and `frontend/src/features/tasks/`
- [X] T043 [P] Add empty states: "No tasks yet — add the first task" when sprint has no tasks; "No tasks in this department" when filter returns empty; "No active sprint" with disabled Add Task button when navigating to a project with no active sprint in `frontend/src/features/sprints/pages/SprintBoardPage.tsx`
- [X] T044 [P] Add ARIA labels and keyboard accessibility: `role="button"` and keyboard handlers on TaskStatusDropdown options, `aria-label` on edit/lock icons in TaskCard, focus management on modal open/close for CreateTaskModal and EditTaskModal in `frontend/src/features/tasks/components/`
- [X] T045 Update ProjectsPage to show sprint status alongside each project — display SprintBadge (active/closed/none) and "View Sprint Board" link (or "Create Sprint" for Founders/GMs if no sprint exists) in `frontend/src/features/projects/pages/ProjectsPage.tsx`
- [X] T046 Final consistency check — verify `TaskStatus` enum values are normalized to `'In Progress'` and `'In Review'` (not `'In-progress'`/`'In review'`) across all backend models, services, validation schemas, frontend types, and display strings

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — **BLOCKS all user stories**
- **US1 (Phase 3)**: Depends on Foundational completion — no dependency on other user stories
- **US2 (Phase 4)**: Depends on Foundational + US1 backend (PATCH route extends T013 registration; UI builds on SprintBoardPage from T020)
- **US3 (Phase 5)**: Depends on US2 (extends TaskService.updateTask from T022, extends TaskCard from T025)
- **US4 (Phase 6)**: Depends on Foundational and US1 backend (adds new endpoint to same route file); US4 frontend builds on SprintBoardPage from US1/US2
- **Polish (Phase 7)**: Depends on all desired user stories being complete

### User Story Dependencies

- **US1 (P1)**: Independent after Foundational — pure net-new implementation
- **US2 (P2)**: Extends US1 files (TaskService, task routes, SprintBoardPage) — should follow US1 completion
- **US3 (P3)**: Extends US2 files (TaskService, TaskCard) — should follow US2 completion
- **US4 (P4)**: Mostly independent backend; frontend upgrades US1/US2 SprintBoardPage

### Within Each Phase

- Models/types before services (Foundational must complete before any service work)
- Backend service before backend route
- Frontend service before frontend hook
- Frontend hook before frontend component
- Frontend component before page integration

### Parallel Opportunities

- All Foundational tasks T003–T007 are marked [P] and can run simultaneously
- Within US1: T015–T018 are all [P] (different frontend files)
- Within US2: T024 and T025 are [P] (different component files)
- Within US3: T032 is [P] (new file, no dependency on T030/T031)
- Within US4: T036 and T037 are [P] (separate components)
- T042–T044 in Polish are all [P] (different concerns, different files)

---

## Parallel Example: User Story 1 Backend

```
After T008 completes (Joi schemas), launch in parallel:
  Task: "T009 — Implement SprintService in backend/src/services/SprintService.ts"
  Task: "T011 — Implement TaskService.createTask in backend/src/services/TaskService.ts"

After T009 and T011 complete:
  Task: "T010 — Create sprint routes in backend/src/api/routes/sprints.ts"
  Task: "T013 — Add task routes in backend/src/api/routes/tasks.ts"
```

## Parallel Example: User Story 1 Frontend

```
After T006, T007 complete (frontend types), launch in parallel:
  Task: "T015 — useSprints / useActiveSprint hooks"
  Task: "T016 — frontend TaskService"
  Task: "T017 — frontend SprintService"
  Task: "T018 — useTaskMutations hook"

After hooks complete:
  Task: "T019 — CreateTaskModal"
  Task: "T020 — SprintBoardPage skeleton"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001)
2. Complete Phase 2: Foundational (T002–T008) ← CRITICAL BLOCKER
3. Complete Phase 3: User Story 1 (T009–T021)
4. **STOP and VALIDATE**: Create a task via API, see it on sprint board, verify department auto-assignment, verify "no active sprint" blocking
5. Demo or deploy MVP

### Incremental Delivery

1. Setup + Foundational → models and types ready
2. US1 → task creation end-to-end (API + board skeleton) → demo sprint-based task creation
3. US2 → status changes on board → demo full status workflow
4. US3 → Done gate → demo role-gated completion flow
5. US4 → department grouping + history → demo full sprint board experience
6. Polish → accessibility, dark mode, edge states

### Parallel Team Strategy

With two developers after Foundational is complete:
- **Developer A**: US1 and US2 backend (T009–T014, T022–T023)
- **Developer B**: US1 frontend (T015–T021), then US2 frontend (T024–T029)

---

## Notes

- `[P]` tasks operate on different files with no incomplete dependencies — safe to run concurrently
- `[US#]` maps each task to its user story for traceability and independent testing
- TaskStatus enum normalization (T003, T046) is critical — inconsistent casing breaks frontend rendering
- Sprint `status` field (T002) is the foundation for all active-sprint validation — must be complete before any service work
- The Done gate (T030) MUST be server-side only — never trust frontend role checks alone
- Commit after each phase checkpoint to enable clean rollback if needed
