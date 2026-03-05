# Feature Specification: Founder Project Dashboard

**Feature Branch**: `002-founder-dashboard`
**Created**: 2026-03-04
**Status**: Draft
**Input**: User description: "The Founder is assigned to one project. They should see a dashboard with advancements for each department in their project, insights, comparisons, and stats. They should also be able to see links and docs provided by members such as GitLab repos, Figma files, docs, PDFs, and more."

## Clarifications

### Session 2026-03-04

- Q: How does the system determine which project belongs to a Founder? → A: Add an explicit `ownedProjectId` field to the Founder's user record (Option B).
- Q: Where do non-Founder team members add resource links? → A: On the Sprint Board page — a persistent "Add Resource" button in the board header or sidebar (Option B).
- Q: Can Workers/GMs view the resources panel, or only the Founder? → A: All project members can view resources on the Sprint Board (same panel, read-only for Workers); the Founder also sees it on their dashboard (Option A).
- Q: What sprint comparison metric should be shown? → A: Final completion % of the previous sprint vs. the current sprint's live % (e.g., "Last sprint: 82% done — Current: 47%") (Option A).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Department Progress Overview (Priority: P1)

A Founder logs into the platform and immediately sees how each department is advancing in the active sprint of their project. They can tell at a glance which departments are on track and which are falling behind, without having to open the sprint board and count tasks manually.

**Why this priority**: This is the core value of the dashboard — giving the Founder situational awareness over their project. Without this, the dashboard is no more useful than the existing placeholder.

**Independent Test**: Log in as a Founder, navigate to the dashboard. Verify that a per-department breakdown of tasks by status (To-do, In Progress, In Review, Done) is shown for the active sprint, and that the percentages reflect the actual task data in the database.

**Acceptance Scenarios**:

1. **Given** a Founder is logged in and their `ownedProjectId` points to a project with an active sprint, **When** they open the dashboard, **Then** they see one card per department showing task counts by status and an overall completion percentage.
2. **Given** a department has no tasks in the active sprint, **When** the Founder views the dashboard, **Then** that department does not appear (or is shown with a clear "no tasks" indicator).
3. **Given** there is no active sprint in the project, **When** the Founder opens the dashboard, **Then** they see a clear message indicating no active sprint exists, with the most recently closed sprint's summary shown as context.

---

### User Story 2 - Sprint Stats & Comparisons (Priority: P2)

A Founder wants to understand the overall health of the current sprint and how it compares to past sprints. They can see total task counts, how many days remain, overall completion percentage, and a comparison with the previous sprint's completion rate at the same point in time.

**Why this priority**: Historical comparison turns raw numbers into insight. A 60% completion rate means more when the previous sprint reached 80% at the same point. This drives better decisions without requiring the Founder to remember past data.

**Independent Test**: With at least two closed sprints and one active sprint in the project, log in as a Founder and verify the dashboard shows: active sprint progress (tasks done/total, % complete, days remaining) and a side-by-side or delta comparison against the previous sprint.

**Acceptance Scenarios**:

1. **Given** an active sprint with some tasks completed, **When** the Founder views the sprint stats panel, **Then** they see total tasks, done tasks, in-progress tasks, completion percentage, and days remaining in the sprint.
2. **Given** at least one previously closed sprint exists, **When** the Founder views the sprint stats panel, **Then** they see the previous sprint's final completion % alongside the current sprint's live completion % (e.g., "Last sprint: 82% done — Current: 47%").
3. **Given** this is the first sprint (no prior sprint for comparison), **When** the Founder views the comparison section, **Then** a message explains no comparison data is available yet.

---

### User Story 3 - Shared Resources Panel (Priority: P3)

Any team member (Worker, GM, or Founder) can post a link associated with the project — a GitLab repo, a Figma file, a Google Doc, a PDF, or any URL — with a short label. All project members can browse posted resources directly on the Sprint Board page, and the Founder also sees the full resources panel on their dashboard.

**Why this priority**: Resources are secondary to progress data but eliminate a major friction point: important links getting lost in communication channels. Delivered after the progress views, this rounds out the dashboard into a complete command centre.

**Independent Test**: As a Worker, post three links of different types (a GitLab URL, a Figma URL, and a plain doc URL). Log in as the Founder and verify all three appear in the resources panel with correct labels and auto-detected type icons.

**Acceptance Scenarios**:

