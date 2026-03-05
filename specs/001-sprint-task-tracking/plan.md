# Implementation Plan: Sprint Task Tracking

**Branch**: `001-sprint-task-tracking` | **Date**: 2026-03-03 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-sprint-task-tracking/spec.md`

---

## Summary

Enable team members to create and track tasks within active weekly sprints on a per-project basis. Tasks are auto-assigned to the creator's department, have four statuses (To-do, In Progress, In Review, Done), and enforce a role gate where only Founders and General Managers can mark tasks as Done. The sprint board displays all tasks grouped by department with full read access for all members.

The implementation adds two new backend resources (`Sprint` management extensions + `Task` CRUD), updates two existing Mongoose models, and introduces two new frontend features (`sprints` and `tasks`) following the established feature-based architecture.

---

## Technical Context

**Language/Version**: TypeScript strict (Node.js 18+ backend, React 18 frontend)
**Primary Dependencies**: Express, Mongoose, Joi (backend); React Router v6, existing shared components (frontend) — no new dependencies required
**Storage**: MongoDB with Mongoose schema validation
**Testing**: Manual verification per constitution (no automated tests required)
**Target Platform**: Web application (existing deployment environment)
**Project Type**: Web service (REST API) + React SPA
**Performance Goals**: Sprint board loads within 2 seconds for up to 200 tasks (SC-004); task creation under 60 seconds end-to-end (SC-001)
**Constraints**: Strict TypeScript (zero `any`), Bearer token auth only, REST API only, feature-based frontend architecture
**Scale/Scope**: Per-project sprint tracking; team size typical for a venture platform (tens to hundreds of members per venture)

---

## Constitution Check

| Principle | Status | Notes |
|-----------|--------|-------|
| **I. Separation of Concerns** | PASS | Business logic (Done gate, dept auto-population, sprint active check) in SprintService/TaskService; routes are thin; frontend components are presentation-only |
| **II. Type Safety** | PASS | All new models, services, and types use strict TypeScript; TaskStatus enum normalized; no `any` except existing Mongoose `.map()` patterns |
| **III. RBAC** | PASS | Done-status gate enforced server-side in TaskService; sprint creation gated via `onlyFounderOrGM` middleware; UI hides Done option for Workers |
| **IV. Feature-Based Architecture** | PASS | `features/sprints/` and `features/tasks/` added; backend routes grouped by resource under `/api/sprints` and `/api/tasks` |
| **V. Design & UX Integrity** | PASS | Sprint board responsive, dark/light mode via existing ThemeContext, WCAG 2.0 AA contrast, keyboard navigation on status dropdowns |

**No violations. Gate passed.**

---

## Project Structure

### Documentation (this feature)

```text
specs/001-sprint-task-tracking/
├── plan.md              ← this file
├── research.md          ← Phase 0 decisions
├── data-model.md        ← Phase 1 model design
├── contracts/
│   ├── sprints.md       ← Sprint API contract
│   └── tasks.md         ← Task API contract
├── checklists/
│   └── requirements.md  ← Spec quality checklist
└── tasks.md             ← Phase 2 output (/speckit.tasks)
```

### Source Code

```text
backend/
└── src/
    ├── models/
    │   ├── Sprint.ts        ← MODIFY: add status, createdBy fields + indexes
    │   └── Task.ts          ← MODIFY: add projectId, createdBy fields; normalize TaskStatus enum
    ├── types/
    │   ├── sprint.ts        ← NEW: SprintResponse, CreateSprintRequest
    │   └── task.ts          ← NEW: TaskResponse, CreateTaskRequest, UpdateTaskRequest
    ├── schemas/
    │   └── validation.ts    ← MODIFY: add createSprint, createTask, updateTask Joi schemas
    ├── services/
    │   ├── SprintService.ts ← NEW: listSprints, getActiveSprint, createSprint, closeSprint
    │   └── TaskService.ts   ← NEW: getSprintBoard, createTask, updateTask, getTaskById
    └── api/routes/
        ├── sprints.ts       ← NEW: nested under /api/projects/:projectId/sprints
        ├── tasks.ts         ← NEW: /api/sprints/:sprintId/tasks + /api/tasks/:taskId
        └── (app.ts)         ← MODIFY: register new sprint and task routes

