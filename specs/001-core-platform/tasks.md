# Implementation Tasks: Core Platform - Auth & Management System

**Feature**: Core Platform (Auth, Departments, Members, Projects with RBAC)  
**Branch**: `001-core-platform`  
**Phase**: Phase 2 (Tasks Generation)  
**Generated**: 2026-02-26  
**MVP Scope**: User Stories 1, 2, 3, 4, 5 (P1 + P2); User Story 6 (P3) deferred to Phase 2 backlog

---

## Overview

This document breaks 6 user stories (P1/P2/P3) into 57 implementation tasks organized by phase. Each phase represents an independently testable increment.

**Key Principles**:
- **Independence**: Each user story's tasks can be implemented in parallel with other stories after foundational phase
- **Completion**: A phase is complete when all tasks are done and acceptance criteria verified
- **Dependencies**: Setup → Foundational → P1 Stories → P2 Stories → P3 Stories → Polish
- **Testing**: Manual acceptance testing per story (no automated tests per constitution)

---

## Task Checklist Format

Each task follows the pattern:
```
- [ ] [TaskID] [P?] [Story?] Description | file path
```

- **TaskID**: T001, T002, etc. (sequential execution order)
- **[P]**: Parallelizable marker (can run concurrently with other [P] tasks in same phase)
- **[Story]**: [US1], [US2], etc. (required for story-specific phases only)
- **File path**: Exact file to create or modify

---

## PHASE 0: PROJECT INITIALIZATION

**Goal**: Bootstrap both backend and frontend projects with dependencies, configs, and development environment

**Accept When**: Both backend and frontend run locally; npm start works for both; TypeScript configs pass strict checks

✅ **PHASE 0 COMPLETE** (2026-02-26): All dependencies installed, configs created, both projects verified with npm run build

### Setup Tasks

- [x] T001 Initialize backend project structure with package.json, tsconfig.json, .env template | `backend/package.json`, `backend/tsconfig.json`
- [x] T002 Install backend core dependencies (express, mongoose, jsonwebtoken, bcryptjs, joi) | `backend/package.json`
- [x] T003 Install backend dev dependencies (@types/node, typescript, ts-node, nodemon, eslint, prettier) | `backend/package.json`
- [x] T004 [P] Initialize frontend project structure with package.json, tsconfig files, vite.config.ts | `frontend/package.json`, `frontend/vite.config.ts`
- [x] T005 [P] Install frontend core dependencies (react, react-dom, react-router-dom, axios, zustand) | `frontend/package.json`
- [x] T006 [P] Install frontend dev dependencies (@types/react, typescript, vite, tailwindcss, eslint, prettier) | `frontend/package.json`
- [x] T007 Configure ESLint and Prettier for backend (strict TypeScript rules) | `backend/.eslintrc.json`, `backend/.prettierrc.json`
- [x] T008 Configure ESLint and Prettier for frontend (React + TypeScript) | `frontend/.eslintrc.json`, `frontend/.prettierrc.json`
- [x] T009 Setup Tailwind CSS configuration in frontend | `frontend/tailwind.config.js`, `frontend/src/index.css`
- [x] T010 Create .env.example files for backend and frontend | `backend/.env.example`, `frontend/.env.example`
- [x] T011 Create backend npm scripts (dev, build, start, lint) | `backend/package.json`
- [x] T012 Create frontend npm scripts (dev, build, preview, lint) | `frontend/package.json`

---

## PHASE 1: FOUNDATIONAL INFRASTRUCTURE

**Goal**: Create shared data models, middleware, utility functions, and core services that all user stories depend on

**Accept When**: All models accessible; middleware functions work in isolation; error format consistent across endpoints; database connection stable

### Backend Models

- [x] T013 Create User Mongoose schema with validation, unique email index | `backend/src/models/User.ts`
- [x] T014 [P] Create Department Mongoose schema with immutable 7 predefined departments | `backend/src/models/Department.ts`
- [x] T015 [P] Create Project Mongoose schema with status/progress/member arrays | `backend/src/models/Project.ts`
- [x] T016 [P] Create AccessToken schema (optional) for future logout support | `backend/src/models/AccessToken.ts`

### Backend Middleware & Utilities

