import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";

import { getSessionUser } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { TaskModel } from "@/models/Task";

function taskOwnerFilter(userId: Types.ObjectId) {
  return {
    $or: [
      { studentId: userId },
      { userId }
    ]
  };
}

// PATCH /api/tasks/[id]  — toggle done or update note
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    await connectToDatabase();

    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid task ID" }, { status: 400 });
    }

    const userId = new Types.ObjectId(user.id);
    const task = await TaskModel.findOne({
      _id: new Types.ObjectId(id),
      ...taskOwnerFilter(userId)
    });
    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    const body = await req.json();

    if (typeof body.done === "boolean") {
      task.done = body.done;
    }
    if (typeof body.note === "string") {
      task.note = body.note;
    }

    await task.save();
    return NextResponse.json(task);
  } catch (error) {
    if (error instanceof NextResponse) return error;
    return NextResponse.json({ error: "Could not update task" }, { status: 500 });
  }
}

// DELETE /api/tasks/[id]
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    await connectToDatabase();

    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid task ID" }, { status: 400 });
    }

    const userId = new Types.ObjectId(user.id);
    const task = await TaskModel.findOneAndDelete({
      _id: new Types.ObjectId(id),
      ...taskOwnerFilter(userId)
    });

    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    return NextResponse.json({ error: "Could not delete task" }, { status: 500 });
  }
}
