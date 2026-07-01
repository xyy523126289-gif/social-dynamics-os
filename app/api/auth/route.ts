import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import type { Database } from "sql.js";
import { getDb, saveDb, initDb } from "@/lib/db";

const SESSION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const SESSION_MAX_AGE_SEC = 30 * 24 * 60 * 60; // 30 days

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function createSession(db: Database, userId: string) {
  const token = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_MS).toISOString();
  db.run("INSERT INTO Session (id, userId, token, expiresAt) VALUES (?, ?, ?, ?)", [
    crypto.randomUUID(), userId, token, expiresAt,
  ]);
  return token;
}

async function setSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set("los_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SEC,
  });
}

export async function POST(req: NextRequest) {
  try {
    await initDb();
    const { action, email, name } = await req.json();

    if (!email || !isValidEmail(email)) {
      return NextResponse.json({ error: "请输入有效的邮箱地址" }, { status: 400 });
    }

    const db = await getDb();

    // ---- Register ----
    if (action === "register") {
      const check = db.prepare("SELECT COUNT(*) as count FROM User WHERE email = ?");
      check.bind([email]);
      check.step();
      const row = check.getAsObject() as { count: number };
      check.free();

      if (row.count > 0) {
        return NextResponse.json({ error: "该邮箱已注册" }, { status: 409 });
      }

      const id = crypto.randomUUID();
      const displayName = (name || email.split("@")[0]).trim().slice(0, 100);
      db.run(
        "INSERT INTO User (id, email, name, createdAt) VALUES (?, ?, ?, datetime('now'))",
        [id, email, displayName]
      );
      saveDb();

      const token = createSession(db, id);
      saveDb();
      await setSessionCookie(token);

      return NextResponse.json({ user: { id, email, name: displayName } });
    }

    // ---- Login ----
    if (action === "login") {
      const stmt = db.prepare("SELECT id, email, name FROM User WHERE email = ?");
      stmt.bind([email]);
      if (stmt.step()) {
        const row = stmt.getAsObject() as { id: string; email: string; name: string };
        stmt.free();

        // Clean up old sessions for this user
        db.run("DELETE FROM Session WHERE userId = ?", [row.id]);

        const token = createSession(db, row.id);
        saveDb();
        await setSessionCookie(token);

        return NextResponse.json({
          user: { id: row.id, email: row.email, name: row.name || "" },
        });
      }
      stmt.free();
      return NextResponse.json({ error: "未找到该邮箱" }, { status: 404 });
    }

    // ---- Logout ----
    if (action === "logout") {
      const cookieStore = await cookies();
      const tokenCookie = cookieStore.get("los_token");
      if (tokenCookie) {
        db.run("DELETE FROM Session WHERE token = ?", [tokenCookie.value]);
        saveDb();
      }
      cookieStore.delete("los_token");
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    console.error("Auth API error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
