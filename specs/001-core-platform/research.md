# Research: Core Platform - Auth & Management System

**Phase**: Phase 0 (Research)  
**Completed**: 2026-02-26  
**Purpose**: Document research findings on technical decisions for authentication, data modeling, and UI framework selection

## JWT Strategy for Bearer Token Authentication

**Decision**: Use `jsonwebtoken` library with HS256 algorithm, 7-day expiration

**Rationale**: 
- HS256 (HMAC with SHA256) is simpler than RS256 for single-service architecture; no need for asymmetric key management
- 7-day expiration balances security (auto-logout) with user convenience (no frequent re-login)
- Stateless tokens eliminate session storage; scales better for multiple server instances

**Alternatives Considered**:
- **RS256 (asymmetric)**: Rejected - adds complexity without benefit for single-server MVP; would require public key distribution
- **Short expiration (1 hour) + refresh tokens**: Rejected - adds endpoint complexity; 7-day simpler for MVP scale
- **Session cookies**: Rejected - violates Constitution Principle III (Bearer tokens required); adds shared state

**Implementation**:
- Payload: `{ userId: string, role: Role, departmentId?: string, iat: timestamp, exp: timestamp }`
- Signature: HMAC-SHA256 with `JWT_SECRET` environment variable
- Validation: Middleware decodes & verifies signature; checks expiration; attaches `user` object to Express Request
- Refresh: No refresh tokens; expired token redirects to login

## MongoDB Schema Design with Mongoose

**Decision**: Document-based schema with references (not embedded documents) for relationships

**Rationale**:
- Departments & Projects are shared resources (many-to-many relationships with Members); embedding would duplicate data
- References allow efficient filtering (e.g., "get all members in department") without data duplication
- Mongoose indexes support fast lookups on Email (unique), Role, Department

**Collections**:
- **users**: Name, Email (unique, lowercase), PasswordHash, Role, DepartmentId (ref), ProjectIds (array of refs), CreatedAt, LastLogin
- **departments**: Name (immutable, predefined), MemberIds (array of user refs), CreatedAt
- **projects**: Name, Description, Status, Progress, MemberIds (array of user refs), CreatedAt, UpdatedAt, CompletedAt
- **accessTokens** (optional): UserId (ref), Token (hash), ExpiresAt, RevokedAt (for logout support)

**Alternatives Considered**:
- **Fully embedded**: Rejected - updating member role would require updating all project references; data consistency issues
- **Denormalized with change events**: Rejected - adds Event Sourcing complexity; MVP doesn't need audit trail at this scale
- **Separate join tables**: Rejected - MongoDB doesn't have true joins; references sufficient

## React + Vite + Tailwind Stack

**Decision**: React 18 (functional components + hooks) with Vite for bundling, Tailwind CSS for styling

**Rationale**:
- React 18: Mature ecosystem, SSR not needed (SPA), hooks simplify state management
- Vite: Fast HMR (hot module reload), minimal configuration, smaller bundle than CRA
- Tailwind: Utility-first CSS reduces custom styling; dark mode support built-in; responsive design intuitive

**Key Libraries**:
- `react-router-dom`: Client-side routing (separate pages per feature)
- `axios`: HTTP client with request/response interceptors (auth header injection)
- `zustand` or `useContext`: State management (logged-in user, current page)

**Alternatives Considered**:
- **Vue.js**: Rejected - React more familiar; ecosystem larger
- **Next.js**: Rejected - SPA without SSR doesn't need Next; Vite simpler
- **CSS-in-JS (Styled Components)**: Rejected - Tailwind utility classes faster to write and maintain
- **UI Library (Material-UI, Ant Design)**: Rejected - Tailwind + custom components better aligns with "appealing design" requirement

## Express Middleware Stack for RBAC

**Decision**: Custom middleware chain: auth → roleCheck → errorHandler

**Rationale**:
- Auth middleware: Validates Bearer token; attaches user to Request
- Optional role middleware: Routes can specify required roles; automatically returns 403 Forbidden
- Error handler: Catches all errors; returns consistent `{ error, code, requestId, timestamp, details }` format

