# Quickstart: Founder Project Dashboard

**Feature**: 002-founder-dashboard
**Date**: 2026-03-04

Manual verification scenarios to confirm the feature works end-to-end after implementation.

---

## Prerequisites

The demo seed must have been run (`npm run seed:demo` from `backend/`). This creates:
- `founder@company.com` (password: `Password123`) — the Founder account
- `alice@company.com`, `bob@company.com`, `charlie@company.com`, `diana@company.com` — Worker accounts
- Projects: "Platform Redesign", "Mobile App v2", "Marketing Dashboard"
- Active sprints with tasks across departments

**Before testing**: Ensure the Founder user has `ownedProjectId` set. The updated seed script should set this. If not, patch it via the API:
```
PATCH /api/members/:founderId
Body: { "ownedProjectId": "<Platform Redesign project ID>" }
Authorization: Bearer <founder token>
```

---

## Scenario 1 — Founder Dashboard: Department Breakdown (US1, P1)

**Setup**: Founder has `ownedProjectId` pointing to "Platform Redesign" with an active sprint containing tasks across Frontend, Backend, Design, and AI departments.

**Steps**:
1. Log in as `founder@company.com`
2. Navigate to `/dashboard`
3. Observe the Department Progress section

**Expected**:
- One card per department with tasks
- Each card shows: department name, task counts (To-do / In Progress / In Review / Done), and % complete
- Departments match what the seed created (Frontend: 2 tasks, Backend: 2 tasks, Design: 1 task, AI: 1 task)
- Completion % matches the task statuses in the seed data

**Edge case**: Navigate to `/dashboard` as `alice@company.com` (Worker) — should NOT see the Founder dashboard (redirected or shown a different view).

---

## Scenario 2 — Founder Dashboard: Sprint Stats & Comparison (US2, P2)

**Setup**: Same as Scenario 1 (active Sprint 2, closed Sprint 1).

**Steps**:
1. Log in as `founder@company.com`
2. Navigate to `/dashboard`
3. Observe the Sprint Stats panel

**Expected**:
- Sprint name "Sprint 2", start/end dates, and days remaining shown
- Total tasks = 6, done tasks = 1, overall completion = ~17%
- Comparison shows "Sprint 1: 100% done" (Sprint 1 had 2 tasks both Done)
- Format roughly: "Last sprint (Sprint 1): 100% — Current (Sprint 2): 17%"

**Edge case**: With no previous closed sprint (new project, first sprint):
- Sprint stats panel still loads
- Comparison section shows "No previous sprint to compare"

---

## Scenario 3 — No Active Sprint (US1/US2 edge case)

**Setup**: Close the active sprint (or use a project with only closed sprints).

**Steps**:
1. Log in as `founder@company.com`
2. Navigate to `/dashboard`

**Expected**:
- Dashboard shows "No active sprint" empty state message
- Most recently closed sprint's summary IS shown as context (name, date, completion %)
- Department breakdown is absent (no active tasks to show)

---

## Scenario 4 — Add Resource from Sprint Board (US3, P3)

**Setup**: Logged in as any project member (Alice, Bob, Charlie, Diana, or the Founder).

**Steps**:
1. Log in as `alice@company.com`
2. Navigate to `/projects` → click "Sprint Board" for "Platform Redesign"
3. Find the "Add Resource" button in the Sprint Board header/sidebar
4. Click "Add Resource"
5. Enter label: `"Frontend Figma File"`, URL: `"https://figma.com/file/abc123"`
6. Submit

**Expected**:
- Resource appears immediately in the Sprint Board resources panel
- Type icon shown as Figma icon/badge
- Resource is also visible on the Founder's dashboard resources panel

---

## Scenario 5 — Resource Type Auto-Detection (US3)

**Steps**: Add 5 resources with these URLs and verify detected type:

| URL | Expected Type |
|-----|---------------|
| `https://gitlab.com/company/backend` | `gitlab` |
| `https://figma.com/file/xyz` | `figma` |
| `https://notion.so/page/abc` | `notion` |
| `https://docs.google.com/document/d/123` | `doc` |
| `https://example.com/spec.pdf` | `pdf` |
| `https://trello.com/board/xyz` | `other` |

---

## Scenario 6 — Resource Deletion (US3)

**Steps**:
1. Alice posts a resource (as above)
2. Alice navigates to Sprint Board — her resource appears with a delete button
3. Alice deletes it — resource disappears

**Also verify**:
- Bob (different Worker) cannot see a delete button on Alice's resource
- The Founder can delete any resource regardless of who posted it
- A General Manager can also delete any resource

---

## Scenario 7 — Founder Has No Project Assigned

**Setup**: Create a Founder user without `ownedProjectId` set (or null it out).

**Steps**:
1. Log in as that Founder
2. Navigate to `/dashboard`

**Expected**:
- Dashboard shows "You are not assigned to a project yet" empty state
- No department breakdown, no sprint stats, no resources
