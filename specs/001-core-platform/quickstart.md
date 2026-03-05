# Quickstart Guide: Core Platform Development

**Phase**: Phase 1 (Design)  
**Updated**: 2026-02-26  
**Purpose**: Help developers set up, understand project structure, and implement features efficiently

## Environment Setup

### Prerequisites

- Node.js 18+ (LTS)
- npm 9+
- MongoDB 5.0+ (local or Atlas)
- Git
- VS Code (recommended) with TypeScript support

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with:
DATABASE_URL=mongodb://localhost:27017/deepminds
JWT_SECRET=your-secret-key-min-32-chars-for-production
NODE_ENV=development
PORT=3000

# Start development server
npm run dev

# Server runs on http://localhost:3000
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
echo "VITE_API_BASE_URL=http://localhost:3000" > .env.local

# Start development server
npm run dev

# Open http://localhost:5173 in browser
```

## Project Structure Implementation Order

**Phase 2 (Tasks)** breaks down work by user story, but key structural understanding:

### Backend Layers

1. **Models** (`src/models/`): Mongoose schemas
   - Define User, Department, Project, AccessToken schemas
   - Add indexes per data-model.md
   - Example: `User.ts` with email uniqueness, password hashing

2. **Services** (`src/services/`): Business logic
   - AuthService: signup, login, token validation
   - MemberService: CRUD, role checks, cascading deletes
   - DepartmentService: list, assign members
   - ProjectService: CRUD, member assignment, progress updates
   - All role-based access control checks here

3. **Middleware** (`src/middleware/`): Cross-cutting concerns
   - auth.ts: Validates Bearer token; attaches `req.user`
   - errorHandler.ts: Catch all errors; return standard format with requestId

4. **Routes** (`src/api/routes/`): REST endpoints
   - Route definitions only; delegate to services
   - Example: `POST /auth/login` → AuthService.login()

### Frontend Layers

1. **Shared Components** (`src/shared/components/`): Reusable UI
   - Button, Modal, Table, Form, ProgressBar, LoadingSpinner
   - Styled with Tailwind CSS
   - All accept role-based props (disabled if insufficient permission)

2. **Features** (`src/features/`): Feature-specific pages & components
   - Each feature is self-contained
   - Example: `features/auth/` has LoginPage, SignupPage, useAuth hook, AuthService
   - No cross-feature imports (except shared components)

3. **Services** (per feature): API communication
   - Example: `features/members/services/MemberService.ts`
   - Methods: list(), add(), update(), delete()
   - Wraps axios calls; typed responses

4. **Types** (per feature): TypeScript interfaces
   - Example: `features/members/types/Member.ts`
   - Interfaces: Member, MemberListParams, MemberCreateRequest, etc.

## Key Implementation Principles

### 1. Type Safety (Principle II)

Every data boundary must be typed:

```typescript
// Backend: API response type
interface ApiResponse<T> {
  requestId: string;
  timestamp: string;
  error?: string;
  code?: string;
  data?: T;
  details?: Array<{ field?: string; message: string }>;
}

// Frontend: Use response type
const response: ApiResponse<User> = await axios.get('/members/user1');
```

**Rule**: No `any` types. Explicitly type all API responses, component props, hook returns.

### 2. Separation of Concerns (Principle I)

**Backend**:
- Routes: Only HTTP handling (parse request, call service, send response)
- Services: Business logic (validation, role checks, database operations)
- Models: Schema definition (Mongoose)

**Frontend**:
- Pages: Render full screen; orchestrate components
- Components: Render UI; no API calls (props-driven)
- Services: API communication; no UI rendering
- Hooks: State/logic reuse; no direct API calls (except custom fetch hooks)

Example BAD (UI calling API directly):
```typescript
// ❌ DON'T DO THIS
function MemberList() {
  const [members, setMembers] = useState([]);
  useEffect(() => {
    axios.get('/members').then(res => setMembers(res.data));
  }, []);
  return <ul>{members.map(m => <li>{m.name}</li>)}</ul>;
}
```

Example GOOD (Service → Hook → Component):
```typescript
// ✅ DO THIS
// 1. Service (API communication)
class MemberService {
  static async list(): Promise<Member[]> {
    const res = await axios.get('/members');
    return res.data.data.members;
  }
}

// 2. Hook (state management)
function useMembers() {
  const [members, setMembers] = useState<Member[]>([]);
  useEffect(() => {
    MemberService.list().then(setMembers);
  }, []);
  return members;
}

// 3. Component (UI rendering only)
function MemberList() {
  const members = useMembers();
  return <ul>{members.map(m => <li>{m.name}</li>)}</ul>;
}
```

### 3. Feature-Based Architecture (Principle IV)

NO root-level `components/`, `hooks/`, `services/` directories.

Structure: Each feature self-contained.

```
features/members/
├── pages/
│   ├── MembersPage.tsx       # "List all members" screen
│   └── MemberDetailPage.tsx  # "View member details" screen
├── components/
│   ├── MemberList.tsx        # Reusable member list table
│   ├── MemberForm.tsx        # Reusable member add/edit form
│   └── MemberAvatar.tsx      # Small member avatar component
├── hooks/
│   └── useMembers.ts         # Custom hook: fetch members, manage list state
├── services/
│   └── MemberService.ts      # API client methods
└── types/
    └── Member.ts             # TypeScript interfaces
