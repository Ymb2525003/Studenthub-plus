import { NextResponse } from "next/server";
import { Types } from "mongoose";

import { getSessionUser } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { MaterialModel } from "@/models/Material";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    if (user.role !== "student") {
      return NextResponse.json({ error: "Only students can update materials" }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();
    await connectToDatabase();

    const update: Record<string, unknown> = {};

    // Move to folder (folderId can be null to unsort)
    if ("folderId" in body) {
      update.folderId = body.folderId ? new Types.ObjectId(body.folderId) : null;
    }

    const material = await MaterialModel.findByIdAndUpdate(
      new Types.ObjectId(id),
      { $set: update },
      { new: true }
    );

    if (!material) {
      return NextResponse.json({ error: "Material not found" }, { status: 404 });
    }

    return NextResponse.json(material);
  } catch (error) {
    if (error instanceof NextResponse) return error;
    return NextResponse.json({ error: "Could not update material" }, { status: 400 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    if (user.role !== "student") {
      return NextResponse.json({ error: "Only students can delete materials" }, { status: 403 });
    }

    const { id } = await params;
    await connectToDatabase();

    await MaterialModel.findByIdAndDelete(new Types.ObjectId(id));
    return NextResponse.json({ message: "Material deleted" });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    return NextResponse.json({ error: "Could not delete material" }, { status: 400 });
  }
}
