/**
 * scripts/check-skills.js
 * Temp verification script for TASK-004B.
 * Run: node scripts/check-skills.js
 *
 * Checks Skill + AtomicSkill tables have correct seed data.
 */

const initSqlJs = require("sql.js");
const fs = require("fs");
const path = require("path");

async function main() {
  const SQL = await initSqlJs({
    locateFile: (file) =>
      path.join(process.cwd(), "node_modules/sql.js/dist", file),
  });

  const dbPath = path.join(process.cwd(), "dev.db");
  if (!fs.existsSync(dbPath)) {
    console.log("❌ dev.db not found — start the app first to trigger initDb()");
    process.exit(1);
  }

  const buffer = fs.readFileSync(dbPath);
  const db = new SQL.Database(buffer);

  // 1. Skill count
  const s1 = db.prepare("SELECT COUNT(*) as count FROM Skill");
  s1.step();
  console.log(`Skill 表数据量: ${s1.getAsObject().count}`);
  s1.free();

  // 2. AtomicSkill count
  const a1 = db.prepare("SELECT COUNT(*) as count FROM AtomicSkill");
  a1.step();
  console.log(`AtomicSkill 表数据量: ${a1.getAsObject().count}`);
  a1.free();

  // 3. First 3 skills
  console.log("\n前 3 条 Skill:");
  const s2 = db.prepare(
    "SELECT id, name, description, category, icon, userId FROM Skill ORDER BY name LIMIT 3"
  );
  while (s2.step()) {
    const row = s2.getAsObject();
    console.log(`  ${row.icon} ${row.name}`);
    console.log(`    id: ${row.id}`);
    console.log(`    desc: ${row.description}`);
    console.log(`    category: ${row.category}`);
    console.log(`    userId: ${row.userId}`);
  }
  s2.free();

  // Show some atomic skills too
  console.log("\n前 3 条 AtomicSkill（title / objective 字段）:");
  const a2 = db.prepare(
    'SELECT id, title, objective, skillId, difficulty, "order" FROM AtomicSkill LIMIT 3'
  );
  while (a2.step()) {
    const row = a2.getAsObject();
    console.log(`  ${row.id}: ${row.title}`);
    console.log(`    objective: ${row.objective}`);
    console.log(`    skillId: ${row.skillId}, difficulty: ${row.difficulty}, order: ${row.order}`);
  }
  a2.free();

  db.close();
  console.log("\n✅ 验证完成");
}

main().catch(console.error);
