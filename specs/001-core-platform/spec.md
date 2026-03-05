# Feature Specification: Core Platform - Auth & Management System

**Feature Branch**: `001-core-platform`  
**Created**: 2026-02-26  
**Status**: Draft  
**Input**: Build core platform features with Auth signup/login (RBAC), Departments management, Members CRUD with role hierarchy, Projects with progress tracking

## User Scenarios *(mandatory)*

### User Story 1 - User Registration & Role Assignment (Priority: P1)

A new employee joins Deepminds and must be registered in the system. The registration process captures all essential information and assigns the appropriate role. Founder or General Manager handles role assignment to ensure proper access control from day one.

**Why this priority**: Without user registration, the entire platform is inaccessible. This is the foundation for all other features and must be built first.

**Acceptance Scenarios**:

1. **Given** an unauthenticated user visits the signup screen, **When** they enter Name, Email, Password, select Department (optional), **Then** they successfully create an account with default Worker role and see a confirmation message
2. **Given** a Founder is logged in, **When** they view pending members or assign roles, **Then** they can assign any role (Founder, General Manager, Worker) to new members
3. **Given** a General Manager is logged in, **When** they attempt to assign a role, **Then** they can assign General Manager or Worker roles but cannot assign Founder role
4. **Given** a user registers with an email that already exists, **When** they attempt signup, **Then** the system rejects the registration with an error "Email already registered"
5. **Given** a user registers, **When** they check their email, **Then** they receive a confirmation (or can proceed directly if email verification is deferred)

---

### User Story 2 - User Authentication & Bearer Token Issuance (Priority: P1)

Users must be able to log in with their credentials and receive an authorization token. This token is required for all subsequent platform operations, enforcing role-based access control at the API level.

**Why this priority**: Authentication is critical—without it, the system cannot enforce access control. This must be built alongside registration and tested end-to-end.

**Acceptance Scenarios**:

1. **Given** a registered user on the login screen, **When** they enter correct Email and Password, **Then** they receive a Bearer token and are redirected to the dashboard
2. **Given** a user enters incorrect Email or Password, **When** they attempt login, **Then** the system shows "Invalid credentials" without revealing which field is wrong (security best practice)
3. **Given** a logged-in user, **When** they make an API request with a valid Bearer token, **Then** the system accepts the request and returns data appropriate to their role
4. **Given** a user makes an API request without a token or with an expired/invalid token, **When** they attempt the request, **Then** the system returns 401 Unauthorized and redirects to login
5. **Given** a Founder logs in, **When** they attempt a restricted action (e.g., deleting another Founder), **Then** the system enforces role-based permission checks and blocks unauthorized actions

---

### User Story 3 - Department Listing & Assignment (Priority: P2)

Founders and General Managers manage departments. Workers view their assigned department and its members. The system provides a curated list of predefined departments (Backend, Frontend, Mobile, AI, Business, Engineering, Design).

**Why this priority**: Department structure is foundational for organizing members and projects. Needed early to support member assignment flows.

**Acceptance Scenarios**:

1. **Given** a Founder or General Manager in the Departments section, **When** they view the departments list, **Then** they see all seven predefined departments with member counts
2. **Given** a Founder or General Manager, **When** they select a department and click "Assign Member," **Then** they can assign one or more existing members to that department
3. **Given** a Worker, **When** they view departments, **Then** they see only their assigned department (or receive a permission denied message if not assigned)
4. **Given** a member assigned to a department, **When** a Founder/General Manager views that department, **Then** the member appears in the department's member list
5. **Given** a Founder or General Manager, **When** they remove a member from a department, **Then** the member is unassigned and the department member count updates immediately

---

### User Story 4 - Member Management & Hierarchy Enforcement (Priority: P2)

Members can be added, updated, and removed from the system with full CRUD operations. Role hierarchy is strictly enforced: Founder cannot be deleted by anyone, General Manager cannot be deleted by Worker, and role changes are restricted by permission level.

**Why this priority**: Critical for day-to-day operations. Must be implemented after core auth to ensure all operations respect role-based access control.

**Acceptance Scenarios**:

1. **Given** a Founder or General Manager, **When** they access the Members section, **Then** they can see all members with Name, Email, Role, Department, and Assigned Projects displayed
2. **Given** a Founder or General Manager, **When** they click "Add Member," **Then** they can enter Name, Email, select Role and Department (optional), and create the member
3. **Given** a Founder, **When** they attempt to delete a General Manager or Worker, **Then** the member is deleted and removed from all projects
4. **Given** a General Manager, **When** they attempt to delete a Founder, **Then** the system blocks the action with an error "Cannot delete Founder"
5. **Given** a General Manager, **When** they attempt to delete another General Manager, **Then** the action is allowed (same-role deletion permitted for non-Founder roles)
6. **Given** a Worker, **When** they attempt to delete, update, or add members, **Then** the system blocks the action and shows "Insufficient permissions"
7. **Given** a Founder or General Manager updating a member, **When** they change the member's role or department, **Then** the changes are saved immediately and reflected across the system
8. **Given** a Founder or General Manager, **When** they view the Members list, **Then** they can filter or search by Name, Email, or Role

