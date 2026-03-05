# API Contract: Founder Dashboard

**Feature**: 002-founder-dashboard
**Base URL**: `/api`
**Auth**: All endpoints require `Authorization: Bearer <token>`

---

## GET /api/dashboard

Retrieve all data for the Founder's project dashboard in a single request.

**Access**: `Founder` only (enforced via `onlyFounder` middleware)

### Response — 200 OK (active sprint exists)

```json
{
  "data": {
    "project": {
      "id": "64f1a2b3c4d5e6f7a8b9c0d1",
      "name": "Platform Redesign",
      "status": "active",
      "progress": 35
    },
    "activeSprint": {
      "id": "64f1a2b3c4d5e6f7a8b9c0d2",
      "name": "Sprint 2",
      "startDate": "2026-02-24T00:00:00.000Z",
      "endDate": "2026-03-03T00:00:00.000Z",
      "daysRemaining": 0,
      "totalTasks": 6,
      "doneTasks": 1,
      "inProgressTasks": 2,
      "inReviewTasks": 1,
      "toDoTasks": 2,
      "completionPercent": 17,
      "departmentBreakdown": [
        {
          "departmentId": "64f1a2b3c4d5e6f7a8b9c0d3",
          "departmentName": "Frontend",
          "total": 2,
          "todo": 1,
          "inProgress": 1,
          "inReview": 0,
          "done": 0,
          "completionPercent": 0
        },
        {
          "departmentId": "64f1a2b3c4d5e6f7a8b9c0d4",
          "departmentName": "Backend",
          "total": 2,
          "todo": 1,
          "inProgress": 0,
          "inReview": 1,
          "done": 0,
          "completionPercent": 0
        },
        {
          "departmentId": "64f1a2b3c4d5e6f7a8b9c0d5",
          "departmentName": "Design",
          "total": 1,
          "todo": 0,
          "inProgress": 0,
          "inReview": 0,
          "done": 1,
          "completionPercent": 100
        },
        {
          "departmentId": "64f1a2b3c4d5e6f7a8b9c0d6",
          "departmentName": "AI",
          "total": 1,
          "todo": 0,
          "inProgress": 1,
          "inReview": 0,
          "done": 0,
          "completionPercent": 0
        }
      ],
      "comparison": {
        "previousSprintName": "Sprint 1",
        "previousCompletionPercent": 100
      }
    },
    "lastClosedSprint": null
  },
  "requestId": "req_abc123",
  "timestamp": "2026-03-04T10:00:00.000Z"
}
```

### Response — 200 OK (no active sprint)

```json
{
  "data": {
    "project": { "id": "...", "name": "Platform Redesign", "status": "active", "progress": 35 },
    "activeSprint": null,
    "lastClosedSprint": {
      "id": "64f1a2b3c4d5e6f7a8b9c0d2",
      "name": "Sprint 1",
      "startDate": "2026-02-17T00:00:00.000Z",
      "endDate": "2026-02-24T00:00:00.000Z",
      "totalTasks": 2,
      "doneTasks": 2,
      "completionPercent": 100
    }
  },
  "requestId": "req_abc124",
  "timestamp": "2026-03-04T10:00:00.000Z"
}
```

### Response — 200 OK (Founder has no project assigned)

```json
{
  "data": {
    "project": null,
    "activeSprint": null,
    "lastClosedSprint": null
  },
  "requestId": "req_abc125",
  "timestamp": "2026-03-04T10:00:00.000Z"
}
```

### Error Responses

| Status | Code | Condition |
|--------|------|-----------|
| 401 | `UNAUTHORIZED` | Missing or invalid Bearer token |
| 403 | `FORBIDDEN` | Authenticated user is not a Founder |
| 500 | `INTERNAL_ERROR` | Unexpected server error |
