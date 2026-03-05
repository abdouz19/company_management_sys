# company_platform Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-03-03

## Active Technologies
- TypeScript strict — Node.js 20+ (backend), React 18 (frontend) + Express 5, Mongoose 9, Joi 18 (backend); React Router v6, Axios, Tailwind CSS (frontend) — no new dependencies required (002-founder-dashboard)
- MongoDB — existing `users`, `projects`, `sprints`, `tasks`, `departments` collections; new `projectresources` collection (002-founder-dashboard)
- TypeScript strict (React 18), Tailwind CSS v4 with `@tailwindcss/postcss` + React 18, Tailwind CSS v4, React Router v6 — no new dependencies (004-ui-ux-overhaul)
- `localStorage` (theme preference — already implemented in `ThemeContext.tsx`) (004-ui-ux-overhaul)
- TypeScript strict — Node.js 20+ (backend), React 18 (frontend) + Express 5, Mongoose 9, Joi 18 (backend); React Router v6, Tailwind CSS v4 (frontend) — **no new dependencies** (003-member-insights)
- MongoDB — existing `users`, `projects`, `tasks`, `sprints`, `departments` collections (003-member-insights)

- TypeScript strict (Node.js 18+ backend, React 18 frontend) + Express, Mongoose, Joi (backend); React Router v6, existing shared components (frontend) — no new dependencies required (001-sprint-task-tracking)

## Project Structure

```text
src/
tests/
```

## Commands

npm test && npm run lint

## Code Style

TypeScript strict (Node.js 18+ backend, React 18 frontend): Follow standard conventions

## Recent Changes
- 003-member-insights: Added TypeScript strict — Node.js 20+ (backend), React 18 (frontend) + Express 5, Mongoose 9, Joi 18 (backend); React Router v6, Tailwind CSS v4 (frontend) — **no new dependencies**
- 004-ui-ux-overhaul: Added TypeScript strict (React 18), Tailwind CSS v4 with `@tailwindcss/postcss` + React 18, Tailwind CSS v4, React Router v6 — no new dependencies
- 002-founder-dashboard: Added TypeScript strict — Node.js 20+ (backend), React 18 (frontend) + Express 5, Mongoose 9, Joi 18 (backend); React Router v6, Axios, Tailwind CSS (frontend) — no new dependencies required


<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