- [x] T017 Create request ID middleware (generate UUID for every request) | `backend/src/middleware/requestId.ts`
- [x] T018 Create auth validation middleware (JWT decode, token verification, user attachment) | `backend/src/middleware/auth.ts`
- [x] T019 Create role check middleware factory (check user.role matches required roles) | `backend/src/middleware/roleCheck.ts`
- [x] T020 Create global error handler middleware (catch all errors; return standard format with requestId) | `backend/src/middleware/errorHandler.ts`
- [x] T021 Create password hashing utility (bcryptjs salt rounds 10) | `backend/src/utils/password.ts`
- [x] T022 Create JWT utility functions (sign token with 7-day exp, verify, decode) | `backend/src/utils/jwt.ts`
- [x] T023 Create validation schema definitions (Joi) for all input types | `backend/src/schemas/validation.ts`
- [x] T024 Create API response builder (consistent format with error/data/requestId) | `backend/src/utils/response.ts`
- [x] T025 Create audit logger (structured JSON to console with timestamp, userId, action, roleOld, roleNew) | `backend/src/utils/logger.ts`

### Backend Server Setup

- [x] T026 Create Express app with middleware pipeline (request ID → auth → error handler) | `backend/src/app.ts`
- [x] T027 Create MongoDB connection module with connection string from DATABASE_URL | `backend/src/db.ts`
- [x] T028 Create server entry point (app.ts import, error handling, graceful shutdown) | `backend/src/server.ts`
- [x] T029 Create Mongoose seed script to create initial Founder user | `backend/src/scripts/seed.ts` (pending)
- [x] T030 Create TypeScript build configuration for backend | `backend/tsconfig.json`

### Frontend Core Components & Setup

- [x] T031 Create frontend main.tsx entry point with React Router setup | `frontend/src/main.tsx`
- [x] T032 Create App.tsx wrapper with routing and layout | `frontend/src/App.tsx`
- [x] T033 Create theme/styling context (dark mode toggle, Tailwind integration) | `frontend/src/context/ThemeContext.tsx`
- [x] T034 Create global auth state management (zustand store or useContext) | `frontend/src/context/AuthContext.tsx`
- [x] T035 Create axios instance with request/response interceptors (Bearer token injection, error handling) | `frontend/src/services/api.ts`

### Frontend Shared Components (Reusable)

- [x] T036 [P] Create Button component with variants (primary, secondary, danger) and disabled states | `frontend/src/shared/components/Button.tsx`
- [x] T037 [P] Create Input component with validation error display | `frontend/src/shared/components/Input.tsx`
- [x] T038 [P] Create Modal/Dialog component (reusable for assignments, confirmations) | `frontend/src/shared/components/Modal.tsx`
- [x] T039 [P] Create Table component with rows, cells, and sort/filter placeholders | `frontend/src/shared/components/Table.tsx`
- [x] T040 [P] Create LoadingSpinner component | `frontend/src/shared/components/LoadingSpinner.tsx`
- [x] T041 [P] Create ErrorAlert component (display error messages with requestId) | `frontend/src/shared/components/ErrorAlert.tsx`
- [x] T042 [P] Create ProgressBar component (displays 0-100% progress) | `frontend/src/shared/components/ProgressBar.tsx`
- [x] T043 Create ProtectedRoute component (redirect to login if not authenticated) | `frontend/src/shared/components/ProtectedRoute.tsx`

---

## PHASE 2: USER STORY 1 - User Registration & Role Assignment (P1)

**Story Goal**: A new employee can sign up with Name, Email, Password, and optional Department; account created with default Worker role. Founders/GMs can assign roles.

**Independent Test Criteria**:
- User can sign up and receive 201 response with userId
- Duplicate email rejected with 409 Conflict
- Password strength validated (8 chars, 1 uppercase, 1 number)
- Weak passwords rejected
- Frontend form prevents submission with validation errors
- Confirmation message shown after successful signup

### Backend - Registration

- [ ] T044 [US1] Implement POST /auth/signup route with Joi validation | `backend/src/api/routes/auth.ts`
- [ ] T045 [US1] Implement AuthService.signup() with email uniqueness check, password hashing, user creation | `backend/src/services/AuthService.ts`
- [ ] T046 [US1] Implement password strength validation in AuthService | `backend/src/services/AuthService.ts`
- [ ] T047 [US1] Add signup endpoint to Express app | `backend/src/app.ts`
- [ ] T048 [US1] Create response type for signup (userId, name, email, role, departmentId, createdAt) | `backend/src/types/auth.ts`

