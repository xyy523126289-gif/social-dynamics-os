import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb, saveDb, initDb } from "@/lib/db";

async function getUserFromSession(db: ReturnType<typeof Object>) {
  const cookieStore = await cookies();
  const tokenCookie = cookieStore.get("los_token");
  if (!tokenCookie) return null;

  const stmt = db.prepare(
    "SELECT u.id FROM Session s JOIN User u ON u.id = s.userId WHERE s.token = ? AND s.expiresAt > datetime('now')"
  );
  stmt.bind([tokenCookie.value]);
  if (stmt.step()) {
    const row = stmt.getAsObject() as { id: string };
    stmt.free();
    return row;
  }
  stmt.free();
  return null;
}

export async function GET() {
  try {
    await initDb();
    const db = await getDb();
    const authUser = await getUserFromSession(db);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    // Read user_state (create default if not exists)
    const s = db.prepare("SELECT * FROM user_state WHERE userId = ?");
    s.bind([authUser.id]);
    if (s.step()) {
      const row = s.getAsObject() as Record<string, unknown>;
      s.free();
      return NextResponse.json({
        activeSkillId: row.activeSkillId || null,
        level: row.level || 1,
        streak: row.streak || 0,
        totalCompleted: row.totalCompleted || 0,
        lastActiveDate: row.lastActiveDate || null,
        achievements: row.achievements ? JSON.parse(row.achievements as string) : [],
        dailyCount: row.dailyCount || 1,
        reminderTime: row.reminderTime || "09:00",
      });
    }
    s.free();

    return NextResponse.json({
      activeSkillId: null, level: 1, streak: 0, totalCompleted: 0,
      lastActiveDate: null, achievements: [], dailyCount: 1, reminderTime: "09:00",
    });
  } catch (err) {
    console.error("User state error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await initDb();
    const db = await getDb();
    const authUser = await getUserFromSession(db);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { activeSkillId } = await req.json();

    // Upsert user_state
    db.run(`
      INSERT INTO user_state (id, userId, activeSkillId, level, streak, totalCompleted, achievements, dailyCount, reminderTime)
      VALUES (?, ?, ?, 1, 0, 0, '[]', 1, '09:00')
      ON CONFLICT(id) DO UPDATE SET activeSkillId = ?
    `, [crypto.randomUUID(), authUser.id, activeSkillId, activeSkillId]);
    saveDb();

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("User state update error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
