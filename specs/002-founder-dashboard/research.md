# Research: Founder Project Dashboard

**Feature**: 002-founder-dashboard
**Date**: 2026-03-04
**Status**: Complete — all NEEDS CLARIFICATION resolved

---

## Decision 1: Founder-Project Association

**Decision**: Add an explicit `ownedProjectId` field to the `User` model (optional, only populated for Founders).

**Rationale**: The existing `Project.memberIds` array links users to projects, but a Founder could technically appear as a member of multiple projects. An explicit field on `User` makes the ownership unambiguous and avoids expensive list-traversal queries at dashboard load. It follows the same pattern already used for `User.departmentId` (an optional FK stored on the user record).

**Alternatives considered**:
- Query all projects where `memberIds` includes the Founder's ID, filter to role=Founder — rejected because it's fragile (depends on a Founder being added to only one project as a business rule, not a DB constraint).
- Separate `ProjectOwner` join collection — rejected as over-engineered for a one-to-one relationship.

---

## Decision 2: Resource Entry Point (Non-Founder Members)

**Decision**: Add an "Add Resource" button on the Sprint Board page header/sidebar area.

**Rationale**: Workers spend the majority of their time on the Sprint Board. Placing the button there requires zero extra navigation and makes it a natural part of the workflow ("I just pushed to GitLab, let me drop the link here"). The Sprint Board already has a project context (`projectId` from the route param), so no additional routing logic is needed.

**Alternatives considered**:
- Project detail page — workers rarely visit this; lower discoverability.
- Floating action button on all pages — adds global state complexity; overkill.

---

## Decision 3: Resource Visibility Scope

**Decision**: Resources are visible to all project members on the Sprint Board page (read panel); additionally visible on the Founder's dashboard.

**Rationale**: A resource posted by a Worker should be immediately visible to that Worker and their teammates on the board — they need it too (e.g., a Figma link for a Designer). Having resources appear only on the Founder's private dashboard would make them invisible to the people who posted them, breaking the shared-knowledge objective.

**Alternatives considered**:
- Founder-only visibility — rejected as it defeats team collaboration on resources.
- Worker sees only own resources — rejected as confusing and not useful for team coordination.

---

## Decision 4: Sprint Comparison Metric

**Decision**: Show final completion % of the previous sprint alongside the current sprint's live completion %.

**Rationale**: Percentage-based comparison is immediately understandable without context ("Last sprint: 82% — Current: 47%"). It requires no additional data storage — the previous sprint's task records already exist and can be queried by status. Velocity (task count) is a weaker signal for variable sprint sizes.

**Alternatives considered**:
- Velocity (task count trend) — rejected as misleading when sprint scope changes.
- Both metrics — rejected as adding complexity to the UI without proportional value for P2 priority.

---

## Decision 5: Type Detection for Resources

**Decision**: Auto-detect resource type server-side at save time, based on URL domain pattern matching. Store the resolved type in the `ProjectResource` document.

**Rationale**: Detecting and storing at save time means the type is stable — no repeated parsing on every fetch. Server-side detection is more reliable (handles URL case, query params, subdomains) than client-side. The known domains are stable.

**Detection rules**:
```
gitlab.com OR github.com  → 'gitlab'
figma.com                 → 'figma'
notion.so OR notion.site  → 'notion'
docs.google.com OR drive.google.com  → 'doc'
URL ends with .pdf        → 'pdf'
(fallback)                → 'other'
```

---

## Decision 6: Dashboard API Design

**Decision**: Single `GET /api/dashboard` endpoint that returns all data the Founder dashboard needs in one round-trip. Scoped to `req.user.userId` (no projectId param needed).

**Rationale**: The Founder owns exactly one project. A single aggregated endpoint reduces frontend complexity (one hook, one loading state) and allows the backend to run department breakdown and sprint comparison in parallel. Follows existing patterns (e.g., `GET /api/sprints/:sprintId/tasks/board` returns all board data in one response).

---

## Decision 7: RBAC for Dashboard Endpoint

**Decision**: `GET /api/dashboard` uses `onlyFounder` middleware (Founders only). Resource endpoints use `authMiddleware` + project membership check (any member of the project may add/view; poster or Founder/GM may delete).

**Rationale**: Constitution §III mandates server-side RBAC on every request. The dashboard data (department breakdown, sprint comparison) is only meaningful in the Founder context. Resource CRUD is open to all members because that's the sharing mechanism.

---

## No-Change Decisions

- **No new aggregation models**: SprintSummary data is computed from existing `Task` and `Sprint` records via `Task.aggregate()` / Mongoose queries — consistent with how `getSprintBoard` works today.
- **No WebSocket / SSE**: Dashboard is load-on-visit; a page refresh gives fresh data. Polling was not requested and adds complexity (Tier 3 item).
- **No URL validation**: Resources store the URL as provided; no reachability check (per spec edge case decision).
- **No deduplication enforcement**: Same URL can be posted multiple times (scope kept simple; filtering is the poster's responsibility).
