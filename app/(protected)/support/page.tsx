"use client";

import { CalendarClock, CircleCheckBig, HeartPulse, MessageSquare } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";

const supportTypeLabels: Record<string, string> = {
  "support-message": "Support message",
  "check-in": "Check-in",
  "coping-guidance": "Coping guidance",
  "counseling-session": "Counseling session",
  "follow-up-note": "Follow-up note"
};

interface SupportSession {
  _id: string;
  supportType: string;
  message: string;
  scheduledAt?: string | null;
  status: "sent" | "scheduled" | "completed";
  studentStatus: "unread" | "read";
  counselorName: string;
  counselorEmail?: string;
  createdAt: string;
}

export default function SupportPage() {
  const [supportSessions, setSupportSessions] = useState<SupportSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");

  useEffect(() => {
    fetch("/api/support")
      .then((response) => response.json())
      .then((data) => {
        setSupportSessions(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function markAsRead(id: string) {
    setUpdatingId(id);
    const response = await fetch(`/api/support/${id}`, { method: "PATCH" });

    if (response.ok) {
      setSupportSessions((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, studentStatus: "read" } : item
        )
      );
    }

    setUpdatingId("");
  }

  if (loading) {
    return <Card className="p-6 text-sm text-slate-300">Loading support messages...</Card>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Emotional Support"
        description="Messages, check-ins, and session notes from your counselor."
        icon={<HeartPulse className="h-5 w-5" />}
      />

      {supportSessions.length === 0 ? (
        <Card className="p-8 text-center">
          <HeartPulse className="mx-auto mb-3 h-10 w-10 text-slate-500" />
          <p className="text-sm text-slate-400">No counselor support records yet.</p>
          <p className="mt-1 text-xs text-slate-500">
            When your invited counselor sends support, it will appear here.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {supportSessions.map((item) => {
            const unread = item.studentStatus === "unread";

            return (
              <Card
                key={item._id}
                className={`p-5 ${unread ? "border-accent/40 bg-accent/5" : ""}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-medium text-slate-200">
                        {supportTypeLabels[item.supportType] || "Support"}
                      </span>
                      <span
                        className={`rounded-full border px-3 py-1 font-medium ${
                          unread
                            ? "border-accent/30 bg-accent/10 text-accent"
                            : "border-white/10 bg-white/5 text-slate-400"
                        }`}
                      >
                        {unread ? "Unread" : "Read"}
                      </span>
                    </div>

                    <p className="whitespace-pre-wrap text-sm leading-6 text-slate-200">
                      {item.message}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5 text-accent">
                        <MessageSquare className="h-3.5 w-3.5" />
                        {item.counselorName}
                      </span>
                      <span>{new Date(item.createdAt).toLocaleString()}</span>
                      {item.scheduledAt ? (
                        <span className="inline-flex items-center gap-1.5 text-slate-300">
                          <CalendarClock className="h-3.5 w-3.5" />
                          {new Date(item.scheduledAt).toLocaleString()}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {unread ? (
                    <Button
                      variant="secondary"
                      className="shrink-0 gap-2"
                      onClick={() => markAsRead(item._id)}
                      disabled={updatingId === item._id}
                    >
                      <CircleCheckBig className="h-4 w-4" />
                      {updatingId === item._id ? "Updating..." : "Mark read"}
                    </Button>
                  ) : null}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
