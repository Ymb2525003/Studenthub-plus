"use client";

import { ArrowLeft, BookOpen, CalendarClock, FolderOpen, Heart, LifeBuoy, MessageSquare, Send, User } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ProgressBar } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { StatCard } from "@/components/ui/stat-card";
import { Textarea } from "@/components/ui/textarea";

const moodEmojis: Record<string, string> = {
  great: "Great",
  good: "Good",
  okay: "Okay",
  stressed: "Stress",
  "burned-out": "Burnout",
};

interface StudentData {
  student: {
    _id: string;
    name: string;
    email: string;
    universityId: string;
    profilePic: string;
    totalSemesters: number;
    currentSemester: number;
  };
  avgProgress: number;
  totalMaterials: number;
  semesters: Array<{
    _id: string;
    title: string;
    year: number;
    subjects: Array<{
      _id: string;
      name: string;
      code: string;
      progress: number;
    }>;
  }>;
  wellbeing?: {
    recentMoods: Record<string, number>;
    totalEntries: number;
  };
}

interface Feedback {
  _id: string;
  message: string;
  createdAt: string;
}

interface SupportSession {
  _id: string;
  supportType: string;
  message: string;
  scheduledAt?: string | null;
  status: "sent" | "scheduled" | "completed";
  studentStatus: "unread" | "read";
  createdAt: string;
}

const supportTypeLabels: Record<string, string> = {
  "support-message": "Support message",
  "check-in": "Check-in",
  "coping-guidance": "Coping guidance",
  "counseling-session": "Counseling session",
  "follow-up-note": "Follow-up note"
};

