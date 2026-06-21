import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";

import { getSearchParam, getSessionUser, isValidObjectId } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { FolderModel } from "@/models/Folder";

export async function GET(request: NextRequest) {
  try {
    await getSessionUser();
    await connectToDatabase();

    const subjectId = getSearchParam(request, "subjectId");
    if (!subjectId || !isValidObjectId(subjectId)) {
      return NextResponse.json({ error: "subjectId is required" }, { status: 400 });
    }

    const folders = await FolderModel.find({ subjectId: new Types.ObjectId(subjectId) })
      .sort({ order: 1, createdAt: 1 })
      .lean();

    return NextResponse.json(folders);
  } catch (error) {
    if (error instanceof NextResponse) return error;
    return NextResponse.json({ error: "Could not fetch folders" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (user.role !== "student") {
      return NextResponse.json({ error: "Only students can create folders" }, { status: 403 });
    }

    const body = await request.json();
    const { subjectId, name } = body;

    if (!subjectId || !name || name.trim().length < 1) {
      return NextResponse.json({ error: "Folder name is required" }, { status: 400 });
    }

    await connectToDatabase();

    const folder = await FolderModel.create({
      subjectId: new Types.ObjectId(subjectId),
      name: name.trim()
    });

    return NextResponse.json(folder, { status: 201 });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    return NextResponse.json({ error: "Could not create folder" }, { status: 400 });
  }
}
