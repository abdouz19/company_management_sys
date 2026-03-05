# Implementation Plan: Member Insights & Venture Lead

**Branch**: `003-member-insights` | **Date**: 2026-03-05 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/003-member-insights/spec.md`

---

## Summary

Add Venture Lead designation to projects (GM-assigned, one per project), a GM-only Insights dashboard ranking all members by task completion, and a Founder MVP Progress section showing per-department task completion across all sprints.

**Backend**: Extend `Project` model with `ventureleadId`, add `User.ownedProjectId`, add compound Task index, create `InsightsService`, extend `DashboardService`, add 3 new route groups.
**Frontend**: New `ProjectDetailPage` (`/projects/:id`), new `InsightsPage` (`/insights`), extend Founder dashboard with `MVPProgressSection`, update `Sidebar` to show Insights for GMs.

---

## Technical Context

**Language/Version**: TypeScript strict — Node.js 20+ (backend), React 18 (frontend)
**Primary Dependencies**: Express 5, Mongoose 9, Joi 18 (backend); React Router v6, Tailwind CSS v4 (frontend) — **no new dependencies**
**Storage**: MongoDB — existing `users`, `projects`, `tasks`, `sprints`, `departments` collections
**Target Platform**: Full-stack web app (Node.js API + React SPA)
**Performance Goals**: Insights page ≤ 2s for 50 members (SC-002); VL assignment ≤ 30s (SC-001)
**Constraints**: No new npm packages; WCAG 2.0 AA; dark/light mode required; TypeScript strict — zero `any`
**Scale/Scope**: Up to 50 members, cross-sprint task aggregation

---

## Constitution Check

| Principle | Status | Notes |
|-----------|--------|-------|
| SOC | ✓ PASS | Services contain all business logic; routes are thin; frontend components are presentational |
| Type Safety | ✓ PASS | Strict TS; `import type` for type-only imports; interfaces at all layer boundaries |
| RBAC | ✓ PASS | `onlyGM` on Insights + VL write endpoints; `onlyFounder` on MVP Progress; Workers read-only on project detail |
| Feature-Based Arch | ✓ PASS | New `features/insights/`; VL UI in `features/projects/`; no root-level component folders |
| UX Integrity | ✓ PASS | Dark/light mode, responsive, semantic HTML, ARIA labels on VL controls |

---

## Project Structure

### Documentation (this feature)

```text
specs/003-member-insights/
├── plan.md          ← this file
├── research.md      ← Phase 0 output
├── data-model.md    ← Phase 1 output
├── quickstart.md    ← Phase 1 output
├── contracts/
│   └── api.md       ← Phase 1 output
└── tasks.md         ← /speckit.tasks output (next step)
```

### Source Code (additions/modifications)

```text
backend/src/
├── models/
│   ├── Project.ts              [MOD] add ventureleadId field + index
│   ├── User.ts                 [MOD] add ownedProjectId field
│   └── Task.ts                 [MOD] add compound index { assignedTo, projectId, status }
├── types/
│   ├── project.ts              [MOD] add ventureleadId to ProjectResponse + UpdateProjectRequest
│   └── insights.ts             [NEW] MemberInsightRow, DepartmentMVPProgress interfaces
├── schemas/
│   └── validation.ts           [MOD] add assignVentureLead Joi schema
├── services/
│   ├── ProjectService.ts       [MOD] getProjectDetail(), assignVentureLead(), FR-009 auto-clear
│   ├── InsightsService.ts      [NEW] getMemberInsights(filters)
│   └── DashboardService.ts     [MOD] add getMVPProgress(founderId)
└── api/routes/
    ├── projects.ts             [MOD] add GET /:id/detail, PATCH /:id/venture-lead, DELETE /:id/venture-lead
    ├── insights.ts             [NEW] GET /members
    └── dashboard.ts            [MOD] add GET /mvp-progress

