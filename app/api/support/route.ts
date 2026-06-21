import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";

import { getSearchParam, getSessionUser, isValidObjectId } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { supportSessionSchema } from "@/lib/validators/core";
import { InvitationModel } from "@/models/Invitation";
import { SupportSessionModel } from "@/models/SupportSession";
import { UserModel } from "@/models/User";

async function verifyCounselorAccess(studentId: Types.ObjectId, email?: string | null) {
  if (!email) return false;

  const invitation = await InvitationModel.findOne({
    studentId,
    invitedEmail: email,
    role: "counselor",
    status: "accepted"
  });

  return Boolean(invitation);
}

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    await connectToDatabase();

    if (user.role === "student") {
      const supportSessions = await SupportSessionModel.find({
        studentId: new Types.ObjectId(user.id)
      })
        .sort({ createdAt: -1 })
        .lean();

      const counselorIds = [
        ...new Set(supportSessions.map((item) => item.counselorId.toString()))
      ];
      const counselors = await UserModel.find(
        { _id: { $in: counselorIds.map((id) => new Types.ObjectId(id)) } },
        "name email"
      ).lean();
      const counselorMap = Object.fromEntries(
        counselors.map((counselor: any) => [counselor._id.toString(), counselor])
      );

      return NextResponse.json(
        supportSessions.map((item) => ({
          ...item,
          counselorName: counselorMap[item.counselorId.toString()]?.name || "Counselor",
          counselorEmail: counselorMap[item.counselorId.toString()]?.email || ""
        }))
      );
    }

    if (user.role === "counselor") {
      const studentId = getSearchParam(request, "studentId");
      if (!studentId || !isValidObjectId(studentId)) {
        return NextResponse.json({ error: "studentId required" }, { status: 400 });
      }

      const studentObjectId = new Types.ObjectId(studentId);
      const hasAccess = await verifyCounselorAccess(studentObjectId, user.email);
      if (!hasAccess) {
        return NextResponse.json({ error: "No access to this student" }, { status: 403 });
      }

      const supportSessions = await SupportSessionModel.find({
        studentId: studentObjectId,
        counselorId: new Types.ObjectId(user.id)
      })
        .sort({ createdAt: -1 })
        .lean();

      return NextResponse.json(supportSessions);
    }

    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    return NextResponse.json({ error: "Could not fetch support records" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (user.role !== "counselor") {
      return NextResponse.json({ error: "Only counselors can provide emotional support" }, { status: 403 });
    }

    await connectToDatabase();
    const body = supportSessionSchema.parse(await request.json());

    if (!isValidObjectId(body.studentId)) {
      return NextResponse.json({ error: "Invalid student" }, { status: 400 });
    }

    const studentObjectId = new Types.ObjectId(body.studentId);
    const [hasAccess, student] = await Promise.all([
      verifyCounselorAccess(studentObjectId, user.email),
      UserModel.exists({ _id: studentObjectId, role: "student" })
    ]);

    if (!hasAccess) {
      return NextResponse.json({ error: "No access to this student" }, { status: 403 });
    }

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    const scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : null;
    if (scheduledAt && Number.isNaN(scheduledAt.getTime())) {
      return NextResponse.json({ error: "Invalid session date" }, { status: 400 });
    }

    const supportSession = await SupportSessionModel.create({
      studentId: studentObjectId,
      counselorId: new Types.ObjectId(user.id),
      supportType: body.supportType,
      message: body.message,
      scheduledAt,
      status: scheduledAt ? "scheduled" : "sent"
    });

    return NextResponse.json(supportSession, { status: 201 });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    const message = error instanceof Error ? error.message : "Could not save support record";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
