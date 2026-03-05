# API Contract: Sprints

**Base path**: `/api/projects/:projectId/sprints`
**Auth**: Bearer token required on all endpoints
**Response format**: `{ data: T, requestId: string }` on success; `{ error: string, code?: string, details?: unknown }` on error

---

## GET /api/projects/:projectId/sprints

List all sprints for a project (active and closed), ordered by startDate descending.

**Access**: All authenticated users (Workers restricted to projects they are members of)

**Response 200**:
```json
{
  "data": [
    {
      "id": "sprint_id",
      "projectId": "project_id",
      "name": "Sprint 1",
      "startDate": "2026-03-03T00:00:00.000Z",
      "endDate": "2026-03-10T00:00:00.000Z",
      "status": "active",
      "createdBy": "user_id",
      "createdAt": "2026-03-03T00:00:00.000Z",
      "updatedAt": "2026-03-03T00:00:00.000Z"
    }
  ],
  "requestId": "req_abc123"
}
```

**Errors**:
- `404` — Project not found
- `403` — Worker not in project's memberIds

---

## GET /api/projects/:projectId/sprints/active

Get the currently active sprint for a project.

**Access**: All authenticated users (Workers restricted to member projects)

**Response 200**: Single sprint object (same shape as list item above)

**Response 404**:
```json
{
  "error": "No active sprint found for this project",
  "code": "NO_ACTIVE_SPRINT",
  "requestId": "req_abc123"
}
```

**Errors**:
- `404` — Project not found or no active sprint
- `403` — Worker not in project

---

## POST /api/projects/:projectId/sprints

Create a new sprint for a project. Sets status to `active`. Blocked if an active sprint already exists.

**Access**: Founder, General Manager only

**Request body**:
```json
{
  "name": "Sprint 2",
  "startDate": "2026-03-10T00:00:00.000Z"
}
```

**Validation**:
- `name`: required, string, max 100 chars
- `startDate`: required, valid ISO 8601 date
- `endDate` computed as `startDate + 7 days` (not accepted from client)
- Project must not already have an active sprint

**Response 201**: Created sprint object

**Errors**:
- `400` — Validation failure or active sprint already exists
  ```json
  { "error": "Project already has an active sprint", "code": "SPRINT_ALREADY_ACTIVE" }
  ```
- `403` — Worker role (forbidden)
- `404` — Project not found

---

## PATCH /api/projects/:projectId/sprints/:sprintId/close

Close an active sprint. All tasks in any non-Done status remain in their current status (read-only after close).

**Access**: Founder, General Manager only

**Request body**: none

**Response 200**: Updated sprint object with `status: 'closed'`

**Errors**:
- `400` — Sprint is already closed
  ```json
  { "error": "Sprint is already closed", "code": "SPRINT_ALREADY_CLOSED" }
  ```
- `403` — Worker role
- `404` — Sprint not found or does not belong to project
