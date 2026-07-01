// ============================================================
// LearningOS — Auth Client
// Session is stored server-side (Session table in sql.js).
// Client only holds an httpOnly cookie (los_token).
// ============================================================

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

/** Get current user from session (null if not logged in). */
export async function getSession(): Promise<AuthUser | null> {
  try {
    const res = await fetch("/api/auth/me");
    const data = await res.json();
    return data.user || null;
  } catch {
    return null;
  }
}

/** Alias: get current user. */
export async function getCurrentUser(): Promise<AuthUser | null> {
  return getSession();
}

/** Login with email. Returns user on success. */
export async function loginUser(email: string): Promise<AuthUser> {
  const res = await fetch("/api/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "login", email: email.trim() }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data.user;
}

/** Register with email + optional name. Returns user on success. */
export async function registerUser(email: string, name: string): Promise<AuthUser> {
  const res = await fetch("/api/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "register", email: email.trim(), name: name.trim() }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data.user;
}

/** Logout: invalidates server-side session and clears cookie. */
export async function logoutUser(): Promise<void> {
  await fetch("/api/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "logout" }),
  });
}

/**
 * Require auth guard for client components.
 * Usage: const user = await requireAuth(router);
 * Returns the user, or redirects to /login and returns null.
 */
export async function requireAuth(
  router: { push: (url: string) => void }
): Promise<AuthUser | null> {
  const user = await getSession();
  if (!user) {
    router.push("/login");
    return null;
  }
  return user;
}
