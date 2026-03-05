# Data Model: Founder Project Dashboard

**Feature**: 002-founder-dashboard
**Date**: 2026-03-04

---

## Modified Entities

### User (modified)

Add one optional field to the existing `users` collection:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `ownedProjectId` | ObjectId (ref: Project) | No | The project this Founder owns. Only set for users with role `'Founder'`. Null for Workers and General Managers. |

**Validation**:
- Only meaningful when `role === 'Founder'`; backend ignores it for other roles
- Must reference an existing Project document if provided

**Index**: Add `{ ownedProjectId: 1 }` sparse index (sparse so nulls are excluded)

**Migration**: Existing Founder users will have `ownedProjectId: null` until assigned via the member update endpoint. The demo seed script should set this field for the `founder@company.com` user.

---

## New Entities

### ProjectResource

New collection `projectresources` for shared links associated with a project.

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `_id` | ObjectId | Auto | — | MongoDB document ID |
| `projectId` | ObjectId (ref: Project) | Yes | Must exist | Which project this resource belongs to |
| `addedBy` | ObjectId (ref: User) | Yes | Must exist | Who posted this resource |
| `label` | String | Yes | 1–100 chars, trimmed | Human-readable name (e.g., "Frontend Figma File") |
| `url` | String | Yes | 1–2000 chars, must start with http:// or https:// | The link |
| `type` | String (enum) | Yes | See enum below | Auto-detected category; set at creation, not editable |
| `createdAt` | Date | Auto | — | Mongoose timestamp |
| `updatedAt` | Date | Auto | — | Mongoose timestamp |

**Type enum values**:
```
'gitlab'   — gitlab.com OR github.com domains
'figma'    — figma.com domain
'notion'   — notion.so OR notion.site domains
'doc'      — docs.google.com OR drive.google.com domains
'pdf'      — URL ends with .pdf (case-insensitive)
'other'    — anything else
```

**Indexes**:
```
{ projectId: 1, createdAt: -1 }   — primary query (list resources for a project, newest first)
{ addedBy: 1 }                     — for deletion permission check
```

**Relationships**:
- Belongs to one `Project` (via `projectId`)
- Created by one `User` (via `addedBy`)
- Deletion: deleted by poster (`addedBy`) or any `Founder`/`General Manager`

---

## Computed / Virtual Data

These are NOT stored — they are computed at query time from existing collections.

### DashboardData (API response shape)

```
DashboardData {
  project: {
    id: string
    name: string
    status: 'planning' | 'active' | 'completed'
    progress: number
  }
  activeSprint: ActiveSprintData | null
  lastClosedSprint: ClosedSprintSummary | null   // shown when activeSprint is null
}

ActiveSprintData {
  id: string
  name: string
  startDate: string (ISO)
  endDate: string (ISO)
  daysRemaining: number          // max(0, ceil((endDate - now) / 86400000))
  totalTasks: number
  doneTasks: number
  inProgressTasks: number
  toDoTasks: number
  inReviewTasks: number
  completionPercent: number      // round(doneTasks / totalTasks * 100) or 0
  departmentBreakdown: DepartmentProgress[]
  comparison: SprintComparison
}

DepartmentProgress {
  departmentId: string
  departmentName: string
  total: number
  todo: number
  inProgress: number
  inReview: number
  done: number
  completionPercent: number      // round(done / total * 100) or 0
}

SprintComparison {
  previousSprintName: string | null
  previousCompletionPercent: number | null   // null if no prior sprint
}

ClosedSprintSummary {
  id: string
  name: string
  startDate: string
  endDate: string
  totalTasks: number
  doneTasks: number
  completionPercent: number
}
```

### ResourceType (frontend enum)

```typescript
type ResourceType = 'gitlab' | 'figma' | 'notion' | 'doc' | 'pdf' | 'other';
```

---

## Query Patterns

### Dashboard load (backend)

```
1. User.findById(req.user.userId) → get ownedProjectId
2. Project.findById(ownedProjectId) → project info
3. Sprint.findOne({ projectId, status: 'active' }) → activeSprint or null
   IF activeSprint:
     4a. Task.find({ sprintId: activeSprint._id }) → all tasks
     4b. Department.find({ _id: { $in: [...departmentIds from tasks] } }) → dept names
     4c. Sprint.findOne({ projectId, status: 'closed', endDate: < now })
             .sort({ endDate: -1 }) → previous closed sprint
     4d. Task.countDocuments({ sprintId: prevSprint._id, status: 'Done' }) → prevDone
     4e. Task.countDocuments({ sprintId: prevSprint._id }) → prevTotal
   IF no activeSprint:
     5. Sprint.findOne({ projectId, status: 'closed' }).sort({ endDate: -1 })
     6. Task.find({ sprintId: lastClosedSprint._id }) → closed sprint summary
```

### Resource list (backend)

```
ProjectResource.find({ projectId }).sort({ createdAt: -1 }).limit(50)
  .populate('addedBy', 'name')
```