---

### User Story 5 - Project Creation & Assignment (Priority: P2)

Founders and General Managers create projects with Name, Description, Status, and initial Progress. Members can then be assigned to projects. Workers view only their assigned projects.

**Why this priority**: Projects are the unit of work tracking. Needed early to enable progress tracking and member accountability.

**Acceptance Scenarios**:

1. **Given** a Founder or General Manager in the Projects section, **When** they click "Create Project," **Then** they can enter Name, Description, and select Status (planning / active / completed) and initial Progress (0–100%)
2. **Given** a Founder or General Manager, **When** they view a project, **Then** they can see all assigned members and their roles
3. **Given** a Founder or General Manager editing a project, **When** they click "Assign Members," **Then** they can select multiple members from the member list and assign them to the project
4. **Given** a Founder or General Manager viewing a project, **When** they update the Progress field (0–100%), **Then** the change is saved and immediately visible to all project members
5. **Given** a Founder or General Manager, **When** they change a project's Status to "completed," **Then** the status is updated and the project is archived (or marked completed in list views)
6. **Given** a Worker viewing the Projects section, **When** they open a project, **Then** they can see only projects they are assigned to; other projects are hidden
7. **Given** a Worker on an assigned project, **When** they view project details, **Then** they can see Name, Description, Members, Status, and Progress but cannot edit any fields

---

### User Story 6 - Project Filtering & Progress Tracking (Priority: P3)

Users can filter projects by Status (planning / active / completed) and see progress at a glance. The dashboard provides quick access to active projects and their progress updates.

**Why this priority**: Enhances usability and situational awareness. Built after core project CRUD to add filtering and visualization layers.

**Acceptance Scenarios**:

1. **Given** a user viewing the Projects list, **When** they select a Status filter (planning / active / completed), **Then** the list shows only projects with the selected status
2. **Given** a Founder or General Manager, **When** they view the Projects list, **Then** all projects are visible by default and can be filtered
3. **Given** a Worker, **When** they access the dashboard, **Then** they see a "My Projects" widget showing only assigned projects with their current Progress
4. **Given** a project with Progress at 50%, **When** any user views that project, **Then** the Progress bar displays at 50% and updates in real-time across all concurrent sessions (eventual consistency acceptable)

---

### Edge Cases

- What happens when a Founder attempts to log out while being the only Founder in the system? (Allow logout; system remains functional)
- What if a member is assigned to a project but later removed from the system? (Remove from project; cascade the deletion)
- What if a member is removed from a department? (Allow; member is unassigned but remains in the system and retains project assignments)
- How does the system handle concurrent edits to a project's progress? (Last-write-wins; no versioning required per constitution)
- What if a user tries to register with an email but different case (Email vs email)? (Treat as case-insensitive match; reject if email exists in any case)
- What happens when a token expires? (Return 401; redirect to login; issue new token on re-login)

## Requirements *(mandatory)*

### Functional Requirements

**Authentication & Authorization**

- **FR-001**: System MUST accept signup requests with Name, Email, Password, and optional Department
- **FR-002**: System MUST validate Email uniqueness and reject duplicate email registrations with error message
- **FR-003**: System MUST validate password strength (minimum 8 characters, at least 1 uppercase letter, at least 1 number) and reject weak passwords
- **FR-004**: System MUST accept login requests with Email and Password and return a Bearer token on successful authentication
- **FR-005**: System MUST reject login with "Invalid credentials" for incorrect Email or Password (do not distinguish which field failed)
- **FR-006**: System MUST validate Bearer token on every API request and return 401 Unauthorized if token is missing, expired, or invalid
- **FR-007**: System MUST enforce role-based access control (RBAC) on all API endpoints: Founder (full access), General Manager (manage members & projects, cannot delete Founder), Worker (read-only for assigned resources)
- **FR-008**: System MUST store passwords securely (hashed with salt, no plaintext storage)

**Departments**

- **FR-009**: System MUST provide a predefined list of seven departments: Backend, Frontend, Mobile, AI, Business, Engineering, Design
- **FR-010**: System MUST allow Founder/General Manager to assign members to departments
- **FR-011**: System MUST allow Founder/General Manager to view all members assigned to a department
- **FR-012**: System MUST allow Worker to view only their assigned department and its members
- **FR-013**: System MUST prevent duplicate department assignments (a member can belong to only one department at a time)

**Members**

