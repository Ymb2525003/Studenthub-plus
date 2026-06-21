import { Schema, model, models, type InferSchemaType, Types } from "mongoose";

const subjectSchema = new Schema(
  {
    semesterId: { type: Types.ObjectId, ref: "Semester", required: true, index: true },
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, trim: true },
    progress: { type: Number, default: 0, min: 0, max: 100 }
  },
  { timestamps: true }
);

export type SubjectDocument = InferSchemaType<typeof subjectSchema>;
export const SubjectModel = models.Subject || model("Subject", subjectSchema);
