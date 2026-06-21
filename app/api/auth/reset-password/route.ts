import { hash } from "bcryptjs";
import { NextResponse } from "next/server";

import { connectToDatabase } from "@/lib/db";
import { hashResetToken } from "@/lib/api";
import { resetPasswordSchema } from "@/lib/validators/auth";
import { UserModel } from "@/models/User";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { token, password } = resetPasswordSchema.parse(body);

    await connectToDatabase();

    const hashedToken = hashResetToken(token);
    const user = await UserModel.findOne({
      resetToken: hashedToken,
      resetTokenExpiry: { $gt: new Date() }
    });

    if (!user) {
      return NextResponse.json({ error: "Reset link is invalid or expired" }, { status: 400 });
    }

    user.password = await hash(password, 12);
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();

    return NextResponse.json({ message: "Password reset successfully" });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Password reset failed" },
      { status: 400 }
    );
  }
}
