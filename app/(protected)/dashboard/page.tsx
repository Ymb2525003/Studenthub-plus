"use client";

import { Activity, AlertTriangle, BookCopy, CircleCheckBig, ClipboardList, HeartPulse } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { StatCard } from "@/components/ui/stat-card";

const icons = [
  <BookCopy key="a" className="h-5 w-5 text-accent" />,
  <CircleCheckBig key="b" className="h-5 w-5 text-accent" />,
  <Activity key="c" className="h-5 w-5 text-accent" />,
  <HeartPulse key="d" className="h-5 w-5 text-accent" />
];

const DEFAULT_SEMESTER_STORAGE_KEY = "studenthub.defaultSemesterId";

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [savingDefault, setSavingDefault] = useState(false);
  const [defaultError, setDefaultError] = useState("");

  async function loadDashboard(semesterId?: string) {
    setLoading(true);
    const savedSemesterId =
      semesterId ||
      (typeof window !== "undefined"
        ? window.localStorage.getItem(DEFAULT_SEMESTER_STORAGE_KEY) || undefined
        : undefined);
    const url = savedSemesterId
      ? `/api/dashboard?semesterId=${encodeURIComponent(savedSemesterId)}`
      : "/api/dashboard";

    try {
      const response = await fetch(url);

      if (!response.ok && savedSemesterId && !semesterId && typeof window !== "undefined") {
        window.localStorage.removeItem(DEFAULT_SEMESTER_STORAGE_KEY);
        const fallbackResponse = await fetch("/api/dashboard");
        setData(await fallbackResponse.json());
        return;
      }

      const value = await response.json();
      setData(value);

      if (value?.defaultSemesterId && typeof window !== "undefined") {
        window.localStorage.setItem(DEFAULT_SEMESTER_STORAGE_KEY, value.defaultSemesterId);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function setDefaultSemester() {
    const semesterId = data?.activeSemester?._id;
    if (!semesterId) return;

    setSavingDefault(true);
    setDefaultError("");
    const response = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ defaultSemesterId: semesterId })
    });

    if (response.ok) {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(DEFAULT_SEMESTER_STORAGE_KEY, semesterId);
      }
      setData((prev: any) => ({ ...prev, defaultSemesterId: semesterId }));
    } else {
      const result = await response.json().catch(() => null);
      setDefaultError(result?.error || "Could not save default semester");
    }
    setSavingDefault(false);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview"
        title="Your command center"
        description="Track academic load, tasks, progress, and wellness from one calm overview."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {(data?.cards || Array.from({ length: 4 })).map((card: any, index: number) => {
          const isTaskCard = card?.label === "Tasks due" && data?.role === "student";
          const cardEl = (
            <StatCard
              key={card?.label || index}
              label={card?.label || "Loading"}
              value={card?.value || "..."}
              icon={icons[index]}
            />
          );
          return isTaskCard ? (
            <Link key={card.label} href="/tasks" className="group">
              <div className="transition rounded-2xl ring-transparent ring-2 group-hover:ring-accent/40">
                {cardEl}
              </div>
            </Link>
          ) : (
            <div key={card?.label || index}>{cardEl}</div>
          );
        })}
      </div>

      {loading ? (
        <Card className="p-6 text-sm text-slate-300">Loading dashboard...</Card>
      ) : data?.role === "student" ? (
        <div className="grid gap-6 xl:grid-cols-[1.1fr,0.9fr]">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Active semester</h2>
              <div className="flex flex-wrap items-center justify-end gap-2">
                {data?.activeSemester && data?.defaultSemesterId === data.activeSemester._id ? (
                  <span className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
                    Default
                  </span>
                ) : data?.activeSemester ? (
                  <Button
                    variant="secondary"
                    className="px-3 py-1.5 text-xs"
                    onClick={setDefaultSemester}
                    disabled={savingDefault}
                  >
                    {savingDefault ? "Saving..." : "Set as default"}
                  </Button>
                ) : null}
                {data?.semesters?.length > 1 && (
                  <Select
                    className="w-auto"
                    value={data?.activeSemester?._id || ""}
                    onChange={(event) => {
                      const semesterId = event.target.value;
                      const semester = data.semesters.find((s: any) => s._id === semesterId);
                      if (semester) setData({ ...data, activeSemester: semester, subjects: [] });
                      loadDashboard(semesterId);
                    }}
                  >
                    {data.semesters.map((sem: any) => (
                      <option key={sem._id} value={sem._id}>
                        {sem.title} ({sem.year})
                      </option>
                    ))}
                  </Select>
                )}
              </div>
            </div>
            {defaultError ? (
              <p className="mt-3 text-sm text-rose-300">{defaultError}</p>
            ) : null}

            {data?.activeSemester ? (
              <div className="mt-5">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-lg font-semibold">{data.activeSemester.title}</p>
                      <p className="mt-1 text-sm text-slate-300">{data.activeSemester.year}</p>
                    </div>
                    <Link href={`/semesters/${data.activeSemester._id}`}>
                      <Button>Enter semester</Button>
                    </Link>
                  </div>
                </div>

                <h3 className="mt-6 text-lg font-semibold">Subjects</h3>
                <div className="mt-3 space-y-3">
                  {data?.subjects?.length ? (
                    data.subjects.map((subject: any) => (
                      <div key={subject._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <div className="mb-3 flex items-center justify-between">
                          <div>
                            <p className="font-medium">{subject.name}</p>
                            <p className="text-xs uppercase tracking-[0.24em] text-muted">{subject.code}</p>
                          </div>
                          {subject.totalTasks > 0 ? (
                            <p className="text-sm text-accent">
                              {subject.taskProgress}% ({subject.completedTasks}/{subject.totalTasks})
                            </p>
                          ) : null}
                        </div>
                        {subject.totalTasks > 0 ? (
                          <ProgressBar value={subject.taskProgress} />
                        ) : null}
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-300">
                      No subjects yet. Enter the semester to add subjects.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-5">
                <p className="text-sm text-slate-300">No semesters yet.</p>
                <Link href="/semesters" className="mt-3 inline-block">
                  <Button>Create your first semester</Button>
                </Link>
              </div>
            )}
          </Card>

          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold">Active reminders</h2>
              <div className="mt-5 space-y-3">
                {data?.reminders?.length ? (
                  data.reminders.map((reminder: any) => {
                    const overdue = Boolean(reminder.isOverdue);
                    return (
                    <div
                      key={reminder._id}
                      className={`rounded-2xl border p-4 ${overdue ? "border-rose-400/30 bg-rose-500/10" : "border-white/10 bg-white/5"}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-medium">{reminder.title}</p>
                        {overdue ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-rose-300/30 bg-rose-400/10 px-2.5 py-1 text-xs font-medium text-rose-200">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            Overdue
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-sm text-slate-300">
                        {new Date(reminder.date).toLocaleString()}
                      </p>
                    </div>
                    );
                  })
                ) : (
                  <p className="text-sm text-slate-300">No active reminders right now.</p>
                )}
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold">Active tasks</h2>
                <Link href="/tasks">
                  <Button variant="secondary" className="px-3 py-1.5 text-xs">View tasks</Button>
                </Link>
              </div>
              <div className="mt-5 space-y-3">
                {data?.tasks?.length ? (
                  data.tasks.map((task: any) => {
                    const overdue = Boolean(task.isOverdue);
                    return (
                      <div
                        key={task._id}
                        className={`rounded-2xl border p-4 ${overdue ? "border-rose-400/30 bg-rose-500/10" : "border-amber-400/20 bg-amber-500/5"}`}
                      >
                        <div className="flex items-start gap-3">
                          <ClipboardList className={`mt-0.5 h-4 w-4 shrink-0 ${overdue ? "text-rose-300" : "text-amber-300"}`} />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <p className="font-medium">{task.materialId?.title || task.description || "Task"}</p>
                              {overdue ? (
                                <span className="inline-flex items-center gap-1 rounded-full border border-rose-300/30 bg-rose-400/10 px-2.5 py-1 text-xs font-medium text-rose-200">
                                  <AlertTriangle className="h-3.5 w-3.5" />
                                  Overdue
                                </span>
                              ) : null}
                            </div>
                            {task.note ? <p className="mt-1 text-sm text-slate-300">{task.note}</p> : null}
                            <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-400">
                              {task.subjectId?.name ? <span>{task.subjectId.name}</span> : null}
                              {task.dueDate ? <span>{new Date(task.dueDate).toLocaleDateString()}</span> : null}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm text-slate-300">No active tasks right now.</p>
                )}
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-semibold">Recent reflections</h2>
              <div className="mt-5 space-y-3">
                {data?.journals?.length ? (
                  data.journals.map((entry: any) => (
                    <div key={entry._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                      <p className="line-clamp-2 text-sm text-slate-200">{entry.content}</p>
                      <p className="mt-2 text-xs uppercase tracking-[0.24em] text-accent">
                        {entry.mood || "No mood selected"}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-300">Your journal history will show up here.</p>
                )}
              </div>
            </Card>
          </div>
        </div>
      ) : data?.role === "lecturer" || data?.role === "counselor" ? (
        <div className="grid gap-6 xl:grid-cols-[1.1fr,0.9fr]">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Connected Students</h2>
              <Link href="/students">
                <Button>View all</Button>
              </Link>
            </div>
            <div className="mt-5 space-y-3">
              {data?.linkedStudents?.length ? (
                data.linkedStudents.map((student: any) => (
                  <Link
                    key={student._id}
                    href={`/students/${student._id}`}
                    className="block rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:border-accent/40"
                  >
                    <p className="font-medium">{student.name}</p>
                    <p className="text-sm text-slate-300">{student.email}</p>
                  </Link>
                ))
              ) : (
                <p className="text-sm text-slate-300">
                  No students connected yet. Students can invite you from their Invitations page.
                </p>
              )}
            </div>
          </Card>

          <div className="space-y-6">
            {data?.role === "counselor" ? (
              <Card className="p-6">
                <h2 className="text-xl font-semibold">Recent wellbeing signals</h2>
                <div className="mt-5 space-y-3">
                  {data?.moodTrend?.length ? (
                    data.moodTrend.map((signal: any) => (
                      <div
                        key={signal._id || signal.createdAt}
                        className="rounded-2xl border border-white/10 bg-white/5 p-4"
                      >
                        <p className="font-medium capitalize">{signal.mood || "No mood set"}</p>
                        <p className="text-sm text-slate-300">
                          {new Date(signal.createdAt).toLocaleString()}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-300">
                      Mood trends will appear as students begin journaling.
                    </p>
                  )}
                </div>
              </Card>
            ) : (
              <Card className="p-6">
                <h2 className="text-xl font-semibold">Academic view</h2>
                <p className="mt-3 text-sm leading-6 text-slate-300">
                  Open a connected student profile to review semesters, subjects, materials, and academic progress.
                </p>
                <Link href="/students" className="mt-5 inline-block">
                  <Button variant="secondary">Review students</Button>
                </Link>
              </Card>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1.1fr,0.9fr]">
          <Card className="p-6">
            <h2 className="text-xl font-semibold">System snapshot</h2>
            <div className="mt-5 space-y-3">
              <p className="text-sm text-slate-300">
                Use the Admin page to manage users.
              </p>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
