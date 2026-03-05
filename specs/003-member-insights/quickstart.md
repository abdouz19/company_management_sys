# Quickstart & Manual Test Scenarios: Member Insights & Venture Lead

**Feature**: 003-member-insights
**Date**: 2026-03-05

## Prerequisites

```bash
# Backend running on :3000, frontend on :5173
cd backend && npm run dev
cd frontend && npm run dev

# Reset demo data (if needed)
cd backend && npm run seed:demo
```

**Demo accounts**:
- GM: `gm@company.com` / `Password123`
- Founder: `founder@company.com` / `Password123`
- Worker: `worker@company.com` / `Password123`

---

## US1 — Venture Lead Assignment

### Scenario 1a: Assign a Venture Lead (happy path)

1. Log in as **GM**
2. Navigate to **Projects** → click any project → opens `/projects/:id`
3. See the full member list with names, roles, and departments
4. Click **"Assign Venture Lead"** next to any member
5. ✅ That member shows a **"Venture Lead"** badge; no one else does
6. Refresh the page — badge persists

### Scenario 1b: Change Venture Lead

1. While on project detail page as GM (VL already assigned)
2. Click **"Assign as Venture Lead"** on a different member
3. ✅ Previous member loses badge; new member gains it

### Scenario 1c: Remove Venture Lead

1. GM on project detail with VL assigned
2. Click **"Remove Venture Lead"** (on the current VL row)
3. ✅ Badge disappears from all members; page shows no VL

### Scenario 1d: Worker read-only

1. Log in as **Worker**
2. Navigate to `/projects/:id` (a project they belong to)
3. ✅ See member list with VL badge if one is assigned
4. ✅ No assign/remove controls visible

### Scenario 1e: Empty project

1. GM views a project with 0 members
2. ✅ Shows "No members" empty state message; VL assignment controls not rendered

---

## US2 — GM Member Insights

### Scenario 2a: View all member rankings

1. Log in as **GM**
2. Click **"Insights"** in the sidebar (visible only to GMs)
3. ✅ Ranked list loads with all members, sorted by tasks completed (most → least)
4. Each row shows: rank #, name, department, role, VL badge (if applicable), tasks done, in progress, completion rate %

### Scenario 2b: Filter by project

1. On Insights page, select a project from the filter dropdown
2. ✅ Only members of that project appear; task counts scoped to that project

### Scenario 2c: Filter by department

1. On Insights page, select a department from the filter dropdown
2. ✅ Only members of that department appear

### Scenario 2d: All-zero state

1. New demo environment with no completed tasks
2. GM visits Insights
3. ✅ All members visible, all show 0 completed, 0%, ranked alphabetically (all tied)
4. ✅ No crash or empty screen

### Scenario 2e: Non-GM access blocked

```bash
curl -H "Authorization: Bearer <worker-token>" http://localhost:3000/api/insights/members
# Expected: 403 Forbidden
```

---

## US3 — Founder MVP Progress

### Scenario 3a: View MVP Progress section

1. Log in as **Founder**
2. Dashboard loads → scroll below active sprint breakdown
3. ✅ "MVP Progress" section appears with one row per department
4. Each row: department name, tasks done / total, percentage, progress bar

### Scenario 3b: 100% complete department

1. Ensure a department has all tasks = Done (across any sprint)
2. Founder views dashboard
3. ✅ That department shows 100% with a "Complete" visual indicator (e.g. green badge)

### Scenario 3c: Department with no tasks

1. A department has no tasks in any sprint
2. ✅ Shows "0 / 0 tasks — Not started" (or similar) without crashing

### Scenario 3d: Task status change reflects on reload

1. GM marks a task as Done on the Sprint Board
2. Founder refreshes their dashboard
3. ✅ The relevant department's done count increments

### Scenario 3e: Founder with no project

1. A Founder account with `ownedProjectId = null`
2. Dashboard shows existing "No project assigned" empty state
3. ✅ MVP Progress section is hidden (or shows same empty state) — no crash

---

## API Smoke Tests

```bash
# Get GM token first
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"gm@company.com","password":"Password123"}' \
  | jq -r '.data.token')

# Get project list
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/projects | jq '.data[0].id'
PROJECT_ID=<id from above>

# Get project detail
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/projects/$PROJECT_ID/detail | jq .

# Assign venture lead (use a member's userId from the detail response)
MEMBER_ID=<userId from members array>
curl -X PATCH http://localhost:3000/api/projects/$PROJECT_ID/venture-lead \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"ventureleadId\": \"$MEMBER_ID\"}" | jq .

# Get insights
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/insights/members | jq .

# Filter insights by project
curl -H "Authorization: Bearer $TOKEN" \
  "http://localhost:3000/api/insights/members?projectId=$PROJECT_ID" | jq .

# Founder MVP Progress
FOUNDER_TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"founder@company.com","password":"Password123"}' \
  | jq -r '.data.token')

curl -H "Authorization: Bearer $FOUNDER_TOKEN" \
  http://localhost:3000/api/dashboard/mvp-progress | jq .
```
