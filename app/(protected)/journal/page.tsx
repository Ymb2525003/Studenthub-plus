"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getCopingPlan } from "@/lib/coping-strategies";
import { moodPalette } from "@/lib/utils";

export default function JournalPage() {
  const { data: session } = useSession();
  const [entries, setEntries] = useState<any[]>([]);
  const [trends, setTrends] = useState<any>(null);
  const [form, setForm] = useState({ content: "", mood: "good" });
  const [error, setError] = useState("");

  async function loadData() {
    if (session?.user?.role === "counselor") {
      const response = await fetch("/api/journal/trends");
      const data = await response.json();
      setTrends(data);
      return;
    }

    const response = await fetch("/api/journal");
    const data = await response.json();
    setEntries(Array.isArray(data) ? data : []);
  }

  useEffect(() => {
    if (session?.user?.role) {
      loadData();
    }
  }, [session?.user?.role]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const response = await fetch("/api/journal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Could not save journal entry");
      return;
    }

    setForm({ content: "", mood: "good" });
    loadData();
  }

  if (session?.user?.role === "counselor") {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Counselor View"
          title="Emotional trend monitor"
          description="Review anonymized mood patterns without exposing private journal text."
        />
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="p-6">
            <p className="text-sm text-muted">Total signals</p>
            <p className="mt-2 text-4xl font-semibold">{trends?.totalSignals || 0}</p>
          </Card>
          <Card className="p-6">
            <h2 className="text-xl font-semibold">Mood distribution</h2>
            <div className="mt-5 space-y-3">
              {trends?.trends ? (
                Object.entries(trends.trends).map(([mood, count]) => (
                  <div
                    key={mood}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4"
                  >
                    <p className={`font-medium capitalize ${moodPalette[mood] || ""}`}>{mood}</p>
                    <p>{String(count)}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-300">No mood data yet.</p>
              )}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const copingPlan = getCopingPlan(form.mood);
  const quickStrategy = copingPlan.strategies[0];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Well-being Journal"
        title="Reflect with clarity"
        description="Capture how you feel, keep a gentle record, and build awareness over time."
      />

      <div className="grid gap-6 lg:grid-cols-[420px,1fr]">
        <Card className="p-6">
          <h2 className="text-xl font-semibold">New entry</h2>
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <Textarea
              placeholder="What happened today? How are you doing?"
              value={form.content}
              onChange={(event) => setForm({ ...form, content: event.target.value })}
              required
            />
            <Select value={form.mood} onChange={(event) => setForm({ ...form, mood: event.target.value })}>
              <option value="great">Great</option>
              <option value="good">Good</option>
              <option value="okay">Okay</option>
              <option value="stressed">Stressed</option>
              <option value="burned-out">Burned-out</option>
            </Select>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-accent">Coping suggestion</p>
              <p className="mt-2 text-sm font-semibold">{quickStrategy.title}</p>
              <p className="mt-1 text-sm leading-6 text-slate-300">{quickStrategy.description}</p>
              <Link href="/coping" className="mt-3 inline-block">
                <Button variant="secondary" className="px-3 py-1.5 text-xs">
                  View strategies
                </Button>
              </Link>
            </div>
            {error ? <Alert variant="error">{error}</Alert> : null}
            <Button type="submit">Save reflection</Button>
          </form>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-semibold">Past entries</h2>
          <div className="mt-5 space-y-4">
            {entries.length ? (
              entries.map((entry) => (
                <div key={entry._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <p className={`text-sm font-medium capitalize ${moodPalette[entry.mood] || ""}`}>
                      {entry.mood || "No mood"}
                    </p>
                    <p className="text-xs text-muted">{new Date(entry.createdAt).toLocaleString()}</p>
                  </div>
                  <p className="text-sm leading-6 text-slate-200">{entry.content}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-300">No journal entries yet.</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
