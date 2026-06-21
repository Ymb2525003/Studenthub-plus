"use client";

import { ArrowRight, HeartPulse, LifeBuoy, NotebookPen, ShieldAlert, Wind } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { copingMoodOptions, getCopingPlan, type CopingMood } from "@/lib/coping-strategies";
import { cn } from "@/lib/utils";

type JournalEntry = {
  _id: string;
  mood?: CopingMood;
  createdAt: string;
};

export default function CopingPage() {
  const [selectedMood, setSelectedMood] = useState<CopingMood>("okay");
  const [selectedStrategy, setSelectedStrategy] = useState(0);
  const [recentEntries, setRecentEntries] = useState<JournalEntry[]>([]);

  useEffect(() => {
    fetch("/api/journal")
      .then((response) => response.json())
      .then((entries) => {
        if (!Array.isArray(entries)) return;
        setRecentEntries(entries.slice(0, 3));
        const latestMood = entries.find((entry) => entry.mood)?.mood;
        if (latestMood) {
          setSelectedMood(latestMood);
        }
      })
      .catch(() => {});
  }, []);

  const plan = getCopingPlan(selectedMood);
  const activeStrategy = plan.strategies[selectedStrategy] || plan.strategies[0];
  const latestEntry = recentEntries[0];

  const recoveryLevel = useMemo(() => {
    const order: Record<CopingMood, number> = {
      great: 88,
      good: 74,
      okay: 58,
      stressed: 36,
      "burned-out": 18
    };

    return order[selectedMood];
  }, [selectedMood]);

  function chooseMood(mood: CopingMood) {
    setSelectedMood(mood);
    setSelectedStrategy(0);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Coping Strategies"
        title="Steady your next step"
        description="Practical strategies matched to the student's current mood and recent reflection pattern."
        icon={<HeartPulse className="h-5 w-5" />}
        action={
          <Link href="/journal">
            <Button variant="secondary" className="gap-2">
              <NotebookPen className="h-4 w-4" />
              Open journal
            </Button>
          </Link>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[0.85fr,1.15fr]">
        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-accent">Mood check</p>
                <h2 className="mt-2 text-xl font-semibold">{plan.label}</h2>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-accent">
                <Wind className="h-6 w-6" />
              </div>
            </div>

            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              {copingMoodOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => chooseMood(option.value)}
                  className={cn(
                    "rounded-2xl border px-4 py-3 text-left text-sm transition",
                    selectedMood === option.value
                      ? "border-accent bg-accent text-slate-950"
                      : "border-white/10 bg-white/5 text-slate-200 hover:border-accent/50"
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-white/10 bg-slate-950/40 p-4">
              <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
                <span>Recovery bandwidth</span>
                <span>{recoveryLevel}%</span>
              </div>
              <div className="h-2 rounded-full bg-white/10">
                <div
                  className="h-2 rounded-full bg-accent transition-all"
                  style={{ width: `${recoveryLevel}%` }}
                />
              </div>
            </div>

            {latestEntry ? (
              <p className="mt-4 text-xs leading-5 text-slate-400">
                Latest journal signal: <span className="capitalize text-slate-200">{latestEntry.mood || "No mood"}</span>
              </p>
            ) : null}
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <LifeBuoy className="h-5 w-5 text-accent" />
              <h2 className="text-lg font-semibold">Support path</h2>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-300">{plan.supportNote}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/invitations">
                <Button variant="secondary" className="gap-2">
                  Invite support
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/journal">
                <Button variant="ghost" className="gap-2">
                  Reflect now
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-accent">Recommended now</p>
                <h2 className="mt-2 text-2xl font-semibold">{activeStrategy.title}</h2>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">{activeStrategy.description}</p>
              </div>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                {activeStrategy.timeframe}
              </span>
            </div>

            <div className="mt-6 grid gap-3">
              {activeStrategy.steps.map((step, index) => (
                <div key={step} className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-slate-950">
                    {index + 1}
                  </div>
                  <p className="text-sm leading-6 text-slate-200">{step}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold">Strategy queue</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">{plan.summary}</p>
            <div className="mt-5 grid gap-3">
              {plan.strategies.map((strategy, index) => (
                <button
                  key={strategy.title}
                  onClick={() => setSelectedStrategy(index)}
                  className={cn(
                    "rounded-2xl border p-4 text-left transition",
                    selectedStrategy === index
                      ? "border-accent bg-accent/10"
                      : "border-white/10 bg-white/5 hover:border-accent/40"
                  )}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-medium">{strategy.title}</p>
                      <p className="mt-1 text-sm leading-6 text-slate-400">{strategy.description}</p>
                    </div>
                    <span className="shrink-0 text-xs text-accent">{strategy.timeframe}</span>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          {selectedMood === "burned-out" ? (
            <Card className="border-rose-400/30 p-6">
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-1 h-5 w-5 shrink-0 text-rose-300" />
                <p className="text-sm leading-6 text-rose-100">
                  Burnout can make normal study tasks feel impossible. This plan focuses on recovery first and encourages immediate support if safety becomes a concern.
                </p>
              </div>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
