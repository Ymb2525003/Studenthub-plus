import { NextResponse } from "next/server";
import { Types } from "mongoose";

import { getLinkedStudentIds, getSessionUser } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { SemesterModel } from "@/models/Semester";
import { SubjectModel } from "@/models/Subject";
import { TaskModel } from "@/models/Task";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    const { id } = await params;
    await connectToDatabase();

    const semester = await SemesterModel.findById(new Types.ObjectId(id)).lean() as any;

    if (!semester) {
      return NextResponse.json({ error: "Semester not found" }, { status: 404 });
    }

    const ownerId = semester.userId.toString();
    if (user.role === "student" && ownerId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (user.role === "lecturer" || user.role === "counselor") {
      const studentIds = await getLinkedStudentIds(user.email!, user.role);
      if (!studentIds.some((sid) => sid.toString() === ownerId)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const subjects = await SubjectModel.find({ semesterId: new Types.ObjectId(id) })
      .sort({ createdAt: -1 })
      .lean() as any[];
    const subjectIds = subjects.map((subject: any) => subject._id);
    const taskStats = subjectIds.length
      ? await TaskModel.aggregate([
          { $match: { subjectId: { $in: subjectIds } } },
          {
            $group: {
              _id: "$subjectId",
              totalTasks: { $sum: 1 },
              completedTasks: { $sum: { $cond: ["$done", 1, 0] } }
            }
          }
        ])
      : [];
    const statsBySubjectId = new Map(
      taskStats.map((stats: any) => [String(stats._id), stats])
    );
    const subjectsWithTaskProgress = subjects.map((subject: any) => {
      const stats = statsBySubjectId.get(String(subject._id));
      const totalTasks = stats?.totalTasks || 0;
      const completedTasks = stats?.completedTasks || 0;

      return {
        ...subject,
        totalTasks,
        completedTasks,
        taskProgress: totalTasks ? Math.round((completedTasks / totalTasks) * 100) : null
      };
    });

    return NextResponse.json({ ...semester, subjects: subjectsWithTaskProgress });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    return NextResponse.json({ error: "Could not fetch semester" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    if (user.role !== "student") {
      return NextResponse.json({ error: "Only students can delete semesters" }, { status: 403 });
    }

    const { id } = await params;
    await connectToDatabase();

    const semester = await SemesterModel.findOneAndDelete({
      _id: new Types.ObjectId(id),
      userId: new Types.ObjectId(user.id)
    });

    if (!semester) {
      return NextResponse.json({ error: "Semester not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Semester deleted" });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    return NextResponse.json({ error: "Could not delete semester" }, { status: 400 });
  }
}
