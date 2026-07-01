# LearningOS — 产品规格说明书

> **文档状态**: v1.1 · 更新  
> **负责人**: Principal Engineer  
> **最后更新**: 2026-07-02

---

## Product Name

LearningOS（学习操作系统）

## Vision

LearningOS is an AI-driven skill training operating system that helps users transform any complex human skill into trainable atomic behaviors through deliberate practice and AI coaching.

---

## Problem Statement

Most people fail to learn complex skills (social skills, communication, sales, leadership) because:

1. Skills are taught as abstract concepts, not behaviors
2. There is no decomposition into smallest trainable units
3. No feedback loop during real practice
4. No system for repetition + mastery tracking
5. Learning is passive (reading/watching), not active (doing)

---

## Solution

LearningOS solves this by:

1. Breaking any skill into Atomic Skills (smallest observable behaviors)
2. Creating structured daily practice sessions
3. Tracking repetition and mastery over time
4. Using AI Coach to guide feedback and next steps

---

## Core Concept: Atomic Skill

An Atomic Skill is defined as:

- The smallest observable behavior that can be trained independently
- Must be measurable (pass/fail or score)
- Must be repeatable in real-world interactions
- Must not contain multiple behaviors

**Example:**

❌ BAD:
"Be confident in conversations"

✔ GOOD:
"Maintain eye contact for 1 second after speaking"

---

## Core User Flow

User journey:

1. **Select** a skill domain (e.g. Social, Sales, Communication)
2. **Decompose** — System breaks it into Skill Tree (modules → atomic skills)
3. **Practice** — User practices ONE Atomic Skill per day
4. **Execute** — User performs real-world practice
5. **Reflect** — User records reflection
6. **Feedback** — AI Coach analyzes performance
7. **Track** — System updates mastery level
8. **Repeat** — Next Atomic Skill is recommended

---

## System Principles

1. **One Skill at a Time**
2. **One Practice Session per Cycle**
3. **Behavior > Theory**
4. **Feedback > Information**
5. **Repetition > Complexity**
6. **AI is a Coach, not a Teacher**

---

## Core Features (MVP Scope)

### 1. Skill Tree
- Hierarchical structure: Domain → Module → Atomic Skills

### 2. Practice System
- Daily single-skill practice session
- Step-by-step guided execution

### 3. Reflection System
- User logs what happened during practice
- Text or voice input supported

### 4. Mastery Tracking
- Each Atomic Skill has mastery score (0–100)
- Progress is updated after each session

### 5. AI Coach (Basic Version)
- Summarizes user reflection
- Suggests next Atomic Skill
- Identifies mistakes patterns

---

## Non-Goals (IMPORTANT)

We explicitly DO NOT build:

- ❌ Social network
- ❌ Chatroom
- ❌ Course platform
- ❌ Video learning platform
- ❌ Gamified entertainment system
- ❌ Multi-skill simultaneous training

---

## MVP Definition (What "done" means)

MVP is complete when:

1. User can log in
2. User can select a skill domain
3. System shows a Skill Tree
4. User can start ONE Atomic Skill practice
5. User can submit reflection
6. System stores progress
7. AI generates basic feedback

---

## Technical Philosophy

- Simplicity over complexity
- One screen = one action
- One session = one skill
- No unnecessary abstraction
- Build for iteration, not perfection

---

## Current Codebase Status (v1.1)

| Feature | Status |
|---------|--------|
| Skill selection by domain (8 skills, 4 domains) | ✅ Done |
| Skill Tree (32 Atomic Skills) | ✅ Done |
| Daily single-skill practice generation | ✅ Done |
| Reflection + mood/difficulty logging | ✅ Done |
| Mastery tracking (0–100) | ✅ Done |
| Level + XP system | ✅ Done |
| Achievement badges | ✅ Done |
| Error boundary | ✅ Done |
| **User login/auth** (email + Session table) | ✅ Done |
| **One Atomic Skill per day** | ✅ Done |
| **Skill data seed to sql.js** | ✅ Done |
| **Skills page reads from DB** (`GET /api/skills`) | ✅ Done |
| **AI Coach feedback** | ❌ Not started |
| **Voice input** | ❌ Not started |

---

## Architecture (Current)

| Layer | Tech |
|-------|------|
| Framework | Next.js 16.2.9 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 |
| Runtime | React 19.2.4 |
| Database | sql.js (SQLite, dev.db) |
| Auth | httpOnly cookie + Session table |
| AI | Placeholder — API slot ready for LLM integration |

### Route Map

```
/           → Home (current skill overview)
/login      → Email login
/register   → New user registration
/skills     → Skill selector & tree (reads from DB via API)
/tasks      → Daily practice session
/submit     → Reflection submission
/growth     → Mastery tracking & achievements
/training   → Redirect helper

API:
/api/auth          → POST (register / login / logout)
/api/auth/me       → GET (session validation)
/api/skills        → GET (list with atomics + proficiency), POST (create)
/api/skills/:id    → GET (detail with atomic proficiency)
/api/progress      → GET (all mastery records)
/api/practices/today  → GET (daily practice)
/api/practices/submit → POST (submit reflection + update mastery)
/api/user/state    → GET/POST (active skill, level, streak)
```

---

## Future Extensions (Not in MVP)

- AI-generated Skill Trees from text/books
- Real-time conversation analysis (voice/camera)
- Adaptive difficulty system
- Marketplace of skill curricula
- Multiplayer coaching sessions

---

## Success Metrics

We measure success by:

1. Daily active practice sessions
2. Skill completion rate
3. Improvement in mastery scores
4. User retention over 7/30 days
5. Reduction in repeated mistakes over time

---

## Product Positioning

LearningOS is NOT:

- A course platform
- A productivity tool
- A habit tracker

LearningOS IS:

> A skill acquisition operating system powered by atomic behavioral training and AI coaching.

---

## Key Terminology

| Term | Definition |
|------|-----------|
| Atomic Skill | Smallest observable, measurable, trainable behavior unit |
| Skill Tree | Hierarchical structure: Domain → Module → Atomic Skills |
| Mastery Score | 0–100 tracking per Atomic Skill, updated after each session |
| AI Coach | System that analyzes reflection, gives feedback, recommends next skill |
| Practice Session | One complete cycle: execute → reflect → feedback |

---

## Version History

| Version | Date | Notes |
|---------|------|-------|
| v0.1 | 2026-07-01 | Initial draft — legacy Task model |
| v0.2 | 2026-07-01 | Atomic Skill model migration spec |
| v1.0 | 2026-07-01 | Final spec — One Skill Per Day, AI Coach, clear Non-Goals |
| v1.1 | 2026-07-02 | Auth + DB seed + Skills page migrated to API |
