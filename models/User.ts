import { Schema, model, models, type InferSchemaType, Types } from "mongoose";

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["student", "lecturer", "counselor", "admin"],
      default: "student"
    },
    universityId: { type: String, trim: true, default: "" },
    profilePic: { type: String, default: "" },
    totalSemesters: { type: Number, default: 0, min: 0, max: 12 },
    currentSemester: { type: Number, default: 0, min: 0 },
    defaultSemesterId: { type: Types.ObjectId, ref: "Semester", default: null },
    resetToken: { type: String },
    resetTokenExpiry: { type: Date }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export type UserDocument = InferSchemaType<typeof userSchema>;
export const UserModel = models.User || model("User", userSchema);
