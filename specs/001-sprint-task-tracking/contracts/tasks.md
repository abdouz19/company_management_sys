# API Contract: Tasks

**Base paths**:
- Sprint board: `GET /api/sprints/:sprintId/tasks`
- Create task: `POST /api/sprints/:sprintId/tasks`
- Update task: `PATCH /api/tasks/:taskId`
- Get task: `GET /api/tasks/:taskId`

**Auth**: Bearer token required on all endpoints
**Response format**: `{ data: T, requestId: string }` on success; `{ error: string, code?: string, details?: unknown }` on error

---

## GET /api/sprints/:sprintId/tasks

Get all tasks for a sprint, grouped by department. Used to render the sprint board.

**Access**: All authenticated users

**Query parameters**:
- `departmentId` (optional) — filter to a single department

**Response 200**:
```json
{
  "data": {
    "sprint": {
      "id": "sprint_id",
      "name": "Sprint 1",
      "status": "active",
      "startDate": "2026-03-03T00:00:00.000Z",
      "endDate": "2026-03-10T00:00:00.000Z"
    },
    "departments": [
      {
        "departmentId": "dept_id",
        "departmentName": "Engineering",
        "tasks": [
          {
            "id": "task_id",
            "projectId": "project_id",
            "sprintId": "sprint_id",
            "createdBy": "user_id",
            "createdByName": "Alice Smith",
            "assignedTo": "user_id",
            "departmentId": "dept_id",
            "title": "Build login page",
            "description": "Implement the login form with validation",
            "status": "In Progress",
            "createdAt": "2026-03-03T10:00:00.000Z",
            "updatedAt": "2026-03-03T12:00:00.000Z"
          }
        ]
      }
    ]
  },
  "requestId": "req_abc123"
}
```

**Notes**:
- Departments are sorted alphabetically by name
- Tasks within each department are sorted by `createdAt` ascending
- Departments with no tasks are omitted from the response

**Errors**:
- `404` — Sprint not found

---

## POST /api/sprints/:sprintId/tasks

Create a new task in the active sprint. Auto-populates `departmentId` and `createdBy` from the authenticated user.

**Access**: All authenticated users

**Request body**:
```json
{
  "title": "Build login page",
  "description": "Implement the login form with validation"
}
```

**Validation**:
- `title`: required, string, 1–200 chars
- `description`: optional, string, max 2000 chars
- Sprint must have `status: 'active'` (else 400)
- Authenticated user must have a `departmentId` assigned (else 400)

**Server-side auto-population**:
- `createdBy` ← `req.user.userId`
- `assignedTo` ← `req.user.userId`
- `departmentId` ← `req.user.departmentId` (fetched from User document)
- `projectId` ← `sprint.projectId`
- `status` ← `'To-do'`

**Response 201**: Created task object (flat shape, no department grouping)

**Errors**:
- `400` — Validation failure
- `400` — Sprint is not active
  ```json
  { "error": "No active sprint. Tasks can only be created in an active sprint.", "code": "SPRINT_NOT_ACTIVE" }
  ```
- `400` — User has no department assigned
  ```json
  { "error": "You must be assigned to a department to create tasks.", "code": "NO_DEPARTMENT" }
  ```
- `404` — Sprint not found

---

## PATCH /api/tasks/:taskId

Update a task's status and/or title/description. Single endpoint for all task mutations.

**Access**: All authenticated users (with field-level restrictions enforced in service layer)

**Request body** (all fields optional):
```json
{
  "status": "In Progress",
  "title": "Updated title",
  "description": "Updated description"
}
```

**Authorization rules** (service layer):
1. If `status === 'Done'`:
   - `req.user.role` must be `'Founder'` or `'General Manager'` → else `403`
2. If current task `status === 'Done'` and any field in body:
   - Block all changes → `403` with code `TASK_LOCKED`
3. If `title` or `description` in body:
   - `req.user.userId` must equal `task.createdBy` → else `403` with code `EDIT_FORBIDDEN`
4. If `status` is any non-Done value:
   - All authenticated users may update → no additional role check

**Response 200**: Updated task object (flat shape)

**Errors**:
- `400` — Validation failure (invalid status value)
- `403` — Attempting to set status to Done without Founder/GM role
  ```json
  { "error": "Only Founders and General Managers can mark a task as Done.", "code": "DONE_FORBIDDEN" }
  ```
- `403` — Attempting to edit a Done task
  ```json
  { "error": "This task is complete and can no longer be modified.", "code": "TASK_LOCKED" }
  ```
- `403` — Attempting to edit title/description on another member's task
  ```json
  { "error": "Only the task creator can edit task details.", "code": "EDIT_FORBIDDEN" }
  ```
- `404` — Task not found

---

## GET /api/tasks/:taskId

Get a single task by ID.

**Access**: All authenticated users

**Response 200**: Flat task object (same shape as task items in GET /sprints/:sprintId/tasks)

**Errors**:
- `404` — Task not found
