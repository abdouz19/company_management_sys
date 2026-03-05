# Data Model Design: Core Platform

**Phase**: Phase 1 (Design)  
**Completed**: 2026-02-26  
**Purpose**: Define MongoDB schema design, relationships, indexes, and validation rules

## Entity Relationship Diagram

```
User (many) ← belongs to → Department (1)
User (many) ← assigned to → Project (many)
Department (1) ← contains → User (many)
Project (many) ← contains members → User (many)
```

## Collections & Schemas

### 1. Users Collection

**Purpose**: Authentication, authorization, membership data

```typescript
interface User {
  _id: ObjectId;
  name: string;                    // 1-100 chars
  email: string;                   // Lowercase, unique, RFC 5322
  passwordHash: string;            // bcrypt hash (salted)
  role: 'Founder' | 'General Manager' | 'Worker';
  departmentId?: ObjectId;         // Reference to Department (optional)
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date;
}
```

**Indexes**:
- `{ email: 1 }` (UNIQUE) - Fast login, prevent duplicates
- `{ role: 1 }` - Filter members by role
- `{ departmentId: 1 }` - Query members in department
- `{ createdAt: -1 }` - Sort members by join date

**Validation Rules**:
- `name`: Required, 1-100 characters, alphanumeric + spaces
- `email`: Required, valid RFC 5322 format, must be unique (case-insensitive)
- `passwordHash`: Required, bcrypt hash format (60 characters)
- `role`: Required, must be one of three enum values
- `departmentId`: Optional, must reference valid Department if present

**Constraints**:
- Deletion: If delete User, remove from Projects (cascade), unassign from Department
- Email updates: Must check uniqueness after lowercase normalization
- Role changes: Update lastModified timestamp

### 2. Departments Collection

**Purpose**: Organizational structure, member grouping

```typescript
interface Department {
  _id: ObjectId;
  name: 'Backend' | 'Frontend' | 'Mobile' | 'AI' | 'Business' | 'Engineering' | 'Design';
  createdAt: Date;
}
```

**Indexes**:
- `{ name: 1 }` (UNIQUE) - Query by name

**Validation Rules**:
- `name`: Required, must be one of 7 predefined values (ENUM)

**Constraints**:
- Immutable: Department names are predefined; no create/update/delete operations
- Member assignment: A User can belong to at most 1 Department
- Member removal: If remove User from Department, User.departmentId is set to null (not deleted from system)

**Notes**:
- No memberIds array stored in Department; instead query Users collection with filter `{ departmentId: ObjectId(departmentId) }`
- Reason: Avoids duplicate data and inconsistency if member is deleted

### 3. Projects Collection

**Purpose**: Work units, progress tracking, team organization

```typescript
interface Project {
  _id: ObjectId;
  name: string;                              // 1-100 chars
  description: string;                       // 0-1000 chars
  status: 'planning' | 'active' | 'completed';
  progress: number;                          // 0-100 (integer)
  memberIds: ObjectId[];                     // References to Users
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;                        // Set when status changes to 'completed'
}
```

**Indexes**:
- `{ status: 1 }` - Filter by status
- `{ status: 1, createdAt: -1 }` - Common query: recent projects by status
- `{ memberIds: 1 }` - Find projects assigned to a member
- `{ createdAt: -1 }` - Sort by creation date

**Validation Rules**:
- `name`: Required, 1-100 characters
- `description`: Optional, 0-1000 characters
- `status`: Required, must be one of three enum values
- `progress`: Required, integer 0-100
- `memberIds`: Optional, must contain valid User ObjectIds
- `completedAt`: Auto-set to current timestamp when status becomes 'completed'; auto-clear if status changes away from 'completed'

**Constraints**:
- Deletion: No cascade; if member is deleted, remove from this project's memberIds array
- Progress immutability: Progress can only change via explicit PATCH request (FR-022)
- Status changes: Only Founder/General Manager can update status (enforced in service layer)

**Notes**:
- memberIds is embedded array (not separate collection), because:
  - Typical project has 5-30 members (small lists suitable for embedding)
  - Common query: "get all members of project" (direct array access faster than join)
  - Updates rare (assign member → append ObjectId)

### 4. AccessTokens Collection (Optional Audit)

**Purpose**: Track issued tokens (optional; only needed if logout/revocation required beyond expiration)

```typescript
interface AccessToken {
  _id: ObjectId;
  userId: ObjectId;                 // Reference to User
  token: string;                    // Hashed token (not plaintext!)
  expiresAt: Date;
  revokedAt?: Date;                 // Set when user logs out or password changes
  createdAt: Date;
}
```

**Indexes**:
- `{ userId: 1, expiresAt: 1 }` - Find valid tokens for user
- `{ expiresAt: 1 }` - Periodic cleanup of expired tokens

