"use client";

import { ReactNode } from "react";
import clsx from "clsx";

export function Pill({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "px-4 py-2 rounded-full border text-sm transition",
        selected
          ? "bg-black text-white border-black"
          : "bg-white text-black border-gray-300 hover:border-black"
      )}
      type="button"
    >
      {children}
    </button>
  );
}

export default function WizardShell({
  title,
  subtitle,
  step,
  totalSteps,
  children,
  canNext,
  onBack,
  onNext,
  nextLabel = "Continue",
}: {
  title: string;
  subtitle?: string;
  step: number; // 1-indexed
  totalSteps: number;
  children: ReactNode;
  canNext: boolean;
  onBack: () => void;
  onNext: () => void;
  nextLabel?: string;
}) {
  const pct = Math.round(((step - 1) / (totalSteps - 1)) * 100);

  return (
    <div className="min-h-screen bg-[#0b0b0b] text-white flex items-center justify-center p-6">
      <div className="w-full max-w-3xl rounded-3xl border border-white/10 bg-white/5 backdrop-blur p-8 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <div className="text-sm text-white/70">
            Step {step} of {totalSteps}
          </div>
          <div className="w-56 h-2 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full bg-white/80" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        {subtitle ? (
          <p className="mt-2 text-white/70 leading-relaxed">{subtitle}</p>
        ) : null}

        <div className="mt-8">{children}</div>

        <div className="mt-10 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="px-5 py-2.5 rounded-full border border-white/20 hover:border-white/50 transition"
          >
            Back
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={!canNext}
            className={clsx(
              "px-6 py-2.5 rounded-full transition font-medium",
              canNext
                ? "bg-white text-black hover:bg-white/90"
                : "bg-white/20 text-white/50 cursor-not-allowed"
            )}
          >
            {nextLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
