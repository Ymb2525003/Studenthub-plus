import { Schema, model, models, type InferSchemaType, Types } from "mongoose";

const semesterSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    year: { type: Number, required: true }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export type SemesterDocument = InferSchemaType<typeof semesterSchema>;
export const SemesterModel = models.Semester || model("Semester", semesterSchema);
