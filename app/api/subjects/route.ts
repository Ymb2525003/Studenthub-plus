import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";

import { getLinkedStudentIds, getSearchParam, getSessionUser, isValidObjectId } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { subjectSchema } from "@/lib/validators/core";
import { SemesterModel } from "@/models/Semester";
import { SubjectModel } from "@/models/Subject";

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    await connectToDatabase();

    const semesterId = getSearchParam(request, "semesterId");

    let ownerIds: Types.ObjectId[];
    if (user.role === "student") {
      ownerIds = [new Types.ObjectId(user.id)];
    } else if (user.role === "lecturer" || user.role === "counselor") {
      ownerIds = await getLinkedStudentIds(user.email!, user.role);
    } else {
      // admin
      const subjects = await SubjectModel.find({}).sort({ createdAt: -1 }).lean();
      return NextResponse.json(subjects);
    }

    const semesters = await SemesterModel.find({ userId: { $in: ownerIds } }, "_id").lean();
    const semesterIds = semesters.map((semester) => semester._id);
    const filter: Record<string, unknown> = { semesterId: { $in: semesterIds } };

    if (semesterId && isValidObjectId(semesterId)) {
      filter.semesterId = new Types.ObjectId(semesterId);
    }

    const subjects = await SubjectModel.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json(subjects);
  } catch (error) {
    if (error instanceof NextResponse) {
      return error;
    }
    return NextResponse.json({ error: "Could not fetch subjects" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (user.role !== "student") {
      return NextResponse.json({ error: "Only students can create subjects" }, { status: 403 });
    }

    const body = await request.json();
    const values = subjectSchema.parse(body);
    await connectToDatabase();

    const semester = await SemesterModel.findOne({
      _id: values.semesterId,
      userId: new Types.ObjectId(user.id)
    });

    if (!semester) {
      return NextResponse.json({ error: "Semester not found" }, { status: 404 });
    }

    const subject = await SubjectModel.create(values);
    return NextResponse.json(subject, { status: 201 });
  } catch (error) {
    if (error instanceof NextResponse) {
      return error;
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not create subject" },
      { status: 400 }
    );
  }
}
