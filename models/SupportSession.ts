import { Schema, model, models, type InferSchemaType, Types } from "mongoose";

const supportSessionSchema = new Schema(
  {
    studentId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    counselorId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    supportType: {
      type: String,
      enum: ["support-message", "check-in", "coping-guidance", "counseling-session", "follow-up-note"],
      default: "support-message"
    },
    message: { type: String, required: true, trim: true },
    scheduledAt: { type: Date, default: null },
    status: {
      type: String,
      enum: ["sent", "scheduled", "completed"],
      default: "sent"
    },
    studentStatus: {
      type: String,
      enum: ["unread", "read"],
      default: "unread"
    }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export type SupportSessionDocument = InferSchemaType<typeof supportSessionSchema>;
export const SupportSessionModel = models.SupportSession || model("SupportSession", supportSessionSchema);
