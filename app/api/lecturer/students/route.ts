import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { moodToScore } from "@/lib/utils";
import { InvitationModel } from "@/models/Invitation";
import { JournalModel } from "@/models/Journal";
import { SemesterModel } from "@/models/Semester";
import { SubjectModel } from "@/models/Subject";
import { UserModel } from "@/models/User";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (user.role !== "lecturer" && user.role !== "counselor") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await connectToDatabase();

    const invitations = await InvitationModel.find({
      invitedEmail: user.email,
      role: user.role,
      status: "accepted",
    }).lean();

    const studentIds = invitations.map((inv) => inv.studentId);
    const isCounselor = user.role === "counselor";

    const students = await UserModel.find(
      { _id: { $in: studentIds } },
      "name email createdAt universityId profilePic totalSemesters currentSemester"
    ).lean();

    // Enrich each student with summary stats
    const enriched = await Promise.all(
      students.map(async (student: any) => {
        const semesters = await SemesterModel.find({ userId: student._id }).lean();
        const semesterIds = semesters.map((s) => s._id);
        const subjects = await SubjectModel.find({ semesterId: { $in: semesterIds } }).lean();
        const journals = isCounselor
          ? await JournalModel.find({ userId: student._id }, "mood createdAt")
              .sort({ createdAt: -1 })
              .limit(30)
              .lean()
          : [];

        const avgProgress = subjects.length
          ? Math.round(subjects.reduce((sum, s) => sum + s.progress, 0) / subjects.length)
          : 0;
        const wellbeingScore = journals.length
          ? Math.round(journals.reduce((sum, entry) => sum + moodToScore(entry.mood), 0) / journals.length)
          : null;

        return {
          _id: student._id,
          name: student.name,
          email: student.email,
          universityId: student.universityId || "",
          profilePic: student.profilePic || "",
          totalSemesters: student.totalSemesters || 0,
          currentSemester: student.currentSemester || 0,
          createdSemesters: semesters.length,
          totalSubjects: subjects.length,
          avgProgress,
          wellbeingScore,
          recentMood: journals[0]?.mood || "",
          moodEntries: journals.length,
        };
      })
    );

    return NextResponse.json(enriched);
  } catch (error) {
    if (error instanceof NextResponse) return error;
    return NextResponse.json({ error: "Could not fetch students" }, { status: 500 });
  }
}
