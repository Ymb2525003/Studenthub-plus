import { NextResponse } from "next/server";
import { Types } from "mongoose";

import { getSessionUser, isValidObjectId } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { SupportSessionModel } from "@/models/SupportSession";

export async function PATCH(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    if (user.role !== "student") {
      return NextResponse.json({ error: "Only students can update support status" }, { status: 403 });
    }

    const { id } = await params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid support record" }, { status: 400 });
    }

    await connectToDatabase();
    const supportSession = await SupportSessionModel.findOneAndUpdate(
      {
        _id: new Types.ObjectId(id),
        studentId: new Types.ObjectId(user.id)
      },
      { studentStatus: "read" },
      { new: true }
    );

    if (!supportSession) {
      return NextResponse.json({ error: "Support record not found" }, { status: 404 });
    }

    return NextResponse.json(supportSession);
  } catch (error) {
    if (error instanceof NextResponse) return error;
    return NextResponse.json({ error: "Could not update support record" }, { status: 400 });
  }
}
