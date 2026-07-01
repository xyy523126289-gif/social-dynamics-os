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
Sprint 1

---

# Current Task
TASK-004

---

# Completed Tasks
- TASK-001: Project Initialization (Next.js + TypeScript + TailwindCSS)
- TASK-002: Database Design (Prisma schema + SQLite via sql.js + lib/db.ts)
- TASK-003: User Authentication (login/register/logout, Session table, httpOnly cookie)

---

# Active Module
Authentication — completed. User can register, login, logout, and session persists across refreshes.

---

# Status
Authentication completed.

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
- `prisma db push` requires `--url "file:./dev.db"` flag because prisma.config.ts doesn't pass DATABASE_URL correctly to the engine
- Prisma schema and sql.js DDL dual maintenance — single source of truth needed
- `submit/route.ts` executes multiple db.run() without transactions — risk of data inconsistency
- `tasks/page.tsx` has duplicated logic between `loadSession()` and `handleRegenerate()`
- AI Coach feedback not yet implemented (MVP requirement)

---

# Technical Stack (MVP)
- Next.js 16.2.9 (App Router)
- TypeScript 5
- TailwindCSS 4
- Prisma 7.8.0 (schema management only)
- sql.js (runtime database)
- SQLite (dev.db)
- OpenAI API (later phase)

---

# Product Constraint
One Atomic Skill per session only.

No multi-skill training allowed.
