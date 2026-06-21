import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function Alert({
  className,
  variant = "default",
  ...props
}: HTMLAttributes<HTMLDivElement> & { variant?: "default" | "error" | "success" }) {
  return (
    <div
      className={cn(
        "rounded-2xl border px-4 py-3 text-sm",
        variant === "default" && "border-white/10 bg-white/5 text-slate-200",
        variant === "error" && "border-rose-400/30 bg-rose-500/10 text-rose-100",
        variant === "success" && "border-emerald-400/30 bg-emerald-500/10 text-emerald-100",
        className
      )}
      {...props}
    />
  );
}
