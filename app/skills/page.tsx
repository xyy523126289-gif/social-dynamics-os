"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getCategoryLabel,
  getActiveSkillId,
  setActiveSkillId,
  type SkillCategory,
} from "@/lib/store";

interface AtomicSkillDTO {
  id: string;
  name: string;
  description: string;
  order: number;
  difficulty: number;
}

interface SkillDTO {
  id: string;
  name: string;
  description: string;
  category: string;
  categoryLabel: string;
  icon: string;
  proficiency: number;
  atomicSkills: AtomicSkillDTO[];
}

const CATEGORIES: SkillCategory[] = ["social", "career", "learning", "health"];
const CATEGORY_ICONS: Record<SkillCategory, string> = {
  social: "💬", career: "💼", learning: "📚", health: "🧘",
};

export default function SkillsPage() {
  const router = useRouter();
  const [skills, setSkills] = useState<SkillDTO[]>([]);
  const [activeCategory, setActiveCategory] = useState<SkillCategory | null>(null);
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);
  const [activeSkillId, setLocalActive] = useState<string | null>(null);
  const [proficiencyMap, setProficiencyMap] = useState<Record<string, number>>({});
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    Promise.all([
      fetch("/api/skills").then((res) => res.json()),
      getActiveSkillId(),
    ]).then(([skillsData, activeId]) => {
      if (skillsData.skills) {
        setSkills(skillsData.skills);
        const map: Record<string, number> = {};
        for (const s of skillsData.skills as SkillDTO[]) {
          map[s.id] = s.proficiency;
        }
        setProficiencyMap(map);
      }
      setLocalActive(activeId);
    });
  }, []);

  if (!mounted) return null;

  const handleSelect = (skillId: string) => {
    setSelectedSkillId(skillId);
  };

  const handleConfirm = async () => {
    if (!selectedSkillId) return;
    await setActiveSkillId(selectedSkillId);
    router.push("/tasks");
  };

  const filteredSkills = activeCategory
    ? skills.filter((s) => s.category === activeCategory)
    : skills;

  const selectedSkill = selectedSkillId ? skills.find((s) => s.id === selectedSkillId) : null;
  const selectedAtomics = selectedSkill?.atomicSkills || [];

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-1 text-2xl font-bold">🎯 选择技能</h1>
      <p className="mb-6 text-sm text-white/50">一次只练一个技能。选择一个领域，系统会将其拆解为 Atomic Skill。</p>

      {activeSkillId && (
        <div className="mb-6 rounded-xl border border-[#3b82f6]/30 bg-[#3b82f6]/10 p-4">
          <p className="text-xs text-white/40 mb-1">当前训练</p>
          <p className="text-lg font-bold text-[#3b82f6]">{skills.find((s) => s.id === activeSkillId)?.icon} {skills.find((s) => s.id === activeSkillId)?.name}</p>
          <p className="text-xs text-white/40 mt-1">一次一个 Atomic Skill，逐项掌握</p>
          <button onClick={() => router.push("/tasks")} className="mt-2 rounded-lg bg-[#3b82f6] px-4 py-1.5 text-xs font-semibold text-white transition-all hover:bg-[#2563eb]">继续训练 →</button>
        </div>
      )}

      <div className="mb-6 flex gap-2 overflow-x-auto">
        <button onClick={() => setActiveCategory(null)} className={`shrink-0 rounded-full px-4 py-1.5 text-sm transition-all ${activeCategory === null ? "bg-[#3b82f6] text-white" : "bg-white/10 text-white/60 hover:bg-white/20"}`}>全部</button>
        {CATEGORIES.map((cat) => (
          <button key={cat} onClick={() => setActiveCategory(cat)} className={`shrink-0 rounded-full px-4 py-1.5 text-sm transition-all ${activeCategory === cat ? "bg-[#3b82f6] text-white" : "bg-white/10 text-white/60 hover:bg-white/20"}`}>
            {CATEGORY_ICONS[cat]} {getCategoryLabel(cat)}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filteredSkills.map((skill) => {
          const prof = proficiencyMap[skill.id] ?? 0;
          const isSelected = selectedSkillId === skill.id;
          const isActive = activeSkillId === skill.id;
          return (
            <button key={skill.id} onClick={() => handleSelect(skill.id)} className={`rounded-xl border p-4 text-left transition-all ${isSelected ? "border-[#3b82f6] bg-[#3b82f6]/10 ring-1 ring-[#3b82f6]" : isActive ? "border-[#22c55e]/40 bg-[#22c55e]/5" : "border-white/10 bg-white/5 hover:border-white/20"}`}>
              <div className="mb-1 flex items-center gap-2">
                <span className="text-xl">{skill.icon}</span>
                <span className="font-semibold">{skill.name}</span>
                {isActive && <span className="ml-auto rounded-full bg-[#22c55e]/20 px-2 py-0.5 text-[10px] text-[#22c55e]">训练中</span>}
              </div>
              <p className="mb-2 text-sm text-white/50">{skill.description}</p>
              {prof > 0 && (
                <div className="flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-gradient-to-r from-[#3b82f6] to-[#8b5cf6] transition-all" style={{ width: `${prof}%` }} />
                  </div>
                  <span className="text-xs text-white/40">{prof}%</span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {selectedSkill && (
        <div className="mt-8 rounded-xl border border-white/10 bg-white/5 p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-semibold">{selectedSkill.icon} {selectedSkill.name}</h2>
              <p className="text-xs text-white/40">{selectedAtomics.length} 个 Atomic Skill</p>
            </div>
            <span className="rounded-full bg-[#3b82f6]/20 px-3 py-1 text-[11px] text-[#3b82f6]">每次练 1 个</span>
          </div>
          <p className="mb-3 text-xs text-white/40">技能拆解 — 从易到难：</p>
          <ul className="space-y-2">
            {selectedAtomics.map((a) => (
              <li key={a.id} className="flex items-start gap-2 text-sm">
                <span className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${a.difficulty === 1 ? "bg-[#22c55e]" : a.difficulty === 2 ? "bg-[#f59e0b]" : "bg-[#ef4444]"}`} />
                <div>
                  <span className="text-white/80">{a.name}</span>
                  <span className="ml-2 text-xs text-white/40">{"●".repeat(a.difficulty)}{"○".repeat(3 - a.difficulty)}</span>
                </div>
              </li>
            ))}
          </ul>
          <button onClick={handleConfirm} className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-[#3b82f6] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#3b82f6]/25 transition-all hover:bg-[#2563eb] active:scale-[0.98]">
            选择「{selectedSkill.name}」— 开始训练 →
          </button>
        </div>
      )}
    </div>
  );
}
