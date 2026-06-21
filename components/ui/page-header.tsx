import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  description,
  icon,
  action
}: {
  eyebrow?: string;
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-slate-950/40 p-6 shadow-glow sm:flex-row sm:items-end sm:justify-between">
      <div className="flex gap-4">
        {icon ? (
          <div className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent/10 text-accent">
            {icon}
          </div>
        ) : null}
        <div>
          {eyebrow ? <p className="mb-2 text-xs uppercase tracking-[0.3em] text-accent">{eyebrow}</p> : null}
          <h1 className="text-3xl font-semibold">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">{description}</p>
        </div>
      </div>
      {action}
    </div>
  );
}
