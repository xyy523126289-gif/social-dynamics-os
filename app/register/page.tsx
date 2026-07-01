"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { registerUser } from "@/lib/auth";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await registerUser(email.trim(), name.trim());
      router.push("/");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "注册失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-sm flex-col items-center justify-center px-4 py-24">
      <h1 className="mb-1 text-2xl font-bold">注册</h1>
      <p className="mb-8 text-sm text-white/50">创建你的 LearningOS 账号</p>

      <form onSubmit={handleRegister} className="w-full space-y-4">
        <div>
          <label className="mb-1 block text-sm text-white/60">邮箱</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition-all placeholder:text-white/30 focus:border-[#3b82f6]"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm text-white/60">名字（选填）</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="你的名字"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition-all placeholder:text-white/30 focus:border-[#3b82f6]"
          />
        </div>

        {error && <p className="text-sm text-[#ef4444]">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#3b82f6] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#3b82f6]/25 transition-all hover:bg-[#2563eb] disabled:opacity-50"
        >
          {loading ? "注册中…" : "注册并开始"}
        </button>
      </form>

      <p className="mt-6 text-sm text-white/40">
        已有账号？ <Link href="/login" className="text-[#3b82f6] hover:underline">登录</Link>
      </p>
    </div>
  );
}