**Rationale**: Optional collection; if not implemented, tokens are validated only by signature check (stateless). If implemented, enables:
- Explicit logout (revoke token)
- Revoke all tokens on password change
- Audit trail of issued tokens

**For MVP**: Likely not needed; rely on JWT signature validation and expiration

## Relationships & Integrity Rules

### User ← belongs to → Department

- **Cardinality**: Many-to-One (multiple users per department, one department per user)
- **Representation**: User.departmentId = ObjectId | null
- **Integrity**: 
  - When assigning user to department, check department exists
  - When deleting department, unassign all members (set departmentId to null)
  - When listing departments with members, query Users with filter { departmentId: id }

### User ← assigned to → Project

- **Cardinality**: Many-to-Many (multiple users per project, user can be on multiple projects)
- **Representation**: Project.memberIds = ObjectId[] (embedded array)
- **Integrity**:
  - When assigning user to project, append ObjectId to memberIds (check no duplicate)
  - When removing user from project, filter out ObjectId from memberIds
  - When deleting user, remove from all projects (update all { $pull: { memberIds: userId } })

## Data Validation & Normalization

### Email Normalization

**Rule**: All emails stored lowercase; case-insensitive uniqueness

Implementation:
```typescript
// On signup/update
email = email.trim().toLowerCase();
existingUser = await User.findOne({ email });
if (existingUser) throw DuplicateEmailError;
```

### Password Hashing

**Rule**: Never store plaintext; always hash with bcryptjs

Implementation:
```typescript
import bcrypt from 'bcryptjs';

// On signup
const hash = await bcrypt.hash(password, 10); // 10 salt rounds
user.passwordHash = hash;

// On login
const isValid = await bcrypt.compare(password, user.passwordHash);
```

### Input Sanitization

**Rule**: Validate all input; prevent NoSQL injection

Implementation:
- Use Mongoose schema validation (type: String, etc.)
- Use Joi for API request validation
- Never allow raw { $where } or similar operators from user input

### Timestamps

**Rule**: All timestamps in UTC ISO 8601 format

Implementation:
```typescript
createdAt: Date;  // Mongoose auto-converts to ISO string in JSON response
updatedAt: Date;  // Updated via `findByIdAndUpdate(..., { new: true })`
```

## Indexing Strategy

| Collection | Index | Type | Reason |
|-----------|-------|------|--------|
| users | `{ email: 1 }` | UNIQUE | Enforce email uniqueness; login lookup |
| users | `{ role: 1 }` | | Filter by role in member list |
| users | `{ departmentId: 1 }` | | Query members in department |
| users | `{ createdAt: -1 }` | | Sort by join date |
| departments | `{ name: 1 }` | UNIQUE | Predefined dept names; lookup |
| projects | `{ status: 1 }` | | Filter by status (P3 feature) |
| projects | `{ status: 1, createdAt: -1 }` | COMPOUND | Recent active projects |
| projects | `{ memberIds: 1 }` | | Find projects for member |
| projects | `{ createdAt: -1 }` | | Sort by creation |

**Index Creation** (Mongoose):
```typescript
// In User schema
email: { type: String, unique: true, lowercase: true, required: true }
// Automatically creates compound index

// In Project schema
projectSchema.index({ status: 1, createdAt: -1 });
projectSchema.index({ memberIds: 1 });
```

## Constraints & Lifecycle

### User Creation (Signup)

1. Validate name, email, password, optional department
2. Hash password with bcryptjs
3. Check email uniqueness (case-insensitive)
4. Create user with role = 'Worker' (default) or assigned by Founder/GM
5. Return user without passwordHash

### User Deletion (Member Removal)

**Cascade Rules**:
1. Remove user from all projects (update all Project docs: `{ $pull: { memberIds: userId } }`)
2. Unassign from department (set departmentId = null)
3. Delete user document
4. Audit log: { action: 'member_deleted', userId, deletedBy: currentUserId }

### Project Creation

1. Validate name, description, status, initial progress
2. Create with empty memberIds = []
3. Return project

### Project Status Lifecycle

```
'planning' ─[Founder/GM]─> 'active' ─[Founder/GM]─> 'completed'
      ↑                                                    |
      └──────────────[Founder/GM]──────────────────────────┘
```

- `planning` → `completed`: Set completedAt = now
- `completed` → `*`: Clear completedAt
- Only Founder/General Manager can change status (enforced in service layer)

## Notes

- **No soft deletes**: Deleted users/projects are hard-deleted; if audit trail needed, implement separate AuditLog collection (future enhancement)
- **No versioning**: Project progress not versioned; only current value stored (per assumption)
- **Timestamp precision**: Use JavaScript Date (millisecond precision); sufficient for MVP
- **Scaling consideration**: At 100 users × 50 projects × 5 members/project = small dataset; no sharding needed

**Ready for Phase 1 Completion**: API contract design next (contracts/)
