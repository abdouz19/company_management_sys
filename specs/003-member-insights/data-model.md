# Data Model: Member Insights & Venture Lead

**Feature**: 003-member-insights
**Date**: 2026-03-05

---

## Modified Entities

### Project (modified)

**File**: `backend/src/models/Project.ts`

| Field | Type | Required | Default | Notes |
|-------|------|----------|---------|-------|
| `ventureleadId` | `ObjectId` ref `User` | No | `null` | At most one per project; auto-cleared when member removed |

**Interface addition** (`IProject`):
```typescript
ventureleadId?: mongoose.Types.ObjectId;
```

**Schema addition**:
```typescript
ventureleadId: {
  type: Schema.Types.ObjectId,
  ref: 'User',
  default: null,
}
```

**New index**:
```typescript
projectSchema.index({ ventureleadId: 1 });
```

---

### User (modified)

**File**: `backend/src/models/User.ts`

| Field | Type | Required | Default | Notes |
|-------|------|----------|---------|-------|
| `ownedProjectId` | `ObjectId` ref `Project` | No | `null` | Founder's owned project; used by Dashboard + MVP Progress |

**Interface addition** (`IUser`):
```typescript
ownedProjectId?: mongoose.Types.ObjectId;
```

**Schema addition**:
```typescript
ownedProjectId: {
  type: Schema.Types.ObjectId,
  ref: 'Project',
  default: null,
}
```

> **Note**: This field was planned in feature 002 and is referenced by `DashboardService.ts`. Adding it here resolves the existing TypeScript reference.

---

### Task (modified — index only)

**File**: `backend/src/models/Task.ts`

No schema changes. New compound index for insights queries:

```typescript
taskSchema.index({ assignedTo: 1, projectId: 1, status: 1 });
```

---

## Computed View Shapes (no new collections)

These are computed at query time by aggregation pipelines and returned by API endpoints.

### MemberInsightRow

Returned by `GET /api/insights/members`. Computed from Task + User + Department collections.

```typescript
interface MemberInsightRow {
  userId: string;
  name: string;
  email: string;
  role: 'Founder' | 'General Manager' | 'Worker';
  departmentId: string | null;
  departmentName: string | null;
  isVentureLead: boolean;          // true if they are VL on any project (or scoped project)
  ventureleadProjectId?: string;   // which project they are VL of (if applicable)
  tasksCompleted: number;          // status = 'Done'
  tasksInProgress: number;         // status = 'In Progress'
  tasksInReview: number;           // status = 'In Review'
  totalTasks: number;              // all assigned tasks
  completionRate: number;          // doneTasks/totalTasks*100, 0 if none
  rank: number;                    // position in sorted list (1-based)
}
```

Sorted by `tasksCompleted DESC`, ties broken by `name ASC`.

---

### ProjectMember (for project detail page)

Returned by `GET /api/projects/:id/detail` inside the `members` array. Computed by populating `memberIds`.

```typescript
interface ProjectMember {
  userId: string;
  name: string;
  email: string;
  role: 'Founder' | 'General Manager' | 'Worker';
  departmentId: string | null;
  departmentName: string | null;
  isVentureLead: boolean;   // true if this user == project.ventureleadId
}
```

---

### ProjectDetail (for project detail page)

Returned by `GET /api/projects/:id/detail`.

```typescript
interface ProjectDetail {
  id: string;
  name: string;
  description: string;
  status: 'planning' | 'active' | 'completed';
  progress: number;
  ventureleadId: string | null;
  members: ProjectMember[];
  createdAt: string;
  updatedAt: string;
}
```

---

### DepartmentMVPProgress (for Founder dashboard)

Returned by `GET /api/dashboard/mvp-progress`. Computed from Task aggregation across all sprints.

```typescript
interface DepartmentMVPProgress {
  departmentId: string;
  departmentName: string;
  totalTasks: number;
  doneTasks: number;
  completionPercent: number;   // doneTasks/totalTasks*100, 0 if none
  isComplete: boolean;         // completionPercent === 100
}
```

---

## Validation Rules

### Venture Lead assignment (`PATCH /api/projects/:id/venture-lead`)

| Rule | Constraint |
|------|-----------|
| `ventureleadId` | Must be a valid ObjectId string OR `null` (to remove) |
| `ventureleadId` | Must be present in `project.memberIds` if not null |
| Role restriction | Only General Manager may call this endpoint |
| One per project | Setting a new VL automatically replaces the old one (no co-lead) |

### FR-009 auto-clear

When `PATCH /api/projects/:id` updates `memberIds` and the current `ventureleadId` is not in the new `memberIds` array → `ventureleadId` is set to `null` automatically.

---

## State Transitions

```
Project.ventureleadId:

  null ──[GM assigns member]──► userId
  userId ──[GM assigns different member]──► newUserId
  userId ──[GM removes designation]──► null
  userId ──[member removed from project]──► null  (FR-009 auto-clear)
```
