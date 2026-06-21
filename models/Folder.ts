import { Schema, model, models, type InferSchemaType, Types } from "mongoose";

const folderSchema = new Schema(
  {
    subjectId: { type: Types.ObjectId, ref: "Subject", required: true, index: true },
    name: { type: String, required: true, trim: true },
    order: { type: Number, default: 0 }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export type FolderDocument = InferSchemaType<typeof folderSchema>;
export const FolderModel = models.Folder || model("Folder", folderSchema);
