"use client";

import { MessageSquare } from "lucide-react";
import { useEffect, useState } from "react";

import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";

interface Feedback {
  _id: string;
  message: string;
  lecturerName: string;
  createdAt: string;
}

export default function FeedbackPage() {
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/feedback")
      .then((r) => r.json())
      .then((data) => {
        setFeedback(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <Card className="p-6 text-sm text-slate-300">Loading feedback...</Card>;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Feedback"
        description="Comments and guidance from your lecturers"
        icon={<MessageSquare className="h-5 w-5" />}
      />

      {feedback.length === 0 ? (
        <Card className="p-8 text-center">
          <MessageSquare className="mx-auto mb-3 h-10 w-10 text-slate-500" />
          <p className="text-sm text-slate-400">No feedback yet.</p>
          <p className="mt-1 text-xs text-slate-500">
            Feedback from your lecturers will appear here.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {feedback.map((fb) => (
            <Card key={fb._id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-slate-200 whitespace-pre-wrap">{fb.message}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-3 text-xs text-slate-500">
                <span className="text-accent font-medium">{fb.lecturerName}</span>
                <span>{new Date(fb.createdAt).toLocaleString()}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
