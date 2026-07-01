// ============================================================
// LearningOS — Static Data Layer
// Contains: skill library, achievement definitions, pure utilities
// Business data moved to database (sql.js). No localStorage here.
// ============================================================

// ---- 类型定义 ----

export interface Skill {
  id: string;
  name: string;
  description: string;
  category: SkillCategory;
  icon: string;
}

export type SkillCategory = "social" | "career" | "learning" | "health";

export interface AtomicSkill {
  id: string;
  skillId: string;
  name: string;
  description: string;
  order: number;
  difficulty: 1 | 2 | 3;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
}

// ---- 日期工具 ----

export function getToday(): string {
  if (typeof window === "undefined") return "";
  const d = new Date();
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().split("T")[0];
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

// ---- 技能数据（预置多领域） ----

const BUILTIN_SKILLS: Skill[] = [
  { id: "social-conversation", name: "主动对话", description: "主动开启并维持一段自然对话", category: "social", icon: "💬" },
  { id: "social-listening", name: "深度倾听", description: "专注倾听，理解对方的真实意图", category: "social", icon: "👂" },
  { id: "career-meeting", name: "会议表达", description: "在会议中清晰、自信地表达观点", category: "career", icon: "🎯" },
  { id: "career-writing", name: "邮件写作", description: "写出清晰、专业、有影响力的邮件", category: "career", icon: "✉️" },
  { id: "learning-reading", name: "高效阅读", description: "有方法地阅读并吸收关键信息", category: "learning", icon: "📖" },
  { id: "learning-notetaking", name: "费曼笔记", description: "用自己的话复述学到的知识", category: "learning", icon: "✍️" },
  { id: "health-meditation", name: "正念冥想", description: "通过冥想提升专注力与情绪管理", category: "health", icon: "🧘" },
  { id: "health-microhabit", name: "微习惯养成", description: "用极小行动培养持久习惯", category: "health", icon: "🌱" },
];

const BUILTIN_ATOMIC_SKILLS: AtomicSkill[] = [
  // ---- 社交 · 主动对话 ----
  { id: "conv-1", skillId: "social-conversation", name: "向陌生人微笑点头", description: "在路上或公共场合，向一个陌生人微笑或点头示意", order: 1, difficulty: 1 },
  { id: "conv-2", skillId: "social-conversation", name: "用开放式提问开场", description: "问一个不能用「是/否」回答的问题", order: 2, difficulty: 2 },
  { id: "conv-3", skillId: "social-conversation", name: "对话中说出对方名字", description: "在对话中自然地使用对方的名字至少一次", order: 3, difficulty: 2 },
  { id: "conv-4", skillId: "social-conversation", name: "保持自然眼神接触", description: "对话时保持 3 秒以上的眼神接触", order: 4, difficulty: 2 },
  { id: "conv-5", skillId: "social-conversation", name: "用 follow-up 延续话题", description: "基于对方刚才说的内容追问一个细节", order: 5, difficulty: 3 },
  { id: "conv-6", skillId: "social-conversation", name: "做自我介绍", description: "在适当时机做简洁有力的自我介绍", order: 6, difficulty: 2 },
  { id: "conv-7", skillId: "social-conversation", name: "礼貌道别", description: "结束时表达感谢并期待下次交流", order: 7, difficulty: 1 },
  // ---- 社交 · 深度倾听 ----
  { id: "listn-1", skillId: "social-listening", name: "不打断对方", description: "对方说话时，不插话、不打断，让对方说完", order: 1, difficulty: 2 },
  { id: "listn-2", skillId: "social-listening", name: "非语言回应", description: "用点头、微笑、眼神给予回应，表明你在听", order: 2, difficulty: 1 },
  { id: "listn-3", skillId: "social-listening", name: "复述确认", description: "重复对方的关键词或总结大意以确认理解", order: 3, difficulty: 2 },
  { id: "listn-4", skillId: "social-listening", name: "不做评判先听完", description: "即使不同意，也让对方完整表达完再回应", order: 4, difficulty: 3 },
  // ---- 职场 · 会议表达 ----
  { id: "meet-1", skillId: "career-meeting", name: "至少发言一次", description: "在会议上主动发表至少一次观点", order: 1, difficulty: 3 },
  { id: "meet-2", skillId: "career-meeting", name: "观点+理由结构", description: "用「我的观点是…因为…」的结构表达", order: 2, difficulty: 2 },
  { id: "meet-3", skillId: "career-meeting", name: "不打断发言者", description: "他人发言时保持安静，记录要点待会再说", order: 3, difficulty: 1 },
  { id: "meet-4", skillId: "career-meeting", name: "提出建设性意见", description: "不只批评，附带改进方案或替代思路", order: 4, difficulty: 3 },
  // ---- 职场 · 邮件写作 ----
  { id: "mail-1", skillId: "career-writing", name: "明确主题行", description: "写一个能概括邮件核心的主题行", order: 1, difficulty: 1 },
  { id: "mail-2", skillId: "career-writing", name: "结论先行", description: "第一句就给出核心结论或请求", order: 2, difficulty: 2 },
  { id: "mail-3", skillId: "career-writing", name: "结构化正文", description: "用短段落和项目符号组织内容", order: 3, difficulty: 2 },
  { id: "mail-4", skillId: "career-writing", name: "明确下一步", description: "写清楚你希望对方做什么、何时完成", order: 4, difficulty: 1 },
  // ---- 学习 · 高效阅读 ----
  { id: "read-1", skillId: "learning-reading", name: "读 10 页书", description: "专注阅读至少 10 页，不做其他事", order: 1, difficulty: 1 },
  { id: "read-2", skillId: "learning-reading", name: "一句话总结", description: "用一句话概括今天读到的主要内容", order: 2, difficulty: 2 },
  { id: "read-3", skillId: "learning-reading", name: "标记一个金句", description: "摘录一句最有启发性的话", order: 3, difficulty: 1 },
  { id: "read-4", skillId: "learning-reading", name: "思考如何应用", description: "写下今天的内容可以用在生活/工作的什么地方", order: 4, difficulty: 3 },
  // ---- 学习 · 费曼笔记 ----
  { id: "note-1", skillId: "learning-notetaking", name: "用自己的话复述", description: "不抄原文，用你自己的语言解释一个概念", order: 1, difficulty: 2 },
  { id: "note-2", skillId: "learning-notetaking", name: "举一个例子", description: "为这个知识点举一个生活中的例子", order: 2, difficulty: 2 },
  { id: "note-3", skillId: "learning-notetaking", name: "指出不理解的部分", description: "诚实地写出你还没搞懂的地方", order: 3, difficulty: 3 },
  // ---- 健康 · 正念冥想 ----
  { id: "med-1", skillId: "health-meditation", name: "专注呼吸 5 分钟", description: "静坐 5 分钟，只关注自己的呼吸", order: 1, difficulty: 2 },
  { id: "med-2", skillId: "health-meditation", name: "身体扫描练习", description: "从头顶到脚趾，逐部位感受身体感觉", order: 2, difficulty: 2 },
  { id: "med-3", skillId: "health-meditation", name: "观察思绪不评判", description: "注意到走神后，温和地把注意力拉回呼吸", order: 3, difficulty: 3 },
  // ---- 健康 · 微习惯 ----
  { id: "habit-1", skillId: "health-microhabit", name: "做 2 分钟行动", description: "把一个想养成的习惯缩减到 2 分钟版本并执行", order: 1, difficulty: 1 },
  { id: "habit-2", skillId: "health-microhabit", name: "记录完成情况", description: "完成后在习惯追踪表上打勾", order: 2, difficulty: 1 },
  { id: "habit-3", skillId: "health-microhabit", name: "设计触发机制", description: "为习惯设计一个明确的触发条件，如「刷牙后立刻」", order: 3, difficulty: 2 },
];

// ---- 查询函数 ----

export function getBuiltinSkills(): Skill[] {
  return BUILTIN_SKILLS;
}

export function getSkill(skillId: string): Skill | undefined {
  return BUILTIN_SKILLS.find((s) => s.id === skillId);
}

export function getAtomicSkills(skillId: string): AtomicSkill[] {
  return BUILTIN_ATOMIC_SKILLS
    .filter((a) => a.skillId === skillId)
    .sort((a, b) => a.order - b.order);
}

export function getAtomicSkill(atomicSkillId: string): AtomicSkill | undefined {
  return BUILTIN_ATOMIC_SKILLS.find((a) => a.id === atomicSkillId);
}

export function getSkillsByCategory(category: SkillCategory): Skill[] {
  return BUILTIN_SKILLS.filter((s) => s.category === category);
}

export function getCategoryLabel(category: SkillCategory): string {
  const labels: Record<SkillCategory, string> = {
    social: "社交",
    career: "职场",
    learning: "学习",
    health: "健康",
  };
  return labels[category];
}

// ---- 等级称号 ----

const LEVEL_TITLES: Record<number, string> = {
  1: "学习新手", 2: "主动探索者", 3: "持续学习者", 4: "知识连接者",
  5: "系统思考者", 6: "深度实践者", 7: "反思达人", 8: "习惯养成者",
  9: "自律先锋", 10: "成长领航员", 11: "认知升级者", 12: "思维建筑师",
  13: "刻意练习者", 14: "知识萃取师", 15: "学习架构师", 16: "认知突破者",
  17: "元学习者", 18: "跨域连接者", 19: "模式识别者", 20: "系统进化者",
  21: "心智模型建造者", 22: "知识网络编织者", 23: "深度思考者",
  24: "创新实践者", 25: "学习生态构建者", 26: "认知重构者",
  27: "思维模型大师", 28: "知识体系搭建者", 29: "智慧追寻者",
  30: "成长大师", 31: "认知教练", 32: "思维导师", 33: "知识架构师",
  34: "深度学习引领者", 35: "元认知大师", 36: "学习哲学家",
  37: "认知科学家", 38: "思维进化推动者", 39: "知识创新者",
  40: "智慧传播者", 41: "认知领域开拓者", 42: "思维范式建立者",
  43: "知识文明建设者", 44: "学习革命者", 45: "认知巅峰探索者",
  46: "思维宇宙航行员", 47: "知识殿堂守护者", 48: "智慧之源",
  49: "认知之神", 50: "学习操作系统 · 终极版",
};

export function getLevelTitle(level: number): string {
  return LEVEL_TITLES[level] || `Lv.${level}`;
}

// ---- XP 计算（纯函数） ----

export function calcLevel(total: number): number {
  if (total < 5) return 1;
  return Math.floor(total / 5) + 1;
}

export function xpProgress(total: number): { current: number; needed: number } {
  return { current: total % 5, needed: 5 };
}

// ---- 成就定义（静态） ----

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first_practice", title: "第一步", description: "完成第 1 次练习", icon: "🌱" },
  { id: "streak_7", title: "一周坚持", description: "连续打卡 7 天", icon: "🔥" },
  { id: "streak_21", title: "三周挑战", description: "连续打卡 21 天", icon: "🌟" },
  { id: "streak_30", title: "月度大师", description: "连续打卡 30 天", icon: "🏆" },
  { id: "lv_5", title: "系统入门", description: "达到 Lv.5", icon: "📘" },
  { id: "lv_10", title: "系统进化", description: "达到 Lv.10", icon: "📚" },
  { id: "task_50", title: "半百之旅", description: "累计完成 50 个练习", icon: "💎" },
  { id: "task_100", title: "世纪突破", description: "累计完成 100 个练习", icon: "👑" },
  { id: "pro_100", title: "炉火纯青", description: "任一 Atomic Skill 达到 100% 熟练度", icon: "⭐" },
  { id: "skill_first", title: "技能启航", description: "选择第一个技能", icon: "🚀" },
];