1. **Given** a team member is on the Sprint Board page, **When** they click "Add Resource" and submit a URL with a label, **Then** the link is saved and immediately visible to all project members on the Sprint Board resources panel and on the Founder's dashboard.
2. **Given** a Founder views the resources panel, **When** resources of multiple types exist, **Then** resources are grouped or filterable by type (GitLab, Figma, Docs, PDFs, Other).
3. **Given** a team member submits a URL, **When** the system saves it, **Then** the type is auto-detected based on the URL domain (gitlab.com → GitLab, figma.com → Figma, etc.) with a fallback of "Other".
4. **Given** a resource was posted by mistake, **When** the original poster or a Founder/GM clicks delete, **Then** the resource is removed from the panel.

---

### Edge Cases

- What happens when the Founder has no `ownedProjectId` set? → Dashboard shows a clear "You are not assigned to a project yet" state.
- What if a sprint ends mid-day while the Founder is viewing the dashboard? → Data reflects the current state; a page refresh shows the updated state.
- What if a resource URL is malformed or unreachable? → The system stores and displays it as-is; link validity is not checked (the user is responsible for correct URLs).
- What if there are 50+ resources? → Resources are paginated or limited to the most recent 20, with a "show more" option.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST display a dedicated dashboard page for Founders showing data scoped to the project referenced by their `ownedProjectId`.
- **FR-002**: The dashboard MUST show per-department task breakdown (To-do, In Progress, In Review, Done counts and % complete) for the active sprint.
- **FR-003**: The dashboard MUST show active sprint summary stats: total tasks, completed tasks, in-progress tasks, overall completion %, and days remaining.
- **FR-004**: The dashboard MUST show the previous sprint's final completion % alongside the current sprint's live completion % (e.g., "Last sprint: 82% — Current: 47%").
- **FR-005**: Any authenticated project member (Worker, General Manager, or Founder) MUST be able to add a resource link (URL + label) to a project via an "Add Resource" button on the Sprint Board page.
- **FR-006**: All project members MUST be able to view project resources on the Sprint Board page; the Founder MUST also see the full resources panel on their dashboard, both grouped or filterable by type.
- **FR-007**: The system MUST auto-detect resource type from the URL domain (GitLab, Figma, Notion, PDF, Google Doc, Other).
- **FR-008**: The original poster or a Founder/General Manager MUST be able to delete a resource link.
- **FR-009**: When no active sprint exists, the dashboard MUST show a clear empty state and surface the most recently closed sprint's summary as context.
- **FR-010**: When the Founder has no `ownedProjectId` set, the dashboard MUST show an informative empty state.
- **FR-011**: The User record for a Founder MUST store an `ownedProjectId` reference to exactly one project, set during account creation or project assignment.

### Key Entities

- **ProjectResource**: A shared link associated with a project. Attributes: project reference, posted-by user, label (text), URL, auto-detected type (GitLab / Figma / Notion / PDF / Doc / Other), timestamp. Linked to one project; accessible to all project members.
- **SprintSummary** (computed, no new storage): Aggregated task counts per sprint per department, derived from existing Task and Sprint records.
- **User** (updated): Founder user records gain an `ownedProjectId` field — a reference to the single project they own.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A Founder can open their dashboard and identify which department has the lowest completion rate within 10 seconds of page load.
- **SC-002**: Sprint comparison data is visible without any additional navigation — it is shown directly on the dashboard landing page.
- **SC-003**: A team member can add a resource link in under 30 seconds (find the input, enter URL + label, submit).
- **SC-004**: All resources for a project are visible in one place with zero search required — the Founder does not need to use any other tool to find team-shared links.
- **SC-005**: Dashboard data reflects the current state of tasks within a normal page load time (no perceptible delay for projects with up to 200 tasks).

## Assumptions

- A Founder owns exactly one project, identified explicitly via `ownedProjectId` on the User record (not inferred from membership lists).
- The existing `Task`, `Sprint`, `Department`, and `Project` models provide sufficient data for department progress and sprint stats — no new aggregation models are needed.
- Resource links are stored as plain URLs; the system does not fetch previews or validate reachability.
- Type detection is URL-domain-based (client-detectable), not content-based.
- Only one active sprint can exist per project at a time (existing constraint).
- The dashboard is scoped to the Founder role; Workers and GMs see a different dashboard (out of scope for this feature).
