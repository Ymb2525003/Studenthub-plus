import { NextResponse } from "next/server";
import { Types } from "mongoose";

import { getSessionUser } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { FolderModel } from "@/models/Folder";
import { MaterialModel } from "@/models/Material";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    if (user.role !== "student") {
      return NextResponse.json({ error: "Only students can delete folders" }, { status: 403 });
    }

    const { id } = await params;
    await connectToDatabase();

    // Unassign materials from this folder
    await MaterialModel.updateMany(
      { folderId: new Types.ObjectId(id) },
      { $set: { folderId: null } }
    );

    await FolderModel.findByIdAndDelete(new Types.ObjectId(id));
    return NextResponse.json({ message: "Folder deleted" });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    return NextResponse.json({ error: "Could not delete folder" }, { status: 400 });
  }
}
