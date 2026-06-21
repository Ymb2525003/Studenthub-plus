import { Schema, model, models, type InferSchemaType, Types } from "mongoose";

const materialSchema = new Schema(
  {
    subjectId: { type: Types.ObjectId, ref: "Subject", required: true, index: true },
    folderId: { type: Types.ObjectId, ref: "Folder", default: null, index: true },
    title: { type: String, required: true, trim: true },
    type: { type: String, enum: ["pdf", "note", "link"], required: true },
    content: { type: String, default: "" },
    order: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export type MaterialDocument = InferSchemaType<typeof materialSchema>;
export const MaterialModel = models.Material || model("Material", materialSchema);
