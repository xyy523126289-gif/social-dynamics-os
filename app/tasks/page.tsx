"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getTodayPractices,
  getAtomicSkill,
  getSkill,
  getActiveSkillId,
  getAtomicProgress,
  getSkillProficiencySummary,
  submitPractice,
  type PracticeDTO,
} from "@/lib/store";

interface SessionDisplay {
  id: string;
  atomicSkillId: string;
  name: string;
  description: string;
  difficulty: 1 | 2 | 3;
  completed: boolean;
  proficiency: number;
  skillName: string;
  skillIcon: string;
  skillAverage: number;
}

export default function TasksPage() {
  const router = useRouter();
  const [session, setSession] = useState<SessionDisplay | null>(null);
  const [mounted, setMounted] = useState(false);

  const loadSession = async () => {
    const activeSkillId = await getActiveSkillId();
    if (!activeSkillId) { router.push("/skills"); return; }

    const skill = getSkill(activeSkillId);
    if (!skill) { router.push("/skills"); return; }

    const todayPractices = await getTodayPractices();
    if (todayPractices.length === 0) return;

    const p = todayPractices[0];
    const atomic = getAtomicSkill(p.atomicSkillId);
    const prog = await getAtomicProgress(p.atomicSkillId);
    const summary = await getSkillProficiencySummary(activeSkillId);

    setSession({
      id: p.id,
      atomicSkillId: p.atomicSkillId,
      name: atomic?.name || p.atomicSkillId,
      description: atomic?.description || "",
      difficulty: (atomic?.difficulty || 2) as 1 | 2 | 3,
      completed: p.status !== "pending",
      proficiency: prog.proficiency,
      skillName: skill.name,
      skillIcon: skill.icon,
      skillAverage: summary.average,
    });
  };

  useEffect(() => {
    setMounted(true);
    loadSession();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleRegenerate = async () => {
    setSession(null);
    // Clear today's data and regenerate by re-calling getTodayPractices
    // (the API picks the next lowest-proficiency atomic)
    const activeSkillId = await getActiveSkillId();
    if (!activeSkillId) return;

    // Fetch again from API — it will pick a new one
    const todayPractices = await getTodayPractices();
    if (todayPractices.length === 0) return;

    const p = todayPractices[0];
    const atomic = getAtomicSkill(p.atomicSkillId);
    const prog = await getAtomicProgress(p.atomicSkillId);
    const skill = getSkill(activeSkillId);
    const summary = await getSkillProficiencySummary(activeSkillId);

    setSession({
      id: p.id,
      atomicSkillId: p.atomicSkillId,
      name: atomic?.name || p.atomicSkillId,
      description: atomic?.description || "",
      difficulty: (atomic?.difficulty || 2) as 1 | 2 | 3,
      completed: p.status !== "pending",
      proficiency: prog.proficiency,
      skillName: skill?.name || "",
      skillIcon: skill?.icon || "",
      skillAverage: summary.average,
    });
  };

  const handleComplete = async () => {
    if (!session) return;
    await submitPractice(session.id, "completed", "", 3);
    setSession({ ...session, completed: true });
  };

  if (!mounted) return null;

  if (!session) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center">
        <div className="mb-4 text-6xl">📋</div>
        <h1 className="mb-2 text-2xl font-bold">没有训练任务</h1>
        <p className="mb-8 text-white/60">请先选择一个技能</p>
        <button onClick={() => router.push("/skills")} className="rounded-lg bg-[#3b82f6] px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#3b82f6]/25 transition-all hover:bg-[#2563eb]">去选择技能 →</button>
      </div>
    );
  }

  const diffLabel = (d: 1 | 2 | 3) => ({ 1: "简单", 2: "适中", 3: "挑战" })[d];
  const diffColors: Record<number, string> = { 1: "bg-[#22c55e]/20 text-[#22c55e]", 2: "bg-[#f59e0b]/20 text-[#f59e0b]", 3: "bg-[#ef4444]/20 text-[#ef4444]" };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-2 flex items-center gap-2">
        <span className="text-xl">{session.skillIcon}</span>
        <span className="font-medium text-white/60 text-sm">{session.skillName}</span>
        <span className="text-xs text-white/40">·</span>
        <span className="text-xs text-white/40">熟练度 {session.skillAverage}%</span>
      </div>
      <p className="mb-6 text-sm text-white/40">每日一个原子技能 · 今天只练这一个</p>

      <div className={`rounded-2xl border p-6 transition-all ${session.completed ? "border-[#3b82f6]/30 bg-[#3b82f6]/10" : "border-white/10 bg-gradient-to-br from-white/[0.06] to-white/[0.02]"}`}>
        <div className="mb-4 flex items-center justify-between">
          <span className={`rounded-full px-3 py-0.5 text-xs font-medium ${diffColors[session.difficulty]}`}>{diffLabel(session.difficulty)}</span>
        </div>

        <h2 className={`mb-2 text-xl font-bold leading-tight ${session.completed ? "text-white/40 line-through" : ""}`}>{session.name}</h2>
        <p className={`mb-6 text-sm leading-relaxed ${session.completed ? "text-white/30" : "text-white/60"}`}>{session.description}</p>

        <div className="mb-6">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="text-white/40">Atomic 熟练度</span>
            <span className="text-white/50 font-mono">{session.proficiency}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-[#3b82f6] to-[#8b5cf6] transition-all duration-700" style={{ width: `${session.proficiency}%` }} />
          </div>
        </div>

        <div className="flex items-center gap-3">
          {!session.completed ? (
            <button onClick={handleComplete} className="flex-1 rounded-xl bg-[#3b82f6] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#3b82f6]/25 transition-all hover:bg-[#2563eb] active:scale-[0.98]">
              ✅ 已完成 — 记录反思
            </button>
          ) : (
            <>
              <button onClick={() => setSession({ ...session, completed: false })} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white/60 transition-all hover:bg-white/10">↩️ 取消</button>
              <button onClick={() => router.push("/submit")} className="flex-1 rounded-xl bg-[#3b82f6] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#3b82f6]/25 transition-all hover:bg-[#2563eb]">去记录反思 →</button>
            </>
          )}
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4">
        <p className="mb-1 text-xs font-medium text-white/40">💡 练习提示</p>
        <p className="text-sm text-white/60">在真实场景中练习这个行为。完成后回来记录你的感受。{session.difficulty >= 3 && " 这个有挑战——先想好场景再去做。"}</p>
      </div>

      <div className="mt-6 text-center">
        <button onClick={handleRegenerate} className="text-xs text-white/30 transition-colors hover:text-white/50">换一个 Atomic Skill ↻</button>
      </div>
    </div>
  );
}
