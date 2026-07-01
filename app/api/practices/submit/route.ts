import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb, saveDb, initDb, getUserFromToken } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    await initDb();
    const db = await getDb();
    const cookieStore = await cookies();
    const token = cookieStore.get("los_token");
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const authUser = getUserFromToken(db, token.value);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { practiceId, status, notes, mood, duration } = await req.json();

    // Update session
    db.run(
      "UPDATE PracticeSession SET status = ?, notes = ?, mood = ?, duration = ? WHERE id = ? AND userId = ?",
      [status || "completed", notes || null, mood || null, duration || null, practiceId, authUser.id]
    );

    // Get atomicSkillId for progress update
    const s = db.prepare("SELECT atomicSkillId FROM PracticeSession WHERE id = ?");
    s.bind([practiceId]);
    s.step();
    const row = s.getAsObject() as { atomicSkillId: string };
    s.free();

    // Update or create mastery record
    const m = db.prepare("SELECT id, level FROM Mastery WHERE userId = ? AND atomicSkillId = ?");
    m.bind([authUser.id, row.atomicSkillId]);
    if (m.step()) {
      const mRow = m.getAsObject() as { id: string; level: number };
      const newLevel = Math.min(100, mRow.level + (mRow.level === 0 ? 20 : 5));
      db.run("UPDATE Mastery SET level = ?, lastUpdated = datetime('now') WHERE id = ?", [newLevel, mRow.id]);
    } else {
      db.run("INSERT INTO Mastery (id, userId, atomicSkillId, level, lastUpdated) VALUES (?, ?, ?, 20, datetime('now'))", [crypto.randomUUID(), authUser.id, row.atomicSkillId]);
    }
    m.free();

    // Also update AtomicSkill.mastery denormalized field
    db.run("UPDATE AtomicSkill SET mastery = (SELECT COALESCE(AVG(level),0) FROM Mastery WHERE atomicSkillId = ?) WHERE id = ?", [row.atomicSkillId, row.atomicSkillId]);

    // Update user_state totalCompleted + streak
    const today = new Date();
    const offset = today.getTimezoneOffset();
    const local = new Date(today.getTime() - offset * 60000);
    const todayStr = local.toISOString().split("T")[0];

    db.run(`
      UPDATE user_state SET
        totalCompleted = totalCompleted + 1,
        lastActiveDate = ?,
        level = CASE WHEN (totalCompleted + 1) < 5 THEN 1 ELSE CAST((totalCompleted + 1) / 5 AS INTEGER) + 1 END,
        streak = CASE
          WHEN lastActiveDate = date('now', '-1 day') THEN streak + 1
          WHEN lastActiveDate IS NULL THEN 1
          WHEN lastActiveDate = ? THEN streak
          ELSE 1
        END
      WHERE userId = ?
    `, [todayStr, todayStr, authUser.id]);
    saveDb();

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Practice submit error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
