"use client";

import { AlertTriangle, Calendar, ClipboardList, Square, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";

const DEFAULT_SEMESTER_STORAGE_KEY = "studenthub.defaultSemesterId";

export default function TasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [semesters, setSemesters] = useState<any[]>([]);
  const [selectedSemesterId, setSelectedSemesterId] = useState("");
  const [defaultSemesterId, setDefaultSemesterId] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadTasks(semesterId?: string) {
    const url = semesterId ? `/api/tasks?semesterId=${encodeURIComponent(semesterId)}` : "/api/tasks";
    const res = await fetch(url);
    if (res.ok) {
      setTasks(await res.json());
    }
    setLoading(false);
  }

  async function loadInitialData() {
    setLoading(true);
    const dashboardResponse = await fetch("/api/dashboard");
    const dashboard = dashboardResponse.ok ? await dashboardResponse.json() : null;
    const savedSemesterId =
      typeof window !== "undefined"
        ? window.localStorage.getItem(DEFAULT_SEMESTER_STORAGE_KEY) || ""
        : "";
    const semestersList = dashboard?.semesters || [];
    const preferredSemesterId =
      savedSemesterId ||
      dashboard?.defaultSemesterId ||
      dashboard?.activeSemester?._id ||
      semestersList[0]?._id ||
      "";

    setSemesters(semestersList);
    setDefaultSemesterId(dashboard?.defaultSemesterId || savedSemesterId || "");
    setSelectedSemesterId(preferredSemesterId);
    await loadTasks(preferredSemesterId);
  }

  useEffect(() => {
    loadInitialData();
  }, []);

  async function handleToggle(taskId: string, done: boolean) {
    await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done }),
    });
    loadTasks(selectedSemesterId);
  }

  async function handleDelete(taskId: string) {
    await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
    loadTasks(selectedSemesterId);
  }

  function handleSemesterChange(semesterId: string) {
    setSelectedSemesterId(semesterId);
    setLoading(true);
    loadTasks(semesterId);
  }

  const now = new Date();
  const pending = tasks
    .filter((task) => !task.done)
    .sort((a, b) => {
      const aDate = a.dueDate ? new Date(a.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
      const bDate = b.dueDate ? new Date(b.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
      return aDate - bDate;
    });

  const bySubject: Record<string, { subject: any; tasks: any[] }> = {};
  for (const task of pending) {
    const sid = task.subjectId?._id || task.subjectId || "general";
    if (!bySubject[sid]) {
      bySubject[sid] = {
        subject: task.subjectId,
        tasks: [],
      };
    }
    bySubject[sid].tasks.push(task);
  }

  if (loading) return <Card className="p-6 text-sm text-slate-300">Loading tasks...</Card>;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tasks"
        title="Active task list"
        description="Only unfinished tasks are shown. Missed deadlines stay visible and are marked as overdue."
        action={
          semesters.length > 1 ? (
            <div className="flex flex-wrap items-center gap-2">
              {selectedSemesterId && selectedSemesterId === defaultSemesterId ? (
                <span className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
                  Default
                </span>
              ) : null}
              <Select
                className="w-auto"
                value={selectedSemesterId}
                onChange={(event) => handleSemesterChange(event.target.value)}
              >
                {semesters.map((semester: any) => (
                  <option key={semester._id} value={semester._id}>
                    {semester.title} ({semester.year})
                  </option>
                ))}
              </Select>
            </div>
          ) : null
        }
      />

      {pending.length === 0 ? (
        <Card className="p-6 text-center text-sm text-slate-300">
          <ClipboardList className="mx-auto mb-3 h-8 w-8 text-slate-500" />
          <p>No active tasks right now.</p>
          <p className="mt-1 text-xs text-slate-400">
            Completed tasks are hidden from this active list.
          </p>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(bySubject).map(([sid, group]) => (
            <Card key={sid} className="p-5">
              <div className="mb-4 flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-amber-400" />
                <h2 className="font-semibold">{group.subject?.name || "General tasks"}</h2>
                {group.subject?.code ? (
                  <span className="text-xs uppercase tracking-wider text-slate-400">{group.subject.code}</span>
                ) : null}
                <span className="ml-auto rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-400">
                  {group.tasks.length} active
                </span>
              </div>
              <div className="space-y-2">
                {group.tasks.map((task: any) => {
                  const isOverdue = task.dueDate ? new Date(task.dueDate) < now : false;

                  return (
                    <div
                      key={task._id}
                      className={`flex items-start gap-3 rounded-2xl border p-4 ${
                        isOverdue ? "border-rose-400/30 bg-rose-500/10" : "border-amber-500/20 bg-amber-500/5"
                      }`}
                    >
                      <button
                        onClick={() => handleToggle(task._id, true)}
                        className={`mt-0.5 shrink-0 transition ${
                          isOverdue ? "text-rose-300 hover:text-rose-200" : "text-slate-500 hover:text-amber-400"
                        }`}
                        title="Mark done"
                      >
                        <Square className="h-5 w-5" />
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <p className="truncate font-medium">
                            {task.materialId?.title || task.description || "Task"}
                          </p>
                          {isOverdue ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-rose-300/30 bg-rose-400/10 px-2.5 py-1 text-xs font-medium text-rose-200">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              Overdue
                            </span>
                          ) : null}
                        </div>
                        {task.note ? <p className="mt-1 text-sm text-slate-300">{task.note}</p> : null}
                        <div className="mt-1 flex items-center gap-3">
                          <p className="text-xs uppercase tracking-wider text-slate-500">
                            {task.materialId?.type || "material"}
                          </p>
                          {task.dueDate ? (
                            <span className={`flex items-center gap-1 text-xs ${isOverdue ? "text-rose-200" : "text-amber-400"}`}>
                              <Calendar className="h-3 w-3" />
                              {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                          ) : null}
                        </div>
                      </div>
                      <button
                        onClick={() => handleDelete(task._id)}
                        className="shrink-0 rounded-lg p-1.5 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400"
                        title="Remove task"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
