"use client";

import { useEffect, useState } from "react";
import {
  loadUser,
  xpProgress,
  getLevelTitle,
  ACHIEVEMENTS,
  getBuiltinSkills,
  getAtomicSkills,
  getActiveSkillId,
  getCategoryLabel,
  getAllProgress,
  type UserState,
  type SkillCategory,
} from "@/lib/store";

const CATEGORIES: SkillCategory[] = ["social", "career", "learning", "health"];
const CATEGORY_ICONS: Record<SkillCategory, string> = {
  social: "💬", career: "💼", learning: "📚", health: "🧘",
};

export default function GrowthPage() {
  const [user, setUser] = useState<UserState | null>(null);
  const [activeSkillId, setActiveSkillIdState] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<SkillCategory | null>(null);
  const [allProgress, setAllProgress] = useState<{ atomicSkillId: string; level: number }[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    Promise.all([
      loadUser(),
      getActiveSkillId(),
      getAllProgress(),
    ]).then(([userData, activeId, progressData]) => {
      setUser(userData);
      setActiveSkillIdState(activeId);
      setAllProgress(progressData);
    });
  }, []);

  if (!mounted) return null;

  if (!user || user.totalCompleted === 0) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center">
        <div className="mb-4 text-6xl">🌱</div>
        <h1 className="mb-2 text-2xl font-bold">学习还未开始</h1>
        <p className="mb-8 text-white/60">选择一个技能，开始你的原子技能训练之旅</p>
        <a
          href="/skills"
          className="rounded-lg bg-[#3b82f6] px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#3b82f6]/25 transition-all hover:bg-[#2563eb]"
        >
          去选择技能 →
        </a>
      </div>
    );
  }

  const progress = xpProgress(user.totalCompleted);
  const progressPct = (progress.current / progress.needed) * 100;
  const title = getLevelTitle(user.level);
  const skills = getBuiltinSkills();

  const computeSummary = (skillId: string) => {
    const atomics = getAtomicSkills(skillId);
    const results = atomics.map((a) => {
      const p = allProgress.find((pr) => pr.atomicSkillId === a.id);
      return { atomicSkillId: a.id, proficiency: p?.level || 0 };
    });
    const avg = results.length > 0
      ? Math.round(results.reduce((s, r) => s + r.proficiency, 0) / results.length)
      : 0;
    return { average: avg, atomics: results, total: results.length, mastered: results.filter((r) => r.proficiency >= 100).length };
  };

  const filteredSkills = selectedCategory
    ? skills.filter((s) => s.category === selectedCategory)
    : skills;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">🌳 成长页</h1>

      {/* 等级卡片 */}
      <div className="mb-6 rounded-xl border border-white/10 bg-gradient-to-br from-[#3b82f6]/10 to-[#8b5cf6]/10 p-6 text-center">
        <p className="text-sm font-medium text-white/50">学习等级</p>
        <p className="mt-1 text-5xl font-black text-[#3b82f6]">
          Lv.{user.level}
        </p>
        <p className="mt-1 text-lg font-semibold text-[#8b5cf6]">{title}</p>
      </div>

      {/* 数据卡片 */}
      <div className="mb-6 grid grid-cols-4 gap-2">
        <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
          <p className="text-lg font-bold text-[#3b82f6]">{user.streak}</p>
          <p className="text-[10px] text-white/50">连续天数</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
          <p className="text-lg font-bold text-white">{user.totalCompleted}</p>
          <p className="text-[10px] text-white/50">累计练习</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
          <p className="text-lg font-bold text-[#8b5cf6]">{user.totalCompleted * 10}</p>
          <p className="text-[10px] text-white/50">经验值</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
          <p className="text-lg font-bold text-[#22c55e]">{allProgress.filter((p) => p.level >= 100).length}</p>
          <p className="text-[10px] text-white/50">精通原子</p>
        </div>
      </div>

      {/* 升级进度 */}
      <div className="mb-6 rounded-xl border border-white/10 bg-white/5 p-5">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium">升级进度</span>
          <span className="text-white/50">
            {progress.current} / {progress.needed} 练习
          </span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#3b82f6] to-[#8b5cf6] transition-all duration-700"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-white/40">
          再完成 {progress.needed - progress.current} 个练习即可升级
        </p>
      </div>

      {/* 连续打卡 */}
      <div className="mb-6 rounded-xl border border-white/10 bg-white/5 p-5">
        <h2 className="mb-3 font-medium">🔥 连续打卡</h2>
        <div className="flex items-center gap-2">
          {user.streak > 0 ? (
            Array.from({ length: Math.min(user.streak, 30) }).map((_, i) => (
              <div
                key={i}
                className="h-6 flex-1 rounded-md bg-gradient-to-b from-[#3b82f6]/80 to-[#3b82f6]/40"
              />
            ))
          ) : (
            <p className="text-sm text-white/40">还没有打卡记录</p>
          )}
        </div>
      </div>

      {/* 技能熟练度总览 */}
      <div className="mb-6 rounded-xl border border-white/10 bg-white/5 p-5">
        <h2 className="mb-3 font-medium">📊 技能熟练度</h2>

        {/* 分类筛选 */}
        <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`shrink-0 rounded-full px-3 py-1 text-xs transition-all ${
              !selectedCategory
                ? "bg-[#3b82f6] text-white"
                : "bg-white/10 text-white/60 hover:bg-white/20"
            }`}
          >
            全部
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs transition-all ${
                selectedCategory === cat
                  ? "bg-[#3b82f6] text-white"
                  : "bg-white/10 text-white/60 hover:bg-white/20"
              }`}
            >
              {CATEGORY_ICONS[cat]} {getCategoryLabel(cat)}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {filteredSkills.map((skill) => {
            const summary = computeSummary(skill.id);
            const atomics = getAtomicSkills(skill.id);
            const isActive = activeSkillId === skill.id;
            return (
              <div key={skill.id} className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{skill.icon}</span>
                    <span className="font-medium text-sm">{skill.name}</span>
                    {isActive && (
                      <span className="rounded-full bg-[#22c55e]/20 px-2 py-0.5 text-[9px] text-[#22c55e]">训练中</span>
                    )}
                  </div>
                  <span className={`text-xs font-medium ${
                    summary.average >= 70 ? "text-[#22c55e]" :
                    summary.average >= 30 ? "text-[#f59e0b]" : "text-white/40"
                  }`}>
                    {summary.average}%
                  </span>
                </div>

                {/* 总体进度条 */}
                <div className="mb-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#3b82f6] to-[#8b5cf6] transition-all"
                    style={{ width: `${summary.average}%` }}
                  />
                </div>

                {/* Atomic Skill 列表 */}
                <div className="space-y-1">
                  {atomics.map((a) => {
                    const p = summary.atomics.find((sp) => sp.atomicSkillId === a.id);
                    const prof = p?.proficiency || 0;
                    return (
                      <div key={a.id} className="flex items-center gap-2 text-xs">
                        <div className="h-1.5 w-1.5 shrink-0 rounded-full bg-white/20" />
                        <span className="flex-1 text-white/60 truncate">{a.name}</span>
                        <div className="flex items-center gap-1">
                          <div className="h-1 w-12 overflow-hidden rounded-full bg-white/10">
                            <div
                              className={`h-full rounded-full ${
                                prof >= 100 ? "bg-[#22c55e]" :
                                prof >= 50 ? "bg-[#3b82f6]" :
                                prof >= 20 ? "bg-[#f59e0b]" : "bg-white/20"
                              }`}
                              style={{ width: `${Math.max(prof, 4)}%` }}
                            />
                          </div>
                          <span className="w-6 text-right text-white/40">{prof}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 成就徽章 */}
      <div className="rounded-xl border border-white/10 bg-white/5 p-5">
        <h2 className="mb-3 font-medium">🏅 成就徽章</h2>
        <div className="grid grid-cols-5 gap-2">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = user.achievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`group relative flex flex-col items-center rounded-xl p-2 text-center transition-all ${
                  unlocked
                    ? "bg-[#f59e0b]/10 ring-1 ring-[#f59e0b]/30"
                    : "bg-white/[0.03] opacity-40 grayscale"
                }`}
                title={ach.description}
              >
                <span className="text-xl">{ach.icon}</span>
                <p className="mt-0.5 text-[9px] font-medium leading-tight text-white/70">
                  {ach.title}
                </p>
                <div className="absolute -bottom-1 left-1/2 z-10 hidden -translate-x-1/2 translate-y-full rounded-lg bg-[#1e293b] px-2 py-1 text-[10px] text-white/80 shadow-lg group-hover:block whitespace-nowrap">
                  {ach.description}
                </div>
              </div>
            );
          })}
        </div>
        {user.achievements.length === 0 && (
          <p className="mt-3 text-center text-xs text-white/40">
            完成练习来解锁成就徽章
          </p>
        )}
      </div>
    </div>
  );
}
