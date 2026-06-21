import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";

import { getSearchParam, getSessionUser, isValidObjectId } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { FeedbackModel } from "@/models/Feedback";
import { InvitationModel } from "@/models/Invitation";
import { TaskModel } from "@/models/Task";
import { UserModel } from "@/models/User";

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    await connectToDatabase();

    if (user.role === "student") {
      // Students see feedback they received
      const feedback = await FeedbackModel.find({ studentId: new Types.ObjectId(user.id) })
        .sort({ createdAt: -1 })
        .lean();

      // Enrich with lecturer names
      const lecturerIds = [...new Set(feedback.map((f) => f.lecturerId.toString()))];
      const lecturers = await UserModel.find(
        { _id: { $in: lecturerIds.map((id) => new Types.ObjectId(id)) } },
        "name email"
      ).lean();
      const lecturerMap = Object.fromEntries(lecturers.map((l: any) => [l._id.toString(), l]));

      const enriched = feedback.map((f) => ({
        ...f,
        lecturerName: lecturerMap[f.lecturerId.toString()]?.name || "Unknown",
      }));

      return NextResponse.json(enriched);
    }

    if (user.role === "lecturer") {
      const studentId = getSearchParam(request, "studentId");

      if (!studentId || !isValidObjectId(studentId)) {
        return NextResponse.json({ error: "studentId required" }, { status: 400 });
      }

      // Verify link
      const inv = await InvitationModel.findOne({
        studentId: new Types.ObjectId(studentId),
        invitedEmail: user.email,
        role: user.role,
        status: "accepted",
      });
      if (!inv) {
        return NextResponse.json({ error: "No access" }, { status: 403 });
      }

      const feedback = await FeedbackModel.find({
        studentId: new Types.ObjectId(studentId),
        lecturerId: new Types.ObjectId(user.id),
      })
        .sort({ createdAt: -1 })
        .lean();

      return NextResponse.json(feedback);
    }

    return NextResponse.json([]);
  } catch (error) {
    if (error instanceof NextResponse) return error;
    return NextResponse.json({ error: "Could not fetch feedback" }, { status: 500 });
  }
}

// POST /api/feedback
// Student task response: { taskId, message?, fileUrl?, link? }
// Lecturer feedback: { studentId, message?, fileUrl?, link? }
export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    await connectToDatabase();

    const body = await request.json();
    const { studentId, taskId, message, fileUrl, link } = body;

    if (!message && !fileUrl && !link) {
      return NextResponse.json({ error: "At least one feedback type is required" }, { status: 400 });
    }

    if (user.role === "lecturer") {
      if (!studentId || !isValidObjectId(studentId)) {
        return NextResponse.json({ error: "studentId is required" }, { status: 400 });
      }

      const studentObjectId = new Types.ObjectId(studentId);
      const invitation = await InvitationModel.findOne({
        studentId: studentObjectId,
        invitedEmail: user.email,
        role: "lecturer",
        status: "accepted",
      });

      if (!invitation) {
        return NextResponse.json({ error: "No access to this student" }, { status: 403 });
      }

      const student = await UserModel.exists({ _id: studentObjectId, role: "student" });
      if (!student) {
        return NextResponse.json({ error: "Student not found" }, { status: 404 });
      }

      const feedback = await FeedbackModel.create({
        studentId: studentObjectId,
        lecturerId: new Types.ObjectId(user.id),
        message: message || undefined,
        fileUrl: fileUrl || undefined,
        link: link || undefined,
      });

      return NextResponse.json(feedback, { status: 201 });
    }

    if (user.role === "student") {
      if (!taskId || !isValidObjectId(taskId)) {
        return NextResponse.json({ error: "taskId is required" }, { status: 400 });
      }

      // Find the task and ensure it belongs to the student
      const task = await TaskModel.findOne({
        _id: new Types.ObjectId(taskId),
        studentId: new Types.ObjectId(user.id)
      });
      if (!task) {
        return NextResponse.json({ error: "Task not found or not assigned to you" }, { status: 404 });
      }

      if (!task.lecturerId) {
        return NextResponse.json({ error: "This task does not have a lecturer to receive feedback" }, { status: 400 });
      }

      // Create feedback
      const feedback = await FeedbackModel.create({
        studentId: new Types.ObjectId(user.id),
        lecturerId: task.lecturerId,
        taskId: task._id,
        message: message || undefined,
        fileUrl: fileUrl || undefined,
        link: link || undefined,
      });

      // Mark task as done and add feedback reference
      task.done = true;
      task.feedbacks.push(feedback._id);
      await task.save();

      return NextResponse.json(feedback, { status: 201 });
    }

    return NextResponse.json({ error: "Only students and lecturers can create feedback" }, { status: 403 });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    return NextResponse.json({ error: "Could not create feedback" }, { status: 400 });
  }
}
