"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getActiveSkillId, getSkill } from "@/lib/store";

export default function TrainingPage() {
  const router = useRouter();
  const [skillName, setSkillName] = useState("");

  useEffect(() => {
    getActiveSkillId().then((id) => {
      if (id) {
        const s = getSkill(id);
        setSkillName(s ? s.name : "");
      }
    });
  }, []);

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center">
      <div className="mb-4 text-6xl">🧠</div>
      <h1 className="mb-2 text-2xl font-bold">每日练习</h1>
      <p className="mb-8 text-white/60">{skillName ? `正在训练「${skillName}」` : "还没选择技能"}</p>
      <div className="flex gap-3">
        <button onClick={() => router.push("/tasks")} className="rounded-lg bg-[#3b82f6] px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#3b82f6]/25 transition-all hover:bg-[#2563eb]">
          查看今日练习 →
        </button>
        <button onClick={() => router.push("/skills")} className="rounded-lg border border-white/10 bg-white/5 px-6 py-2.5 text-sm font-medium transition-all hover:bg-white/10">
          切换技能
        </button>
      </div>
    </div>
  );
}
