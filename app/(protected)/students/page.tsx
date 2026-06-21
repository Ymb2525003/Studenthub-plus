"use client";

import { GraduationCap, HeartPulse, Users } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress";

interface Student {
  _id: string;
  name: string;
  email: string;
  universityId: string;
  profilePic: string;
  totalSemesters: number;
  currentSemester: number;
  createdSemesters: number;
  totalSubjects: number;
  avgProgress: number;
  wellbeingScore?: number | null;
  recentMood?: string;
  moodEntries?: number;
}

const moodLabels: Record<string, string> = {
  great: "Great",
  good: "Good",
  okay: "Okay",
  stressed: "Stressed",
  "burned-out": "Burned out"
};

export default function StudentsPage() {
  const { data: session } = useSession();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const isCounselor = session?.user?.role === "counselor";

  useEffect(() => {
    fetch("/api/lecturer/students")
      .then((res) => res.json())
      .then((data) => {
        setStudents(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return <Card className="p-6 text-sm text-slate-300">Loading students...</Card>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={isCounselor ? "Emotional Monitoring" : "My Students"}
        description={
          isCounselor
            ? "Students who invited you for wellbeing support"
            : "Students who have connected with you"
        }
        icon={isCounselor ? <HeartPulse className="h-5 w-5" /> : <Users className="h-5 w-5" />}
      />

      {students.length === 0 ? (
        <Card className="p-8 text-center">
          <Users className="mx-auto mb-3 h-10 w-10 text-slate-500" />
          <p className="text-sm text-slate-400">No students connected yet.</p>
          <p className="mt-1 text-xs text-slate-500">
            Students can invite you from their Invitations page using your email.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {students.map((student) => {
            const isExtended = student.currentSemester > student.totalSemesters && student.totalSemesters > 0;
            return (
              <Link key={student._id} href={`/students/${student._id}`}>
                <Card className="p-5 transition hover:border-accent/40 hover:shadow-glow cursor-pointer">
                  <div className="flex items-center gap-3 mb-4">
                    {student.profilePic ? (
                      <img
                        src={student.profilePic}
                        alt={student.name}
                        className="h-10 w-10 rounded-2xl object-cover border border-white/10"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent/10 text-accent">
                        <GraduationCap className="h-5 w-5" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold truncate">{student.name}</p>
                      <p className="text-xs text-muted truncate">{student.email}</p>
                      {student.universityId && (
                        <p className="text-xs text-slate-500">{student.universityId}</p>
                      )}
                    </div>
                    {isCounselor ? (
                      <div className="text-right shrink-0">
                        <span className="text-lg font-bold text-accent">
                          {student.wellbeingScore === null || student.wellbeingScore === undefined
                            ? "--"
                            : `${student.wellbeingScore}%`}
                        </span>
                        <p className="text-[10px] text-slate-400">Wellbeing</p>
                      </div>
                    ) : student.totalSemesters > 0 && student.currentSemester > 0 ? (
                      <div className="text-right shrink-0">
                        <span className={`text-lg font-bold ${isExtended ? "text-orange-400" : "text-accent"}`}>
                          {student.currentSemester}/{student.totalSemesters}
                        </span>
                        {isExtended && (
                          <p className="text-[10px] text-orange-400">Extended</p>
                        )}
                      </div>
                    ) : null}
                  </div>

                  {isCounselor ? (
                    <div className="space-y-3">
                      <div className="flex justify-between text-xs text-slate-400">
                        <span>Recent mood</span>
                        <span className="capitalize text-slate-200">
                          {student.recentMood ? moodLabels[student.recentMood] || student.recentMood : "No data"}
                        </span>
                      </div>
                      {student.moodEntries ? (
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-slate-400">Mood entries</span>
                            <span className="text-accent">{student.moodEntries}</span>
                          </div>
                          <ProgressBar value={student.wellbeingScore || 0} />
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500">
                          No journal mood data yet. Open the profile to provide support if needed.
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex justify-between text-xs text-slate-400">
                        <span>{student.totalSubjects} subjects</span>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-slate-400">Avg Progress</span>
                          <span className="text-accent">{student.avgProgress}%</span>
                        </div>
                        <ProgressBar value={student.avgProgress} />
                      </div>
                    </div>
                  )}
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