// ============================================================
// Runtime data — fetched from API (no localStorage)
// ============================================================

export interface UserState {
  activeSkillId: string | null;
  level: number;
  streak: number;
  totalCompleted: number;
  lastActiveDate: string | null;
  achievements: string[];
  dailyCount: number;
  reminderTime: string;
}

export interface PracticeDTO {
  id: string;
  atomicSkillId: string;
  status: string;
  notes: string | null;
}

export interface ProgressDTO {
  id: string;
  atomicSkillId: string;
  level: number;
}

// ---- Active Skill ----

export async function getActiveSkillId(): Promise<string | null> {
  try {
    const res = await fetch("/api/user/state");
    const data = await res.json();
    return data.activeSkillId || null;
  } catch {
    return null;
  }
}

export async function setActiveSkillId(skillId: string): Promise<void> {
  await fetch("/api/user/state", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ activeSkillId: skillId }),
  });
}

// ---- User State ----

export async function loadUser(): Promise<UserState> {
  try {
    const res = await fetch("/api/user/state");
    if (!res.ok) throw new Error("Failed to load user");
    return await res.json();
  } catch {
    return {
      activeSkillId: null, level: 1, streak: 0, totalCompleted: 0,
      lastActiveDate: null, achievements: [], dailyCount: 1, reminderTime: "09:00",
    };
  }
}