frontend/src/
├── features/
│   ├── projects/
│   │   ├── pages/
│   │   │   └── ProjectDetailPage.tsx   [NEW] /projects/:id route
│   │   ├── components/
│   │   │   ├── MemberRow.tsx           [NEW] one row in member list
│   │   │   └── VentureLeadBadge.tsx    [NEW] badge shown on VL member
│   │   ├── hooks/
│   │   │   └── useProjectDetail.ts     [NEW] { detail, loading, error, refresh }
│   │   ├── services/
│   │   │   └── ProjectService.ts       [MOD] add getProjectDetail(), assignVentureLead(), removeVentureLead()
│   │   └── types/
│   │       └── Project.ts              [MOD] add ventureleadId, ProjectDetail, ProjectMember types
│   ├── insights/                        [NEW feature directory]
│   │   ├── pages/
│   │   │   └── InsightsPage.tsx        [NEW] /insights route
│   │   ├── components/
│   │   │   ├── MemberInsightsTable.tsx [NEW] ranked member table
│   │   │   └── InsightsFilters.tsx     [NEW] project + department filter controls
│   │   ├── hooks/
│   │   │   └── useMemberInsights.ts    [NEW] fetches with filter state
│   │   ├── services/
│   │   │   └── InsightsService.ts      [NEW] API calls
│   │   └── types/
│   │       └── Insights.ts             [NEW] MemberInsightRow type
│   └── dashboard/
│       ├── components/
│       │   └── MVPProgressSection.tsx  [NEW] per-dept progress bars, added to FounderDashboard
│       ├── hooks/
│       │   └── useMVPProgress.ts       [NEW] fetches /api/dashboard/mvp-progress
│       ├── services/
│       │   └── DashboardService.ts     [MOD] add getMVPProgress()
│       └── types/
│           └── Dashboard.ts            [MOD] add DepartmentMVPProgress type
└── shared/
    └── components/
        ├── Sidebar.tsx                 [MOD] add GM-only Insights nav item
        └── App.tsx                     [MOD] add /projects/:id + /insights routes
