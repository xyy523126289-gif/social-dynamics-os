"use client";

import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="mx-auto max-w-2xl px-4 py-24 text-center">
            <div className="mb-4 text-4xl">⚠️</div>
            <h2 className="mb-2 text-xl font-bold text-white">出了点小问题</h2>
            <p className="mb-6 text-sm text-white/50">
              请刷新页面重试。如果问题持续，可以尝试清除浏览器数据。
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.reload();
              }}
              className="rounded-lg bg-[#3b82f6] px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[#2563eb]"
            >
              刷新页面
            </button>
          </div>
        )
      );
    }

    return this.props.children;
  }
}
