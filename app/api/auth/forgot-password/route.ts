import { NextResponse } from "next/server";

import { createResetToken } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { forgotPasswordSchema } from "@/lib/validators/auth";
import { UserModel } from "@/models/User";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = forgotPasswordSchema.parse(body);

    await connectToDatabase();
    const user = await UserModel.findOne({ email: email.toLowerCase() });

    if (!user) {
      return NextResponse.json({
        message: "If that account exists, a reset link has been generated for development."
      });
    }

    const { token, hashed, expiresAt } = createResetToken();
    user.resetToken = hashed;
    user.resetTokenExpiry = expiresAt;
    await user.save();

    const baseUrl = process.env.APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
    const resetLink = `${baseUrl}/reset-password?token=${token}`;

    console.log("StudentHub+ reset link:", resetLink);

    return NextResponse.json({
      message: "Reset link generated. In development, use the link below.",
      resetLink
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not generate reset link" },
      { status: 400 }
    );
  }
}
