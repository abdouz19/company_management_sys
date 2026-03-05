# Data Model: Sprint Task Tracking

**Branch**: `001-sprint-task-tracking` | **Date**: 2026-03-03

---

## Existing Models (Modified)

### Sprint *(modified)*

**File**: `backend/src/models/Sprint.ts`

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `_id` | ObjectId | auto | MongoDB default |
| `projectId` | ObjectId (ref: Project) | yes | Validates sprint belongs to a project |
| `name` | string | yes | max 100 chars |
| `startDate` | Date | yes | Must be before endDate |
| `endDate` | Date | yes | Must be startDate + 7 days |
| `status` | `'active' \| 'closed'` | yes | **NEW** — default `'active'`; only one sprint per project may be `'active'` at a time |
| `createdBy` | ObjectId (ref: User) | yes | **NEW** — Founder or GM who created the sprint |
| `createdAt` | Date | auto | Mongoose timestamps |
| `updatedAt` | Date | auto | Mongoose timestamps |

**New Indexes**:
- `{ projectId: 1, status: 1 }` — primary lookup for "get active sprint for project"

**Validation Rules**:
- `endDate` must equal `startDate + 7 days` (validated in service layer)
- Only one document with `{ projectId, status: 'active' }` may exist at a time (enforced in SprintService before creation)

**State Transitions**:
```
[Created] → active → closed
```
- `active` → `closed`: triggered by Founder/GM closing the sprint (separate sprint management feature — this feature only reads sprint status)
- No backward transition (closed sprints are read-only)

---

### Task *(modified)*

**File**: `backend/src/models/Task.ts`

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `_id` | ObjectId | auto | MongoDB default |
| `projectId` | ObjectId (ref: Project) | yes | **NEW** — denormalized from sprint.projectId at creation; enables project-scoped queries |
| `sprintId` | ObjectId (ref: Sprint) | yes | Sprint must be `status: 'active'` at creation time |
| `createdBy` | ObjectId (ref: User) | yes | **NEW** — the member who created the task; controls edit access |
| `assignedTo` | ObjectId (ref: User) | yes | Always equal to `createdBy` in this feature (self-assigned); kept separate for future reassignment |
| `departmentId` | ObjectId (ref: Department) | yes | Auto-populated from `createdBy` user's `departmentId` at creation time |
| `title` | string | yes | max 200 chars |
| `description` | string | no | default `''`; max 2000 chars |
| `status` | `TaskStatus` enum | yes | default `'To-do'`; see transitions below |
| `createdAt` | Date | auto | Mongoose timestamps |
| `updatedAt` | Date | auto | Mongoose timestamps |

**TaskStatus Enum** *(update existing enum values for consistency)*:

```typescript
enum TaskStatus {
  TODO        = 'To-do',
  IN_PROGRESS = 'In Progress',   // fix: was 'In-progress'
  IN_REVIEW   = 'In Review',     // fix: was 'In review'
  DONE        = 'Done',
}
```

> **Note**: The existing Task model has `'In-progress'` and `'In review'` (inconsistent casing/hyphenation). The spec defines `'In Progress'` and `'In Review'`. Normalize during this feature to match spec exactly.

**New Indexes**:
- `{ projectId: 1, sprintId: 1 }` — sprint board query scoped to project
- `{ sprintId: 1, departmentId: 1 }` — sprint board grouped by department

**Validation Rules** (enforced in TaskService):
- Sprint must have `status: 'active'` at the time of task creation (FR-003, FR-012)
- `departmentId` auto-populated from the creating user's `departmentId`; if user has no department, return 400 with message "You must be assigned to a department to create tasks"
- Task editing (title/description PATCH): only allowed if `req.user.userId === task.createdBy` AND `task.status !== 'Done'` (FR-014)
- Status transition to `'Done'`: only allowed if `req.user.role` is `'Founder'` or `'General Manager'` (FR-008)
- Status transition from `'Done'` to any other: blocked for all roles (FR-009)

**State Transitions**:
```
To-do ⇄ In Progress ⇄ In Review  ← any authenticated member (bidirectional)
In Review → Done                  ← Founder or General Manager only
Done → [any]                      ← BLOCKED for all roles
```

---

## Unchanged Models (Referenced)

### Project
- No changes. Referenced via `projectId` on Sprint and Task.
- Sprint and task routes validate user membership via `project.memberIds` (Workers must be in `memberIds`; Founders/GMs have implicit access to all projects).

### Department
- No changes. Referenced via `departmentId` on Task (auto-populated from user).

### User
- No changes. `role` field (`'Founder' | 'General Manager' | 'Worker'`) drives RBAC for Done-status gate and sprint creation.
- `departmentId` field is read at task creation to auto-populate `task.departmentId`.

---

## New TypeScript Types

### Backend (`backend/src/types/`)

**`sprint.ts`** (new file):
```typescript
interface SprintResponse {
  id: string;
  projectId: string;
  name: string;
  startDate: string;       // ISO 8601
  endDate: string;         // ISO 8601
  status: 'active' | 'closed';
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface CreateSprintRequest {
  name: string;
  startDate: string;       // ISO 8601; endDate = startDate + 7 days
}
```

**`task.ts`** (new file):
```typescript
interface TaskResponse {
  id: string;
  projectId: string;
  sprintId: string;
  createdBy: string;
  assignedTo: string;
  departmentId: string;
  title: string;
  description: string;
  status: 'To-do' | 'In Progress' | 'In Review' | 'Done';
  createdAt: string;
  updatedAt: string;
}

interface CreateTaskRequest {
  title: string;
  description?: string;
}

interface UpdateTaskRequest {
  title?: string;          // only allowed if requestor is createdBy and status !== Done
  description?: string;   // same restriction
  status?: 'To-do' | 'In Progress' | 'In Review' | 'Done';
}
```

### Frontend (`frontend/src/features/sprints/types/` and `frontend/src/features/tasks/types/`)

Mirror backend response types as read-only interfaces. No additional fields needed.

---

## Relationship Diagram

```
Venture
  └── Project (1:many)
        └── Sprint (1:many, max 1 active at a time)
              └── Task (1:many)
                    ├── createdBy → User
                    ├── assignedTo → User (= createdBy in this feature)
                    └── departmentId → Department (auto from createdBy.departmentId)
```
