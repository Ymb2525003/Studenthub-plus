import { cn } from "@/lib/utils";

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn("h-2 rounded-full bg-white/10", className)}>
      <div
        className="h-2 rounded-full bg-gradient-to-r from-accent to-sky-400 transition-all duration-300"
        style={{ width: `${Math.max(4, value)}%` }}
      />
    </div>
  );
}
