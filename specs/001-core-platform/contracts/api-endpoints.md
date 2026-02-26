# REST API Contracts: Departments, Members, Projects, Error Format

**Phase**: Phase 1 (Design)

## Departments API

### GET /departments

**Purpose**: List all departments with member counts (Founder/GM see all; Worker sees only assigned)

**Request**:
```
GET /departments
Authorization: Bearer <token>
```

**Success Response** (200 OK):
```json
{
  "requestId": "uuid",
  "timestamp": "2026-02-26T10:00:00Z",
  "data": {
    "departments": [
      { "id": "dept1", "name": "Backend", "memberCount": 5 },
      { "id": "dept2", "name": "Frontend", "memberCount": 3 },
      ...
    ]
  }
}
```

**Role Rules**:
- Founder/General Manager: See all departments
- Worker: See only assigned department (or empty list if unassigned)

---

### POST /departments/:departmentId/assign

**Purpose**: Assign member to department (Founder/GM only)

**Request**:
```json
POST /departments/:departmentId/assign
Authorization: Bearer <token>
Content-Type: application/json

{ "userId": "user123" }
```

**Success Response** (200 OK):
```json
{
  "requestId": "uuid",
  "timestamp": "2026-02-26T10:00:00Z",
  "data": { "message": "Member assigned to department" }
}
```

**Error**: 400 (member already in department), 403 (insufficient role), 404 (not found)

---

### DELETE /departments/:departmentId/members/:userId

**Purpose**: Unassign member from department (Founder/GM only)

**Request**:
```
DELETE /departments/:departmentId/members/:userId
Authorization: Bearer <token>
```

**Success Response** (200 OK):
```json
{
  "requestId": "uuid",
  "timestamp": "2026-02-26T10:00:00Z",
  "data": { "message": "Member unassigned from department" }
}
```

---

## Members API

### GET /members

**Purpose**: List members with filtering (Founder/GM see all; Worker sees none)

**Request**:
```
GET /members?role=General%20Manager&search=John
Authorization: Bearer <token>
```

**Query Params**:
- `role`: Filter by role (optional)
- `search`: Search by Name or Email (optional)

**Success Response** (200 OK):
```json
{
  "requestId": "uuid",
  "timestamp": "2026-02-26T10:00:00Z",
  "data": {
    "members": [
      {
        "userId": "user1",
        "name": "John Doe",
        "email": "john@deepminds.com",
        "role": "General Manager",
        "departmentId": "dept1",
        "projectCount": 3,
        "createdAt": "2026-02-20T00:00:00Z"
      },
      ...
    ]
  }
}
```

---

### POST /members

**Purpose**: Add new member (Founder/GM only)

**Request**:
```json
POST /members
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Jane Smith",
  "email": "jane@deepminds.com",
  "role": "Worker",
  "departmentId": "dept1"
}
```

**Success Response** (201 Created):
```json
{
  "requestId": "uuid",
  "timestamp": "2026-02-26T10:00:00Z",
  "data": {
    "userId": "user2",
    "name": "Jane Smith",
    "email": "jane@deepminds.com",
    "role": "Worker",
    "departmentId": "dept1"
  }
}
```

---

### PATCH /members/:userId

**Purpose**: Update member details (Founder/GM only; role and department changes)

**Request**:
```json
PATCH /members/:userId
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Jane Smith Updated",
  "role": "General Manager",
  "departmentId": "dept2"
}
```

**Success Response** (200 OK): Updated member object

**Constraint**: Cannot update a Founder's role if user is the only Founder (blocked with error)

---

### DELETE /members/:userId

**Purpose**: Remove member (Founder can remove anyone; GM cannot remove Founder; Worker cannot remove)

**Request**:
```
DELETE /members/:userId
Authorization: Bearer <token>
```

**Success Response** (200 OK):
```json
{
  "requestId": "uuid",
  "timestamp": "2026-02-26T10:00:00Z",
  "data": { "message": "Member deleted" }
}
```

**Cascade**:
- Remove from all projects
- Unassign from department
- Delete user record

**Error**: 403 (insufficient role or cannot delete Founder)

---

## Projects API

### GET /projects

**Purpose**: List projects (Founder/GM see all; Worker sees only assigned)

**Request**:
```
GET /projects?status=active&search=Dashboard
Authorization: Bearer <token>
```

**Query Params**:
- `status`: Filter by status (planning/active/completed) (optional)
- `search`: Search by Name or Description (optional)

