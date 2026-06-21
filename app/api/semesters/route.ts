import { NextResponse } from "next/server";
import { Types } from "mongoose";

import { getLinkedStudentIds, getSessionUser } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { semesterSchema } from "@/lib/validators/core";
import { SemesterModel } from "@/models/Semester";

export async function GET() {
  try {
    const user = await getSessionUser();
    await connectToDatabase();

    let semesters;
    if (user.role === "student") {
      semesters = await SemesterModel.find({ userId: new Types.ObjectId(user.id) }).sort({ createdAt: -1 }).lean();
    } else if (user.role === "lecturer" || user.role === "counselor") {
      const studentIds = await getLinkedStudentIds(user.email!, user.role);
      semesters = await SemesterModel.find({ userId: { $in: studentIds } }).sort({ createdAt: -1 }).lean();
    } else {
      semesters = await SemesterModel.find({}).sort({ createdAt: -1 }).lean();
    }

    return NextResponse.json(semesters);
  } catch (error) {
    if (error instanceof NextResponse) {
      return error;
    }
    return NextResponse.json({ error: "Could not fetch semesters" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (user.role !== "student") {
      return NextResponse.json({ error: "Only students can create semesters" }, { status: 403 });
    }

    const body = await request.json();
    const values = semesterSchema.parse(body);
    await connectToDatabase();

    const semester = await SemesterModel.create({
      ...values,
      userId: user.id
    });

    return NextResponse.json(semester, { status: 201 });
  } catch (error) {
    if (error instanceof NextResponse) {
      return error;
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not create semester" },
      { status: 400 }
    );
  }
}
