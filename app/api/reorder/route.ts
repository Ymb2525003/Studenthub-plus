import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { FolderModel } from "@/models/Folder";
import { MaterialModel } from "@/models/Material";

export async function PATCH(request: Request) {
  try {
    const user = await getSessionUser();
    if (user.role !== "student") {
      return NextResponse.json({ error: "Only students can reorder" }, { status: 403 });
    }

    const body = await request.json();
    const { type, items } = body;

    if (!type || !Array.isArray(items)) {
      return NextResponse.json({ error: "type and items[] required" }, { status: 400 });
    }

    await connectToDatabase();

    const Model = type === "folder" ? FolderModel : MaterialModel;

    const ops = items.map((item: { id: string; order: number }) => ({
      updateOne: {
        filter: { _id: item.id },
        update: { $set: { order: item.order } },
      },
    }));

    await Model.bulkWrite(ops);

    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    return NextResponse.json({ error: "Could not reorder" }, { status: 500 });
  }
}
