"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getTodayPractices,
  getAtomicSkill,
  getSkill,
  getActiveSkillId,
  getAtomicProgress,
  submitPractice,
  type PracticeDTO,
} from "@/lib/store";

const MOOD_OPTIONS = [
  { value: 1, emoji: "😞", label: "很差" },
  { value: 2, emoji: "😐", label: "一般" },
  { value: 3, emoji: "🙂", label: "不错" },
  { value: 4, emoji: "😊", label: "很好" },
  { value: 5, emoji: "🤩", label: "超棒" },
];

interface EditState { reflection: string; mood: number; difficulty: number; }

export default function SubmitPage() {
  const router = useRouter();
  const [practiceId, setPracticeId] = useState("");
  const [atomicName, setAtomicName] = useState("");
  const [atomicDesc, setAtomicDesc] = useState("");
  const [skillName, setSkillName] = useState("");
  const [skillIcon, setSkillIcon] = useState("");
  const [currentProf, setCurrentProf] = useState(0);
  const [edit, setEdit] = useState<EditState>({ reflection: "", mood: 3, difficulty: 3 });
  const [submitted, setSubmitted] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    (async () => {
      const skillId = await getActiveSkillId();
      if (skillId) {
        const skill = getSkill(skillId);
        if (skill) { setSkillName(skill.name); setSkillIcon(skill.icon); }
      }

      const todayPractices = await getTodayPractices();
      if (todayPractices.length > 0) {
        const p = todayPractices[0];
        setPracticeId(p.id);
        const atomic = getAtomicSkill(p.atomicSkillId);
        if (atomic) { setAtomicName(atomic.name); setAtomicDesc(atomic.description); }
        const prog = await getAtomicProgress(p.atomicSkillId);
        setCurrentProf(prog.proficiency);
      }
    })();
  }, []);

  const handleSubmit = async () => {
    if (!practiceId) return;
    await submitPractice(practiceId, "completed", edit.reflection, edit.mood);
    setSubmitted(true);
  };

  if (!mounted) return null;

  if (submitted) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center">
        <div className="mb-4 text-6xl">🎉</div>
        <h1 className="mb-2 text-2xl font-bold">练习完成！</h1>
        <p className="mb-2 text-white/60">今天练好了 1 个 Atomic Skill</p>
        {currentProf > 0 && (
          <div className="mb-6">
            <p className="text-sm text-white/40">熟练度</p>
            <p className="text-3xl font-black text-[#3b82f6]">{Math.min(100, currentProf + (currentProf === 0 ? 20 : 5))}%</p>
          </div>
        )}
        <div className="flex gap-3">
          <button onClick={() => router.push("/growth")} className="rounded-lg bg-[#3b82f6] px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#3b82f6]/25 transition-all hover:bg-[#2563eb]">查看成长 →</button>
          <button onClick={() => router.push("/")} className="rounded-lg border border-white/10 bg-white/5 px-6 py-2.5 text-sm font-medium transition-all hover:bg-white/10">返回首页</button>
        </div>
      </div>
    );
  }

  if (!practiceId) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center">
        <div className="mb-4 text-6xl">✍️</div>
        <h1 className="mb-2 text-2xl font-bold">还没有练习</h1>
        <p className="mb-8 text-white/60">今天还没有练习记录，先去完成练习</p>
        <button onClick={() => router.push("/tasks")} className="rounded-lg bg-[#3b82f6] px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[#2563eb]">去今日练习 →</button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-1 flex items-center gap-2">
        <h1 className="text-2xl font-bold">✍️ 记录反思</h1>
        {skillName && <span className="rounded-full bg-[#3b82f6]/20 px-3 py-0.5 text-sm text-[#3b82f6]">{skillIcon} {skillName}</span>}
      </div>
      <p className="mb-6 text-sm text-white/50">为今天的训练写下你的感受</p>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <div className="mb-5 rounded-xl border border-[#3b82f6]/20 bg-[#3b82f6]/5 p-4">
          <p className="text-xs font-medium text-white/40 mb-1">今天练的 Atomic Skill</p>
          <p className="font-semibold text-white">{atomicName}</p>
          <p className="text-sm text-white/50 mt-0.5">{atomicDesc}</p>
        </div>

        <div className="mb-5">
          <p className="mb-2 text-sm font-medium text-white/60">发生了什么？</p>
          <textarea placeholder="描述你练习时的场景、感受、结果…" value={edit.reflection} onChange={(e) => setEdit((p) => ({ ...p, reflection: e.target.value }))} rows={4} className="w-full resize-none rounded-xl border border-white/10 bg-transparent p-4 text-sm text-white outline-none transition-all placeholder:text-white/30 focus:border-[#3b82f6]" />
        </div>

        <div className="mb-6 grid grid-cols-2 gap-4">
          <div>
            <p className="mb-2 text-sm font-medium text-white/60">完成心情</p>
            <div className="flex gap-2">
              {MOOD_OPTIONS.map((opt) => (
                <button key={opt.value} type="button" onClick={() => setEdit((p) => ({ ...p, mood: opt.value }))} className={`rounded-lg px-3 py-2 text-lg transition-all ${edit.mood === opt.value ? "bg-[#3b82f6]/20 ring-1 ring-[#3b82f6]" : "bg-white/5 hover:bg-white/10"}`}>{opt.emoji}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-white/60">难度自评</p>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((v) => (
                <button key={v} type="button" onClick={() => setEdit((p) => ({ ...p, difficulty: v }))} className={`rounded-lg px-2 py-2 text-sm transition-all ${edit.difficulty === v ? "bg-[#8b5cf6]/20 ring-1 ring-[#8b5cf6]" : "bg-white/5 hover:bg-white/10"}`}>{String("★").repeat(v)}{String("☆").repeat(5 - v)}</button>
              ))}
            </div>
          </div>
        </div>

        <div className="mb-6 rounded-xl bg-white/[0.03] p-3">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-white/40">熟练度变化</span>
            <span className="text-white/50">{currentProf}% → {Math.min(100, currentProf + (currentProf === 0 ? 20 : 5))}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-[#3b82f6] to-[#8b5cf6]" style={{ width: `${Math.min(100, currentProf + (currentProf === 0 ? 20 : 5))}%` }} />
          </div>
        </div>

        <button onClick={handleSubmit} className="w-full rounded-xl bg-[#3b82f6] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#3b82f6]/25 transition-all hover:bg-[#2563eb] active:scale-[0.98]">提交反思 ✅</button>
      </div>
    </div>
  );
}
