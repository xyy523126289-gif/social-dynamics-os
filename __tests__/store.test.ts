import { describe, it } from "node:test";
import assert from "node:assert";

// ---- Pure functions (no DOM needed) ----

function calcLevel(total: number): number {
  if (total < 5) return 1;
  return Math.floor(total / 5) + 1;
}

function xpProgress(total: number): { current: number; needed: number } {
  return { current: total % 5, needed: 5 };
}

function updateProficiency(current: number, practiceCount: number): number {
  if (current === 0 && practiceCount === 0) return 20;
  return Math.min(100, current + 5);
}

function getSkillAverage(proficiencies: number[]): number {
  if (proficiencies.length === 0) return 0;
  return Math.round(proficiencies.reduce((s, v) => s + v, 0) / proficiencies.length);
}

const LEVEL_TITLES: Record<number, string> = {
  1: "学习新手", 5: "系统思考者", 10: "成长领航员", 50: "学习操作系统 · 终极版",
};

function getLevelTitle(level: number): string {
  return LEVEL_TITLES[level] || `Lv.${level}`;
}

interface UserData {
  level: number; streak: number; totalCompleted: number;
  lastActiveDate: string | null; achievements: string[]; activeSkillId: string | null;
  preferences: { dailyCount: number; reminderTime: string };
}

interface Achievement {
  id: string; title: string; description: string; icon: string;
  condition: (user: UserData) => boolean;
}

const ACHIEVEMENTS: Achievement[] = [
  { id: "first_practice", title: "第一步", description: "完成第 1 次练习", icon: "🌱", condition: (u) => u.totalCompleted >= 1 },
  { id: "streak_7", title: "一周坚持", description: "连续打卡 7 天", icon: "🔥", condition: (u) => u.streak >= 7 },
  { id: "streak_21", title: "三周挑战", description: "连续打卡 21 天", icon: "🌟", condition: (u) => u.streak >= 21 },
  { id: "streak_30", title: "月度大师", description: "连续打卡 30 天", icon: "🏆", condition: (u) => u.streak >= 30 },
  { id: "lv_5", title: "系统入门", description: "达到 Lv.5", icon: "📘", condition: (u) => u.level >= 5 },
  { id: "lv_10", title: "系统进化", description: "达到 Lv.10", icon: "📚", condition: (u) => u.level >= 10 },
  { id: "task_50", title: "半百之旅", description: "累计完成 50 个练习", icon: "💎", condition: (u) => u.totalCompleted >= 50 },
  { id: "task_100", title: "世纪突破", description: "累计完成 100 个练习", icon: "👑", condition: (u) => u.totalCompleted >= 100 },
  // Simplified condition for testing
  { id: "skill_first", title: "技能启航", description: "选择第一个技能", icon: "🚀", condition: (u) => !!u.activeSkillId },
];

function checkNewAchievements(user: UserData): string[] {
  const unlocked: string[] = [];
  for (const ach of ACHIEVEMENTS) {
    if (!user.achievements.includes(ach.id) && ach.condition(user)) {
      unlocked.push(ach.id);
    }
  }
  return unlocked;
}

// ---- Tests ----

describe("calcLevel", () => {
  it("returns 1 when totalCompleted < 5", () => {
    assert.strictEqual(calcLevel(0), 1);
    assert.strictEqual(calcLevel(4), 1);
  });

  it("returns 2 when totalCompleted is between 5 and 9", () => {
    assert.strictEqual(calcLevel(5), 2);
    assert.strictEqual(calcLevel(9), 2);
  });

  it("scales correctly with floor(total/5) + 1", () => {
    assert.strictEqual(calcLevel(10), 3);
    assert.strictEqual(calcLevel(25), 6);
    assert.strictEqual(calcLevel(100), 21);
  });
});

describe("xpProgress", () => {
  it("shows correct progress within a level", () => {
    assert.deepStrictEqual(xpProgress(0), { current: 0, needed: 5 });
    assert.deepStrictEqual(xpProgress(3), { current: 3, needed: 5 });
    assert.deepStrictEqual(xpProgress(5), { current: 0, needed: 5 });
    assert.deepStrictEqual(xpProgress(7), { current: 2, needed: 5 });
  });
});

