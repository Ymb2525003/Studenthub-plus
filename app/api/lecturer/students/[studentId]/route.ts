import { NextResponse } from "next/server";
import { Types } from "mongoose";

import { getSessionUser } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { InvitationModel } from "@/models/Invitation";
import { JournalModel } from "@/models/Journal";
import { MaterialModel } from "@/models/Material";
import { SemesterModel } from "@/models/Semester";
import { SubjectModel } from "@/models/Subject";
import { UserModel } from "@/models/User";

export async function GET(_request: Request, { params }: { params: Promise<{ studentId: string }> }) {
  try {
    const user = await getSessionUser();
    if (user.role !== "lecturer" && user.role !== "counselor") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { studentId } = await params;
    await connectToDatabase();

    // Verify this lecturer has an accepted invitation from this student
    const invitation = await InvitationModel.findOne({
      studentId: new Types.ObjectId(studentId),
      invitedEmail: user.email,
      role: user.role,
      status: "accepted",
    });

    if (!invitation) {
      return NextResponse.json({ error: "No access to this student" }, { status: 403 });
    }

    const student = await UserModel.findById(studentId, "name email createdAt universityId profilePic totalSemesters currentSemester").lean() as any;
    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    const semesters = await SemesterModel.find({ userId: new Types.ObjectId(studentId) })
      .sort({ createdAt: -1 })
      .lean() as any[];

    const semesterIds = semesters.map((s) => s._id);

    const subjects = await SubjectModel.find({ semesterId: { $in: semesterIds } })
      .sort({ createdAt: -1 })
      .lean() as any[];

    const subjectIds = subjects.map((s) => s._id);
    const materialCount = await MaterialModel.countDocuments({ subjectId: { $in: subjectIds } });

    const journals = user.role === "counselor"
      ? await JournalModel.find(
          { userId: new Types.ObjectId(studentId) },
          "mood createdAt"
        )
          .sort({ createdAt: -1 })
          .limit(30)
          .lean()
      : [];

    const moodCounts = journals.reduce<Record<string, number>>((acc, j) => {
      if (j.mood) acc[j.mood] = (acc[j.mood] || 0) + 1;
      return acc;
    }, {});

    const avgProgress = subjects.length
      ? Math.round(subjects.reduce((sum, s) => sum + s.progress, 0) / subjects.length)
      : 0;

    // Group subjects by semester
    const semestersWithSubjects = semesters.map((sem) => ({
      ...sem,
      subjects: subjects.filter((s) => s.semesterId.toString() === sem._id.toString()),
    }));

    const response: Record<string, unknown> = {
      student: {
        _id: student._id,
        name: student.name,
        email: student.email,
        universityId: (student as any).universityId || "",
        profilePic: (student as any).profilePic || "",
        totalSemesters: (student as any).totalSemesters || 0,
        currentSemester: (student as any).currentSemester || 0,
      },
      avgProgress,
      totalMaterials: materialCount,
      semesters: semestersWithSubjects,
    };

    if (user.role === "counselor") {
      response.wellbeing = {
        recentMoods: moodCounts,
        totalEntries: journals.length,
      };
    }

    return NextResponse.json(response);
  } catch (error) {
    if (error instanceof NextResponse) return error;
    return NextResponse.json({ error: "Could not fetch student data" }, { status: 500 });
  }
}
