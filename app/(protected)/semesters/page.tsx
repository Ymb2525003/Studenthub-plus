"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";

export default function SemestersPage() {
  const [semesters, setSemesters] = useState<any[]>([]);
  const [form, setForm] = useState({ title: "", year: new Date().getFullYear() });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadSemesters() {
    const response = await fetch("/api/semesters");
    const data = await response.json();
    setSemesters(Array.isArray(data) ? data : []);
  }

  useEffect(() => {
    loadSemesters();
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const response = await fetch("/api/semesters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });

    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(data.error || "Could not create semester");
      return;
    }

    setForm({ title: "", year: new Date().getFullYear() });
    loadSemesters();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Semester Management"
        title="Plan each study cycle"
        description="Create and review semesters so every subject and material stays attached to the right timeline."
      />

      <div className="grid gap-6 lg:grid-cols-[420px,1fr]">
        <Card className="p-6">
          <h2 className="text-xl font-semibold">Create semester</h2>
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <Input
              placeholder="Semester title"
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              required
            />
            <Input
              type="number"
              placeholder="Year"
              value={form.year}
              onChange={(event) => setForm({ ...form, year: Number(event.target.value) })}
              required
            />
            {error ? <Alert variant="error">{error}</Alert> : null}
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Add semester"}
            </Button>
          </form>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-semibold">Your semesters</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {semesters.length ? (
              semesters.map((semester) => (
                <Link key={semester._id} href={`/semesters/${semester._id}`}>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:border-accent/50 hover:bg-white/10 cursor-pointer">
                    <p className="font-medium">{semester.title}</p>
                    <p className="mt-2 text-sm text-slate-300">{semester.year}</p>
                  </div>
                </Link>
              ))
            ) : (
              <p className="text-sm text-slate-300">No semesters yet.</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
