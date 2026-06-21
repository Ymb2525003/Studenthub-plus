import { Schema, model, models, type InferSchemaType, Types } from "mongoose";


const taskSchema = new Schema(
  {
    // Kept for older student-created task records
    userId: { type: Types.ObjectId, ref: "User", required: false, index: true },
    // The student assigned to this task
    studentId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    // The lecturer who assigned the task
    lecturerId: { type: Types.ObjectId, ref: "User", required: false, index: true },
    // Task description
    description: { type: String, default: "" },
    note: { type: String, default: "" },
    // Optional subject/material/folder linkage
    subjectId: { type: Types.ObjectId, ref: "Subject", required: false, index: true },
    materialId: { type: Types.ObjectId, ref: "Material", required: false },
    folderId: { type: Types.ObjectId, ref: "Folder", default: null },
    // Task status
    done: { type: Boolean, default: false },
    // Deadline
    dueDate: { type: Date, default: null },
    // Feedbacks (array of Feedback ObjectIds)
    feedbacks: [{ type: Types.ObjectId, ref: "Feedback" }],
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

taskSchema.index({ userId: 1, done: 1 });

export type TaskDocument = InferSchemaType<typeof taskSchema>;
export const TaskModel = models.Task || model("Task", taskSchema);
