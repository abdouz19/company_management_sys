# Feature Specification: Member Insights & Venture Lead

**Feature Branch**: `003-member-insights`
**Created**: 2026-03-05
**Status**: Draft
**Input**: User description: "Each project has a member who is a venture lead, assignable by the General Manager. The GM has a dashboard with member insights — contributions, task completion rankings, KPIs. The Founder dashboard shows per-department progress toward MVP readiness."

## Clarifications

### Session 2026-03-05

- Q: Where does the GM assign the Venture Lead — a new project detail page, a modal on the project card, or from the Insights page? → A: A new `/projects/:id` project detail page with a member list and Venture Lead assignment UI.
- Q: Where is the GM Insights page accessed from? → A: A new "Insights" sidebar item, visible only to users with the General Manager role.
- Q: Does the MVP Progress section replace or supplement the existing Founder dashboard department breakdown? → A: Added as a new section below the existing sprint stats, clearly labelled "MVP Progress" — the active sprint breakdown is preserved.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Venture Lead Assignment (Priority: P1)

A General Manager navigates to a project's detail page (`/projects/:id`) and designates one of its members as the **Venture Lead** — the person accountable for driving that project's execution. The project detail page shows the full member list with a Venture Lead assignment control visible only to GMs. The GM can change or remove the Venture Lead at any time. The assigned member and their role are visible to all project members on the same page.

**Why this priority**: Establishes the Venture Lead concept which is a prerequisite for surfacing leadership accountability in insights. Simple CRUD that unblocks all downstream analytics.

**Independent Test**: Log in as GM, open any project, assign a member as Venture Lead — their name and "Venture Lead" badge appear on the project view. Change it to another member — the badge updates. Remove it — the badge disappears.

**Acceptance Scenarios**:

1. **Given** a project with at least one member, **When** the GM assigns a member as Venture Lead, **Then** that member is marked as Venture Lead for the project and a "Venture Lead" badge is visible on their profile within the project.
2. **Given** a project already has a Venture Lead, **When** the GM assigns a different member, **Then** the previous Venture Lead loses the designation and the new member gains it.
3. **Given** a project has a Venture Lead, **When** the GM removes the designation, **Then** no member holds the Venture Lead role and the project shows no Venture Lead.
4. **Given** a user with the Worker role, **When** they view a project, **Then** they can see who the Venture Lead is but cannot change it.
5. **Given** a Founder views a project, **When** they look at the member list, **Then** they can see the Venture Lead but cannot change it (read-only for Founders).

---

### User Story 2 — GM Member Insights Dashboard (Priority: P2)

The General Manager navigates to a dedicated **Insights** section and sees a ranked view of all members across projects: total tasks completed, tasks in progress, overdue tasks, and an overall contribution score. The GM can filter by project or department and identify top contributors and members who may need support.

**Why this priority**: Core value for the GM role — data-driven team management. Depends on US1 because Venture Lead context enriches the ranking view.

**Independent Test**: Log in as GM, navigate to Insights — a ranked list of all members appears with task completion counts, sorted by most tasks done. Filter by project — only that project's members appear. Filter by department — narrows to department members.

**Acceptance Scenarios**:

1. **Given** the GM is logged in, **When** they visit the Insights page, **Then** they see all members ranked by tasks completed (descending), each row showing: name, department, role, Venture Lead badge (if applicable), tasks done, tasks in progress, and a completion rate %.
2. **Given** the GM views Insights, **When** they filter by a specific project, **Then** only members of that project are shown with project-scoped task counts.
3. **Given** the GM views Insights, **When** they filter by a department, **Then** only members of that department are shown.
4. **Given** a member has completed 0 tasks, **When** the GM views the ranking, **Then** that member appears at the bottom of the list.
5. **Given** the GM views Insights, **When** the page loads, **Then** the data reflects the current state of all tasks (not cached from a previous session).

---

### User Story 3 — Founder MVP Progress View (Priority: P3)

The Founder's dashboard gains a **MVP Progress** section — displayed below the existing active-sprint department breakdown — showing, for each department in their project, how many tasks are done vs. total across all sprints, giving a full project-lifetime picture of how close each department is to delivering their part of the MVP.

**Why this priority**: Extends the existing Founder dashboard with actionable MVP visibility. Lower priority because the basic department breakdown already exists; this enhances it with project-lifetime framing across all sprints.

