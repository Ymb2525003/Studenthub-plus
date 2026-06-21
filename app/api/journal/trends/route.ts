import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { InvitationModel } from "@/models/Invitation";
import { JournalModel } from "@/models/Journal";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (user.role !== "counselor") {
      return NextResponse.json({ error: "Counselor access only" }, { status: 403 });
    }

    await connectToDatabase();

    const invitations = await InvitationModel.find({
      invitedEmail: user.email,
      role: "counselor",
      status: { $in: ["pending", "accepted"] }
    }).lean();

    const studentIds = invitations.map((item) => item.studentId);
    const entries = await JournalModel.find(
      { userId: { $in: studentIds } },
      "mood createdAt userId"
    )
      .sort({ createdAt: -1 })
      .lean();

    const trends = entries.reduce<Record<string, number>>((acc, item) => {
      if (!item.mood) {
        return acc;
      }
      acc[item.mood] = (acc[item.mood] || 0) + 1;
      return acc;
    }, {});

    return NextResponse.json({
      totalSignals: entries.length,
      trends
    });
  } catch (error) {
    if (error instanceof NextResponse) {
      return error;
    }
    return NextResponse.json({ error: "Could not fetch mood trends" }, { status: 500 });
  }
}
