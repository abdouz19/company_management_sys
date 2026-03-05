# API Contract: Project Resources

**Feature**: 002-founder-dashboard
**Base URL**: `/api`
**Auth**: All endpoints require `Authorization: Bearer <token>`

---

## GET /api/projects/:projectId/resources

List all resources for a project, newest first.

**Access**: Any authenticated user who is a member of the project

**URL params**: `projectId` — MongoDB ObjectId

### Response — 200 OK

```json
{
  "data": [
    {
      "id": "64f1a2b3c4d5e6f7a8b9c0e1",
      "projectId": "64f1a2b3c4d5e6f7a8b9c0d1",
      "addedBy": {
        "id": "64f1a2b3c4d5e6f7a8b9c0f1",
        "name": "Alice Chen"
      },
      "label": "Frontend Figma File",
      "url": "https://figma.com/file/abc123",
      "type": "figma",
      "createdAt": "2026-03-04T09:30:00.000Z"
    },
    {
      "id": "64f1a2b3c4d5e6f7a8b9c0e2",
      "projectId": "64f1a2b3c4d5e6f7a8b9c0d1",
      "addedBy": {
        "id": "64f1a2b3c4d5e6f7a8b9c0f2",
        "name": "Bob Kline"
      },
      "label": "Backend Repo",
      "url": "https://gitlab.com/company/backend",
      "type": "gitlab",
      "createdAt": "2026-03-04T08:00:00.000Z"
    }
  ],
  "requestId": "req_abc126",
  "timestamp": "2026-03-04T10:00:00.000Z"
}
```

### Error Responses

| Status | Code | Condition |
|--------|------|-----------|
| 401 | `UNAUTHORIZED` | Missing or invalid token |
| 403 | `FORBIDDEN` | User is not a member of the project |
| 404 | `NOT_FOUND` | Project does not exist |

---

## POST /api/projects/:projectId/resources

Add a new resource link to a project.

**Access**: Any authenticated user who is a member of the project

**URL params**: `projectId` — MongoDB ObjectId

### Request Body

```json
{
  "label": "Frontend Figma File",
  "url": "https://figma.com/file/abc123"
}
```

**Validation**:
- `label`: required, string, 1–100 characters
- `url`: required, string, 1–2000 characters, must start with `http://` or `https://`

### Response — 201 Created

```json
{
  "data": {
    "id": "64f1a2b3c4d5e6f7a8b9c0e1",
    "projectId": "64f1a2b3c4d5e6f7a8b9c0d1",
    "addedBy": {
      "id": "64f1a2b3c4d5e6f7a8b9c0f1",
      "name": "Alice Chen"
    },
    "label": "Frontend Figma File",
    "url": "https://figma.com/file/abc123",
    "type": "figma",
    "createdAt": "2026-03-04T09:30:00.000Z"
  },
  "requestId": "req_abc127",
  "timestamp": "2026-03-04T09:30:00.000Z"
}
```

### Error Responses

| Status | Code | Condition |
|--------|------|-----------|
| 400 | `VALIDATION_ERROR` | Missing/invalid label or url |
| 401 | `UNAUTHORIZED` | Missing or invalid token |
| 403 | `FORBIDDEN` | User is not a member of the project |
| 404 | `NOT_FOUND` | Project does not exist |

---

## DELETE /api/projects/:projectId/resources/:resourceId

Delete a resource link.

**Access**: Original poster (`addedBy === req.user.userId`), OR any `Founder`/`General Manager`

**URL params**:
- `projectId` — MongoDB ObjectId
- `resourceId` — MongoDB ObjectId

### Response — 200 OK

```json
{
  "data": { "deleted": true },
  "requestId": "req_abc128",
  "timestamp": "2026-03-04T10:05:00.000Z"
}
```

### Error Responses

| Status | Code | Condition |
|--------|------|-----------|
| 401 | `UNAUTHORIZED` | Missing or invalid token |
| 403 | `FORBIDDEN` | User is not the poster and not a Founder/GM |
| 404 | `NOT_FOUND` | Project or resource does not exist |
