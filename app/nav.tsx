"use client";

import { useAuth } from "@/lib/use-auth";
import { useRouter } from "next/navigation";

export function Nav() {
  const { user, logout } = useAuth();
  const router = useRouter();

  if (!user) {
    return (
      <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#0f172a]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <a href="/" className="text-lg font-bold text-[#3b82f6]">
            LOS
          </a>
          <div className="flex items-center gap-4 text-sm font-medium text-white/60">
            <a href="/login" className="hover:text-[#3b82f6] transition-colors">
              登录
            </a>
            <a
              href="/register"
              className="rounded-lg bg-[#3b82f6] px-4 py-1.5 text-sm font-semibold text-white transition-all hover:bg-[#2563eb]"
            >
              注册
            </a>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#0f172a]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
        <a href="/" className="text-lg font-bold text-[#3b82f6]">
          LOS
        </a>
        <div className="flex items-center gap-4 text-sm font-medium text-white/60">
          <a href="/" className="hover:text-[#3b82f6] transition-colors">
            首页
          </a>
          <a href="/skills" className="hover:text-[#3b82f6] transition-colors">
            技能
          </a>
          <a href="/tasks" className="hover:text-[#3b82f6] transition-colors">
            练习
          </a>
          <a href="/submit" className="hover:text-[#3b82f6] transition-colors">
            提交
          </a>
          <a href="/growth" className="hover:text-[#3b82f6] transition-colors">
            成长
          </a>
          <button
            onClick={() => { logout(); router.push("/login"); }}
            className="text-xs text-white/40 hover:text-white/60 transition-colors"
          >
            {user.name} · 退出
          </button>
        </div>
      </div>
    </nav>
  );
}
