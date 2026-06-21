import { NextResponse } from "next/server";
import { Types } from "mongoose";

import { getSessionUser } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { InvitationModel } from "@/models/Invitation";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    const { id } = await params;
    const body = await request.json();
    await connectToDatabase();

    const invitation = await InvitationModel.findOneAndUpdate(
      { _id: new Types.ObjectId(id), invitedEmail: user.email },
      { status: body.status },
      { new: true }
    );

    return NextResponse.json(invitation);
  } catch (error) {
    if (error instanceof NextResponse) {
      return error;
    }
    return NextResponse.json({ error: "Could not update invitation" }, { status: 400 });
  }
}