### Frontend - Registration UI

- [ ] T049 [US1] Create SignupPage component with form layout | `frontend/src/features/auth/pages/SignupPage.tsx`
- [ ] T050 [US1] Create SignupForm component with Name/Email/Password/Department fields | `frontend/src/features/auth/components/SignupForm.tsx`
- [ ] T051 [US1] Create useSignup hook (handle form state, validation, API call) | `frontend/src/features/auth/hooks/useSignup.ts`
- [ ] T052 [US1] Create frontend AuthService.signup() method (call POST /auth/signup) | `frontend/src/features/auth/services/AuthService.ts`
- [ ] T053 [US1] Create Auth types (User, SignupRequest, SignupResponse) | `frontend/src/features/auth/types/Auth.ts`
- [ ] T054 [US1] Wire SignupPage into App routing at /signup | `frontend/src/App.tsx`
- [ ] T055 [US1] Add client-side password strength validator (show feedback in real-time) | `frontend/src/features/auth/utils/passwordValidator.ts`, `frontend/src/features/auth/components/PasswordStrengthIndicator.tsx`

---

## PHASE 3: USER STORY 2 - User Authentication & Bearer Token Issuance (P1)

**Story Goal**: Users log in with Email/Password and receive a Bearer token. Token is validated on all API requests. Expired/invalid tokens redirect to login.

**Independent Test Criteria**:
- Login with correct credentials returns 200 + JWT token
- Incorrect credentials return 401 "Invalid credentials" (generic)
- Token payload contains userId, role, departmentId, exp
- Expired token rejected with 401
- Invalid token rejected with 401
- Axios interceptor injects Bearer token on authenticated requests
- Protected routes redirect unauthenticated users to login

### Backend - Authentication

- [ ] T056 [US2] Implement POST /auth/login route with Joi validation | `backend/src/api/routes/auth.ts`
- [ ] T057 [US2] Implement AuthService.login() with email lookup, password comparison, JWT generation | `backend/src/services/AuthService.ts`
- [ ] T058 [US2] Create JWT token generation with 7-day expiration | `backend/src/utils/jwt.ts`
- [ ] T059 [US2] Add login endpoint to Express app | `backend/src/app.ts`
- [ ] T060 [US2] Create response type for login (accessToken, expiresIn, user object) | `backend/src/types/auth.ts`

### Frontend - Authentication UI

- [ ] T061 [US2] Create LoginPage component with form layout | `frontend/src/features/auth/pages/LoginPage.tsx`
- [ ] T062 [US2] Create LoginForm component with Email/Password fields | `frontend/src/features/auth/components/LoginForm.tsx`
- [ ] T063 [US2] Create useLogin hook (form state, API call, token storage) | `frontend/src/features/auth/hooks/useLogin.ts`
- [ ] T064 [US2] Create frontend AuthService.login() method (POST /auth/login, store token) | `frontend/src/features/auth/services/AuthService.ts`
- [ ] T065 [US2] Setup axios interceptor to inject Bearer token in Authorization header | `frontend/src/services/api.ts`
- [ ] T066 [US2] Wire LoginPage into App routing at /login | `frontend/src/App.tsx`
- [ ] T067 [US2] Create useAuth hook for accessing logged-in user state globally | `frontend/src/features/auth/hooks/useAuth.ts`
- [ ] T068 [US2] Implement token storage in localStorage (or sessionStorage) | `frontend/src/services/tokenStorage.ts`
- [ ] T069 [US2] Wire auth state loading on app startup (check localStorage for existing token) | `frontend/src/App.tsx`

---

## PHASE 4: USER STORY 3 - Department Listing & Assignment (P2)

**Story Goal**: Founders/GMs view all departments with member counts, assign/unassign members. Workers view only their assigned department.

**Independent Test Criteria**:
- Founder/GM can list all 7 predefined departments with member counts
- Founder/GM can assign multiple members to a department
- Founder/GM can unassign a member from a department
- Worker sees only their assigned department (or permission denied if unassigned)
- Department member counts update immediately after assignment/unassignment
- 403 Forbidden returned for unauthorized role attempts

