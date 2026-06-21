"use client";
import { useState } from "react";

export default function AssignTaskPage() {
  const [studentId, setStudentId] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // TODO: Fetch students list from API
  const students: Array<{ _id: string; name: string }> = [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, description, dueDate }),
      });
      if (res.ok) {
        setMessage("Task assigned successfully!");
        setStudentId("");
        setDescription("");
        setDueDate("");
      } else {
        const data = await res.json();
        setMessage(data.error || "Failed to assign task");
      }
    } catch (err) {
      setMessage("Error assigning task");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded shadow">
      <h2 className="text-xl font-bold mb-4">Assign Task to Student</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1">Student</label>
          <select
            className="w-full border rounded p-2"
            value={studentId}
            onChange={e => setStudentId(e.target.value)}
            required
          >
            <option value="">Select student</option>
            {/* TODO: Map students here */}
            {students.map((s: any) => (
              <option key={s._id} value={s._id}>{s.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block mb-1">Task Description</label>
          <textarea
            className="w-full border rounded p-2"
            value={description}
            onChange={e => setDescription(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block mb-1">Deadline</label>
          <input
            type="date"
            className="w-full border rounded p-2"
            value={dueDate}
            onChange={e => setDueDate(e.target.value)}
            required
          />
        </div>
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
          disabled={loading}
        >
          {loading ? "Assigning..." : "Assign Task"}
        </button>
        {message && <div className="mt-2 text-center text-sm">{message}</div>}
      </form>
    </div>
  );
}