- **FR-014**: System MUST allow Founder/General Manager to add new members with Name, Email, Role, Department (optional)
- **FR-015**: System MUST allow Founder/General Manager to update existing member details (Name, Email, Role, Department)
- **FR-016**: System MUST allow Founder to delete any member; General Manager to delete non-Founder members; Worker to perform no deletion
- **FR-017**: System MUST prevent deletion of the last Founder (or warn user)
- **FR-018**: System MUST maintain a member's list of assigned projects when updating member details
- **FR-019**: System MUST display member list with Name, Email, Role, Department, and Project count

**Projects**

- **FR-020**: System MUST allow Founder/General Manager to create projects with Name, Description, Status (planning / active / completed), and initial Progress (0–100%)
- **FR-021**: System MUST allow Founder/General Manager to assign members to projects (multiple members per project)
- **FR-022**: System MUST allow Founder/General Manager to update project Progress (0–100%) and Status
- **FR-023**: System MUST allow Founder/General Manager to view all projects; Worker to view only assigned projects
- **FR-024**: System MUST allow filtering projects by Status (planning / active / completed)
- **FR-025**: System MUST display project details with Name, Description, Members, Status, Progress

**Data Integrity**

- **FR-026**: System MUST validate all user input (no SQL injection, XSS, or common attack vectors)
- **FR-027**: System MUST prevent cascading issues if a member is deleted (remove from projects, departments, etc.)
- **FR-028**: System MUST log all role-change and deletion operations in structured JSON format to console/file with fields: timestamp, userId, action, roleOld, roleNew
- **FR-029**: System MUST return error responses in format: `{ error: string, code: string, requestId: string, timestamp: string, details?: Array<{ field?: string, message: string }> }` for debugging and field-level validation feedback

### Key Entities *(include if feature involves data)*

- **User**: Represents a system user with Name, Email, Password (hashed), Role (Founder/General Manager/Worker), Department (optional reference), CreatedAt, UpdatedAt, LastLogin
- **Department**: Predefined organizational unit with Name (Backend, Frontend, Mobile, AI, Business, Engineering, Design), Members list (reference to User), CreatedAt
- **Project**: Work unit with Name, Description, Status (planning / active / completed), Progress (0–100%), AssignedMembers (reference to User), CreatedAt, UpdatedAt, CompletedAt (optional)
- **Role**: ENUM with three values: Founder (ideally 1 per system), General Manager (multiple), Worker (multiple, default role)
- **AccessToken**: Bearer token with UserId reference, IssuedAt, ExpiresAt, RevokedAt (optional audit)

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: New users can complete signup, receive confirmation, and log in successfully within 2 minutes (UX efficiency)
- **SC-002**: Founders/General Managers can create a project and assign 5 members in under 5 minutes (core workflow efficiency)
- **SC-003**: Workers can see their assigned projects and progress within 10 seconds of login (performance)
- **SC-004**: Role-based access control blocks 100% of unauthorized API requests (security/compliance)
- **SC-005**: All API endpoints require and validate Bearer tokens on every request (security)
- **SC-006**: Department member list updates reflect new assignments immediately (data consistency)
- **SC-007**: No plaintext passwords are stored in the database (security)
- **SC-008**: System handles 100 concurrent users with <500ms median API response time (scalability)

## Assumptions

- Email verification is deferred to a later phase; users can sign up and immediately log in (speeds MVP)
- A single Founder is created during system initialization (seeding); normal signup results in Worker role by default
- Project progress is not versioned; only current progress (0–100%) is stored
- Members can switch departments without losing project assignments (departments and projects are independent)
- A member belongs to exactly one department at a time (switching departments removes them from the previous one)
- Bearer tokens are valid for 7 days before requiring re-login
- System prevents deletion of the last Founder; deletion attempts are blocked with an error message
- API responses always follow the format: `{ error?: string, code?: string, data?: unknown }` per constitution
- **Data Scale**: Initial launch targets <100 users, <50 projects, avg 5 members per project; further scale optimizations deferred to later phases
- **Password Strength**: Minimum 8 characters with at least 1 uppercase letter and 1 number requirement enforced at signup and password changes

## Clarifications

### Session 2026-02-26

- Q1: What is the expected scale for the system at launch and in 12 months? → A: Small (<100 users, <50 projects, 5 avg members/project)
- Q2: What password strength requirements should be enforced? → A: Minimum 8 chars + 1 uppercase + 1 number
- Q3: What observability/logging structure is required for audit compliance? → A: Structured JSON logs (timestamp, userId, action, roleOld, roleNew) to console/file
- Q4: How much detail should error responses include? → A: Rich format with request ID, timestamp, and field-level errors (FR-029 added)
- Q5: Progress tracking—should we store historical progress snapshots or only current progress? → A: Store only current progress (0–100%); no versioning in v1.0; progress history deferred to Phase 2 backlog
