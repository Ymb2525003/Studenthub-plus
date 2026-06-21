"use client";
import { useEffect, useState } from "react";

export default function StudentTasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [link, setLink] = useState("");
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/tasks")
      .then(res => res.json())
      .then(data => setTasks(data))
      .finally(() => setLoading(false));
  }, []);

  const handleFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask) return;
    setMessage("");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: selectedTask._id,
          message: feedback,
          fileUrl: fileUrl || undefined,
          link: link || undefined,
        }),
      });
      if (res.ok) {
        setMessage("Feedback submitted and task marked as done!");
        setFeedback("");
        setFileUrl("");
        setLink("");
        setSelectedTask(null);
        // Refresh tasks
        setLoading(true);
        fetch("/api/tasks")
          .then(res => res.json())
          .then(data => setTasks(data))
          .finally(() => setLoading(false));
      } else {
        const data = await res.json();
        setMessage(data.error || "Failed to submit feedback");
      }
    } catch (err) {
      setMessage("Error submitting feedback");
    }
  };

  if (loading) return <div className="p-8">Loading tasks...</div>;

  return (
    <div className="max-w-2xl mx-auto mt-10 p-6 bg-white rounded shadow">
      <h2 className="text-xl font-bold mb-4">My Tasks</h2>
      <ul className="mb-6">
        {tasks.filter(t => !t.done).map(task => (
          <li key={task._id} className="mb-4 p-4 border rounded flex justify-between items-center">
            <div>
              <div className="font-semibold">{task.description}</div>
              <div className="text-sm text-gray-500">Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "-"}</div>
            </div>
            <button
              className="bg-green-600 text-white px-3 py-1 rounded"
              onClick={() => setSelectedTask(task)}
            >Mark as Done & Give Feedback</button>
          </li>
        ))}
      </ul>
      {selectedTask && (
        <form onSubmit={handleFeedback} className="space-y-4 border-t pt-4">
          <h3 className="font-bold">Feedback for: {selectedTask.description}</h3>
          <div>
            <label className="block mb-1">Comment</label>
            <textarea
              className="w-full border rounded p-2"
              value={feedback}
              onChange={e => setFeedback(e.target.value)}
            />
          </div>
          <div>
            <label className="block mb-1">File URL (PDF/Image)</label>
            <input
              type="url"
              className="w-full border rounded p-2"
              value={fileUrl}
              onChange={e => setFileUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>
          <div>
            <label className="block mb-1">Link (optional)</label>
            <input
              type="url"
              className="w-full border rounded p-2"
              value={link}
              onChange={e => setLink(e.target.value)}
              placeholder="https://..."
            />
          </div>
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >Submit Feedback</button>
          <button
            type="button"
            className="ml-2 px-4 py-2 border rounded"
            onClick={() => setSelectedTask(null)}
          >Cancel</button>
          {message && <div className="mt-2 text-center text-sm">{message}</div>}
        </form>
      )}
    </div>
  );
}
