import { NextResponse } from "next/server";
import { Types } from "mongoose";

import { getSessionUser } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { journalSchema } from "@/lib/validators/core";
import { JournalModel } from "@/models/Journal";

export async function GET() {
  try {
    const user = await getSessionUser();
    await connectToDatabase();

    const entries =
      user.role === "student"
        ? await JournalModel.find({ userId: new Types.ObjectId(user.id) }).sort({ createdAt: -1 }).lean()
        : [];

    return NextResponse.json(entries);
  } catch (error) {
    if (error instanceof NextResponse) {
      return error;
    }
    return NextResponse.json({ error: "Could not fetch journal entries" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (user.role !== "student") {
      return NextResponse.json({ error: "Only students can create journal entries" }, { status: 403 });
    }

    const body = await request.json();
    const values = journalSchema.parse(body);
    await connectToDatabase();

    const entry = await JournalModel.create({
      ...values,
      userId: user.id
    });

    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    if (error instanceof NextResponse) {
      return error;
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not create journal entry" },
      { status: 400 }
    );
  }
}
