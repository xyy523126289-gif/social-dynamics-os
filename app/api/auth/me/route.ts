import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb, initDb } from "@/lib/db";

export async function GET() {
  try {
    await initDb();
    const cookieStore = await cookies();
    const tokenCookie = cookieStore.get("los_token");

    if (!tokenCookie) {
      return NextResponse.json({ user: null });
    }

    const db = await getDb();

    const stmt = db.prepare(
      "SELECT u.id, u.email, u.name FROM Session s JOIN User u ON u.id = s.userId WHERE s.token = ? AND s.expiresAt > datetime('now')"
    );
    stmt.bind([tokenCookie.value]);

    if (stmt.step()) {
      const row = stmt.getAsObject() as { id: string; email: string; name: string };
      stmt.free();
      return NextResponse.json({ user: { id: row.id, email: row.email, name: row.name } });
    }

    stmt.free();
    return NextResponse.json({ user: null });
  } catch (err) {
    console.error("Auth me error:", err);
    return NextResponse.json({ user: null });
  }
}