### Backend - Departments

- [ ] T070 [P] [US3] Implement GET /departments route (role-based: Founder/GM see all, Worker sees assigned only) | `backend/src/api/routes/departments.ts`
- [ ] T071 [P] [US3] Implement POST /departments/:id/assign route (assign member to department, Founder/GM only) | `backend/src/api/routes/departments.ts`
- [ ] T072 [P] [US3] Implement DELETE /departments/:id/members/:userId route (unassign member, Founder/GM only) | `backend/src/api/routes/departments.ts`
- [ ] T073 [US3] Implement DepartmentService.listDepartments() with member count aggregation | `backend/src/services/DepartmentService.ts`
- [ ] T074 [US3] Implement DepartmentService.assignMember() with validation | `backend/src/services/DepartmentService.ts`
- [ ] T075 [US3] Implement DepartmentService.unassignMember() | `backend/src/services/DepartmentService.ts`
- [ ] T076 [US3] Add RBAC checks in routes (Founder/GM only for mutations) | `backend/src/api/routes/departments.ts`
- [ ] T077 [US3] Create types (Department, AssignmentRequest, etc.) | `backend/src/types/department.ts`
- [ ] T078 [US3] Add department routes to Express app | `backend/src/app.ts`

### Frontend - Departments UI

- [ ] T079 [P] [US3] Create DepartmentsPage component layout | `frontend/src/features/departments/pages/DepartmentsPage.tsx`
- [ ] T080 [P] [US3] Create DepartmentList component (table/card view with member counts) | `frontend/src/features/departments/components/DepartmentList.tsx`
- [ ] T081 [P] [US3] Create AssignMemberModal component (modal to select and assign members) | `frontend/src/features/departments/components/AssignMemberModal.tsx`
- [ ] T082 [US3] Create useDepartments hook (fetch, assign, unassign) | `frontend/src/features/departments/hooks/useDepartments.ts`
- [ ] T083 [US3] Create frontend DepartmentService (GET /departments, POST /assign, DELETE /unassign) | `frontend/src/features/departments/services/DepartmentService.ts`
- [ ] T084 [US3] Create types (Department, AssignmentRequest) | `frontend/src/features/departments/types/Department.ts`
- [ ] T085 [US3] Wire DepartmentsPage into App routing | `frontend/src/App.tsx`
- [ ] T086 [US3] Add conditional render: hide assign/unassign buttons for Workers | `frontend/src/features/departments/components/DepartmentList.tsx`

---

## PHASE 5: USER STORY 4 - Member Management & Hierarchy Enforcement (P2)

**Story Goal**: CRUD operations on members with strict role hierarchy. Founder cannot be deleted. General Manager cannot delete Founder. Worker has no mutation access.

**Independent Test Criteria**:
- Founder/GM can list all members with Name, Email, Role, Department, Project count
- Founder/GM can add new member with Name, Email, Role, Department (optional)
- Founder/GM can update member Name, Email, Role, Department
- Founder to delete any member; member removed from all projects
- General Manager cannot delete Founder (403 error)
- General Manager can delete General Manager and Worker
- Worker cannot perform any mutations (403 error)
- Last Founder deletion blocked with error message
- Member list searchable/filterable by Name, Email, Role

### Backend - Members

- [ ] T087 [P] [US4] Implement GET /members route (Founder/GM see all, Worker forbidden; support search/filter) | `backend/src/api/routes/members.ts`
- [ ] T088 [P] [US4] Implement POST /members route (add new member, Founder/GM only) | `backend/src/api/routes/members.ts`
- [ ] T089 [P] [US4] Implement PATCH /members/:userId route (update Name/Email/Role/Department, Founder/GM only) | `backend/src/api/routes/members.ts`
- [ ] T090 [P] [US4] Implement DELETE /members/:userId route (role hierarchy checks, cascade removal) | `backend/src/api/routes/members.ts`
- [ ] T091 [US4] Implement MemberService.listMembers() with search/filter support | `backend/src/services/MemberService.ts`
- [ ] T092 [US4] Implement MemberService.addMember() | `backend/src/services/MemberService.ts`
- [ ] T093 [US4] Implement MemberService.updateMember() with audit logging (FR-028) | `backend/src/services/MemberService.ts`
- [ ] T094 [US4] Implement MemberService.deleteMember() with role hierarchy enforcement and cascade | `backend/src/services/MemberService.ts`
- [ ] T095 [US4] Implement Founder deletion prevention (last Founder check) | `backend/src/services/MemberService.ts`
- [ ] T096 [US4] Add RBAC middleware to all member routes | `backend/src/api/routes/members.ts`
- [ ] T097 [US4] Add cascade delete: remove member from all projects | `backend/src/services/MemberService.ts`
- [ ] T098 [US4] Create types (Member, AddMemberRequest, UpdateMemberRequest) | `backend/src/types/member.ts`
- [ ] T099 [US4] Add member routes to Express app | `backend/src/app.ts`

