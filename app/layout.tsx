import type { Metadata } from "next";
import "./globals.css";
import { ErrorBoundary } from "@/lib/error-boundary";
import { Nav } from "./nav";

export const metadata: Metadata = {
  title: "LearningOS — 学习操作系统",
  description: "每天 10 分钟，像做系统更新一样升级自己。AI 驱动、原子技能、成长可视化。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans bg-[#0f172a] text-white">
        <Nav />
        <ErrorBoundary>
          <main className="flex-1">{children}</main>
        </ErrorBoundary>
      </body>
    </html>
  );
}