frontend/
└── src/
    ├── features/
    │   ├── sprints/
    │   │   ├── components/
    │   │   │   ├── SprintBadge.tsx          ← status badge (active/closed)
    │   │   │   └── SprintSelector.tsx       ← sprint picker for project view
    │   │   ├── hooks/
    │   │   │   ├── useSprints.ts            ← list all sprints for a project
    │   │   │   └── useActiveSprint.ts       ← fetch active sprint
    │   │   ├── pages/
    │   │   │   └── SprintBoardPage.tsx      ← main sprint board (grouped by dept)
    │   │   ├── services/
    │   │   │   └── SprintService.ts         ← API calls for sprint endpoints
    │   │   └── types/
    │   │       └── Sprint.ts                ← Sprint, SprintBoard interfaces
    │   └── tasks/
    │       ├── components/
    │       │   ├── TaskCard.tsx             ← task card with status badge + dropdown
    │       │   ├── TaskStatusDropdown.tsx   ← status selector (role-aware options)
    │       │   ├── CreateTaskModal.tsx      ← create task form modal
    │       │   └── EditTaskModal.tsx        ← edit title/description (creator only)
    │       ├── hooks/
    │       │   ├── useSprintTasks.ts        ← fetch sprint board data
    │       │   └── useTaskMutations.ts      ← create/update task operations
    │       ├── services/
    │       │   └── TaskService.ts           ← API calls for task endpoints
    │       └── types/
    │           └── Task.ts                  ← Task, TaskStatus, SprintBoard interfaces
    └── App.tsx                              ← MODIFY: add /projects/:projectId/sprints/:sprintId route
