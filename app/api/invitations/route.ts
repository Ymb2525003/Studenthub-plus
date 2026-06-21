import { NextResponse } from "next/server";
import { Types } from "mongoose";

import { getSessionUser } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { invitationSchema } from "@/lib/validators/core";
import { InvitationModel } from "@/models/Invitation";

export async function GET() {
  try {
    const user = await getSessionUser();
    await connectToDatabase();

    const invitations =
      user.role === "student"
        ? await InvitationModel.find({ studentId: new Types.ObjectId(user.id) }).sort({ createdAt: -1 }).lean()
        : await InvitationModel.find({ invitedEmail: user.email }).sort({ createdAt: -1 }).lean();

    return NextResponse.json(invitations);
  } catch (error) {
    if (error instanceof NextResponse) {
      return error;
    }
    return NextResponse.json({ error: "Could not fetch invitations" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (user.role !== "student") {
      return NextResponse.json({ error: "Only students can send invitations" }, { status: 403 });
    }

    const body = await request.json();
    const values = invitationSchema.parse(body);
    await connectToDatabase();

    const invitation = await InvitationModel.create({
      studentId: user.id,
      invitedEmail: values.invitedEmail.toLowerCase(),
      role: values.role,
      status: "pending"
    });

    return NextResponse.json(invitation, { status: 201 });
  } catch (error) {
    if (error instanceof NextResponse) {
      return error;
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not create invitation" },
      { status: 400 }
    );
  }
}