describe("updateProficiency", () => {
  it("starts at 20 for first practice", () => {
    assert.strictEqual(updateProficiency(0, 0), 20);
  });

  it("increments by 5 on subsequent practices", () => {
    assert.strictEqual(updateProficiency(20, 1), 25);
    assert.strictEqual(updateProficiency(50, 3), 55);
  });

  it("caps at 100", () => {
    assert.strictEqual(updateProficiency(95, 10), 100);
    assert.strictEqual(updateProficiency(100, 20), 100);
  });
});

describe("getSkillAverage", () => {
  it("returns 0 for empty list", () => {
    assert.strictEqual(getSkillAverage([]), 0);
  });

  it("computes average correctly", () => {
    assert.strictEqual(getSkillAverage([20, 40, 60]), 40);
    assert.strictEqual(getSkillAverage([100, 100, 100]), 100);
    assert.strictEqual(getSkillAverage([0, 0, 0]), 0);
  });

  it("rounds to nearest integer", () => {
    assert.strictEqual(getSkillAverage([20, 21]), 21);
    assert.strictEqual(getSkillAverage([33, 34]), 34);
  });
});

describe("getLevelTitle", () => {
  it("returns predefined title for known levels", () => {
    assert.strictEqual(getLevelTitle(1), "学习新手");
    assert.strictEqual(getLevelTitle(5), "系统思考者");
    assert.strictEqual(getLevelTitle(50), "学习操作系统 · 终极版");
  });

  it("falls back to Lv.N for unknown levels", () => {
    assert.strictEqual(getLevelTitle(51), "Lv.51");
    assert.strictEqual(getLevelTitle(99), "Lv.99");
  });
});

describe("checkNewAchievements", () => {
  const baseUser: UserData = {
    level: 1, streak: 0, totalCompleted: 0,
    lastActiveDate: null, achievements: [], activeSkillId: null,
    preferences: { dailyCount: 4, reminderTime: "09:00" },
  };

  it("unlocks first_practice when totalCompleted >= 1", () => {
    const result = checkNewAchievements({ ...baseUser, totalCompleted: 1 });
    assert.ok(result.includes("first_practice"));
  });

  it("unlocks nothing for a brand new user", () => {
    assert.strictEqual(checkNewAchievements(baseUser).length, 0);
  });

  it("unlocks streak achievements at correct thresholds", () => {
    assert.ok(checkNewAchievements({ ...baseUser, streak: 7, totalCompleted: 7 }).includes("streak_7"));
    assert.ok(checkNewAchievements({ ...baseUser, streak: 21, totalCompleted: 21 }).includes("streak_21"));
    assert.ok(checkNewAchievements({ ...baseUser, streak: 30, totalCompleted: 30 }).includes("streak_30"));
  });

  it("unlocks lv_5 when level >= 5", () => {
    assert.ok(checkNewAchievements({ ...baseUser, level: 5, totalCompleted: 25 }).includes("lv_5"));
  });

  it("does not re-unlock already earned achievements", () => {
    const result = checkNewAchievements({ ...baseUser, totalCompleted: 1, achievements: ["first_practice"] });
    assert.ok(!result.includes("first_practice"));
  });

  it("unlocks skill_first when activeSkillId is set", () => {
    assert.ok(checkNewAchievements({ ...baseUser, activeSkillId: "social-conversation" }).includes("skill_first"));
  });

  it("unlocks multiple achievements at once", () => {
    const user = { ...baseUser, totalCompleted: 55, level: 11, streak: 30, activeSkillId: "test" };
    const result = checkNewAchievements(user);
    assert.ok(result.includes("first_practice"));
    assert.ok(result.includes("streak_7"));
    assert.ok(result.includes("streak_21"));
    assert.ok(result.includes("streak_30"));
    assert.ok(result.includes("lv_5"));
    assert.ok(result.includes("lv_10"));
    assert.ok(result.includes("task_50"));
    assert.ok(result.includes("skill_first"));
    assert.strictEqual(result.length, 8);
  });

  it("unlocks task_100 at 100 completed tasks", () => {
    const result = checkNewAchievements({ ...baseUser, totalCompleted: 100, activeSkillId: "test" });
    assert.ok(result.includes("task_100"));
  });
});
