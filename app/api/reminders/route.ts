import { NextResponse } from "next/server";
import { Types } from "mongoose";

import { getSessionUser } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { reminderSchema } from "@/lib/validators/core";
import { ReminderModel } from "@/models/Reminder";

export async function GET() {
  try {
    const user = await getSessionUser();
    await connectToDatabase();

    const reminders =
      user.role === "student"
        ? await ReminderModel.find({ userId: new Types.ObjectId(user.id) }).sort({ date: 1 }).lean()
        : [];

    return NextResponse.json(reminders);
  } catch (error) {
    if (error instanceof NextResponse) {
      return error;
    }
    return NextResponse.json({ error: "Could not fetch reminders" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (user.role !== "student") {
      return NextResponse.json({ error: "Only students can create reminders" }, { status: 403 });
    }

    const body = await request.json();
    const values = reminderSchema.parse(body);
    await connectToDatabase();

    const reminder = await ReminderModel.create({
      ...values,
      userId: user.id,
      status: "pending"
    });

    return NextResponse.json(reminder, { status: 201 });
  } catch (error) {
    if (error instanceof NextResponse) {
      return error;
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not create reminder" },
      { status: 400 }
    );
  }
}