**Success Response** (200 OK):
```json
{
  "requestId": "uuid",
  "timestamp": "2026-02-26T10:00:00Z",
  "data": {
    "projects": [
      {
        "projectId": "proj1",
        "name": "Dashboard Redesign",
        "description": "New UI components",
        "status": "active",
        "progress": 45,
        "memberCount": 5,
        "createdAt": "2026-02-20T00:00:00Z"
      },
      ...
    ]
  }
}
```

---

### POST /projects

**Purpose**: Create project (Founder/GM only)

**Request**:
```json
POST /projects
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "New Feature",
  "description": "Implement notifications",
  "status": "planning",
  "progress": 0
}
```

**Success Response** (201 Created):
```json
{
  "requestId": "uuid",
  "timestamp": "2026-02-26T10:00:00Z",
  "data": {
    "projectId": "proj2",
    "name": "New Feature",
    "description": "Implement notifications",
    "status": "planning",
    "progress": 0,
    "memberIds": [],
    "createdAt": "2026-02-26T10:00:00Z"
  }
}
```

---

### GET /projects/:projectId

**Purpose**: Get project details with all member info

**Request**:
```
GET /projects/:projectId
Authorization: Bearer <token>
```

**Success Response** (200 OK):
```json
{
  "requestId": "uuid",
  "timestamp": "2026-02-26T10:00:00Z",
  "data": {
    "projectId": "proj1",
    "name": "Dashboard Redesign",
    "description": "New UI components",
    "status": "active",
    "progress": 45,
    "members": [
      { "userId": "user1", "name": "John", "role": "General Manager" },
      ...
    ],
    "createdAt": "2026-02-20T00:00:00Z",
    "updatedAt": "2026-02-26T09:00:00Z"
  }
}
```

**Role Rules**:
- Founder/GM: See all projects
- Worker: See only assigned; if not assigned, return 403 Forbidden

---

### POST /projects/:projectId/members

**Purpose**: Assign members to project (Founder/GM only)

**Request**:
```json
POST /projects/:projectId/members
Authorization: Bearer <token>
Content-Type: application/json

{ "userIds": ["user1", "user2", "user3"] }
```

**Success Response** (200 OK):
```json
{
  "requestId": "uuid",
  "timestamp": "2026-02-26T10:00:00Z",
  "data": { "message": "Members assigned to project" }
}
```

---

### PATCH /projects/:projectId

**Purpose**: Update project progress and status (Founder/GM only)

**Request**:
```json
PATCH /projects/:projectId
Authorization: Bearer <token>
Content-Type: application/json

{
  "progress": 75,
  "status": "active"
}
```

**Success Response** (200 OK):
```json
{
  "requestId": "uuid",
  "timestamp": "2026-02-26T10:00:00Z",
  "data": {
    "projectId": "proj1",
    "progress": 75,
    "status": "active",
    "updatedAt": "2026-02-26T10:00:00Z"
  }
}
```

**Rules**:
- Status transition: planning → active → completed (or back)
- Progress: 0-100 only
- Set `completedAt` timestamp when status becomes 'completed'

---

## Standard Error Response Format

**All Errors Use This Schema**:

```json
{
  "requestId": "uuid-4567",
  "timestamp": "2026-02-26T10:00:00.123Z",
  "error": "Human-readable error message",
  "code": "ERROR_CODE",
  "details": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

**Response Headers**:
```
Content-Type: application/json
X-Request-ID: uuid-4567
```

---

## Common HTTP Status Codes

| Status | Code | Reason |
|--------|------|--------|
| 200 | OK | Request succeeded |
| 201 | Created | Resource created |
| 400 | Bad Request | Validation failed; check `details` |
| 401 | Unauthorized | Missing/invalid token |
| 403 | Forbidden | Insufficient permissions for action |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Email already exists (signup) |
| 500 | Internal Server Error | Server error; check server logs |

---

## Rate Limiting (Future Enhancement)

Consider implementing:
- 100 requests per minute per user
- 5 login attempts per 15 minutes per email
- Return `429 Too Many Requests` with `Retry-After` header

---

## CORS & Deployment

**Allowed Origins** (adjust for environment):
- Development: `http://localhost:5173`
- Production: `https://app.deepminds.com`

**Allowed Methods**: GET, POST, PATCH, DELETE, OPTIONS

**Allowed Headers**: Content-Type, Authorization

---

## Summary

All endpoints follow consistent patterns:
- ✅ All require Bearer token except signup/login
- ✅ All return standard error format with requestId for debugging
- ✅ Role-based access enforced (403 Forbidden for insufficient permissions)
- ✅ Rich validation errors (400 with field-level details)
- ✅ Proper HTTP status codes
- ✅ Timestamps in ISO 8601 format
