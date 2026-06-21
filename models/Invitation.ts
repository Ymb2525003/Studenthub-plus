import { Schema, model, models, type InferSchemaType, Types } from "mongoose";

const invitationSchema = new Schema(
  {
    studentId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    invitedEmail: { type: String, required: true, lowercase: true, trim: true },
    role: { type: String, enum: ["lecturer", "counselor"], required: true },
    status: { type: String, enum: ["pending", "accepted"], default: "pending" }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export type InvitationDocument = InferSchemaType<typeof invitationSchema>;
export const InvitationModel = models.Invitation || model("Invitation", invitationSchema);