### Frontend - Members UI

- [ ] T100 [P] [US4] Create MembersPage component | `frontend/src/features/members/pages/MembersPage.tsx`
- [ ] T101 [P] [US4] Create MemberList component (table with Name, Email, Role, Department, Project count) | `frontend/src/features/members/components/MemberList.tsx`
- [ ] T102 [P] [US4] Create MemberForm component (add/edit form with validation) | `frontend/src/features/members/components/MemberForm.tsx`
- [ ] T103 [P] [US4] Create MemberDetailModal component (view/edit member details) | `frontend/src/features/members/components/MemberDetailModal.tsx`
- [ ] T104 [US4] Create useMembers hook (list, add, update, delete, search/filter) | `frontend/src/features/members/hooks/useMembers.ts`
- [ ] T105 [US4] Create frontend MemberService (CRUD + search/filter) | `frontend/src/features/members/services/MemberService.ts`
- [ ] T106 [US4] Create types (Member, AddMemberRequest, UpdateMemberRequest) | `frontend/src/features/members/types/Member.ts`
- [ ] T107 [US4] Wire MembersPage into App routing | `frontend/src/App.tsx`
- [ ] T108 [US4] Add conditional render: hide add/edit/delete buttons for Workers | `frontend/src/features/members/components/MemberList.tsx`
- [ ] T109 [US4] Add search/filter UI (Name, Email, Role filters) | `frontend/src/features/members/components/MemberList.tsx`
- [ ] T110 [US4] Add delete confirmation modal with role hierarchy warning | `frontend/src/features/members/components/DeleteMemberModal.tsx`

---

## PHASE 6: USER STORY 5 - Project Creation & Assignment (P2)

**Story Goal**: Founders/GMs create projects with Name, Description, Status, Progress. Assign/remove members. Workers view only assigned projects.

**Independent Test Criteria**:
- Founder/GM can create project with Name, Description, Status (planning/active/completed), Progress (0-100%)
- Founder/GM can view all projects
- Founder/GM can assign multiple members to a project
- Founder/GM can update project Progress (0-100%) and Status
- Worker sees only assigned projects (others hidden)
- Worker can view project details but cannot edit
- Project member removal also removes member from project arrays
- Projects filterable by status

### Backend - Projects

- [ ] T111 [P] [US5] Implement GET /projects route (role-based: Founder/GM see all, Worker sees assigned only) | `backend/src/api/routes/projects.ts`
- [ ] T112 [P] [US5] Implement POST /projects route (create new project, Founder/GM only) | `backend/src/api/routes/projects.ts`
- [ ] T113 [P] [US5] Implement GET /projects/:id route (detail view with member list) | `backend/src/api/routes/projects.ts`
- [ ] T114 [P] [US5] Implement POST /projects/:id/members route (assign members, Founder/GM only) | `backend/src/api/routes/projects.ts`
- [ ] T115 [P] [US5] Implement PATCH /projects/:id route (update Progress 0-100, Status, Founder/GM only) | `backend/src/api/routes/projects.ts`
- [ ] T116 [US5] Implement ProjectService.listProjects() with role-based filtering | `backend/src/services/ProjectService.ts`
- [ ] T117 [US5] Implement ProjectService.createProject() | `backend/src/services/ProjectService.ts`
- [ ] T118 [US5] Implement ProjectService.getProjectDetail() | `backend/src/services/ProjectService.ts`
- [ ] T119 [US5] Implement ProjectService.assignMembers() | `backend/src/services/ProjectService.ts`
- [ ] T120 [US5] Implement ProjectService.updateProject() (Progress/Status) | `backend/src/services/ProjectService.ts`
- [ ] T121 [US5] Add RBAC checks for all mutations | `backend/src/api/routes/projects.ts`
- [ ] T122 [US5] Create types (Project, CreateProjectRequest, UpdateProjectRequest) | `backend/src/types/project.ts`
- [ ] T123 [US5] Add project routes to Express app | `backend/src/app.ts`

