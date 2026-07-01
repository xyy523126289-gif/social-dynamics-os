import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb, initDb, getUserFromToken } from "@/lib/db";

export async function GET() {
  try {
    await initDb();
    const db = await getDb();
    const cookieStore = await cookies();
    const token = cookieStore.get("los_token");
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const authUser = getUserFromToken(db, token.value);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const stmt = db.prepare("SELECT id, atomicSkillId, level, lastUpdated FROM Mastery WHERE userId = ?");
    stmt.bind([authUser.id]);
    const items: { id: string; atomicSkillId: string; level: number }[] = [];
    while (stmt.step()) {
      const row = stmt.getAsObject() as { id: string; atomicSkillId: string; level: number; lastUpdated: string };
      items.push({ id: row.id, atomicSkillId: row.atomicSkillId, level: row.level });
    }
    stmt.free();

    return NextResponse.json({ progress: items });
  } catch (err) {
    console.error("Progress error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
