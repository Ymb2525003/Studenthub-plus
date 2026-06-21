import { hash } from "bcryptjs";
import { NextResponse } from "next/server";

import { connectToDatabase } from "@/lib/db";
import { registerSchema } from "@/lib/validators/auth";
import { UserModel } from "@/models/User";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const values = registerSchema.parse(body);

    await connectToDatabase();

    const existing = await UserModel.findOne({ email: values.email.toLowerCase() });
    if (existing) {
      return NextResponse.json({ error: "Email is already registered" }, { status: 409 });
    }

    const hashedPassword = await hash(values.password, 12);

    const user = await UserModel.create({
      ...values,
      email: values.email.toLowerCase(),
      password: hashedPassword
    });

    return NextResponse.json({
      message: "User created",
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Registration failed" },
      { status: 400 }
    );
  }
}
