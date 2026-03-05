# Feature Specification: Sprint Task Tracking

**Feature Branch**: `001-sprint-task-tracking`
**Created**: 2026-03-03
**Status**: Draft
**Input**: User description: "Each venture has sprints, each sprint has 1 week, members can add their tasks for each project during that specific sprint, tasks are tracked per member per sprint, each task is added to a project and automatically assigned to the department the member belongs to, tasks have 4 statuses: To-do, In Progress, In Review, Done — members can change the first 3 statuses, only Founder or General Manager can mark a task as Done"

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Member Creates a Task in Active Sprint (Priority: P1)

A team member opens a project and creates a task within the currently active sprint. The task is automatically linked to their department. The task starts in "To-do" status and is visible to all relevant stakeholders on the sprint board.

**Why this priority**: This is the core action the feature enables. Without task creation in a sprint context, nothing else is possible. It is the minimum viable interaction for sprint-based tracking.

**Independent Test**: Can be fully tested by a member logging in, navigating to a project, selecting the active sprint, and creating a task — the task should appear on the board under the correct department with "To-do" status.

**Acceptance Scenarios**:

1. **Given** a member is logged in and a sprint is active for their project, **When** they create a new task and fill in the required details, **Then** the task appears on the sprint board assigned to their department with status "To-do".
2. **Given** a member is logged in and no sprint is currently active, **When** they attempt to create a task, **Then** the system prevents submission and shows a message indicating no active sprint is available.
3. **Given** a member belongs to Department A, **When** they create a task under any project, **Then** the task is automatically associated with Department A without requiring manual selection.

---

### User Story 2 - Member Advances Task Status (Priority: P2)

Any member can change the status of any task freely between "To-do", "In Progress", and "In Review" in any direction. The "Done" status is exclusively controlled by Founders and General Managers.

**Why this priority**: Status progression is essential for tracking work throughout the sprint. Without this, the sprint board cannot reflect real-time work state.

**Independent Test**: Can be fully tested by creating a task, then advancing it through "To-do" → "In Progress" → "In Review" and verifying that the "Done" option is unavailable to regular members.

**Acceptance Scenarios**:

1. **Given** a task is in "To-do" status, **When** any member changes its status, **Then** they can select "In Progress" or "In Review" but not "Done".
2. **Given** a task is in "In Review" status, **When** a regular member attempts to mark it as "Done", **Then** the system rejects the action and displays an appropriate permission message.
3. **Given** a task is in any status from "To-do" to "In Review", **When** the member updates the status, **Then** the change is immediately reflected on the sprint board for all viewers.

---

### User Story 3 - Founder or General Manager Marks Task as Done (Priority: P3)

A Founder or General Manager reviews tasks that are "In Review" and marks them as "Done" to signal completion and close the task for the sprint.

**Why this priority**: The approval gate ensures quality control before tasks are considered complete. This role-based gate is a key part of the workflow governance model.

**Independent Test**: Can be fully tested by having a Founder/GM account review a task in "In Review" status and marking it "Done", then verifying that regular members cannot replicate this action.

**Acceptance Scenarios**:

1. **Given** a Founder or General Manager is logged in and a task is in "In Review" status, **When** they change the status to "Done", **Then** the task is marked complete and the change is visible across the sprint board.
2. **Given** a Founder or General Manager is logged in, **When** they view the sprint board, **Then** they can see the option to mark tasks as "Done" on tasks in "In Review" status — an option not visible to regular members.
3. **Given** a task is marked "Done", **When** any user views the task, **Then** its status shows "Done" and no further status changes are permitted by any role.

---

### User Story 4 - View Sprint Task Board by Department (Priority: P4)

Stakeholders (members, managers, founders) can view all tasks within an active sprint, organized by department, to understand workload distribution and sprint progress.

**Why this priority**: Visibility into sprint progress is essential for coordination and planning. This is secondary to task creation and status management but critical for team oversight.

**Independent Test**: Can be tested by navigating to an active sprint and verifying tasks are grouped by department with correct statuses and member assignments displayed.

**Acceptance Scenarios**:

1. **Given** a sprint has tasks from multiple departments, **When** a user views the sprint board, **Then** tasks are grouped by department and each task shows its current status and assigned member.
2. **Given** a sprint is active, **When** a user filters by department, **Then** only tasks from that department are displayed.
3. **Given** a sprint has ended, **When** a user views the sprint, **Then** all tasks and their final statuses remain visible as a historical record but no new tasks can be added or statuses changed.

---

### Edge Cases

- What happens when a member is reassigned to a different department mid-sprint? (Tasks created before reassignment retain the original department; tasks created after reflect the new department.)
- What happens if a sprint ends while tasks are still in "To-do", "In Progress", or "In Review"? (Tasks retain their last status; the sprint closes and becomes read-only; incomplete tasks are flagged as unresolved.)
- What happens if a member tries to create or edit a task from a past closed sprint? (Task creation and editing are blocked; the sprint board for past sprints is read-only.)
- What happens if a project has no active sprint when a member tries to create a task? (Task creation is blocked; the system displays a notice that a sprint must be active first.)
- What happens if two Founders/GMs simultaneously attempt to mark the same task as "Done"? (The system accepts the first action; subsequent attempts confirm the task is already complete with no duplicate state changes.)
- What happens if a non-creator member tries to edit a task's title or description? (The system blocks the action and displays a message indicating only the task creator can edit task details.)

