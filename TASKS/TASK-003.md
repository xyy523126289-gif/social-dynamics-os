# TASK-003 — User Authentication

## Goal
Implement a simple email-based login system so users can create an account and sign in.

---

## Requirements

1. Create a login page (`/login`)
2. Create a registration flow (email + name)
3. Store user session in localStorage (simple token approach)
4. Persist new users to SQLite via sql.js
5. Redirect unauthenticated users to login
6. Keep existing localStorage data working alongside DB

---

## Constraints

- Do NOT implement OAuth or third-party auth
- Do NOT add password hashing yet — plain text is fine for MVP
- Do NOT touch the Skill/AtomicSkill/PracticeSession code
- Keep it simple — no middleware, no server components for auth

---

## Output Expected

- `/login` page with email input
- `/register` page for new users
- Auth context/hook (`useAuth`) that provides `{ user, login, register, logout }`
- Protected routes redirect to login
- New users saved to SQLite

---

## Success Criteria

✔ User can register with email + name  
✔ User can login with existing email  
✔ Session persists across page refresh  
✔ Unauthenticated user gets redirected  
✔ `/login` and `/register` pages exist  
✔ `npm run build` passes  

---

## Next Task

TASK-004 (Skill Tree Page)
