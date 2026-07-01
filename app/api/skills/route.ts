import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb, initDb, saveDb, getUserFromToken } from "@/lib/db";

const CATEGORY_LABELS: Record<string, string> = {
  social: "社交", career: "职场", learning: "学习", health: "健康",
};

/**
 * GET /api/skills
 * Returns all skills from database with atomic skills and user's mastery.
 */
export async function GET() {
  try {
    await initDb();
    const db = await getDb();
    const cookieStore = await cookies();
    const token = cookieStore.get("los_token");

    let userId: string | null = null;
    if (token) {
      const user = getUserFromToken(db, token.value);
      if (user) userId = user.id;
    }

    // Query all skills from database
    const skillsStmt = db.prepare(
      "SELECT id, name, description, category, icon FROM Skill ORDER BY name"
    );
    const skills: Array<{
      id: string; name: string; description: string;
      category: string; icon: string; proficiency: number;
      atomicSkills: { id: string; name: string; description: string; order: number; difficulty: number }[];
      categoryLabel: string;
    }> = [];
    while (skillsStmt.step()) {
      const row = skillsStmt.getAsObject() as {
        id: string; name: string; description: string;
        category: string | null; icon: string | null;
      };
      const skillId = row.id;

      // Query atomic skills for this skill
      const atomicsStmt = db.prepare(
        `SELECT id, title, objective, "order", difficulty FROM AtomicSkill WHERE skillId = ? ORDER BY "order"`
      );
      atomicsStmt.bind([skillId]);
      const atomics: { id: string; name: string; description: string; order: number; difficulty: number }[] = [];
      while (atomicsStmt.step()) {
        const a = atomicsStmt.getAsObject() as {
          id: string; title: string; objective: string; order: number; difficulty: number;
        };
        atomics.push({
          id: a.id,
          name: a.title,
          description: a.objective,
          order: a.order,
          difficulty: a.difficulty,
        });
      }
      atomicsStmt.free();

      // Query proficiency from Mastery table (if authenticated)
      let proficiency = 0;
      if (userId) {
        const profStmt = db.prepare(
          "SELECT COALESCE(AVG(level), 0) as avg FROM Mastery WHERE userId = ? AND atomicSkillId IN (SELECT id FROM AtomicSkill WHERE skillId = ?)"
        );
        profStmt.bind([userId, skillId]);
        profStmt.step();
        const profRow = profStmt.getAsObject() as { avg: number };
        profStmt.free();
        proficiency = Math.round(profRow.avg);
      }

      skills.push({
        id: skillId,
        name: row.name,
        description: row.description || "",
        category: row.category || "",
        categoryLabel: CATEGORY_LABELS[row.category || ""] || "",
        icon: row.icon || "📌",
        proficiency,
        atomicSkills: atomics,
      });
    }
    skillsStmt.free();

    return NextResponse.json({ skills });
  } catch (err) {
    console.error("Skills list error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

/**
 * POST /api/skills
 * Create a new custom skill for the authenticated user.
 */
export async function POST(req: NextRequest) {
  try {
    await initDb();
    const db = await getDb();
    const cookieStore = await cookies();
    const token = cookieStore.get("los_token");
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const authUser = getUserFromToken(db, token.value);
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { name, description, category } = await req.json();
    if (!name || !category) {
      return NextResponse.json({ error: "name and category are required" }, { status: 400 });
    }

    const id = `custom-${crypto.randomUUID().slice(0, 8)}`;
    const icon = "📌";
    db.run(
      "INSERT INTO Skill (id, name, description, category, icon, userId, parentId) VALUES (?, ?, ?, ?, ?, ?, NULL)",
      [id, name.trim(), description?.trim() || null, category, icon, authUser.id]
    );
    // Also insert into user_state as active skill
    db.run("UPDATE user_state SET activeSkillId = ? WHERE userId = ?", [id, authUser.id]);
    saveDb();

    return NextResponse.json({
      skill: { id, name: name.trim(), description: description?.trim() || null, category, icon },
    });
  } catch (err) {
    console.error("Skill create error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
