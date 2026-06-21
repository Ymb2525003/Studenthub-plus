"use client";

import { ArrowRight, BookOpen, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress";

export default function SemesterDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [semester, setSemester] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", code: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [subjectError, setSubjectError] = useState("");
  const [deletingSubjectId, setDeletingSubjectId] = useState("");

  async function loadSemester() {
    const response = await fetch(`/api/semesters/${id}`);
    if (!response.ok) {
      router.replace("/semesters");
      return;
    }
    const data = await response.json();
    setSemester(data);
    setLoading(false);
  }

  useEffect(() => {
    loadSemester();
  }, [id]);

  async function handleAddSubject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const response = await fetch("/api/subjects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, semesterId: id })
    });

    const data = await response.json();
    setSaving(false);

    if (!response.ok) {
      setError(data.error || "Could not create subject");
      return;
    }

    setForm({ name: "", code: "" });
    loadSemester();
  }

  async function handleDeleteSubject(subjectId: string, subjectName: string) {
    const confirmed = window.confirm(
      `Delete ${subjectName}? This will also remove its materials, folders, tasks, and related feedback.`
    );

    if (!confirmed) return;

    setDeletingSubjectId(subjectId);
    setSubjectError("");

    const response = await fetch(`/api/subjects/${subjectId}`, {
      method: "DELETE"
    });

    setDeletingSubjectId("");

    if (!response.ok) {
      const data = await response.json().catch(() => null);
      setSubjectError(data?.error || "Could not delete subject");
      return;
    }

    loadSemester();
  }

  if (loading) {
    return <Card className="p-6 text-sm text-slate-300">Loading semester...</Card>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <Link href="/semesters" className="text-accent hover:underline">Semesters</Link>
        <span>/</span>
        <span className="text-white">{semester?.title} ({semester?.year})</span>
      </div>

      <PageHeader
        eyebrow={`${semester?.title} · ${semester?.year}`}
        title="Subjects in this semester"
        description="Add and manage subjects for this semester. Click a subject to view its materials."
      />

      <div className="grid gap-6 lg:grid-cols-[420px,1fr]">
        <Card className="p-6">
          <h2 className="text-xl font-semibold">Add subject</h2>
          <form onSubmit={handleAddSubject} className="mt-5 space-y-4">
            <Input
              placeholder="Subject name"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              required
            />
            <Input
              placeholder="Subject code"
              value={form.code}
              onChange={(event) => setForm({ ...form, code: event.target.value })}
              required
            />
            {error ? <Alert variant="error">{error}</Alert> : null}
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Add subject"}
            </Button>
          </form>
        </Card>

        <div className="grid gap-4">
          {subjectError ? <Alert variant="error">{subjectError}</Alert> : null}
          {semester?.subjects?.length ? (
            semester.subjects.map((subject: any) => (
              <Card key={subject._id} className="group overflow-hidden p-0 transition hover:border-accent/40 hover:bg-white/[0.04]">
                <div className="flex flex-col gap-5 p-5 md:flex-row md:items-center md:justify-between">
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-accent/20 bg-accent/10 text-accent">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-lg font-semibold">{subject.name}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.18em] text-muted">
                          {subject.code}
                        </span>
                        {subject.totalTasks > 0 ? (
                          <span className="rounded-full border border-accent/20 bg-accent/10 px-3 py-1 text-xs text-accent">
                            {subject.completedTasks}/{subject.totalTasks} tasks
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <Link href={`/semesters/${id}/subjects/${subject._id}`}>
                      <Button variant="secondary" className="gap-2">
                        Open
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                    <button
                      type="button"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-2xl border border-rose-400/20 bg-rose-400/10 text-rose-300 transition hover:border-rose-300/50 hover:bg-rose-400 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 disabled:cursor-not-allowed disabled:opacity-60"
                      onClick={() => handleDeleteSubject(subject._id, subject.name)}
                      disabled={deletingSubjectId === subject._id}
                      aria-label={`Delete ${subject.name}`}
                      title={`Delete ${subject.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {subject.totalTasks > 0 ? (
                  <div className="border-t border-white/10 bg-slate-950/20 px-5 py-4">
                    <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
                      <span>Task progress</span>
                      <span className="text-accent">{subject.taskProgress}%</span>
                    </div>
                    <ProgressBar value={subject.taskProgress} />
                  </div>
                ) : null}
              </Card>
            ))
          ) : (
            <Card className="p-6 text-sm text-slate-300">No subjects yet. Add your first subject.</Card>
          )}
        </div>
      </div>
    </div>
  );
}