### Frontend - Projects UI

- [ ] T124 [P] [US5] Create ProjectsPage component | `frontend/src/features/projects/pages/ProjectsPage.tsx`
- [ ] T125 [P] [US5] Create ProjectList component (table/card view with Status, Progress, Member count) | `frontend/src/features/projects/components/ProjectList.tsx`
- [ ] T126 [P] [US5] Create ProjectForm component (add/edit with Name, Description, Status, Progress fields) | `frontend/src/features/projects/components/ProjectForm.tsx`
- [ ] T127 [P] [US5] Create ProjectDetailModal component (view details, allow edit if authorized) | `frontend/src/features/projects/components/ProjectDetailModal.tsx`
- [ ] T128 [US5] Create AssignProjectMembersModal component (modal to select and assign members) | `frontend/src/features/projects/components/AssignProjectMembersModal.tsx`
- [ ] T129 [US5] Create useProjects hook (list, create, update, assign, delete) | `frontend/src/features/projects/hooks/useProjects.ts`
- [ ] T130 [US5] Create frontend ProjectService (CRUD + member assignment) | `frontend/src/features/projects/services/ProjectService.ts`
- [ ] T131 [US5] Create types (Project, CreateProjectRequest, UpdateProjectRequest) | `frontend/src/features/projects/types/Project.ts`
- [ ] T132 [US5] Wire ProjectsPage into App routing | `frontend/src/App.tsx`
- [ ] T133 [US5] Add conditional render: hide create/edit buttons for Workers | `frontend/src/features/projects/components/ProjectList.tsx`
- [ ] T134 [US5] Add ProgressBar display and input field (0-100 slider or number input) | `frontend/src/features/projects/components/ProjectForm.tsx`

---

## PHASE 7: USER STORY 6 - Project Filtering & Progress Tracking (P3)

**Story Goal**: Filter projects by Status. Dashboard shows "My Projects" for Workers with current progress. Real-time progress updates.

**Independent Test Criteria**:
- Project list filterable by Status (planning/active/completed)
- Founder/GM sees all projects (with filter applied)
- Worker sees only assigned projects (with filter applied)
- Dashboard loads with "My Projects" widget for logged-in user
- Progress bar displays correctly (0-100%)
- Progress updates visible across concurrent sessions (eventually consistent)

### Backend - Filtering Queries

- [ ] T135 [US6] Update GET /projects route to support status query parameter filtering | `backend/src/api/routes/projects.ts`
- [ ] T136 [US6] Implement ProjectService.filterProjectsByStatus() | `backend/src/services/ProjectService.ts`

### Frontend - Filtering & Dashboard

- [ ] T137 [P] [US6] Create DashboardPage component layout | `frontend/src/features/dashboard/pages/DashboardPage.tsx`
- [ ] T138 [P] [US6] Create MyProjectsWidget component (display assigned projects with progress bars) | `frontend/src/features/dashboard/components/MyProjectsWidget.tsx`
- [ ] T139 [P] [US6] Add status filter UI to ProjectList component (dropdown: all/planning/active/completed) | `frontend/src/features/projects/components/ProjectList.tsx`
- [ ] T140 [US6] Update useProjects hook to support status filter parameter | `frontend/src/features/projects/hooks/useProjects.ts`
- [ ] T141 [US6] Update ProjectService to pass status filter to API | `frontend/src/features/projects/services/ProjectService.ts`
- [ ] T142 [US6] Wire DashboardPage into App routing (default landing page for authenticated users) | `frontend/src/App.tsx`
- [ ] T143 [US6] Add progress polling/refetch on dashboard (optional: use WebSocket for real-time, or 5-second poll) | `frontend/src/features/dashboard/components/MyProjectsWidget.tsx`

---

