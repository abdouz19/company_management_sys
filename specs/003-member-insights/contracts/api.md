# API Contracts: Member Insights & Venture Lead

**Feature**: 003-member-insights
**Base URL**: `/api`
**Auth**: All endpoints require `Authorization: Bearer <token>` header.

---

## US1 — Venture Lead Assignment

### GET /api/projects/:id/detail

Fetch full project detail with populated member list and venture lead info.

**Auth**: Any authenticated user (Workers see if they're a member; GMs/Founders see all).

**Path params**:
| Param | Type | Description |
|-------|------|-------------|
| `id` | string (ObjectId) | Project ID |

**Response 200**:
```json
{
  "data": {
    "id": "proj123",
    "name": "Platform MVP",
    "description": "...",
    "status": "active",
    "progress": 42,
    "ventureleadId": "user456",
    "members": [
      {
        "userId": "user456",
        "name": "Alice Chen",
        "email": "alice@company.com",
        "role": "Worker",
        "departmentId": "dept789",
        "departmentName": "Engineering",
        "isVentureLead": true
      },
      {
        "userId": "user789",
        "name": "Bob Kim",
        "email": "bob@company.com",
        "role": "Worker",
        "departmentId": "dept789",
        "departmentName": "Engineering",
        "isVentureLead": false
      }
    ],
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-03-05T10:00:00.000Z"
  },
  "requestId": "req-abc"
}
```

**Response 404**: `{ "error": "Project not found", "code": "NOT_FOUND" }`

---

### PATCH /api/projects/:id/venture-lead

Assign or change the Venture Lead for a project.

**Auth**: General Manager only (`onlyGM` middleware).

**Path params**:
| Param | Type | Description |
|-------|------|-------------|
| `id` | string (ObjectId) | Project ID |

**Request body**:
```json
{ "ventureleadId": "user456" }
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `ventureleadId` | string (ObjectId) | Yes | User ID; must be in project's memberIds |

**Response 200**:
```json
{
  "data": {
    "id": "proj123",
    "ventureleadId": "user456",
    "members": [ ... ]
  },
  "requestId": "req-abc"
}
```

**Response 400**: `{ "error": "ventureleadId must be a valid member of this project", "code": "VALIDATION_ERROR" }`

**Response 403**: `{ "error": "Forbidden", "code": "FORBIDDEN" }` — non-GM caller.

**Response 404**: `{ "error": "Project not found", "code": "NOT_FOUND" }`

---

### DELETE /api/projects/:id/venture-lead

Remove the Venture Lead designation from a project (no member becomes VL).

**Auth**: General Manager only.

**Path params**:
| Param | Type | Description |
|-------|------|-------------|
| `id` | string (ObjectId) | Project ID |

**Request body**: none

**Response 200**:
```json
{
  "data": { "id": "proj123", "ventureleadId": null, "members": [ ... ] },
  "requestId": "req-abc"
}
```

**Response 403**: Forbidden — non-GM caller.

**Response 404**: Project not found.

---

## US2 — GM Member Insights Dashboard

### GET /api/insights/members

Return ranked list of all members with task stats. GM only.

**Auth**: General Manager only (`onlyGM` middleware).

**Query params** (all optional):
| Param | Type | Description |
|-------|------|-------------|
| `projectId` | string (ObjectId) | Filter to members of this project |
| `departmentId` | string (ObjectId) | Filter to members of this department |

**Response 200**:
```json
{
  "data": [
    {
      "userId": "user456",
      "name": "Alice Chen",
      "email": "alice@company.com",
      "role": "Worker",
      "departmentId": "dept789",
      "departmentName": "Engineering",
      "isVentureLead": true,
      "ventureleadProjectId": "proj123",
      "tasksCompleted": 14,
      "tasksInProgress": 2,
      "tasksInReview": 1,
      "totalTasks": 20,
      "completionRate": 70,
      "rank": 1
    }
  ],
  "requestId": "req-abc"
}
```

**Sorting**: `tasksCompleted DESC`, ties broken by `name ASC`.
Members with 0 tasks appear at the bottom with `completionRate: 0`.

**Response 403**: Forbidden — non-GM caller.

---

## US3 — Founder MVP Progress

### GET /api/dashboard/mvp-progress

Return per-department task completion across ALL sprints of the Founder's owned project.

**Auth**: Founder only (`onlyFounder` middleware).

**Query params**: none

**Response 200** — Founder has a project with tasks:
```json
{
  "data": {
    "projectId": "proj123",
    "projectName": "Platform MVP",
    "departments": [
      {
        "departmentId": "dept789",
        "departmentName": "Engineering",
        "totalTasks": 30,
        "doneTasks": 18,
        "completionPercent": 60,
        "isComplete": false
      },
      {
        "departmentId": "dept790",
        "departmentName": "Design",
        "totalTasks": 10,
        "doneTasks": 10,
        "completionPercent": 100,
        "isComplete": true
      }
    ]
  },
  "requestId": "req-abc"
}
```

**Response 200** — Founder has no project:
```json
{
  "data": null,
  "requestId": "req-abc"
}
```

**Response 403**: Forbidden — non-Founder caller.

---

## Error Response Format

All error responses follow the existing pattern:

```json
{
  "error": "Human-readable message",
  "code": "MACHINE_READABLE_CODE",
  "requestId": "req-abc",
  "timestamp": "2026-03-05T10:00:00.000Z",
  "details": [ { "field": "ventureleadId", "message": "..." } ]
}
```

Common codes: `NOT_FOUND`, `FORBIDDEN`, `VALIDATION_ERROR`, `INTERNAL_SERVER_ERROR`.
