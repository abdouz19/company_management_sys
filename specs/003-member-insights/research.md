# Research: Member Insights & Venture Lead

**Feature**: 003-member-insights
**Date**: 2026-03-05
**Status**: Complete — all unknowns resolved

---

## Decision 1: Member Insights Aggregation Strategy

**Decision**: MongoDB aggregation pipeline (`$match` → `$group`) on the Task collection, consistent with the `DepartmentService` pattern already in the codebase.

**Rationale**: DepartmentService already uses `User.aggregate([{ $group: ... }])`. The Task collection has an index on `{ assignedTo: 1 }`, and we will add a compound index `{ assignedTo: 1, projectId: 1, status: 1 }` to support the filtered insights query. A single aggregation round-trip is more efficient than fetching all tasks and counting in JS (the approach used in DashboardService for smaller sprint-scoped data).

**Alternatives considered**:
- **In-memory counting** (current DashboardService pattern): Works for small data sets (single sprint). Not suitable for cross-project, cross-sprint aggregation across 50 members.
- **`$facet` per member**: Overly complex; simple `$group` covers the use case cleanly.

**Pipeline structure** (InsightsService):
```typescript
const pipeline = [
  { $match: matchStage },            // optional project/dept filter
  { $group: {
      _id: '$assignedTo',
      tasksCompleted: { $sum: { $cond: [{ $eq: ['$status', 'Done'] }, 1, 0] } },
      tasksInProgress: { $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] } },
      tasksInReview: { $sum: { $cond: [{ $eq: ['$status', 'In Review'] }, 1, 0] } },
      totalTasks: { $sum: 1 },
  }},
];
```

**New index**: Add `taskSchema.index({ assignedTo: 1, projectId: 1, status: 1 })` to Task model.

---

## Decision 2: Venture Lead Storage Location

**Decision**: `ventureleadId` field (optional `ObjectId`, ref `User`) added directly on the `Project` Mongoose schema. Null by default.

**Rationale**: The spec defines "at most one Venture Lead per project" — a single optional FK on Project is the simplest, most consistent pattern (Project already stores `memberIds` as an array of User refs). No new collection needed.

**Alternatives considered**:
- Separate `VentureLead` collection: Unnecessary complexity for a one-to-one relationship.
- Field on User: Would allow a user to be VL of multiple projects (violates spec assumption).

---

## Decision 3: FR-009 Auto-Clear Mechanism

**Decision**: Service-layer logic in `ProjectService.updateProject()`. When `memberIds` is updated and the current `ventureleadId` is no longer in the new `memberIds` array, `ventureleadId` is set to `null`.

**Rationale**: The codebase uses no Mongoose middleware hooks (no pre/post save). All business rules live in service methods. This is the least-surprise approach.

**Implementation**: In `updateProject`, after applying the new `memberIds`, compare removed IDs to `ventureleadId` and clear if needed.

---

## Decision 4: ownedProjectId on User (US3 Dependency)

**Decision**: Add `ownedProjectId?: mongoose.Types.ObjectId` to the `User` model as part of this feature's implementation. This field is required for `MVPProgressService` to look up the Founder's project.

**Rationale**: The field was planned in feature 002 but is not yet present in this branch. US3 (MVP Progress) requires it. Adding it here is safe — it's an optional field with no breaking changes.

**Note**: Feature 002's `DashboardService.ts` already references this field; adding the Mongoose field makes the existing code compile correctly.

---

## Decision 5: MVP Progress Aggregation (US3)

**Decision**: Aggregate tasks across ALL sprints of the Founder's project, grouped by `departmentId`. Single `Task.aggregate()` pipeline, no sprint filter.

**Rationale**: The spec explicitly says "all sprints" (not just active). The Task model has `projectId` and `departmentId` on every task, making this a single pipeline without joins.

**Pipeline**:
```typescript
const pipeline = [
  { $match: { projectId: new ObjectId(projectId) } },
  { $group: {
      _id: '$departmentId',
      totalTasks: { $sum: 1 },
      doneTasks: { $sum: { $cond: [{ $eq: ['$status', 'Done'] }, 1, 0] } },
  }},
];
```

---

## Decision 6: Project Detail Page — Member Population

**Decision**: `GET /api/projects/:id/detail` populates `memberIds` (name, role, departmentId→name) and `ventureleadId` (id only, since it's already in the member list). This is a dedicated endpoint separate from the existing `GET /api/projects/:id` to avoid breaking existing callers.

**Rationale**: The existing `formatProject()` returns `memberIds` as string array. The detail page needs rich member objects. A separate endpoint keeps the existing API surface intact.

---

## No-New-Dependencies Confirmation

All features can be implemented with existing packages:
- Mongoose aggregation pipelines: already available in Mongoose 9
- No new npm packages required — constraint satisfied ✓