```

### 4. RBAC Enforcement (Principle III)

**Backend** (definitive):
```typescript
// In MemberService.delete(userId, currentUser)
if (currentUser.role === 'Worker') {
  throw new ForbiddenError('Workers cannot delete members');
}
if (memberToDelete.role === 'Founder' && currentUser.role !== 'Founder') {
  throw new ForbiddenError('Only Founders can delete Founders');
}
```

**Frontend** (UX only, not security):
```typescript
// In MemberList component
{currentUser.role !== 'Worker' && (
  <button onClick={() => deleteMember(member.id)}>Delete</button>
)}
```

**Rule**: Frontend hides/disables UI; backend always enforces rules on every request.

### 5. Design & UX (Principle V)

**Tailwind CSS Utilities**:
```tsx
// Good: Responsive, accessible
<button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg focus:ring-2 focus:ring-blue-500 disabled:opacity-50">
  Save
</button>

// Dark mode support
<div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
  Content
</div>

// Keyboard accessible
<input 
  className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
  aria-label="Email Address"
/>
```

## Common Development Tasks

### Adding a New API Endpoint

1. **Define Data Model** (if new entity):
   - Mongoose schema in `backend/src/models/`
   - Indexes per data-model.md

2. **Implement Service Logic**:
   - `backend/src/services/FeatureService.ts` method
   - Include role checks + validation

3. **Add Route**:
   - `backend/src/api/routes/feature.ts` endpoint
   - Delegate to service; return standard response

4. **Define Response Type**:
   - `frontend/src/features/feature/types/Feature.ts`

5. **Create API Service**:
   - `frontend/src/features/feature/services/FeatureService.ts`

6. **Create Custom Hook**:
   - `frontend/src/features/feature/hooks/useFeature.ts` (if needed)

7. **Implement Component**:
   - `frontend/src/features/feature/components/FeatureComponent.tsx`
   - Use custom hook for data; render with Tailwind

### Common Pattern: Member CRUD

**Example**: Implement DELETE /members/:userId

1. **Backend**:
   ```typescript
   // MemberService.delete(memberId, currentUser)
   // 1. Check role (cannot delete if Worker)
   // 2. Check Founder rule (cannot delete if last Founder)
   // 3. Remove from all projects (cascade)
   // 4. Delete user
   // 5. Log audit event
   ```

2. **Route**:
   ```typescript
   router.delete('/:memberId', authMiddleware, async (req, res) => {
     const result = await MemberService.delete(req.params.memberId, req.user);
     res.json({ data: result, requestId: generateId() });
   });
   ```

3. **Frontend Service**:
   ```typescript
   class MemberService {
     static async delete(memberId: string): Promise<void> {
       await axios.delete(`/members/${memberId}`);
     }
   }
   ```

4. **Hook**:
   ```typescript
   function useMembers() {
     const [members, setMembers] = useState<Member[]>([]);
     const deleteMember = (id: string) => {
       MemberService.delete(id);
       setMembers(m => m.filter(x => x.id !== id));
     };
     return { members, deleteMember };
   }
   ```

5. **Component**:
   ```typescript
   function MemberList() {
     const { members, deleteMember } = useMembers();
     return (
       <table>
         {members.map(m => (
           <tr key={m.id}>
             <td>{m.name}</td>
             <td>
               {currentUser.role !== 'Worker' && (
                 <button onClick={() => deleteMember(m.id)} disabled={m.role === 'Founder'}>
                   Delete
                 </button>
               )}
             </td>
           </tr>
         ))}
       </table>
     );
   }
   ```

## Debugging Tips

### Backend
- Check logs: `npm run dev` outputs structured JSON logs to console
- Test endpoints: Use Postman, curl, or VS Code REST Client
- Enable stack traces: Set `NODE_ENV=development`
- MongoDB: Use Compass GUI or `mongosh` CLI to inspect collections

### Frontend
- React DevTools: Browser extension for component inspection
- Network tab: Check API requests/responses in Network tab
- Console: TypeScript errors caught at compile time
- Dark mode toggle: Test both light/dark modes (`dark:` Tailwind utilities)

## Continuous Integration Notes

- **Linting**: Run `npm run lint` before committing (ESLint + Prettier)
- **Type checking**: `tsc --noEmit` catches type errors
- **Build**: `npm run build` ensures no build-time errors
- **No tests**: Per constitution; focus on manual verification

## Production Checklist

Before deploying:
- ✅ JWT_SECRET is cryptographically random (min 32 chars)
- ✅ DATABASE_URL points to production MongoDB (e.g., Atlas)
- ✅ NODE_ENV=production
- ✅ API_BASE_URL points to production backend (no localhost)
- ✅ HTTPS enforced (redirect http → https)
- ✅ CORS origins updated to production domain
- ✅ Error logging configured (consider Sentry or similar)
- ✅ Database backups enabled (MongoDB Atlas daily snapshots)

## Summary

Start with **Phase 2 (Tasks)** breakdown:
1. Implement authentication (login/signup routes + frontend forms) first (P1)
2. Add department/member CRUD (P2)
3. Add project management (P2)
4. Implement filtering & dashboard (P3)

Each feature follows the same pattern:
1. Define data model
2. Implement service (business logic + role checks)
3. Add route (HTTP handler)
4. Create frontend type
5. Create API service
6. Build components (using hooks + Tailwind)

**Questions?** Check:
- spec.md for requirements
- data-model.md for schema design
- api-endpoints.md for API contracts
- Constitution for architectural principles
