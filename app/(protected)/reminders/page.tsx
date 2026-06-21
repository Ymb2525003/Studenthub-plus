"use client";

import { useEffect, useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";

export default function RemindersPage() {
  const [reminders, setReminders] = useState<any[]>([]);
  const [form, setForm] = useState({ title: "", date: "" });
  const [error, setError] = useState("");

  async function loadData() {
    const response = await fetch("/api/reminders");
    const data = await response.json();
    setReminders(Array.isArray(data) ? data : []);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const response = await fetch("/api/reminders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Could not create reminder");
      return;
    }

    setForm({ title: "", date: "" });
    loadData();
  }

  async function markDone(id: string) {
    await fetch(`/api/reminders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "done" })
    });
    loadData();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Reminders"
        title="Stay ahead of deadlines"
        description="Capture tasks and due dates, then check them off as your week moves forward."
      />

      <div className="grid gap-6 lg:grid-cols-[420px,1fr]">
        <Card className="p-6">
          <h2 className="text-xl font-semibold">Add reminder</h2>
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <Input
              placeholder="Task title"
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              required
            />
            <Input
              type="datetime-local"
              value={form.date}
              onChange={(event) => setForm({ ...form, date: event.target.value })}
              required
            />
            {error ? <Alert variant="error">{error}</Alert> : null}
            <Button type="submit">Add reminder</Button>
          </form>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-semibold">Upcoming tasks</h2>
          <div className="mt-5 space-y-3">
            {reminders.length ? (
              reminders.map((reminder) => (
                <div
                  key={reminder._id}
                  className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <p className="font-medium">{reminder.title}</p>
                    <p className="text-sm text-slate-300">{new Date(reminder.date).toLocaleString()}</p>
                  </div>
                  {reminder.status === "done" ? (
                    <span className="text-sm text-emerald-300">Completed</span>
                  ) : (
                    <Button variant="secondary" onClick={() => markDone(reminder._id)}>
                      Mark completed
                    </Button>
                  )}
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-300">No reminders yet.</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
