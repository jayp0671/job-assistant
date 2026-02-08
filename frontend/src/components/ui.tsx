import React from "react";

export function Card({
  children,
  className = "",
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <div
      className={[
        "rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur",
        "shadow-lg shadow-black/30",
        className,
      ].join(" ")}
    >
      {children}
    </div>
  );
}

export function Button({
  children,
  className = "",
  variant = "primary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
}) {
  const base =
    "rounded-xl px-4 py-2 text-sm font-medium transition active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary:
      "bg-indigo-500/90 hover:bg-indigo-500 text-white shadow-md shadow-indigo-500/20",
    secondary: "bg-white/10 hover:bg-white/15 text-white border border-white/10",
    ghost: "hover:bg-white/10 text-white/80",
    danger:
      "bg-rose-500/90 hover:bg-rose-500 text-white shadow-md shadow-rose-500/20",
  };
  return (
    <button className={[base, variants[variant], className].join(" ")} {...props}>
      {children}
    </button>
  );
}

export function Badge({
  children,
  className = "",
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <span
      className={[
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs",
        "border border-white/10 bg-white/5 text-white/80",
        className,
      ].join(" ")}
    >
      {children}
    </span>
  );
}

export function statusPill(status?: string) {
  const s = (status || "").toLowerCase();
  if (s.includes("not")) return "bg-white/5 text-white/70";
  if (s.includes("progress"))
    return "bg-amber-500/15 text-amber-200 border-amber-500/30";
  if (s.includes("submitted"))
    return "bg-sky-500/15 text-sky-200 border-sky-500/30";
  if (s.includes("interview"))
    return "bg-violet-500/15 text-violet-200 border-violet-500/30";
  if (s.includes("offer"))
    return "bg-emerald-500/15 text-emerald-200 border-emerald-500/30";
  if (s.includes("reject"))
    return "bg-rose-500/15 text-rose-200 border-rose-500/30";
  return "bg-white/5 text-white/70";
}
