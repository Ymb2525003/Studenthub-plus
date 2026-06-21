import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { UserModel } from "@/models/User";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Admin access only" }, { status: 403 });
    }

    await connectToDatabase();
    const users = await UserModel.find({}, "name email role createdAt").sort({ createdAt: -1 }).lean();

    return NextResponse.json(users);
  } catch (error) {
    if (error instanceof NextResponse) {
      return error;
    }
    return NextResponse.json({ error: "Could not fetch users" }, { status: 500 });
  }
}