---

## Clarifications

### Session 2026-03-03

- Q: Is the sprint scoped at the venture level (shared across all projects) or at the project level (each project runs its own sprint independently)? → A: Project-level — each project runs its own independent sprint. Sprints are created and activated by Founders or General Managers.
- Q: Can all members see tasks from all departments on the sprint board, or is visibility scoped to their own department? → A: All members see all tasks across all departments on the sprint board.
- Q: Can a member change the status of any task (first 3 statuses), or only tasks they created? → A: Any member can change the status of any task within the first 3 statuses (To-do, In Progress, In Review); only Founders/GMs can mark a task as Done.
- Q: Can task status move backward (e.g., In Review → In Progress), or only forward? → A: Bidirectional — members can move tasks in any direction within the first 3 statuses.
- Q: Who can edit a task's title and description after creation, and under what conditions? → A: Only the task creator can edit title and description; editing is blocked once the task is marked "Done".

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Each project MUST support sprints, with each sprint covering exactly one calendar week (7 days).
- **FR-002**: Only one sprint per project MUST be active at any given time; each project manages its sprint timeline independently.
- **FR-003**: Members MUST only be able to create tasks within the currently active sprint of a project they belong to.
- **FR-004**: Each task MUST be automatically assigned to the department of the member who created it, with no manual department selection required.
- **FR-005**: Each task MUST belong to exactly one project and one sprint.
- **FR-006**: Tasks MUST support exactly four statuses in order: To-do, In Progress, In Review, Done.
- **FR-007**: Any member MUST be able to transition the status of any task between To-do, In Progress, and In Review in any direction (forward or backward) — regardless of who created the task.
- **FR-008**: Only users with the role of Founder or General Manager MUST be permitted to transition a task status to "Done".
- **FR-009**: Once a task is marked "Done", no further status changes MUST be permitted by any role.
- **FR-010**: The sprint board MUST display all tasks for the active sprint to all members, grouped by department, with each task showing its current status and the member who created it. All roles have full read visibility across all departments.
- **FR-011**: Past sprint boards MUST remain accessible in read-only mode; task creation and status changes on closed sprints MUST be blocked.
- **FR-012**: The system MUST prevent task creation when no sprint is currently active for the selected project and display an explanatory message.
- **FR-013**: Each task MUST capture at minimum: title, optional description, assigned member (creator), department (auto-populated), project, sprint, and current status.
- **FR-014**: Only the task creator MUST be permitted to edit a task's title and description after creation; editing MUST be blocked once the task status is "Done".

### Key Entities

- **Sprint**: A one-week time-boxed period within a project. Has a start date, end date, active/closed state, and belongs to a single project.
- **Task**: A unit of work submitted by a member within a sprint. Linked to a member, department, project, and sprint. Has a title, optional description, and a status (To-do / In Progress / In Review / Done).
- **Project**: A container for sprints and work within a venture. Each project may have multiple sprints over time, but only one active sprint at any time.
- **Department**: An organizational grouping within a venture. Tasks automatically inherit the creating member's department at the time of creation.
- **Member**: A user belonging to a venture, assigned to one department, with a role (Member, General Manager, or Founder) that determines their task status permissions.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Members can create and submit a task within an active sprint in under 60 seconds from opening the project.
- **SC-002**: 100% of tasks created by members are automatically assigned to the correct department with no manual intervention required.
- **SC-003**: Status transitions to "Done" by unauthorized roles (regular members) are blocked 100% of the time with a clear, user-facing explanation.
- **SC-004**: Sprint boards display all tasks grouped by department within 2 seconds for sprints containing up to 200 tasks.
- **SC-005**: Founders and General Managers can locate and mark a task as "Done" within 3 interactions from the sprint board view.
- **SC-006**: 90% of team members can successfully create a task and advance its status without assistance on their first attempt.
- **SC-007**: All sprint history and task data is preserved and accessible in read-only mode after a sprint closes, with no data loss.

---

## Assumptions

- Each project belongs to one venture; venture-level roles (Founder, General Manager) apply across all projects within that venture.
- Sprints are created and activated per project by Founders or General Managers only — sprint lifecycle management (creation, activation, closure) is a separate feature but the role constraint is established here.
- A member belongs to exactly one department at a time within a venture.
- Tasks are created by and attributed to the creating member; task reassignment to other members is out of scope for this feature.
- The platform already has an established role system with at least three role levels: Member, General Manager, and Founder.
- Sprint duration is fixed at exactly 7 days; variable-length sprints are out of scope.
- This feature covers task tracking only — not sprint planning, backlog management, or analytics/reporting (those are separate features).

---

## Out of Scope

- Sprint creation, activation, and closure management (Founders/GMs create and manage sprints per project — separate feature)
- Task reassignment from one member to another
- Backlog or icebox for tasks not tied to an active sprint
- Task comments, attachments, or sub-tasks
- Sprint velocity charts, burndown charts, or analytics dashboards
- Notifications or alerts for status changes
- Time tracking or story point estimation
- Cross-project or cross-sprint task views
