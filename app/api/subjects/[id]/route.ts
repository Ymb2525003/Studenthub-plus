import { NextResponse } from "next/server";
import { Types } from "mongoose";

import { getSessionUser } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { FeedbackModel } from "@/models/Feedback";
import { FolderModel } from "@/models/Folder";
import { MaterialModel } from "@/models/Material";
import { SemesterModel } from "@/models/Semester";
import { SubjectModel } from "@/models/Subject";
import { TaskModel } from "@/models/Task";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    const { id } = await params;
    await connectToDatabase();

    const subject = await SubjectModel.findById(new Types.ObjectId(id)).lean() as any;
    if (!subject) {
      return NextResponse.json({ error: "Subject not found" }, { status: 404 });
    }

    // Ownership check via semester
    const semester = await SemesterModel.findById(subject.semesterId).lean() as any;
    if (!semester) {
      return NextResponse.json({ error: "Subject not found" }, { status: 404 });
    }
    const ownerId = semester.userId.toString();
    if (user.role === "student" && ownerId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (user.role === "lecturer" || user.role === "counselor") {
      const { getLinkedStudentIds } = await import("@/lib/api");
      const studentIds = await getLinkedStudentIds(user.email!, user.role);
      if (!studentIds.some((sid) => sid.toString() === ownerId)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const [materials, folders] = await Promise.all([
      MaterialModel.find({ subjectId: new Types.ObjectId(id) })
        .sort({ order: 1, createdAt: -1 })
        .lean(),
      FolderModel.find({ subjectId: new Types.ObjectId(id) })
        .sort({ order: 1, createdAt: 1 })
        .lean()
    ]);

    return NextResponse.json({ ...subject, materials, folders });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    return NextResponse.json({ error: "Could not fetch subject" }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    if (user.role !== "student") {
      return NextResponse.json({ error: "Only students can update subjects" }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();
    await connectToDatabase();

    const subject = await SubjectModel.findByIdAndUpdate(
      new Types.ObjectId(id),
      { progress: body.progress },
      { new: true }
    );

    return NextResponse.json(subject);
  } catch (error) {
    if (error instanceof NextResponse) {
      return error;
    }
    return NextResponse.json({ error: "Could not update subject" }, { status: 400 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    if (user.role !== "student") {
      return NextResponse.json({ error: "Only students can delete subjects" }, { status: 403 });
    }

    const { id } = await params;
    await connectToDatabase();

    const subject = await SubjectModel.findById(new Types.ObjectId(id)).lean() as any;
    if (!subject) {
      return NextResponse.json({ error: "Subject not found" }, { status: 404 });
    }

    const semester = await SemesterModel.findOne({
      _id: subject.semesterId,
      userId: new Types.ObjectId(user.id)
    }).lean();

    if (!semester) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const subjectId = new Types.ObjectId(id);
    const tasks = await TaskModel.find({ subjectId }, "_id").lean();
    const taskIds = tasks.map((task: any) => task._id);

    await Promise.all([
      MaterialModel.deleteMany({ subjectId }),
      FolderModel.deleteMany({ subjectId }),
      taskIds.length ? FeedbackModel.deleteMany({ taskId: { $in: taskIds } }) : Promise.resolve(),
      TaskModel.deleteMany({ subjectId }),
      SubjectModel.deleteOne({ _id: subjectId })
    ]);

    return NextResponse.json({ message: "Subject deleted" });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    return NextResponse.json({ error: "Could not delete subject" }, { status: 400 });
  }
}
