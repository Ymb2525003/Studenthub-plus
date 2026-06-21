import { z } from "zod";

export const semesterSchema = z.object({
  title: z.string().min(2, "Semester title is required"),
  year: z.coerce.number().int().min(2020).max(2100)
});

export const subjectSchema = z.object({
  semesterId: z.string().min(1, "Semester is required"),
  name: z.string().min(2, "Subject name is required"),
  code: z.string().min(2, "Subject code is required"),
  progress: z.coerce.number().min(0).max(100).default(0)
});

export const materialSchema = z.object({
  subjectId: z.string().min(1, "Subject is required"),
  folderId: z.string().nullable().optional().default(null),
  title: z.string().min(2, "Material title is required"),
  type: z.enum(["pdf", "note", "link"]),
  content: z.string().default("")
});

export const reminderSchema = z.object({
  title: z.string().min(2, "Reminder title is required"),
  date: z.string().min(1, "Date is required")
});

export const journalSchema = z.object({
  content: z.string().min(6, "Journal entry is too short"),
  mood: z.enum(["great", "good", "okay", "stressed", "burned-out"]).optional()
});

export const invitationSchema = z.object({
  invitedEmail: z.string().email("Enter a valid email"),
  role: z.enum(["lecturer", "counselor"])
});

export const aiSchema = z.object({
  prompt: z.string().min(3, "Please enter a question"),
  mode: z.enum(["chat", "summarize", "explain", "quiz"]).default("chat")
});

export const supportSessionSchema = z.object({
  studentId: z.string().min(1, "Student is required"),
  supportType: z
    .enum(["support-message", "check-in", "coping-guidance", "counseling-session", "follow-up-note"])
    .default("support-message"),
  message: z.string().min(6, "Support message is too short"),
  scheduledAt: z.string().optional().nullable()
});
