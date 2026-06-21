import { Schema, model, models, type InferSchemaType, Types } from "mongoose";


const feedbackSchema = new Schema(
  {
    studentId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    lecturerId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    // Feedback can be a message, file, or link
    message: { type: String, trim: true },
    fileUrl: { type: String, trim: true, default: null }, // PDF or image
    link: { type: String, trim: true, default: null }, // URL link
    taskId: { type: Types.ObjectId, ref: "Task", required: false, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export type FeedbackDocument = InferSchemaType<typeof feedbackSchema>;
export const FeedbackModel = models.Feedback || model("Feedback", feedbackSchema);
