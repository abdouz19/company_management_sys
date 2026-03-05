# Research: Sprint Task Tracking

**Branch**: `001-sprint-task-tracking` | **Date**: 2026-03-03

---

## 1. Tech Stack (Resolved from Constitution + Codebase)

- **Decision**: Node.js + Express + TypeScript strict + MongoDB/Mongoose (backend); React 18 + Vite + TypeScript strict (frontend)
- **Rationale**: Established by constitution. No new dependencies required for this feature.
- **Alternatives considered**: None — stack is fixed by constitution.

---

## 2. API Route Structure

- **Decision**: Sprints nested under projects (`/api/projects/:projectId/sprints`); tasks as a flat resource (`/api/sprints/:sprintId/tasks`) with project-level scoping enforced in the service layer.
- **Rationale**: Nesting sprints under projects makes the project scope explicit and mirrors the domain model (a sprint belongs to one project). Tasks are accessed via sprint ID since the sprint board is the primary context; flat task routes (`/api/tasks/:taskId`) allow direct PATCH for status/edit updates without re-specifying the full path.
- **Alternatives considered**: Fully nested `/projects/:projectId/sprints/:sprintId/tasks/:taskId` — rejected as overly verbose for PATCH operations; flat `/sprints` without project scoping — rejected as it would require service-layer lookups to validate project membership on every call.

---

## 3. Sprint `status` Field

- **Decision**: Add `status: 'active' | 'closed'` to the Sprint model. Only one sprint per project may have `status: 'active'` at a time, enforced at the service layer with a unique-style query guard (`findOne({ projectId, status: 'active' })`).
- **Rationale**: The existing Sprint model has `startDate`/`endDate` but no explicit state field. Deriving active state from dates (`now >= startDate && now <= endDate`) is fragile — it doesn't allow a sprint to be manually closed early or kept open. An explicit status field is unambiguous.
- **Alternatives considered**: Date-range derivation — rejected because it couples sprint lifecycle to wall-clock time and prevents manual control by Founders/GMs.

---

## 4. Task `createdBy` Field

- **Decision**: Add `createdBy: ObjectId` to the Task model (references `User`), separate from `assignedTo`. For this feature, `createdBy` and `assignedTo` will always be the same user (self-assigned), but they are stored as distinct fields to support future reassignment features without a model migration.
- **Rationale**: FR-014 requires edit access to be restricted to the task creator. The existing `assignedTo` field represents ownership/assignment, not creation origin. Keeping them separate is the cleanest model that satisfies both the current spec and future extensibility without denormalization risk.
- **Alternatives considered**: Using `assignedTo` as `createdBy` proxy — rejected because it conflates two distinct concerns and would require a breaking model change if task reassignment is added later.

---

## 5. Task `projectId` Denormalization

- **Decision**: Add `projectId: ObjectId` to the Task model as a denormalized reference (derived from sprint → project at creation time).
- **Rationale**: The sprint board query is the hot path: "all tasks for sprint X grouped by department." This is served by the existing `sprintId` index. However, validating project membership (is this sprint really part of project Y?) requires a Sprint lookup on every task write. Storing `projectId` directly on the task eliminates this join for membership validation and enables future cross-sprint views without a multi-hop query.
- **Alternatives considered**: Derive project from sprint on every request — acceptable for reads but adds one DB hop per mutation; no denormalization — rejected given the existing pattern in the codebase (e.g., `departmentId` on User).

---

## 6. Role Terminology: "Member" vs "Worker"

- **Decision**: The spec uses "Member" to refer to regular team members. The codebase and constitution use `Worker` as the role enum value. These are the same concept. All implementation will use `Worker` as the TypeScript enum/string value; the UI may display "Member" as the human-readable label.
- **Rationale**: The constitution defines `Worker` as the role for regular members with view-only access to assigned projects. The spec was written before examining the codebase and used the more generic "Member" terminology.
- **Alternatives considered**: Renaming `Worker` to `Member` in the role system — rejected as out of scope; it is a breaking change to the existing auth/RBAC system.

---

## 7. "Done" Status Gate Implementation

- **Decision**: The `PATCH /api/tasks/:taskId` endpoint enforces the Done gate in the service layer: if `body.status === 'Done'` and `req.user.role` is not `Founder` or `General Manager`, return HTTP 403. This is in addition to the general auth middleware — not a route-level role guard — because all authenticated users can PATCH tasks (for status and edit); only the Done transition is gated.
- **Rationale**: Using a route-level `onlyFounderOrGM` guard would block Workers from updating status at all. The gate must be conditional on the target status value, which is a service-layer concern.
- **Alternatives considered**: Two separate endpoints (`PATCH /tasks/:id/status` for members and `POST /tasks/:id/done` for Founders/GMs) — rejected as overly complex; the single PATCH pattern is consistent with existing project/member routes.

---

## 8. Frontend Feature Folder Structure

- **Decision**: Two new feature folders: `features/sprints/` (sprint board page, sprint-level data) and `features/tasks/` (task creation form, task card component, task status controls). Both follow the established pattern: `components/`, `hooks/`, `pages/`, `services/`, `types/`.
- **Rationale**: Constitution mandates feature-based architecture. Sprint board and task management are distinct feature domains with different data contracts and user flows.
- **Alternatives considered**: Single `features/sprint-tasks/` folder — rejected because sprint and task concerns have separate API resources, services, and UX flows. Nesting tasks under projects feature — rejected as it would violate SOC by mixing project management and task tracking concerns.

---

## 9. Sprint Board UI Pattern

- **Decision**: Sprint board renders as a grouped list (by department), not a Kanban column layout. Each department group shows all tasks for that department with their status displayed as a badge. Status change is via a dropdown on the task card.
- **Rationale**: The spec requires tasks grouped by department (not by status column). A Kanban layout groups by status, which is the inverse of the requirement. A department-grouped list with inline status badges and dropdowns satisfies FR-010 and the sprint board user stories.
- **Alternatives considered**: Kanban-style status columns with department sub-grouping — rejected as overly complex and not what the spec describes; a flat table — acceptable but less visually scannable for the department grouping requirement.
