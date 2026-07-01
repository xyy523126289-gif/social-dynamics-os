import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb, initDb, saveDb, getUserFromToken } from "@/lib/db";

export async function GET() {
  try {
    await initDb();
    const db = await getDb();
    const cookieStore = await cookies();
    const token = cookieStore.get("los_token");
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const authUser = getUserFromToken(db, token.value);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const today = new Date();
    const offset = today.getTimezoneOffset();
    const local = new Date(today.getTime() - offset * 60000);
    const todayStr = local.toISOString().split("T")[0];

    // Check existing today sessions
    const existing = db.prepare("SELECT id, atomicSkillId, status, notes, createdAt FROM PracticeSession WHERE userId = ? AND date(createdAt) = date(?)");
    existing.bind([authUser.id, todayStr]);
    const sessions: { id: string; atomicSkillId: string; status: string; notes: string | null }[] = [];
    while (existing.step()) {
      const row = existing.getAsObject() as { id: string; atomicSkillId: string; status: string; notes: string | null; createdAt: string };
      sessions.push({ id: row.id, atomicSkillId: row.atomicSkillId, status: row.status, notes: row.notes });
    }
    existing.free();

    if (sessions.length > 0) {
      return NextResponse.json({ practices: sessions, date: todayStr });
    }

    // Get active skill
    const stateStmt = db.prepare("SELECT activeSkillId FROM user_state WHERE userId = ?");
    stateStmt.bind([authUser.id]);
    if (!stateStmt.step()) {
      stateStmt.free();
      return NextResponse.json({ practices: [], date: todayStr });
    }
    const stateRow = stateStmt.getAsObject() as { activeSkillId: string | null };
    stateStmt.free();

    if (!stateRow.activeSkillId) {
      return NextResponse.json({ practices: [], date: todayStr });
    }

    // Get one atomic skill (lowest mastery first)
    const ats = db.prepare(`
      SELECT id FROM AtomicSkill WHERE skillId = ?
      ORDER BY mastery ASC LIMIT 1
    `);
    ats.bind([stateRow.activeSkillId]);
    if (!ats.step()) {
      ats.free();
      return NextResponse.json({ practices: [], date: todayStr });
    }
    const atRow = ats.getAsObject() as { id: string };
    ats.free();

    const sessionId = crypto.randomUUID();
    db.run(
      "INSERT INTO PracticeSession (id, userId, atomicSkillId, status, notes) VALUES (?, ?, ?, 'pending', NULL)",
      [sessionId, authUser.id, atRow.id]
    );
    saveDb();

    return NextResponse.json({
      practices: [{ id: sessionId, atomicSkillId: atRow.id, status: "pending", notes: null }],
      date: todayStr,
    });
  } catch (err) {
    console.error("Practices today error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