export default function StudentDetailPage() {
  const { studentId } = useParams<{ studentId: string }>();
  const { data: session } = useSession();
  const [data, setData] = useState<StudentData | null>(null);
  const [loading, setLoading] = useState(true);

  // Feedback
  const [feedbackList, setFeedbackList] = useState<Feedback[]>([]);
  const [newFeedback, setNewFeedback] = useState("");
  const [sendingFeedback, setSendingFeedback] = useState(false);
  const [feedbackError, setFeedbackError] = useState("");

  // Counselor support
  const [supportList, setSupportList] = useState<SupportSession[]>([]);
  const [supportType, setSupportType] = useState("support-message");
  const [supportMessage, setSupportMessage] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [sendingSupport, setSendingSupport] = useState(false);
  const [supportError, setSupportError] = useState("");

  useEffect(() => {
    fetch(`/api/lecturer/students/${studentId}`)
      .then((res) => res.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    if (session?.user?.role === "lecturer") {
      fetch(`/api/feedback?studentId=${studentId}`)
        .then((res) => res.json())
        .then((list) => setFeedbackList(list))
        .catch(() => {});
    }

    if (session?.user?.role === "counselor") {
      fetch(`/api/support?studentId=${studentId}`)
        .then((res) => res.json())
        .then((list) => setSupportList(Array.isArray(list) ? list : []))
        .catch(() => {});
    }
  }, [studentId, session?.user?.role]);

  async function handleSendFeedback(e: React.FormEvent) {
    e.preventDefault();
    if (!newFeedback.trim()) return;
    setSendingFeedback(true);
    setFeedbackError("");

    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId, message: newFeedback.trim() }),
    });

    if (res.ok) {
      const fb = await res.json();
      setFeedbackList((prev) => [fb, ...prev]);
      setNewFeedback("");
    } else {
      const data = await res.json().catch(() => null);
      setFeedbackError(data?.error || "Could not send feedback");
    }
    setSendingFeedback(false);
  }

  async function handleSendSupport(e: React.FormEvent) {
    e.preventDefault();
    if (!supportMessage.trim()) return;
    setSendingSupport(true);
    setSupportError("");

    const res = await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentId,
        supportType,
        message: supportMessage.trim(),
        scheduledAt: scheduledAt || null
      }),
    });

    if (res.ok) {
      const support = await res.json();
      setSupportList((prev) => [support, ...prev]);
      setSupportMessage("");
      setScheduledAt("");
      setSupportType("support-message");
    } else {
      const data = await res.json().catch(() => null);
      setSupportError(data?.error || "Could not save support record");
    }
    setSendingSupport(false);
  }

  if (loading) {
    return <Card className="p-6 text-sm text-slate-300">Loading student data...</Card>;
  }

  if (!data?.student) {
    return <Card className="p-6 text-sm text-red-400">Student not found or no access.</Card>;
  }

  const totalSubjects = data.semesters.reduce((sum, s) => sum + s.subjects.length, 0);
  const isExtended = data.student.currentSemester > data.student.totalSemesters && data.student.totalSemesters > 0;
  const isLecturer = session?.user?.role === "lecturer";
  const isCounselor = session?.user?.role === "counselor";
  const topMood = data.wellbeing
    ? Object.entries(data.wellbeing.recentMoods).sort((a, b) => b[1] - a[1])[0]
    : null;

  return (
    <div className="space-y-6">
      <Link href="/students" className="inline-flex items-center gap-2 text-sm text-accent hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to Students
      </Link>

      {/* Student header with profile info */}
      <Card className="p-5">
        <div className="flex items-center gap-4">
          {data.student.profilePic ? (
            <img
              src={data.student.profilePic}
              alt={data.student.name}
              className="h-16 w-16 rounded-2xl object-cover border border-white/10"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-slate-400">
              <User className="h-7 w-7" />
            </div>
          )}
          <div>
            <h1 className="text-xl font-semibold">{data.student.name}</h1>
            <p className="text-sm text-muted">{data.student.email}</p>
            {data.student.universityId && (
              <p className="mt-0.5 text-xs text-slate-500">ID: {data.student.universityId}</p>
            )}
          </div>
          {/* Semester progress badge */}
          {data.student.totalSemesters > 0 && data.student.currentSemester > 0 && (
            <div className="ml-auto text-right">
              <span
                className={`text-2xl font-bold ${isExtended ? "text-orange-400" : "text-accent"}`}
              >
                {data.student.currentSemester}/{data.student.totalSemesters}
              </span>
              <p className="text-xs text-slate-400">Semester progress</p>
              {isExtended && (
                <p className="text-xs text-orange-400">Extended</p>
              )}
            </div>
          )}
        </div>
      </Card>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Semesters" value={data.semesters.length} />
        <StatCard label="Subjects" value={totalSubjects} />
        <StatCard label="Materials" value={data.totalMaterials} />
        <StatCard label="Avg Progress" value={`${data.avgProgress}%`} />
      </div>

      {/* Wellbeing summary */}
      {isCounselor && data.wellbeing && data.wellbeing.totalEntries > 0 && (
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <Heart className="h-4 w-4 text-pink-400" />
            <h3 className="text-sm font-semibold">Wellbeing Overview</h3>
            <span className="text-xs text-slate-500">(Last 30 journal entries)</span>
          </div>
          <div className="flex flex-wrap gap-3">
            {Object.entries(data.wellbeing.recentMoods).map(([mood, count]) => (
              <div
                key={mood}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2"
              >
                <span className="text-xs font-semibold text-accent">{moodEmojis[mood] || "Mood"}</span>
                <div>
                  <p className="text-xs font-medium capitalize">{mood}</p>
                  <p className="text-xs text-muted">{count} entries</p>
                </div>
              </div>
            ))}
          </div>
          {topMood && (
            <p className="mt-3 text-xs text-slate-400">
              Most frequent mood: <span className="capitalize text-slate-200">{topMood[0]}</span> ({topMood[1]} times)
            </p>
          )}
        </Card>
      )}

      {isCounselor ? (
        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <LifeBuoy className="h-4 w-4 text-accent" />
            <h3 className="text-sm font-semibold">Emotional Support</h3>
          </div>

          <form onSubmit={handleSendSupport} className="space-y-3">
            <div className="grid gap-3 md:grid-cols-2">
              <Select value={supportType} onChange={(e) => setSupportType(e.target.value)}>
                <option value="support-message">Support message</option>
                <option value="check-in">Check-in</option>
                <option value="coping-guidance">Coping guidance</option>
                <option value="counseling-session">Counseling session</option>
                <option value="follow-up-note">Follow-up note</option>
              </Select>
              <Input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                aria-label="Optional session or follow-up time"
              />
            </div>

            <Textarea
              placeholder="Write a supportive message, session note, or follow-up guidance for this student..."
              value={supportMessage}
              onChange={(e) => setSupportMessage(e.target.value)}
              rows={4}
            />

            {supportError ? <Alert variant="error">{supportError}</Alert> : null}
            <Button type="submit" disabled={sendingSupport || !supportMessage.trim()} className="gap-2">
              <Send className="h-3.5 w-3.5" />
              {sendingSupport ? "Saving..." : "Save Support"}
            </Button>
          </form>

          <div className="mt-5 border-t border-white/10 pt-4">
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-muted">
              Support history
            </p>
            {supportList.length > 0 ? (
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {supportList.map((item) => (
                  <div key={item._id} className="rounded-xl border border-white/10 bg-white/5 p-3">
                    <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-slate-200">
                        {supportTypeLabels[item.supportType] || "Support"}
                      </span>
                      <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 capitalize text-slate-400">
                        {item.studentStatus}
                      </span>
                      {item.scheduledAt ? (
                        <span className="inline-flex items-center gap-1 text-slate-400">
                          <CalendarClock className="h-3.5 w-3.5" />
                          {new Date(item.scheduledAt).toLocaleString()}
                        </span>
                      ) : null}
                    </div>
                    <p className="whitespace-pre-wrap text-sm text-slate-200">{item.message}</p>
                    <p className="mt-2 text-xs text-slate-500">
                      {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">No support records saved yet.</p>
            )}
          </div>
        </Card>
      ) : null}

      {isLecturer ? (
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare className="h-4 w-4 text-accent" />
            <h3 className="text-sm font-semibold">Feedback</h3>
          </div>
          <form onSubmit={handleSendFeedback} className="mb-4 space-y-3">
            <Textarea
              placeholder="Write academic feedback for this student..."
              value={newFeedback}
              onChange={(e) => setNewFeedback(e.target.value)}
              rows={3}
            />
            {feedbackError ? <Alert variant="error">{feedbackError}</Alert> : null}
            <Button type="submit" disabled={sendingFeedback || !newFeedback.trim()} className="gap-2">
              <Send className="h-3.5 w-3.5" />
              {sendingFeedback ? "Sending..." : "Send Feedback"}
            </Button>
          </form>

          {feedbackList.length > 0 ? (
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {feedbackList.map((fb) => (
                <div key={fb._id} className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <p className="text-sm text-slate-200 whitespace-pre-wrap">{fb.message}</p>
                  <p className="mt-2 text-xs text-slate-500">
                    {new Date(fb.createdAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">No feedback sent yet.</p>
          )}
        </Card>
      ) : null}

      {/* Semesters & subjects */}
      <div className="space-y-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-300">
          <BookOpen className="h-4 w-4" /> Academic Overview
        </h3>

        {data.semesters.length === 0 ? (
          <Card className="p-6 text-center text-sm text-slate-400">
            This student has no semesters yet.
          </Card>
        ) : (
          data.semesters.map((sem) => (
            <Card key={sem._id} className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <FolderOpen className="h-4 w-4 text-accent" />
                  <h4 className="font-semibold">{sem.title}</h4>
                  <span className="text-xs text-muted">({sem.year})</span>
                </div>
                <span className="text-xs text-slate-500">{sem.subjects.length} subjects</span>
              </div>

              {sem.subjects.length === 0 ? (
                <p className="text-xs text-slate-500">No subjects added</p>
              ) : (
                <div className="space-y-3">
                  {sem.subjects.map((sub) => (
                    <div key={sub._id} className="rounded-xl border border-white/10 bg-white/5 p-3">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <p className="text-sm font-medium">{sub.name}</p>
                          <p className="text-xs text-muted">{sub.code}</p>
                        </div>
                        <span className="text-xs text-accent">{sub.progress}%</span>
                      </div>
                      <ProgressBar value={sub.progress} />
                    </div>
                  ))}
                </div>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