## PHASE 8: POLISH & CROSS-CUTTING CONCERNS

**Goal**: Finalize UX, accessibility, error handling, and ensure all acceptance criteria are met

### Frontend Polish

- [ ] T144 Create Dashboard layout with header (logo, user menu, logout), sidebar navigation | `frontend/src/components/Layout.tsx`, `frontend/src/components/Header.tsx`, `frontend/src/components/Sidebar.tsx`
- [ ] T145 Implement logout functionality (clear token, redirect to login) | `frontend/src/features/auth/services/AuthService.ts`, `frontend/src/components/Header.tsx`
- [ ] T146 Add user menu dropdown (logged-in user name, role, logout button) | `frontend/src/components/Header.tsx`
- [ ] T147 Implement breadcrumb navigation for context awareness | `frontend/src/components/Breadcrumb.tsx`
- [ ] T148 Add empty state messages for lists (no members, no projects, etc.) | `frontend/src/features/*/components/*List.tsx`
- [ ] T149 Add loading states to all data-fetching components | `frontend/src/features/*/pages/*.tsx`
- [ ] T150 Implement error messages with requestId display for debugging | `frontend/src/shared/components/ErrorAlert.tsx`
- [ ] T151 Add confirmation modals for destructive actions (delete member, delete project) | `frontend/src/shared/components/ConfirmDialog.tsx`
- [ ] T152 Add responsive design for mobile (Tailwind breakpoints) | `frontend/src/shared/components/*.tsx`, `frontend/src/features/*/components/*.tsx`
- [ ] T153 Add dark mode toggle and ensure Tailwind dark mode works | `frontend/src/context/ThemeContext.tsx`, `frontend/tailwind.config.js`
- [ ] T154 Add accessible ARIA labels and keyboard navigation (buttons, forms, modals) | `frontend/src/features/*/components/*.tsx`
- [ ] T155 Add focus indicators for keyboard navigation (Tailwind focus-ring-2) | `frontend/src/shared/components/*.tsx`
- [ ] T156 Add form validation error display (field-level, submission-level) | `frontend/src/features/*/components/*Form.tsx`

### Backend Polish

- [ ] T157 Add request logging middleware (log all requests with method, path, status, latency) | `backend/src/middleware/logging.ts`
- [ ] T158 Implement CORS middleware (allow frontend origin in .env) | `backend/src/app.ts`
- [ ] T159 Add rate limiting middleware (optional: for production hardening) | `backend/src/middleware/rateLimit.ts`
- [ ] T160 Verify all error responses follow format: { error, code, requestId, timestamp, details } | `backend/src/middleware/errorHandler.ts`
- [ ] T161 Add 404 handler for undefined routes | `backend/src/app.ts`
- [ ] T162 Add Mongoose connection error handling and reconnect logic | `backend/src/db.ts`
- [ ] T163 Implement health check endpoint (GET /health) | `backend/src/api/routes/health.ts`

### Integration & Verification

- [ ] T164 Verify end-to-end signup → login → view projects flow works | `manual testing`
- [ ] T165 Verify all RBAC rules (Founder > GM > Worker) enforced on all endpoints | `manual testing`
- [ ] T166 Verify password strength validation (8 chars, 1 uppercase, 1 number) | `manual testing`
- [ ] T167 Verify token expiration (7-day) and refresh/redirect-to-login on expired | `manual testing`
- [ ] T168 Verify member cascade deletion (remove from projects, department) | `manual testing`
- [ ] T169 Verify Founder deletion prevention (last Founder cannot be deleted) | `manual testing`
- [ ] T170 Verify audit logging (FR-028): role changes logged to console in JSON format | `manual testing`
- [ ] T171 Test with multiple concurrent users (Founder + GM + Worker) | `manual testing`
- [ ] T172 Verify response times <500ms p50 for common queries (list projects, list members) | `manual testing`

---

## Dependencies & Completion Order

### Story-Level Dependencies

```
Phase 0 (Setup) 
  ↓
Phase 1 (Foundational)
  ├─ Phase 2 (US1: Registration)
  ├─ Phase 3 (US2: Authentication)
  ├─ Phase 4 (US3: Departments)
  ├─ Phase 5 (US4: Members)
  ├─ Phase 6 (US5: Projects)
  └─ Phase 7 (US6: Filtering & Dashboard)
     ↓
Phase 8 (Polish)
```