**Alternatives Considered**:
- **Passport.js**: Rejected - adds abstraction for simple JWT use case; requires session setup (not needed)
- **Third-party authorization (Auth0)**: Rejected - increases dependencies; MVP doesn't need external auth service

## Password Hashing Strategy

**Decision**: `bcryptjs` with salt rounds 10 (default)

**Rationale**:
- bcryptjs: Pure JavaScript implementation (works Node.js); intentionally slow (defeats brute force)
- Salt rounds 10: ~100-200ms per hash; acceptable for signup/password change low-frequency operations

**Alternatives Considered**:
- **argon2**: Rejected - `bcryptjs` sufficient; argon2 adds native dependency complexity
- **native Node `crypto`**: Rejected - bcrypt specifically designed for password hashing

## Data Validation Strategy

**Decision**: Joi Schema validation on API routes; client-side HTML5 validation + custom React form validation

**Rationale**:
- Backend: Complete validation before database operation; prevents invalid state
- Frontend: Real-time feedback (red error borders, helper text); improves UX
- Backend-driven: Backend validation definitive; frontend validation UX only

**Validation Rules**:
- Email: RFC 5322 format; lowercase lowercase; unique check in database
- Password: Minimum 8 chars, 1 uppercase, 1 number (FR-003)
- Name: 1-100 characters; no special characters
- Project Progress: Integer 0-100
- Status: ENUM [planning, active, completed]

## Audit Logging Format

**Decision**: Structured JSON logs with timestamp, userId, action, roleOld, roleNew, details to stdout (can be piped to file/service)

**Rationale**:
- JSON format: Parseable by log aggregation services; structure preserves semantics
- Stdout: Flexible (Docker logs, redirected to files, piped to services like CloudWatch)
- Minimal fields: Only what's necessary (avoids log bloat) per FR-028

**Example Log Entry**:
```json
{
  "timestamp": "2026-02-26T10:30:45.123Z",
  "userId": "user123",
  "action": "role_changed",
  "roleOld": "Worker",
  "roleNew": "General Manager",
  "updatedBy": "founder1",
  "details": { "memberId": "user123" }
}
```

## Error Response Format

**Decision**: Implement FR-029 with rich error format including request ID, timestamp, field-level validation errors

**Format**:
```typescript
{
  error: string,           // "Invalid credentials" or "Validation failed"
  code: string,            // "AUTH_INVALID_CREDENTIALS" or "VALIDATION_ERROR"
  requestId: string,       // UUID generated per request
  timestamp: string,       // ISO 8601
  details?: Array<{        // Optional field-level errors for validation
    field?: string,        // "email", "password"
    message: string        // "Email already registered"
  }>
}
```

**Rationale**: Request ID enables frontend<→backend correlation for debugging; field-level details allow form validation UI

## Accessibility (WCAG 2.0 AA) Strategy

**Decision**: Semantic HTML + ARIA labels + Tailwind color contrast + keyboard navigation

**Specific Actions**:
- Use `<button type="button">`, `<form>`, `<label htmlFor>` semantic elements
- Add `aria-label` to icon-only buttons; `aria-live="polite"` to toast notifications
- Tailwind color palette ensures ≥4.5:1 contrast by default
- All form inputs keyboard accessible (Tab order, Enter to submit, Escape to close modals)
- Focus indicators on interactive elements (Tailwind focus ring utilities)

**Testing**: Manual testing with keyboard-only navigation; Chrome DevTools Lighthouse accessibility audit

## Conclusion

All research findings align with Constitution requirements:
- ✅ Principle I (SOC): Service layer centralizes business logic; middleware separates concerns
- ✅ Principle II (Type Safety): TypeScript strict mode throughout; Joi schemas validate API contracts
- ✅ Principle III (RBAC): Bearer token middleware enforces auth; service methods check roles
- ✅ Principle IV (Feature-Based): React features organized by domain; Express routes by resource
- ✅ Principle V (Design & UX): Tailwind provides responsive, accessible, consistent UI

**Ready to proceed with Phase 1 (Design)**: Define API contracts, MongoDB schemas, developer quickstart