// ---- Practices ----

export async function getTodayPractices(): Promise<PracticeDTO[]> {
  try {
    const res = await fetch("/api/practices/today");
    const data = await res.json();
    return data.practices || [];
  } catch {
    return [];
  }
}

export async function submitPractice(
  practiceId: string,
  status: string,
  notes?: string,
  mood?: number,
  duration?: number,
): Promise<void> {
  await fetch("/api/practices/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ practiceId, status, notes, mood, duration }),
  });
}

// ---- Progress ----

export async function getAllProgress(): Promise<ProgressDTO[]> {
  try {
    const res = await fetch("/api/progress");
    const data = await res.json();
    return data.progress || [];
  } catch {
    return [];
  }
}

export async function getAtomicProgress(atomicSkillId: string): Promise<{ proficiency: number; practiceCount: number; lastPracticed: string | null }> {
  const all = await getAllProgress();
  const p = all.find((x) => x.atomicSkillId === atomicSkillId);
  return {
    proficiency: p?.level || 0,
    practiceCount: 0,
    lastPracticed: null,
  };
}

export async function getSkillProficiencySummary(skillId: string): Promise<{
  average: number;
  atomics: { atomicSkillId: string; proficiency: number }[];
  total: number;
  mastered: number;
}> {
  const atomics = BUILTIN_ATOMIC_SKILLS.filter((a) => a.skillId === skillId);
  const progress = await getAllProgress();

  const results = atomics.map((a) => {
    const p = progress.find((pr) => pr.atomicSkillId === a.id);
    return { atomicSkillId: a.id, proficiency: p?.level || 0 };
  });

  const avg = results.length > 0
    ? Math.round(results.reduce((s, r) => s + r.proficiency, 0) / results.length)
    : 0;

  return {
    average: avg,
    atomics: results,
    total: results.length,
    mastered: results.filter((r) => r.proficiency >= 100).length,
  };
}
