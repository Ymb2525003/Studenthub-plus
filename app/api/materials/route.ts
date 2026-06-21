import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";

import { getLinkedStudentIds, getSearchParam, getSessionUser, isValidObjectId } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { materialSchema } from "@/lib/validators/core";
import { MaterialModel } from "@/models/Material";
import { SemesterModel } from "@/models/Semester";
import { SubjectModel } from "@/models/Subject";

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    await connectToDatabase();

    const subjectId = getSearchParam(request, "subjectId");

    let ownerIds: Types.ObjectId[];
    if (user.role === "student") {
      ownerIds = [new Types.ObjectId(user.id)];
    } else if (user.role === "lecturer" || user.role === "counselor") {
      ownerIds = await getLinkedStudentIds(user.email!, user.role);
    } else {
      // admin
      const materials = await MaterialModel.find({}).sort({ createdAt: -1 }).lean();
      return NextResponse.json(materials);
    }

    const semesters = await SemesterModel.find({ userId: { $in: ownerIds } }, "_id").lean();
    const subjects = await SubjectModel.find({ semesterId: { $in: semesters.map((item) => item._id) } }, "_id").lean();

    const filter: Record<string, unknown> = {
      subjectId: { $in: subjects.map((item) => item._id) }
    };

    if (subjectId && isValidObjectId(subjectId)) {
      filter.subjectId = new Types.ObjectId(subjectId);
    }

    const materials = await MaterialModel.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json(materials);
  } catch (error) {
    if (error instanceof NextResponse) {
      return error;
    }
    return NextResponse.json({ error: "Could not fetch materials" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (user.role !== "student") {
      return NextResponse.json({ error: "Only students can add materials" }, { status: 403 });
    }

    const body = await request.json();
    const values = materialSchema.parse(body);
    await connectToDatabase();

    const subject = await SubjectModel.findById(values.subjectId);
    if (!subject) {
      return NextResponse.json({ error: "Subject not found" }, { status: 404 });
    }

    const material = await MaterialModel.create(values);
    return NextResponse.json(material, { status: 201 });
  } catch (error) {
    if (error instanceof NextResponse) {
      return error;
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not create material" },
      { status: 400 }
    );
  }
}
