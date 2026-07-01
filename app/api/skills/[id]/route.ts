import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb, initDb, getUserFromToken } from "@/lib/db";

const CATEGORY_LABELS: Record<string, string> = {
  social: "社交", career: "职场", learning: "学习", health: "健康",
};

/**
 * GET /api/skills/:id
 * Returns a single skill with its atomic skills and user's mastery.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await initDb();
    const db = await getDb();
    const cookieStore = await cookies();
    const token = cookieStore.get("los_token");

    let userId: string | null = null;
    if (token) {
      const user = getUserFromToken(db, token.value);
      if (user) userId = user.id;
    }

    // Query skill from database
    const skillStmt = db.prepare(
      "SELECT id, name, description, category, icon FROM Skill WHERE id = ?"
    );
    skillStmt.bind([id]);
    if (!skillStmt.step()) {
      skillStmt.free();
      return NextResponse.json({ error: "Skill not found" }, { status: 404 });
    }
    const row = skillStmt.getAsObject() as {
      id: string; name: string; description: string; category: string | null; icon: string | null;
    };
    skillStmt.free();

    // Query atomic skills from database
    const atomicsStmt = db.prepare(
      `SELECT id, title, objective, "order", difficulty FROM AtomicSkill WHERE skillId = ? ORDER BY "order"`
    );
    atomicsStmt.bind([id]);
    const atomics: {
      id: string; name: string; description: string; order: number; difficulty: number; proficiency: number;
    }[] = [];
    while (atomicsStmt.step()) {
      const a = atomicsStmt.getAsObject() as {
        id: string; title: string; objective: string; order: number; difficulty: number;
      };
      let proficiency = 0;
      if (userId) {
        const profStmt = db.prepare(
          "SELECT level FROM Mastery WHERE userId = ? AND atomicSkillId = ?"
        );
        profStmt.bind([userId, a.id]);
        if (profStmt.step()) {
          const profRow = profStmt.getAsObject() as { level: number };
          proficiency = profRow.level;
        }
        profStmt.free();
      }
      atomics.push({
        id: a.id,
        name: a.title,
        description: a.objective,
        order: a.order,
        difficulty: a.difficulty,
        proficiency,
      });
    }
    atomicsStmt.free();

    const overall = atomics.length > 0
      ? Math.round(atomics.reduce((s, a) => s + a.proficiency, 0) / atomics.length)
      : 0;

    return NextResponse.json({
      skill: {
        id: row.id,
        name: row.name,
        description: row.description || "",
        category: row.category || "",
        categoryLabel: CATEGORY_LABELS[row.category || ""] || "",
        icon: row.icon || "📌",
        proficiency: overall,
        atomicSkills: atomics,
      },
    });
  } catch (err) {
    console.error("Skill detail error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
