import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";

import { getSessionUser } from "@/lib/api";
import { connectToDatabase } from "@/lib/db";
import { moodToScore } from "@/lib/utils";
import { InvitationModel } from "@/models/Invitation";
import { JournalModel } from "@/models/Journal";
import { ReminderModel } from "@/models/Reminder";
import { SemesterModel } from "@/models/Semester";
import { SubjectModel } from "@/models/Subject";
import { TaskModel } from "@/models/Task";
import { UserModel } from "@/models/User";

function taskOwnerFilter(userId: Types.ObjectId) {
  return {
    $or: [
      { studentId: userId },
      { userId }
    ]
  };
}

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    await connectToDatabase();

    if (user.role === "admin") {
      const [users, students, lecturers, counselors] = await Promise.all([
        UserModel.countDocuments(),
        UserModel.countDocuments({ role: "student" }),
        UserModel.countDocuments({ role: "lecturer" }),
        UserModel.countDocuments({ role: "counselor" })
      ]);

      return NextResponse.json({
        role: user.role,
        cards: [
          { label: "Total users", value: users },
          { label: "Students", value: students },
          { label: "Lecturers", value: lecturers },
          { label: "Counselors", value: counselors }
        ]
      });
    }

    if (user.role === "lecturer" || user.role === "counselor") {
      const isCounselor = user.role === "counselor";
      const invitations = await InvitationModel.find({
        invitedEmail: user.email,
        role: user.role,
        status: "accepted"
      }).lean();

      const pendingInvitations = await InvitationModel.countDocuments({
        invitedEmail: user.email,
        role: user.role,
        status: "pending"
      });

      const studentIds = invitations.map((item) => new Types.ObjectId(String(item.studentId)));
      const [students, semesters, journals] = await Promise.all([
        UserModel.find({ _id: { $in: studentIds } }, "name email").lean(),
        SemesterModel.find({ userId: { $in: studentIds } }, "_id userId").lean(),
        isCounselor
          ? JournalModel.find({ userId: { $in: studentIds } }, "mood createdAt").sort({ createdAt: -1 }).lean()
          : Promise.resolve([])
      ]) as [any[], any[], any[]];

      const semesterIds = semesters.map((s) => s._id);
      const subjects = await SubjectModel.find({ semesterId: { $in: semesterIds } }).lean();

      const avgProgress = subjects.length
        ? Math.round(subjects.reduce((sum, s) => sum + s.progress, 0) / subjects.length)
        : 0;

      const trendAverage =
        journals.length > 0
          ? Math.round(journals.reduce((total, entry) => total + moodToScore(entry.mood), 0) / journals.length)
          : 0;

      return NextResponse.json({
        role: user.role,
        cards: isCounselor
          ? [
              { label: "Connected students", value: students.length },
              { label: "Wellness score", value: journals.length ? `${trendAverage}%` : "No data" },
              { label: "Wellbeing signals", value: journals.length },
              { label: "Pending invites", value: pendingInvitations }
            ]
          : [
              { label: "Connected students", value: students.length },
              { label: "Tracked subjects", value: subjects.length },
              { label: "Avg progress", value: `${avgProgress}%` },
              { label: "Pending invites", value: pendingInvitations }
            ],
        linkedStudents: students,
        moodTrend: isCounselor ? journals.slice(0, 7) : []
      });
    }

    const userId = new Types.ObjectId(user.id);
    const requestedSemesterId = request.nextUrl.searchParams.get("semesterId");
    const [semesters, profile] = await Promise.all([
      SemesterModel.find({ userId }).sort({ createdAt: -1 }).lean() as Promise<any[]>,
      UserModel.collection.findOne({ _id: userId }, { projection: { defaultSemesterId: 1 } }) as Promise<any>
    ]);
    const defaultSemesterId = profile?.defaultSemesterId ? String(profile.defaultSemesterId) : "";

    const activeSemester = requestedSemesterId
      ? semesters.find((semester) => String(semester._id) === requestedSemesterId) || null
      : defaultSemesterId
        ? semesters.find((semester) => String(semester._id) === defaultSemesterId) || semesters[0] || null
      : semesters.length
        ? semesters[0]
        : null;

    if (requestedSemesterId && !activeSemester) {
      return NextResponse.json({ error: "Semester not found" }, { status: 404 });
    }

    const activeSubjects: any[] = activeSemester
      ? await SubjectModel.find({ semesterId: activeSemester._id }).lean()
      : [];
    const activeSubjectIds = activeSubjects.map((subject) => subject._id);
    const now = new Date();
    const taskFilter = {
      ...taskOwnerFilter(userId),
      ...(activeSubjectIds.length ? { subjectId: { $in: activeSubjectIds } } : {})
    };

    const [reminders, journals, tasksDueCount, taskStats, activeTasks] = await Promise.all([
      ReminderModel.find({ userId, status: "pending" }).sort({ date: 1 }).lean(),
      JournalModel.find({ userId }).sort({ createdAt: -1 }).lean(),
      activeSubjectIds.length
        ? TaskModel.countDocuments({ ...taskFilter, done: false })
        : Promise.resolve(0),
      activeSubjectIds.length
        ? TaskModel.aggregate([
            { $match: taskFilter },
            {
              $group: {
                _id: "$subjectId",
                totalTasks: { $sum: 1 },
                completedTasks: { $sum: { $cond: ["$done", 1, 0] } }
              }
            }
          ])
        : Promise.resolve([]),
      activeSubjectIds.length
        ? TaskModel.find({ ...taskFilter, done: false })
            .sort({ dueDate: 1, createdAt: -1 })
            .limit(5)
            .populate("materialId", "title type")
            .populate("subjectId", "name code")
            .lean()
        : Promise.resolve([]),
    ]);
    const statsBySubjectId = new Map(
      taskStats.map((stats: any) => [String(stats._id), stats])
    );
    const subjectsWithTaskProgress = activeSubjects.map((subject) => {
      const stats = statsBySubjectId.get(String(subject._id));
      const totalTasks = stats?.totalTasks || 0;
      const completedTasks = stats?.completedTasks || 0;

      return {
        ...subject,
        totalTasks,
        completedTasks,
        taskProgress: totalTasks ? Math.round((completedTasks / totalTasks) * 100) : null
      };
    });
    const totalTasks = subjectsWithTaskProgress.reduce((sum, subject) => sum + subject.totalTasks, 0);
    const completedTasks = subjectsWithTaskProgress.reduce((sum, subject) => sum + subject.completedTasks, 0);

    const progress = totalTasks
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;

    // Wellness: average of all journal mood scores. If no journals, show 0 (no data)
    const wellness = journals.length
      ? Math.round(journals.reduce((sum, entry) => sum + moodToScore(entry.mood), 0) / journals.length)
      : 0;

    return NextResponse.json({
      role: user.role,
      cards: [
        { label: "Total subjects", value: activeSubjects.length },
        { label: "Tasks due", value: tasksDueCount },
        { label: "Progress", value: `${progress}%` },
        { label: "Wellness score", value: journals.length ? `${wellness}%` : "No data" }
      ],
      semesters,
      activeSemester,
      defaultSemesterId,
      subjects: subjectsWithTaskProgress,
      reminders: reminders.slice(0, 5).map((reminder: any) => ({
        ...reminder,
        isOverdue: reminder.date ? new Date(reminder.date) < now : false
      })),
      tasks: (activeTasks as any[]).map((task) => ({
        ...task,
        isOverdue: task.dueDate ? new Date(task.dueDate) < now : false
      })),
      journals: journals.slice(0, 5)
    });
  } catch (error) {
    if (error instanceof NextResponse) {
      return error;
    }
    return NextResponse.json({ error: "Could not load dashboard" }, { status: 500 });
  }
}
