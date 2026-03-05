# REST API Contracts: Authentication

**Phase**: Phase 1 (Design)  
**Purpose**: Define authentication API endpoints, request/response schemas, error codes

## Authentication Overview

- **Protocol**: REST over HTTP/HTTPS
- **Authorization**: Bearer tokens (JWT) in `Authorization: Bearer <token>` header
- **Token Format**: JWT with HS256 signature, 7-day expiration
- **Response Format**: `{ error?: string, code?: string, requestId: string, timestamp: string, data?: T, details?: ValidationError[] }`

## Endpoints

### POST /auth/signup

**Purpose**: Register new user (creates account with default Worker role; role assignment by Founder/GM handled separately)

**Request**:
```typescript
POST /auth/signup
Content-Type: application/json

{
  name: string,                    // Required, 1-100 chars
  email: string,                   // Required, RFC 5322, lowercase
  password: string,                // Required, min 8 chars, 1 uppercase, 1 number
  department?: 'Backend' | 'Frontend' | 'Mobile' | 'AI' | 'Business' | 'Engineering' | 'Design'
}
```

**Success Response** (201 Created):
```json
{
  "requestId": "uuid-1234",
  "timestamp": "2026-02-26T10:30:45.123Z",
  "data": {
    "userId": "user123",
    "name": "John Doe",
    "email": "john@deepminds.com",
    "role": "Worker",
    "departmentId": null,
    "createdAt": "2026-02-26T10:30:45.123Z"
  }
}
```

**Error Responses**:

- **400 Bad Request** (Validation failed):
```json
{
  "requestId": "uuid-1234",
  "timestamp": "2026-02-26T10:30:45.123Z",
  "error": "Validation failed",
  "code": "VALIDATION_ERROR",
  "details": [
    { "field": "email", "message": "Invalid email format" },
    { "field": "password", "message": "Password must contain at least 1 uppercase letter" }
  ]
}
```

- **409 Conflict** (Email already registered):
```json
{
  "requestId": "uuid-1234",
  "timestamp": "2026-02-26T10:30:45.123Z",
  "error": "Email already registered",
  "code": "EMAIL_DUPLICATE",
  "details": [{ "field": "email", "message": "This email is already in use" }]
}
```

**Status Codes**: 201 Created, 400 Bad Request, 409 Conflict

---

### POST /auth/login

**Purpose**: Authenticate user with email/password; issue Bearer token

**Request**:
```typescript
POST /auth/login
Content-Type: application/json

{
  email: string,       // Required, lowercase
  password: string     // Required
}
```

**Success Response** (200 OK):
```json
{
  "requestId": "uuid-5678",
  "timestamp": "2026-02-26T10:35:50.456Z",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 604800,
    "user": {
      "userId": "user123",
      "name": "John Doe",
      "email": "john@deepminds.com",
      "role": "Founder",
      "departmentId": null
    }
  }
}
```

**Error Responses**:

- **401 Unauthorized** (Invalid credentials):
```json
{
  "requestId": "uuid-5678",
  "timestamp": "2026-02-26T10:35:50.456Z",
  "error": "Invalid credentials",
  "code": "AUTH_INVALID_CREDENTIALS"
}
```

Note: Do NOT distinguish which field failed (security best practice)

- **400 Bad Request** (Missing fields):
```json
{
  "requestId": "uuid-5678",
  "timestamp": "2026-02-26T10:35:50.456Z",
  "error": "Validation failed",
  "code": "VALIDATION_ERROR",
  "details": [{ "field": "email", "message": "Email is required" }]
}
```

**Status Codes**: 200 OK, 400 Bad Request, 401 Unauthorized

---

### POST /auth/logout

**Purpose**: Revoke token (optional; if AccessTokens collection enabled for logout support)

**Request**:
```typescript
POST /auth/logout
Authorization: Bearer <token>
```

**Success Response** (200 OK):
```json
{
  "requestId": "uuid-9012",
  "timestamp": "2026-02-26T10:40:00.789Z",
  "data": { "message": "Logged out successfully" }
}
```

**Error Responses**:

- **401 Unauthorized** (Invalid/expired token):
```json
{
  "requestId": "uuid-9012",
  "timestamp": "2026-02-26T10:40:00.789Z",
  "error": "Unauthorized",
  "code": "AUTH_INVALID_TOKEN"
}
```

**Status Codes**: 200 OK, 401 Unauthorized

---

## Token Structure

**JWT Payload** (example):
```json
{
  "userId": "user123",
  "role": "Founder",
  "departmentId": "dept456",
  "iat": 1708936200,
  "exp": 1709541000
}
```

**Token Lifecycle**:
1. Issued on login: `exp = now + 7 days`
2. Validated on every API request: Check signature, verify not expired
3. Expired: Return 401 Unauthorized; frontend redirects to login
4. Revoked (optional): Mark in AccessTokens collection; check on validation

---

## Authentication Middleware

**Header Format**:
```
Authorization: Bearer <token>
```

**Validation Logic**:
1. Extract token from header (trim, remove "Bearer " prefix)
2. Verify JWT signature with `JWT_SECRET`
3. Check expiration: `exp > now`
4. Attach user object to Express Request: `req.user = { userId, role, departmentId, ...payload }`
5. Continue to route handler

**On Validation Failure**:
```json
{
  "requestId": "uuid-xxxx",
  "timestamp": "2026-02-26T10:45:00.000Z",
  "error": "Unauthorized",
  "code": "AUTH_INVALID_TOKEN"
}
```

Return **401 Unauthorized** (do not return 403 Forbidden for authentication failures)

---

## Error Codes Reference

| Code | HTTP Status | Meaning |
|------|-------------|---------|
| `VALIDATION_ERROR` | 400 | Input validation failed; check `details` array |
| `EMAIL_DUPLICATE` | 409 | Email already registered |
| `AUTH_INVALID_CREDENTIALS` | 401 | Email or password incorrect |
| `AUTH_INVALID_TOKEN` | 401 | Token missing, invalid, or expired |
| `AUTH_EXPIRED_TOKEN` | 401 | Token expired; user must re-login |

---

## Implementation Notes

- **Password hashing**: Use bcryptjs (10 salt rounds); never store plaintext
- **Email case-insensitivity**: Normalize to lowercase; store lowercase; search lowercase
- **Security**: Don't reveal which field (email/password) failed in login error
- **Rate limiting** (future): Consider limiting login attempts to prevent brute-force
- **HTTPS requirement** (production): Always use HTTPS in production; send Secure cookie flag if using cookies
