
import { useState } from "react";

function AddStudyTask({ token, onTaskAdded }) {
    const [topic, setTopic] = useState("");
    const [subject, setSubject] = useState("");
    const [studyDate, setStudyDate] = useState("");
    const [duration, setDuration] = useState("");
    const [reminderTime, setReminderTime] = useState("");
    const [message, setMessage] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(
                "http://localhost:5001/api/study-tasks",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        topic,
                        subject,
                        studyDate,
                        duration: Number(duration),
                        reminderTime
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Failed to add task");
                return;
            }

            setMessage("Study task added successfully!");

            setTopic("");
            setSubject("");
            setStudyDate("");
            setDuration("");
            setReminderTime("");

            onTaskAdded();
        } catch (error) {
            setMessage("Server connection failed");
        }
    };

    return (
        <div className="task-form">
            <h2>Add Study Session</h2>

            <form onSubmit={handleSubmit}>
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

                <button type="submit">Add Study Session</button>
            </form>

            <p>{message}</p>
        </div>
    );
}

export default AddStudyTask;
