import { Schema, model, models, type InferSchemaType, Types } from "mongoose";

const journalSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    content: { type: String, required: true },
    mood: { type: String, enum: ["great", "good", "okay", "stressed", "burned-out"] }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export type JournalDocument = InferSchemaType<typeof journalSchema>;
export const JournalModel = models.Journal || model("Journal", journalSchema);
