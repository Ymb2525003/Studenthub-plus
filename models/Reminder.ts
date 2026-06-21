import { Schema, model, models, type InferSchemaType, Types } from "mongoose";

const reminderSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    status: { type: String, enum: ["pending", "done"], default: "pending" }
  },
  { timestamps: true }
);

export type ReminderDocument = InferSchemaType<typeof reminderSchema>;
export const ReminderModel = models.Reminder || model("Reminder", reminderSchema);
