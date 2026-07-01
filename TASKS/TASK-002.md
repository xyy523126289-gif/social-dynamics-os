# TASK-002 — Database Design (Prisma + SQLite)

## Goal
Set up Prisma with SQLite as the local database layer.

---

## Requirements

1. Install Prisma CLI and client
2. Initialize Prisma with SQLite provider
3. Define data models (User, Skill, AtomicSkill, PracticeSession, SkillProgress)
4. Run initial migration
5. Create a db utility module for server-side queries

---

## Constraints

- Do NOT remove or break localStorage — keep both running in parallel during migration
- Use SQLite only (no Postgres/MySQL yet)
- Keep schema simple — no relations beyond what's needed

---

## Output Expected

- `prisma/schema.prisma` with all models defined
- `lib/db.ts` with Prisma client singleton
- Initial SQLite migration applied
- Project still builds without errors

---

## Success Criteria

✔ `npx prisma db push` succeeds  
✔ Schema compiles without warnings  
✔ `npm run build` passes  
✔ `lib/db.ts` exports a working PrismaClient  
✔ LocalStorage still works (parallel fallback)  

---

## Next Task

TASK-003 (User Authentication)