**Independent Test**: Log in as Founder — the dashboard shows a per-department progress bar with "X of Y tasks done" labelling. Update a task to Done on the Sprint Board — the Founder's dashboard reflects the change on next refresh.

**Acceptance Scenarios**:

1. **Given** the Founder is viewing their dashboard, **When** the page loads, **Then** an "MVP Progress" section shows each department with: tasks done count, total tasks count, and a completion percentage.
2. **Given** a department has all tasks marked Done, **When** the Founder views MVP Progress, **Then** that department shows 100% and a visual "complete" indicator.
3. **Given** a department has no tasks in any sprint, **When** the Founder views MVP Progress, **Then** that department shows 0 tasks with a "not started" indicator.

---

### Edge Cases

- What happens when a project has no members — Venture Lead assignment shows an empty member list and an informative message.
- What if the Venture Lead is removed from a project's member list — the Venture Lead designation is automatically cleared.
- What if a member is assigned to multiple projects — GM Insights shows their aggregate task counts across all projects; filtering by project scopes counts correctly.
- What if there are no completed tasks across all members — the ranking still renders with all zeros, no crash or empty screen.
- What if a Founder has no assigned project — the MVP Progress section shows the existing "No project assigned" empty state.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST provide a project detail page (`/projects/:id`) showing the project's member list; a General Manager can assign exactly one Venture Lead per project from that list.
- **FR-002**: The system MUST allow a General Manager to change or remove the Venture Lead of a project at any time.
- **FR-003**: The Venture Lead designation MUST be visible to all authenticated users who can view the project.
- **FR-004**: Only General Managers MAY set or change the Venture Lead; Workers and Founders have read-only access to this information.
- **FR-005**: The system MUST provide a GM-only Insights page (route `/insights`, accessible via a sidebar nav item visible only to General Managers) listing all members with: name, department, role, Venture Lead status, tasks completed, tasks in progress, and overall completion rate.
- **FR-006**: The GM Insights page MUST support filtering by project and by department independently.
- **FR-007**: Members on the Insights page MUST be sorted by tasks completed (descending) by default, with a visible rank number.
- **FR-008**: The Founder's dashboard MUST include an "MVP Progress" section added below the existing active-sprint department breakdown, showing per-department task completion (done / total + %) aggregated across ALL sprints in their owned project.
- **FR-009**: When a Venture Lead member is removed from a project, the system MUST automatically clear the Venture Lead designation for that project.

### Key Entities

- **VentureLead**: A designation stored on the Project record — one optional reference to a User (`ventureleadId`); represents the accountable project lead.
- **MemberInsightRow**: A computed view — per member: name, department, role, isVentureLead, tasksCompleted, tasksInProgress, tasksInReview, totalTasks, completionRate.
- **DepartmentMVPProgress**: A computed view — per department in a project: departmentName, totalTasks (all sprints), doneTasks, completionPercent, isComplete (100%).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A General Manager can assign or change the Venture Lead for a project in under 30 seconds.
- **SC-002**: The GM Insights page loads and displays all member rankings in under 2 seconds for teams of up to 50 members.
- **SC-003**: The Venture Lead badge is visible on the project member list without any additional navigation or page reload.
- **SC-004**: The Founder's MVP Progress section reflects the current task completion state — any task marked Done is reflected on the next dashboard load.
- **SC-005**: The GM can identify the top contributor and the least active member at a glance without scrolling or applying filters for teams up to 20 members.

## Assumptions

- Task history across all sprints (including closed sprints) is used to compute total tasks completed per member in the GM Insights view.
- Completion rate = `doneTasks / totalTasks * 100`; shown as 0% when a member has no assigned tasks.
- A member can be the Venture Lead of at most one project at a time (stored as `ventureleadId` on the Project, not the User).
- MVP Progress on the Founder dashboard aggregates tasks across ALL sprints of the owned project (not just the active sprint), giving a full project-lifetime view.
- Only one Venture Lead per project; no "co-lead" concept in scope.

## Out of Scope

- Exporting member insights as CSV or PDF.
- Push or email notifications when Venture Lead is assigned or changed.
- Historical trend charts for member productivity over time.
- Venture Lead having any special system permissions beyond the visible badge.
- Time-tracking or logged hours as a KPI input.
