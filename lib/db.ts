import initSqlJs, { Database as SqlJsDatabase } from "sql.js";
import fs from "node:fs";
import path from "node:path";

const DB_PATH = path.join(process.cwd(), "dev.db");

let _db: SqlJsDatabase | null = null;

export async function getDb(): Promise<SqlJsDatabase> {
  if (_db) return _db;

  const SQL = await initSqlJs({
    locateFile: (file: string) =>
      path.join(process.cwd(), "node_modules/sql.js/dist", file),
  });

  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    _db = new SQL.Database(buffer);
  } else {
    _db = new SQL.Database();
  }
  return _db;
}

export function saveDb(): void {
  if (!_db) return;
  const data = _db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

export function closeDb(): void {
  if (!_db) return;
  saveDb();
  _db.close();
  _db = null;
}

export async function initDb(): Promise<void> {
  const db = await getDb();

  db.run(`
    CREATE TABLE IF NOT EXISTS User (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS Skill (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      parentId TEXT,
      userId TEXT NOT NULL,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS AtomicSkill (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      objective TEXT NOT NULL,
      skillId TEXT NOT NULL,
      difficulty INTEGER NOT NULL DEFAULT 1,
      "order" INTEGER NOT NULL,
      mastery REAL NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS PracticeSession (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      atomicSkillId TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      notes TEXT,
      mood INTEGER,
      aiFeedback TEXT,
      duration INTEGER,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS Reflection (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      content TEXT NOT NULL,
      sessionId TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS Mastery (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      atomicSkillId TEXT NOT NULL,
      level REAL NOT NULL DEFAULT 0,
      lastUpdated TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS Session (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      token TEXT NOT NULL UNIQUE,
      expiresAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_state (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL UNIQUE,
      activeSkillId TEXT,
      level INTEGER NOT NULL DEFAULT 1,
      streak INTEGER NOT NULL DEFAULT 0,
      totalCompleted INTEGER NOT NULL DEFAULT 0,
      lastActiveDate TEXT,
      achievements TEXT NOT NULL DEFAULT '[]',
      dailyCount INTEGER NOT NULL DEFAULT 1,
      reminderTime TEXT NOT NULL DEFAULT '09:00'
    );
  `);

  saveDb();
}

export function getUserFromToken(db: SqlJsDatabase, token: string): { id: string } | null {
  const stmt = db.prepare(
    "SELECT u.id FROM Session s JOIN User u ON u.id = s.userId WHERE s.token = ? AND s.expiresAt > datetime('now')"
  );
  stmt.bind([token]);
  if (stmt.step()) {
    const row = stmt.getAsObject() as { id: string };
    stmt.free();
    return row;
  }
  stmt.free();
  return null;
}