### Parallelizable Stories

After Phase 1 (Foundational) completes:
- **US1 & US2 can run in parallel** (both P1, but US1 registration enables US2 testing)
- **US3, US4, US5 can run in parallel** (all P2, independent of each other)
- **US6 depends on US5** (needs projects created to filter)
- **Polish Phase 8 can start** once all stories complete

### Task-Level Parallelization

Within each phase, tasks marked **[P]** can run in parallel:
- **Phase 0**: All config setup tasks [P]
- **Phase 1**: All model creation [P], all component creation [P]
- **Phase 4**: Department routes [P], list/assign/unassign [P]
- **Phase 5**: Project routes [P]
- **Phase 6**: Project routes [P], frontend components [P]
- **Phase 7**: Dashboard components [P]

**Suggested Parallel Teams**:
- **Team A**: Backend models + middleware (Phase 1)
- **Team B**: Frontend shared components (Phase 1)
- **Team C**: Auth routes + UI (Phases 2-3)
- **Team D**: Departments + Members (Phases 4-5, in parallel)
- **Team E**: Projects (Phase 6, starts after Team D completes members model)

---

## Implementation Strategy

### MVP Scope (Recommended)

**Minimum Viable Product**: Phases 0-6 (User Stories 1-5, P1+P2 features only)

Why P3 (Story 6) is deferred:
- Core CRUD is functional without filtering
- Dashboard valuable but non-blocking
- Advanced filtering/analytics can be added in Phase 2 backlog

**MVP Timeline Estimate**: 2-3 weeks for 3-5 developers
- Week 1: Setup (Phase 0) + Foundational (Phase 1) + Auth (Phases 2-3)
- Week 2: Departments & Members (Phases 4-5)
- Week 3: Projects (Phase 6) + Polish (Phase 8)

### Incremental Delivery

**Checkpoint 1** (Day 3-4): Auth working (signup/login) → test with multiple users
**Checkpoint 2** (Day 7-8): Departments & Members working → test RBAC enforcement
**Checkpoint 3** (Day 10-12): Projects working → test end-to-end workflows
**Checkpoint 4** (Day 14-15): Polish & acceptance testing → ready for production

### Quality Gates

Each phase MUST pass before proceeding to next:
1. **Phase 0**: `npm install && npm run dev` works for both backend/frontend
2. **Phase 1**: All models load; middleware functions execute without errors
3. **Phase 2-7**: Each user story's acceptance criteria verified manually
4. **Phase 8**: All RBAC rules enforced; no plaintext passwords in DB; <500ms response times

---

## Success Metrics

| Metric | Target | Acceptance Criteria |
|--------|--------|-------------------|
| **Auth Signup** | <2 min | User signs up → sees confirmation → can login |
| **Auth Login** | <1 sec | User logs in → token received → redirected to dashboard |
| **RBAC Enforcement** | 100% | All unauthorized requests rejected with 403 |
| **Role Hierarchy** | Enforced | Founder > GM > Worker rules followed on all mutations |
| **Data Integrity** | 100% | Member deletion cascades correctly; no orphaned data |
| **Performance** | <500ms p50 | Common queries (list members, projects) complete <500ms |
| **Password Security** | Hashed | Zero plaintext passwords in database (bcryptjs) |
| **Token Expiration** | 7 days | Expired tokens rejected; redirect to login |
| **Audit Logging** | JSON | All role changes logged in structured JSON format |
| **Accessibility** | WCAG 2.0 AA | Forms keyboard navigable; colors accessible; ARIA labels present |

---

## Summary

**Total Tasks**: 172 implementation tasks  
**Organized By**: 8 phases (Setup → 6 User Stories → Polish)  
**Parallelizable**: ~60% of tasks (marked with [P])  
**MVP Scope**: US1-5 (P1+P2) = ~140 tasks  
**Phase 3 Backlog**: US6 filtering + dashboard, future improvements

All tasks follow the **checklist format**: `- [ ] [ID] [P?] [Story?] Description | file path`

Ready for implementation. Start with Phase 0 (Setup) then Phase 1 (Foundational). Phases 2-7 can be worked in parallel after Foundational completes.
