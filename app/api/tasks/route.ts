import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";

import { getSessionUser } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { ReminderModel } from "@/models/Reminder";
import { SubjectModel } from "@/models/Subject";
import { TaskModel } from "@/models/Task";

function taskOwnerFilter(userId: Types.ObjectId) {
  return {
    $or: [
      { studentId: userId },
      { userId }
    ]
  };
}

// GET /api/tasks?subjectId=optional
export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser();
    await connectToDatabase();

    const subjectId = req.nextUrl.searchParams.get("subjectId");
    const semesterId = req.nextUrl.searchParams.get("semesterId");
    const userId = new Types.ObjectId(user.id);

    const filter: any = taskOwnerFilter(userId);
    if (subjectId) filter.subjectId = new Types.ObjectId(subjectId);
    if (!subjectId && semesterId) {
      const subjects = await SubjectModel.find(
        { semesterId: new Types.ObjectId(semesterId) },
        "_id"
      ).lean();
      filter.subjectId = { $in: subjects.map((subject: any) => subject._id) };
    }

    const tasks = await TaskModel.find(filter)
      .sort({ done: 1, createdAt: -1 })
      .populate("materialId", "title type content")
      .populate("subjectId", "name code")
      .lean();

    return NextResponse.json(tasks);
  } catch (error) {
    if (error instanceof NextResponse) return error;
    return NextResponse.json({ error: "Could not load tasks" }, { status: 500 });
  }
}

// POST /api/tasks
// Lecturer: { studentId, description, dueDate }
// Student: { subjectId, materialId/materialIds, folderId, note, dueDate }
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    await connectToDatabase();

    const body = await req.json();

    if (user.role === "student") {
      const { subjectId, materialId, materialIds, folderId, note, dueDate } = body;
      const ids = Array.isArray(materialIds) ? materialIds : materialId ? [materialId] : [];

      if (!subjectId || ids.length === 0) {
        return NextResponse.json({ error: "subjectId and material are required" }, { status: 400 });
      }

      const userId = new Types.ObjectId(user.id);
      const tasks = await TaskModel.insertMany(
        ids.map((id: string) => ({
          userId,
          studentId: userId,
          subjectId: new Types.ObjectId(subjectId),
          materialId: new Types.ObjectId(id),
          folderId: folderId ? new Types.ObjectId(folderId) : null,
          description: note || "Study assigned material",
          note: note || "",
          dueDate: dueDate ? new Date(dueDate) : null,
          done: false,
          feedbacks: []
        }))
      );

      if (dueDate) {
        await ReminderModel.create({
          userId,
          title: note || `${tasks.length} study task${tasks.length > 1 ? "s" : ""}`,
          date: new Date(dueDate),
          status: "pending"
        });
      }

      return NextResponse.json(tasks.length === 1 ? tasks[0] : tasks, { status: 201 });
    }

    if (user.role === "lecturer") {
      const { studentId, description, dueDate } = body;

      if (!studentId || !description || !dueDate) {
        return NextResponse.json({ error: "studentId, description, and dueDate are required" }, { status: 400 });
      }

      const task = await TaskModel.create({
        studentId: new Types.ObjectId(studentId),
        lecturerId: new Types.ObjectId(user.id),
        description,
        dueDate: new Date(dueDate),
        done: false,
        feedbacks: [],
      });

      return NextResponse.json(task, { status: 201 });
    }

    return NextResponse.json({ error: "Only students and lecturers can create tasks" }, { status: 403 });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    return NextResponse.json({ error: "Could not create task" }, { status: 500 });
  }
}
