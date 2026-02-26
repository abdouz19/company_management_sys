# Deepminds Constitution

## Core Principles

### I. Separation of Concerns (SOC)

Business logic must be strictly separated from UI components, routing, and data access layers. Frontend components are presentation-only; backend services contain all business rules. Each layer (API routes, service logic, components, utilities) has a single, clear responsibility. This ensures maintainability, allows independent testing, and provides clear lines of accountability for each system piece.

### II. Type Safety (Mandatory Strict TypeScript)

All code uses strict TypeScript with zero tolerance for `any` types except in unavoidable third-party integrations (explicitly documented with `@ts-expect-error` comments). Interfaces must be defined for all data crossing layer boundaries: API responses, component props, database models, and inter-service communication. Type errors must be resolved before code review. This prevents runtime errors and provides IDE-powered developer experience with accurate autocomplete.

### III. Role-Based Access Control (RBAC)

Every action in the system is governed by role-based permissions: **Founder** (full system access), **General Manager** (advanced CRUD, manage members & projects, cannot delete founder), **Worker** (view only assigned projects and resources). Access rules are enforced on both frontend (UI visibility/disabling) and backend (API authorization via Bearer tokens). No member can exceed their role's permissions regardless of frontend state. All role checks are server-side validated on every request.

### IV. Feature-Based Architecture

Frontend code is organized by feature, not by type. No generic `components/`, `utils/`, `hooks/` directories at root; instead, each feature folder (e.g., `features/departments/`, `features/projects/`) contains related components, hooks, utilities, and types. Backend routes group related CRUD operations by resource (departments, projects, members). This improves code discoverability, reduces cross-feature imports, and makes features discoverable by new developers.

### V. Design & UX Integrity

All UI must be visually appealing, intuitive, and professional. Responsive design is non-negotiable (mobile-first approach). Dark and light mode support required for all features. Component design must follow accessibility best practices (WCAG 2.0 AA minimum): proper contrast ratios, keyboard navigation, semantic HTML, and ARIA labels where needed. Visual consistency across the platform enforced through a shared component library. Every UI change requires design review.

## Tech Stack & Architecture

**Backend**: Node.js with Express, TypeScript strict mode, MongoDB with schema validation (Mongoose).
**Frontend**: React 18+, Vite for build tooling, TypeScript strict mode, component-based architecture.
**Authentication**: Bearer tokens only (JWT via Authorization header). No session-based auth.
**API Contract**: REST API exclusively (no GraphQL). All responses return JSON with consistent error format: `{ error: string, code?: string, details?: unknown }`.
**Database**: MongoDB collections for departments, projects, members, with indexes on frequently queried fields. No denormalization without explicit performance justification.
**Build & Deployment**: Vite for frontend with environment variables prefixed `VITE_` (no sensitive data exposed client-side). Backend uses environment variables for config (DATABASE_URL, JWT_SECRET, NODE_ENV, PORT).

## Development Workflow

All feature development follows: **Design & Spec** → **Backend API Contract** → **Backend Implementation** → **Frontend Integration** → **Code Review** → **Main Branch Merge**.

Code review is mandatory: two approvals required for main branch (at minimum one from a General Manager role or higher). Breaking changes require explicit changelog entry and impact document. Direct commits to main are forbidden.

Version bumping follows semantic versioning: MAJOR for breaking API changes or role permission modifications, MINOR for new features, PATCH for bug fixes. Bump version in `package.json` and commit with message: `bump: X.Y.Z` before merge.

No automated testing, unit tests, or test frameworks are required. Manual verification of features is sufficient. Focus development effort on feature delivery and code quality.

## Governance

This Constitution is the source of truth for project governance. All PRs, design decisions, and architectural choices must comply with the five Core Principles and Tech Stack requirements. No workarounds or exceptions are permitted; if a principle conflicts with requirements, amend the Constitution with full rationale and impact assessment, not the code.

Amendments require: (1) Document rationale and impact; (2) Update `.specify/templates/<related>` files if applicable; (3) Update README.md and docs/ if user-facing; (4) Commit with message: `docs: amend constitution to vX.Y.Z ([summary of change])`.

All PRs must include a brief "Constitution Review" section verifying compliance with SOC, Type Safety, RBAC, Feature-Based Arch, and UX/Design principles.

**Version**: 1.0.0 | **Ratified**: 2026-02-26 | **Last Amended**: 2026-02-26