```

**Structure Decision**: Web application (Option 2). Follows existing `backend/src/` and `frontend/src/features/` pattern established in the codebase. Two new backend route files, two new services, two new frontend feature folders.

---

## Complexity Tracking

No constitution violations. Table not required.

---

## Implementation Phases

### Phase 1: Backend Data Model

**Goal**: Update existing models and add missing fields. No breaking changes to existing consumers.

1. **Modify `Sprint` model** — add `status: 'active' | 'closed'` (default `'active'`), add `createdBy: ObjectId`, add compound index `{ projectId: 1, status: 1 }`. Existing `Sprint` documents (from seed) will have `status: undefined`; add migration note or default to `'active'` via MongoDB `$set`.

2. **Modify `Task` model** — add `projectId: ObjectId` (required), add `createdBy: ObjectId` (required). Normalize `TaskStatus` enum values: `'In Progress'` (was `'In-progress'`), `'In Review'` (was `'In review'`). Update enum error message to match.

3. **Add backend types** — `backend/src/types/sprint.ts` and `backend/src/types/task.ts` with request/response interfaces.

4. **Add Joi validation schemas** — `createSprint`, `createTask`, `updateTask` added to `backend/src/schemas/validation.ts`.

### Phase 2: Backend Services & Routes

**Goal**: Full CRUD for sprints and tasks with all business rules enforced.

5. **`SprintService`** — `listSprints(projectId)`, `getActiveSprint(projectId)`, `createSprint(projectId, data, createdBy)` (blocks if active sprint exists), `closeSprint(sprintId)`.

6. **`TaskService`** — `getSprintBoard(sprintId, departmentFilter?)` (returns grouped-by-dept response), `createTask(sprintId, data, user)` (validates active sprint, auto-populates dept/project/creator), `updateTask(taskId, data, user)` (enforces Done gate, edit ownership, locked-Done guard), `getTaskById(taskId)`.

7. **Sprint routes** (`backend/src/api/routes/sprints.ts`) — registered at `/api/projects/:projectId/sprints`:
   - `GET /` — list all sprints
   - `GET /active` — get active sprint
   - `POST /` — create sprint (`onlyFounderOrGM`)
   - `PATCH /:sprintId/close` — close sprint (`onlyFounderOrGM`)

8. **Task routes** (`backend/src/api/routes/tasks.ts`) — two mount points:
   - `GET /api/sprints/:sprintId/tasks` — sprint board
   - `POST /api/sprints/:sprintId/tasks` — create task
   - `GET /api/tasks/:taskId` — get single task
   - `PATCH /api/tasks/:taskId` — update task (all roles; service layer enforces field-level auth)

9. **Register routes in `app.ts`** — add `sprintRoutes` and `taskRoutes` to the protected route block.

### Phase 3: Frontend Services & Hooks

**Goal**: All API communication layer for the two new features.

10. **`SprintService.ts`** (frontend) — `listSprints(projectId)`, `getActiveSprint(projectId)`, `createSprint(projectId, data)`, `closeSprint(projectId, sprintId)`.

11. **`TaskService.ts`** (frontend) — `getSprintBoard(sprintId, departmentId?)`, `createTask(sprintId, data)`, `updateTaskStatus(taskId, status)`, `updateTaskDetails(taskId, data)`.

12. **`useSprints` and `useActiveSprint` hooks** — data fetching with loading/error states, consistent with existing hooks pattern (e.g., `useDepartments`, `useProjects`).

13. **`useSprintTasks` and `useTaskMutations` hooks** — board data fetching + optimistic update pattern for status changes.

### Phase 4: Frontend UI Components

**Goal**: Sprint board page and task interaction components.

14. **`TaskStatusDropdown`** — dropdown showing To-do, In Progress, In Review, and conditionally Done (visible only to Founders/GMs). Uses `useAuth()` to read role. Disables all options when task is Done or sprint is closed.

15. **`TaskCard`** — displays task title, creator name, status badge, and `TaskStatusDropdown`. Shows edit button (pencil icon) only if `currentUser.id === task.createdBy` and `task.status !== 'Done'`.

16. **`CreateTaskModal`** — form with title (required) and description (optional). Validates title length client-side. Submits to `POST /api/sprints/:sprintId/tasks`.

17. **`EditTaskModal`** — pre-filled form with current title and description. Only rendered for task creator on non-Done tasks.

18. **`SprintBoardPage`** — main page at `/projects/:projectId/sprints/:sprintId`. Fetches sprint board data, renders department groups with `TaskCard`s, sprint header with status badge and date range, "Add Task" button (active sprint only), optional department filter dropdown.

19. **`SprintSelector`** — displayed on the project detail or within the board page header; allows switching between sprint history and the active sprint.

### Phase 5: Frontend Routing & Integration

**Goal**: Wire the sprint board into the existing navigation.

20. **Update `App.tsx`** — add route `/projects/:projectId/sprints/:sprintId` → `SprintBoardPage`. Add `/projects/:projectId/sprints` as a redirect to the active sprint.

21. **Update `ProjectsPage` or project detail** — add "View Sprint Board" button/link per project that navigates to the active sprint. Show "No active sprint" message with disabled button if no active sprint exists.

---

## Key Business Rules Summary

| Rule | Enforcement Layer |
|------|-------------------|
| Tasks can only be created in an active sprint | Backend: TaskService validates `sprint.status === 'active'` |
| Task auto-assigned to creator's department | Backend: TaskService populates `departmentId` from `req.user.departmentId` |
| Only Founder/GM can set status to Done | Backend: TaskService checks `req.user.role` before allowing Done transition |
| Tasks marked Done are permanently locked | Backend: TaskService blocks all mutations when `task.status === 'Done'` |
| Only task creator can edit title/description | Backend: TaskService checks `req.user.userId === task.createdBy` |
| All roles see all departments' tasks | Backend: No filtering by department unless query param provided |
| One active sprint per project at a time | Backend: SprintService checks for existing active sprint before creation |
| Sprints are exactly 7 days | Backend: SprintService computes `endDate = startDate + 7 days` |
| Closed sprint boards are read-only | Backend: TaskService blocks task creation/mutation on closed sprint |
