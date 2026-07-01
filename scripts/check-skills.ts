/**
 * scripts/check-skills.ts
 * Temporary verification script for TASK-004B.
 *
 * Run: node scripts/check-skills.js
 *   OR: npx tsx --tsconfig tsconfig.json scripts/check-skills.ts
 *
 * Checks that Skill and AtomicSkill tables are seeded correctly.
 */

import initSqlJs from "sql.js";
import fs from "node:fs";
import path from "node:path";

async function main() {
  console.log("🔍 正在检查数据库...");

  const SQL = await initSqlJs({
    locateFile: (file: string) =>
      path.join(process.cwd(), "node_modules/sql.js/dist", file),
  });

  const dbPath = path.join(process.cwd(), "dev.db");
  if (!fs.existsSync(dbPath)) {
    console.log("❌ dev.db 不存在 — 请先启动应用触发 initDb()");
    process.exit(1);
  }

  const buffer = fs.readFileSync(dbPath);
  const db = new SQL.Database(buffer);

  // 1. Skill table count
  const s1 = db.prepare("SELECT COUNT(*) as count FROM Skill");
  s1.step();
  const skillCount = (s1.getAsObject() as { count: number }).count;
  s1.free();
  console.log(`\n📊 Skill 表数据量: ${skillCount}`);

  // 2. AtomicSkill table count
  const a1 = db.prepare("SELECT COUNT(*) as count FROM AtomicSkill");
  a1.step();
  const atomicCount = (a1.getAsObject() as { count: number }).count;
  a1.free();
  console.log(`📊 AtomicSkill 表数据量: ${atomicCount}`);

  // 3. First 3 skills with full fields
  console.log("\n📋 前 3 条 Skill:");
  const s2 = db.prepare(
    "SELECT id, name, description, category, icon, userId FROM Skill ORDER BY name LIMIT 3"
  );
  while (s2.step()) {
    const row = s2.getAsObject() as {
      id: string; name: string; description: string;
      category: string; icon: string; userId: string;
    };
    console.log(`  ${row.icon} ${row.name}`);
    console.log(`    id: ${row.id}`);
    console.log(`    desc: ${row.description}`);
    console.log(`    category: ${row.category}`);
    console.log(`    userId: ${row.userId}`);
  }
  s2.free();

  // Show atomic skill mapping
  console.log("\n📋 前 3 条 AtomicSkill（验证 title→name / objective→description）:");
  const a2 = db.prepare(
    'SELECT id, title, objective, skillId, difficulty, "order" FROM AtomicSkill LIMIT 3'
  );
  while (a2.step()) {
    const row = a2.getAsObject() as {
      id: string; title: string; objective: string;
      skillId: string; difficulty: number; order: number;
    };
    console.log(`  ${row.id}: ${row.title}`);
    console.log(`    objective: ${row.objective}`);
    console.log(`    skillId: ${row.skillId}, difficulty: ${row.difficulty}, order: ${row.order}`);
  }
  a2.free();

  db.close();
  console.log("\n✅ 验证完成");
}

main().catch((err) => {
  console.error("❌ 验证失败:", err);
  process.exit(1);
});