```

**Structure Decision**: Web application (Option 2) — existing `backend/` + `frontend/` monorepo.

---

## Implementation Phases

### Phase 0: Foundation — Model + Type + Index Changes

Extend existing models. No new API routes or UI. All changes are backward-compatible (optional fields, new index).

1. **`backend/src/models/Project.ts`** — add `ventureleadId?: ObjectId` to interface + schema + index
2. **`backend/src/models/User.ts`** — add `ownedProjectId?: ObjectId` to interface + schema
3. **`backend/src/models/Task.ts`** — add compound index `{ assignedTo: 1, projectId: 1, status: 1 }`
4. **`backend/src/types/project.ts`** — add `ventureleadId?: string` to `ProjectResponse`; add `ventureleadId?: string | null` to `UpdateProjectRequest`
5. **`backend/src/types/insights.ts`** — new file: `MemberInsightRow`, `DepartmentMVPProgress`, `ProjectDetail`, `ProjectMember` interfaces
6. **`backend/src/schemas/validation.ts`** — add `assignVentureLead: Joi.object({ ventureleadId: Joi.string().allow(null).required() })`

### Phase 1: US1 Backend — Venture Lead API

Full RBAC-enforced VL assignment API with FR-009 auto-clear.

1. **`ProjectService.ts`** — add `getProjectDetail(id)`: populate `memberIds` (name, role, departmentId→name) + `ventureleadId`, return `ProjectDetail`
2. **`ProjectService.ts`** — add `assignVentureLead(projectId, ventureleadId | null)`: validate member membership, set field, save, return updated detail
3. **`ProjectService.ts`** — extend `updateProject()`: after applying new `memberIds`, check if `ventureleadId` was removed → set to `null` (FR-009)
4. **`api/routes/projects.ts`** — add routes:
   - `GET /:id/detail` (authenticated, any role)
   - `PATCH /:id/venture-lead` (`onlyGM`)
   - `DELETE /:id/venture-lead` (`onlyGM`)

### Phase 2: US1 Frontend — Project Detail Page

`/projects/:id` page with member list, VL badge, GM controls.

1. **`frontend/src/features/projects/types/Project.ts`** — add `ventureleadId`, `ProjectDetail`, `ProjectMember` types
2. **`frontend/src/features/projects/services/ProjectService.ts`** — add `getProjectDetail()`, `assignVentureLead()`, `removeVentureLead()`
3. **`frontend/src/features/projects/hooks/useProjectDetail.ts`** — hook returning `{ detail, loading, error, refresh }`
4. **`frontend/src/features/projects/components/VentureLeadBadge.tsx`** — small badge (star icon + "Venture Lead" label)
5. **`frontend/src/features/projects/components/MemberRow.tsx`** — member row: avatar initial, name, role, dept, VL badge, assign/remove buttons (GM only)
6. **`frontend/src/features/projects/pages/ProjectDetailPage.tsx`** — full page layout; shows member list, handles VL assignment flow
7. **`frontend/src/App.tsx`** — add `<Route path="projects/:id" element={<ProjectDetailPage />} />`
8. **`frontend/src/features/projects/pages/ProjectsPage.tsx`** — make project cards link to `/projects/:id`

### Phase 3: US2 Backend — GM Insights API

Aggregation endpoint with optional project/department filters.

1. **`backend/src/services/InsightsService.ts`** — new service:
   - Build `$match` stage from optional `projectId` / `departmentId` filters
   - `Task.aggregate([{ $match }, { $group }])` to get per-user task counts
   - Fetch all relevant `User` records; merge stats; set 0 for users with no tasks
   - Fetch `Project` records to determine `isVentureLead` / `ventureleadProjectId`
   - Sort by `tasksCompleted DESC`, add 1-based rank
2. **`backend/src/api/routes/insights.ts`** — new router: `GET /members` with `onlyGM`
3. **`backend/src/app.ts`** — mount `insightsRouter` at `/api/insights`

### Phase 4: US2 Frontend — Insights Page

`/insights` page (GM only) with ranked table and filters.

1. **`frontend/src/features/insights/types/Insights.ts`** — `MemberInsightRow` interface
2. **`frontend/src/features/insights/services/InsightsService.ts`** — `getInsights({ projectId?, departmentId? })`
3. **`frontend/src/features/insights/hooks/useMemberInsights.ts`** — hook with `projectId`/`departmentId` state; re-fetches on filter change
4. **`frontend/src/features/insights/components/InsightsFilters.tsx`** — project dropdown + department dropdown, resets on clear
5. **`frontend/src/features/insights/components/MemberInsightsTable.tsx`** — ranked table: rank, name, dept, role, VL badge, tasks done, in progress, rate%
6. **`frontend/src/features/insights/pages/InsightsPage.tsx`** — composes filters + table; fetches project list + dept list for dropdowns
7. **`frontend/src/App.tsx`** — add `/insights` route (GM-protected)
8. **`frontend/src/shared/components/Sidebar.tsx`** — add Insights nav item: visible only to `General Manager` role

### Phase 5: US3 Backend — MVP Progress API

Founder-scoped endpoint aggregating all-sprint task completion by department.

1. **`backend/src/services/DashboardService.ts`** — add `getMVPProgress(founderId)`:
   - Look up `user.ownedProjectId`; return `null` if none
   - `Task.aggregate([{ $match: { projectId } }, { $group: { _id: '$departmentId', total, done } }])`
   - Fetch Department names for all found `departmentId`s
   - Return `{ projectId, projectName, departments: DepartmentMVPProgress[] }`
2. **`backend/src/api/routes/dashboard.ts`** — add `GET /mvp-progress` with `onlyFounder`

### Phase 6: US3 Frontend — MVP Progress Section

`MVPProgressSection` rendered below sprint stats on Founder dashboard.

1. **`frontend/src/features/dashboard/types/Dashboard.ts`** — add `DepartmentMVPProgress`, `MVPProgressData` interfaces
2. **`frontend/src/features/dashboard/services/DashboardService.ts`** — add `getMVPProgress()` API call
3. **`frontend/src/features/dashboard/hooks/useMVPProgress.ts`** — hook `{ data, loading, error }`
4. **`frontend/src/features/dashboard/components/MVPProgressSection.tsx`** — section with `ProgressBar` per dept: `X / Y tasks`, `Z%`, "Complete" badge at 100%, "Not started" indicator at 0
5. **`frontend/src/features/dashboard/components/FounderDashboard.tsx`** — import and render `<MVPProgressSection />` below `<SprintStatsPanel />`

---

## Key Technical Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| VL storage | `ventureleadId` on `Project` | Simplest single-FK; spec allows only one VL per project |
| Insights aggregation | MongoDB `$group` pipeline | Single DB round-trip; scales to 10k+ tasks; matches DepartmentService pattern |
| FR-009 auto-clear | Service-layer in `ProjectService.updateProject()` | No Mongoose hooks in codebase; service layer is the right place for business rules |
| MVP Progress scope | ALL sprints — `projectId` match, no sprint filter | Spec: "full project-lifetime picture" |
| Project detail endpoint | Separate `GET /:id/detail` | Preserves existing `GET /:id` contract (returns flat memberIds array) |
| New npm packages | None | Project constraint satisfied |

---

## Complexity Tracking

No constitution violations. No unjustified complexity.

---

## Next Step

Run `/speckit.tasks` to generate the executable task list from this plan.
