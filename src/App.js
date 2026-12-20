
import { useState, useEffect, useCallback } from "react";
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    useNavigate
} from "react-router-dom";

import "./App.css";
import AddStudyTask from "./components/AddStudyTask";
import EditStudyTask from "./components/EditStudyTask";

const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const getReminderMinutes = (time) => {
    if (!time) return -1;

    const value = time.trim();
    const match = value.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);

    if (!match) return -1;

    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    const period = match[3]?.toUpperCase();

    if (minutes > 59) return -1;

    if (period === "PM" && hours < 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;
    if (hours > 23) return -1;

    return hours * 60 + minutes;
};

function App() {
    return (
        <BrowserRouter>
            <AppContent />
        </BrowserRouter>
    );
}

function AppContent() {
    const navigate = useNavigate();

    const [token, setToken] = useState(
        localStorage.getItem("token") || ""
    );
    const [isRegister, setIsRegister] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [tasks, setTasks] = useState([]);
    const [editingTask, setEditingTask] = useState(null);

    const fetchTasks = useCallback(async () => {
        try {
            const response = await fetch(
                "http://localhost:5001/api/study-tasks",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (response.ok) {
                setTasks(data.tasks || []);
            }
        } catch (error) {
            console.log("Failed to fetch tasks");
        }
    }, [token]);

    useEffect(() => {
        if (token) {
            fetchTasks();
        }
    }, [token, fetchTasks]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        const url = isRegister
            ? "http://localhost:5001/api/auth/register"
            : "http://localhost:5001/api/auth/login";

        const body = isRegister
            ? { name, email, password }
            : { email, password };

        try {
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(body)
            });

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Request failed");
                return;
            }

            if (isRegister) {
                setIsRegister(false);
                setName("");
                setPassword("");
                setMessage("Registration successful. Please login.");
            } else {
                localStorage.setItem("token", data.token);
                setToken(data.token);
                setPassword("");
                navigate("/dashboard");
            }
        } catch (error) {
            setMessage("Server connection failed");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        setToken("");
        setTasks([]);
        setEditingTask(null);
        setPassword("");
        setMessage("");
        navigate("/");
    };

    const switchPage = () => {
        setIsRegister(!isRegister);
        setMessage("");
        setPassword("");
    };

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this study task?"
        );

        if (!confirmDelete) return;

        try {
            const response = await fetch(
                `http://localhost:5001/api/study-tasks/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Failed to delete task");
                return;
            }

            alert("Study task deleted successfully!");
            fetchTasks();
        } catch (error) {
            alert("Server connection failed");
        }
    };

    const today = getTodayDate();

    const todayTasks = tasks.filter(
        (task) => task.studyDate?.slice(0, 10) === today
    );

    const completedTasks = todayTasks.filter(
        (task) => task.status === "Completed"
    );

    const completedMinutes = completedTasks.reduce(
        (total, task) => total + Number(task.duration || 0),
        0
    );

    const currentTime = new Date();
    const currentMinutes =
        currentTime.getHours() * 60 + currentTime.getMinutes();

    const dueTasks = todayTasks.filter((task) => {
        return (
            task.status !== "Completed" &&
            getReminderMinutes(task.reminderTime) >= 0 &&
            getReminderMinutes(task.reminderTime) <= currentMinutes
        );
    });

    const overdueTasks = tasks.filter((task) => {
        return (
            task.studyDate?.slice(0, 10) < today &&
            task.status !== "Completed"
        );
    });

    const getTopic = (task) => task.topic || task.title || "Untitled Session";

    return (
        <Routes>
            <Route
                path="/"
                element={
                    token ? (
                        <Navigate to="/dashboard" replace />
                    ) : (
                        <div className="auth-container">
                            <form onSubmit={handleSubmit}>
                                <h1>Smart Study Planner</h1>
                                <h2>{isRegister ? "Register" : "Login"}</h2>

                                {isRegister && (
                                    <input
                                        type="text"
                                        placeholder="Enter name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                    />
                                )}

                                <input
                                    type="email"
                                    placeholder="Enter email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />

                                <input
                                    type="password"
                                    placeholder="Enter password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />

                                <button type="submit">
                                    {isRegister ? "Register" : "Login"}
                                </button>

                                <p>{message}</p>

                                <p>
                                    {isRegister
                                        ? "Already have an account?"
                                        : "New student?"}
                                </p>

                                <button type="button" onClick={switchPage}>
                                    {isRegister ? "Go to Login" : "Go to Register"}
                                </button>
                            </form>
                        </div>
                    )
                }
            />

            <Route
                path="/dashboard"
                element={
                    token ? (
                        <div className="dashboard">
                            <div className="dashboard-header">
                                <h1>Smart Study Planner</h1>

                                <button
                                    className="logout-btn"
                                    onClick={handleLogout}
                                >
                                    Logout
                                </button>
                            </div>

                            <h2>Today's Progress</h2>

                            <div className="progress-summary">
                                <div className="task-card">
                                    <h3>{todayTasks.length}</h3>
                                    <p>Total Sessions Today</p>
                                </div>

                                <div className="task-card">
                                    <h3>
                                        {completedTasks.length} / {todayTasks.length}
                                    </h3>
                                    <p>Completed Sessions</p>
                                </div>

                                <div className="task-card">
                                    <h3>{completedMinutes} mins</h3>
                                    <p>Total Minutes Completed</p>
                                </div>
                            </div>

                            <h2>Today's Sessions</h2>

                            {todayTasks.length === 0 ? (
                                <p>No sessions planned for today.</p>
                            ) : (
                                <div className="task-list">
                                    {todayTasks.map((task) => (
                                        <div className="task-card" key={task._id}>
                                            <h3>{getTopic(task)}</h3>
                                            <p>Subject: {task.subject}</p>
                                            <p>Duration: {task.duration} minutes</p>
                                            <p>Reminder: {task.reminderTime}</p>
                                            <p>Status: {task.status}</p>

                                            {task.status !== "Completed" &&
                                                getReminderMinutes(task.reminderTime) >= 0 &&
                                                getReminderMinutes(task.reminderTime) <= currentMinutes && (
                                                    <p className="due-label">Due Now</p>
                                                )}
                                        </div>
                                    ))}
                                </div>
                            )}

                            <h2>Due Now Sessions</h2>

                            {dueTasks.length === 0 ? (
                                <p>No sessions due now.</p>
                            ) : (
                                <div className="task-list">
                                    {dueTasks.map((task) => (
                                        <div className="task-card" key={task._id}>
                                            <h3>{getTopic(task)}</h3>
                                            <p>Subject: {task.subject}</p>
                                            <p>Reminder: {task.reminderTime}</p>
                                            <p className="due-label">Due Now</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <h2>Overdue Sessions</h2>

                            {overdueTasks.length === 0 ? (
                                <p>No overdue sessions.</p>
                            ) : (
                                <div className="task-list">
                                    {overdueTasks.map((task) => (
                                        <div className="task-card" key={task._id}>
                                            <h3>{getTopic(task)}</h3>
                                            <p>Subject: {task.subject}</p>
                                            <p>Study Date: {task.studyDate?.slice(0, 10)}</p>
                                            <p>Status: {task.status}</p>
                                            <p className="overdue-label">Overdue</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="task-form">
                                <AddStudyTask
                                    token={token}
                                    onTaskAdded={fetchTasks}
                                />
                            </div>

                            <h2>My Study Tasks</h2>

                            {tasks.length === 0 ? (
                                <p>No study tasks available.</p>
                            ) : (
                                <div className="task-list">
                                    {tasks.map((task) => (
                                        <div className="task-card" key={task._id}>
                                            <h3>{getTopic(task)}</h3>
                                            <p>Subject: {task.subject}</p>
                                            <p>Study Date: {task.studyDate?.slice(0, 10)}</p>
                                            <p>Duration: {task.duration} minutes</p>
                                            <p>Reminder: {task.reminderTime}</p>
                                            <p>Status: {task.status}</p>

                                            <button onClick={() => setEditingTask(task)}>
                                                Edit
                                            </button>

                                            <button onClick={() => handleDelete(task._id)}>
                                                Delete
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {editingTask && (
                                <div className="task-form">
                                    <EditStudyTask
                                        task={editingTask}
                                        token={token}
                                        onTaskUpdated={() => {
                                            setEditingTask(null);
                                            fetchTasks();
                                        }}
                                        onCancel={() => setEditingTask(null)}
                                    />
                                </div>
                            )}
                        </div>
                    ) : (
                        <Navigate to="/" replace />
                    )
                }
            />

            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />
        </Routes>
    );
}

export default App;
