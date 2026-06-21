import { NextResponse } from "next/server";
import { Types } from "mongoose";

import { getSessionUser } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { SemesterModel } from "@/models/Semester";
import { UserModel } from "@/models/User";

export async function GET() {
  try {
    const user = await getSessionUser();
    await connectToDatabase();

    const profile = await UserModel.collection.findOne(
      { _id: new Types.ObjectId(user.id) },
      {
        projection: {
          name: 1,
          email: 1,
          role: 1,
          universityId: 1,
          profilePic: 1,
          totalSemesters: 1,
          currentSemester: 1,
          defaultSemesterId: 1
        }
      }
    );
    if (!profile) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(profile);
  } catch (error) {
    if (error instanceof NextResponse) return error;
    return NextResponse.json({ error: "Could not fetch profile" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getSessionUser();
    const body = await request.json();
    await connectToDatabase();

    const allowed: Record<string, unknown> = {};

    if (typeof body.name === "string" && body.name.trim()) {
      allowed.name = body.name.trim();
    }
    if (typeof body.universityId === "string") {
      allowed.universityId = body.universityId.trim();
    }
    if (typeof body.profilePic === "string") {
      allowed.profilePic = body.profilePic;
    }
    if (typeof body.totalSemesters === "number" && body.totalSemesters >= 0 && body.totalSemesters <= 12) {
      allowed.totalSemesters = body.totalSemesters;
    }
    if (typeof body.currentSemester === "number" && body.currentSemester >= 0) {
      allowed.currentSemester = body.currentSemester;
    }
    if (typeof body.defaultSemesterId === "string") {
      const defaultSemesterId = body.defaultSemesterId.trim();
      if (!defaultSemesterId) {
        allowed.defaultSemesterId = null;
      } else if (Types.ObjectId.isValid(defaultSemesterId)) {
        const semester = await SemesterModel.exists({
          _id: new Types.ObjectId(defaultSemesterId),
          userId: new Types.ObjectId(user.id)
        });

        if (!semester) {
          return NextResponse.json({ error: "Semester not found" }, { status: 404 });
        }

        allowed.defaultSemesterId = new Types.ObjectId(defaultSemesterId);
      } else {
        return NextResponse.json({ error: "Invalid semester" }, { status: 400 });
      }
    }

    await UserModel.collection.updateOne(
      { _id: new Types.ObjectId(user.id) },
      { $set: allowed }
    );

    const updated = await UserModel.collection.findOne(
      { _id: new Types.ObjectId(user.id) },
      {
        projection: {
          name: 1,
          email: 1,
          role: 1,
          universityId: 1,
          profilePic: 1,
          totalSemesters: 1,
          currentSemester: 1,
          defaultSemesterId: 1
        }
      }
    );

    return NextResponse.json(updated);
  } catch (error) {
    if (error instanceof NextResponse) return error;
    return NextResponse.json({ error: "Could not update profile" }, { status: 400 });
  }
}
