
import { useState } from "react";

function EditStudyTask({ task, token, onTaskUpdated, onCancel }) {
    const [topic, setTopic] = useState(task.topic || task.title || "");
    const [subject, setSubject] = useState(task.subject);
    const [studyDate, setStudyDate] = useState(
        task.studyDate ? task.studyDate.slice(0, 10) : ""
    );
    const [duration, setDuration] = useState(task.duration);
    const [reminderTime, setReminderTime] = useState(task.reminderTime);
    const [status, setStatus] = useState(task.status);

    const handleUpdate = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(
                `http://localhost:5001/api/study-tasks/${task._id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        topic,
                        subject,
                        studyDate,
                        duration: Number(duration),
                        reminderTime,
                        status
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Failed to update task");
                return;
            }

            alert("Study task updated successfully!");
            onTaskUpdated();

        } catch (error) {
            alert("Server connection failed");
        }
    };

    return (
        <form onSubmit={handleUpdate} className="task-form">
            <h2>Edit Study Session</h2>

            <input
                type="text"
                placeholder="Enter Topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                required
            />

            <input
                type="text"
                placeholder="Subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
            />

            <label>Study Date</label>
            <input
                type="date"
                value={studyDate}
                onChange={(e) => setStudyDate(e.target.value)}
                required
            />

            <input
                type="number"
                placeholder="Duration in minutes"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                min="1"
                required
            />

            <label>Reminder Time</label>
            <input
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                required
            />

            <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
            >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
            </select>

            <button type="submit">Update Session</button>
            <button type="button" onClick={onCancel}>
                Cancel
            </button>
        </form>
    );
}

export default EditStudyTask;
