"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/use-auth";
import { getActiveSkillId, getSkill, getSkillProficiencySummary } from "@/lib/store";

export default function Home() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [activeSkill, setActiveSkill] = useState<{ name: string; icon: string; prof: number } | null>(null);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.push("/login");
      return;
    }

    getActiveSkillId().then((skillId) => {
      if (skillId) {
        const skill = getSkill(skillId);
        if (skill) {
          getSkillProficiencySummary(skillId).then((summary) => {
            setActiveSkill({ name: skill.name, icon: skill.icon, prof: summary.average });
          });
        }
      }
    });
  }, [user, loading, router]);

  if (loading || !user) return null;

  return (
    <main style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh", backgroundColor: "#0f172a", color: "white", fontFamily: "sans-serif" }}>
      <h1 style={{ fontSize: "40px", marginBottom: "8px" }}>🧠 LearningOS</h1>
      <p style={{ fontSize: "14px", opacity: 0.5, marginBottom: "4px", letterSpacing: "2px" }}>ATOMIC SKILL · DAILY PRACTICE · AI FEEDBACK</p>
      <p style={{ fontSize: "14px", opacity: 0.4, marginBottom: "24px" }}>欢迎回来，{user.name}</p>

      {activeSkill ? (
        <div style={{ marginBottom: "30px", padding: "20px", border: "1px solid rgba(59,130,246,0.3)", borderRadius: "12px", backgroundColor: "rgba(59,130,246,0.1)", width: "300px", textAlign: "center" }}>
          <p style={{ fontSize: "13px", opacity: 0.5, marginBottom: "4px" }}>当前训练</p>
          <p style={{ fontSize: "20px", fontWeight: "bold", marginBottom: "8px" }}>{activeSkill.icon} {activeSkill.name}</p>
          <div style={{ height: "6px", backgroundColor: "rgba(255,255,255,0.1)", borderRadius: "3px", overflow: "hidden", marginBottom: "4px" }}>
            <div style={{ height: "100%", width: `${activeSkill.prof}%`, background: "linear-gradient(90deg, #3b82f6, #8b5cf6)", borderRadius: "3px", transition: "width 0.5s" }} />
          </div>
          <p style={{ fontSize: "12px", opacity: 0.4 }}>熟练度 {activeSkill.prof}%</p>
        </div>
      ) : (
        <button onClick={() => router.push("/skills")} style={{ marginBottom: "30px", padding: "16px 32px", fontSize: "16px", borderRadius: "12px", border: "2px dashed rgba(255,255,255,0.2)", cursor: "pointer", backgroundColor: "transparent", color: "rgba(255,255,255,0.6)" }}>
          + 选择要训练的技能
        </button>
      )}

      <div style={{ display: "flex", gap: "12px" }}>
        {activeSkill ? (
          <button onClick={() => router.push("/tasks")} style={{ padding: "12px 24px", fontSize: "16px", borderRadius: "8px", border: "none", cursor: "pointer", backgroundColor: "#3b82f6", color: "white" }}>
            今日练习 →
          </button>
        ) : (
          <button onClick={() => router.push("/skills")} style={{ padding: "12px 24px", fontSize: "16px", borderRadius: "8px", border: "none", cursor: "pointer", backgroundColor: "#3b82f6", color: "white" }}>
            开始选择 →
          </button>
        )}
        <button onClick={() => router.push("/growth")} style={{ padding: "12px 24px", fontSize: "16px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.1)", cursor: "pointer", backgroundColor: "rgba(255,255,255,0.05)", color: "white" }}>
          查看成长
        </button>
      </div>
    </main>
  );
}
