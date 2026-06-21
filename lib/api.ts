import crypto from "crypto";
import { type NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { Types } from "mongoose";

import { authOptions } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { InvitationModel } from "@/models/Invitation";

/**
 * Get ObjectIds of students linked to a lecturer/counselor via accepted invitations.
 */
export async function getLinkedStudentIds(email: string, role: "lecturer" | "counselor") {
  await connectToDatabase();
  const invitations = await InvitationModel.find({
    invitedEmail: email,
    role,
    status: "accepted",
  }).lean();
  return invitations.map((inv) => new Types.ObjectId(String(inv.studentId)));
}

export async function getSessionUser() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    throw NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return session.user;
}

export function isValidObjectId(value: string) {
  return Types.ObjectId.isValid(value);
}

export function badRequest(error: unknown) {
  const message = error instanceof Error ? error.message : "Invalid request";
  return NextResponse.json({ error: message }, { status: 400 });
}

export function getSearchParam(request: NextRequest, key: string) {
  return new URL(request.url).searchParams.get(key);
}

export function createResetToken() {
  const token = crypto.randomBytes(32).toString("hex");
  const hashed = crypto.createHash("sha256").update(token).digest("hex");

  return {
    token,
    hashed,
    expiresAt: new Date(Date.now() + 15 * 60 * 1000)
  };
}

export function hashResetToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
