# LearningOS MEMORY.md

This file represents the CURRENT STATE of the project.
It must be updated after every completed task.

---

# Project
LearningOS (AI-powered Skill Training OS)

---

# Current Goal (MVP Phase)
Build a minimal working system where:

1. User can login
2. User can select a skill domain
3. User can view Skill Tree
4. User can start ONE Atomic Skill practice
5. User can submit reflection
6. AI generates basic feedback

---

# Current Sprint
Sprint 2

---

# Current Task
TASK-005

---

# Completed Tasks
- TASK-001: Project Initialization (Next.js + TypeScript + TailwindCSS)
- TASK-002: Database Design (Prisma schema + SQLite via sql.js + lib/db.ts)
- TASK-003: User Authentication (login/register/logout, Session table, httpOnly cookie)
- TASK-004A: Skill Seed (built-in skills + atomic skills auto-seeded on init)
- TASK-004B: Skills API to Database (GET /api/skills queries sql.js instead of constants)
- TASK-004C: Skills Page to API (pages reads from GET /api/skills, no more store.ts constants)

---

# Active Module
Skill Data Layer — completed. All skill data now flows through API → sql.js database.

---

# Status
TASK-004 series complete. Skills data layer migrated from constants to database.

---

# Rules for AI (VERY IMPORTANT)

When working on this project:

1. Always read PRODUCT.md first
2. Always read MEMORY.md before starting work
3. Only work on ONE TASK at a time
4. Never implement features outside current TASK
5. After completing a TASK, update this file

---

# Known Issues
- Prisma schema and sql.js DDL dual maintenance — single source of truth needed
- `submit/route.ts` executes multiple db.run() without transactions — risk of data inconsistency
- `tasks/page.tsx` has duplicated logic between `loadSession()` and `handleRegenerate()`
- AI Coach feedback not yet implemented (MVP requirement)

---

# Technical Stack (MVP)
- Next.js 16.2.9 (App Router)
- TypeScript 5
- TailwindCSS 4
- Prisma 7.8.0 (schema management only, not used at runtime)
- sql.js (runtime database)
- SQLite (dev.db)
- OpenAI API (later phase)

---

# Product Constraint
One Atomic Skill per session only.

No multi-skill training allowed.
