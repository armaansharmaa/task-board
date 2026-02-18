"use client";

import { useState, useEffect, FormEvent, useCallback } from "react";
import { useRouter } from "next/navigation";

interface Task {
    id: string;
    title: string;
    status: string;
    createdAt: string;
    updatedAt: string;
}

interface User {
    id: string;
    email: string;
    name: string;
}

const STATUS_CONFIG = {
    TODO: {
        label: "Todo",
        className: "status-todo",
        icon: "○",
        columnColor: "rgba(79, 125, 247, 0.08)",
        borderColor: "rgba(79, 125, 247, 0.2)",
        accentColor: "var(--accent-blue)",
    },
    IN_PROGRESS: {
        label: "In Progress",
        className: "status-in-progress",
        icon: "◐",
        columnColor: "rgba(251, 191, 36, 0.08)",
        borderColor: "rgba(251, 191, 36, 0.2)",
        accentColor: "var(--warning)",
    },
    DONE: {
        label: "Done",
        className: "status-done",
        icon: "●",
        columnColor: "rgba(52, 211, 153, 0.08)",
        borderColor: "rgba(52, 211, 153, 0.2)",
        accentColor: "var(--success)",
    },
} as const;

type StatusKey = keyof typeof STATUS_CONFIG;

export default function DashboardPage() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [newTaskTitle, setNewTaskTitle] = useState("");
    const [creating, setCreating] = useState(false);
    const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null);

    const fetchTasks = useCallback(async () => {
        try {
            const res = await fetch("/api/tasks");
            if (res.ok) {
                const data = await res.json();
                setTasks(data.tasks);
            }
        } catch (error) {
            console.error("Failed to fetch tasks:", error);
        }
    }, []);

    useEffect(() => {
        async function init() {
            try {
                // Fetch user info
                const userRes = await fetch("/api/auth/me");
                if (!userRes.ok) {
                    router.push("/login");
                    return;
                }
                const userData = await userRes.json();
                setUser(userData.user);

                // Fetch tasks
                await fetchTasks();
            } catch {
                router.push("/login");
            } finally {
                setLoading(false);
            }
        }

        init();
    }, [router, fetchTasks]);

    async function handleLogout() {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/login");
        router.refresh();
    }

    async function handleCreateTask(e: FormEvent) {
        e.preventDefault();
        if (!newTaskTitle.trim()) return;

        setCreating(true);
        try {
            const res = await fetch("/api/tasks", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: newTaskTitle.trim() }),
            });

            if (res.ok) {
                setNewTaskTitle("");
                setShowCreateForm(false);
                await fetchTasks();
            }
        } catch (error) {
            console.error("Failed to create task:", error);
        } finally {
            setCreating(false);
        }
    }

    async function handleUpdateStatus(taskId: string, newStatus: string) {
        setUpdatingTaskId(taskId);
        try {
            const res = await fetch(`/api/tasks/${taskId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            });

            if (res.ok) {
                await fetchTasks();
            }
        } catch (error) {
            console.error("Failed to update task:", error);
        } finally {
            setUpdatingTaskId(null);
        }
    }

    function getTasksByStatus(status: string): Task[] {
        return tasks.filter((task) => task.status === status);
    }

    // Loading state
    if (loading) {
        return (
            <div style={{ minHeight: "100vh", padding: "20px" }}>
                {/* Header skeleton */}
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "16px 24px",
                        marginBottom: "32px",
                    }}
                >
                    <div className="skeleton" style={{ width: "200px", height: "32px" }} />
                    <div className="skeleton" style={{ width: "100px", height: "36px" }} />
                </div>

                {/* Columns skeleton */}
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(3, 1fr)",
                        gap: "20px",
                        padding: "0 24px",
                    }}
                >
                    {[1, 2, 3].map((i) => (
                        <div key={i} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                            <div className="skeleton" style={{ width: "120px", height: "24px" }} />
                            <div className="skeleton" style={{ height: "80px" }} />
                            <div className="skeleton" style={{ height: "80px" }} />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
            {/* Header */}
            <header
                className="glass-card"
                style={{
                    margin: "16px 16px 0",
                    padding: "16px 24px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    borderRadius: "16px",
                    position: "sticky",
                    top: "16px",
                    zIndex: 10,
                }}
            >
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div
                        style={{
                            width: "36px",
                            height: "36px",
                            borderRadius: "10px",
                            background: "var(--accent-gradient)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "16px",
                            fontWeight: 700,
                            color: "white",
                        }}
                    >
                        T
                    </div>
                    <div>
                        <h1
                            style={{
                                fontSize: "18px",
                                fontWeight: 700,
                                background: "var(--accent-gradient)",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                            }}
                        >
                            TaskBoard
                        </h1>
                    </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <span
                        style={{
                            fontSize: "14px",
                            color: "var(--text-secondary)",
                        }}
                    >
                        Hi, <strong style={{ color: "var(--text-primary)" }}>{user?.name}</strong>
                    </span>
                    <button
                        onClick={handleLogout}
                        style={{
                            padding: "8px 16px",
                            borderRadius: "10px",
                            border: "1px solid var(--border-glass)",
                            background: "rgba(248, 113, 113, 0.1)",
                            color: "var(--error)",
                            fontSize: "13px",
                            fontWeight: 500,
                            cursor: "pointer",
                            transition: "all 0.2s ease",
                        }}
                        onMouseOver={(e) => {
                            (e.target as HTMLElement).style.background = "rgba(248, 113, 113, 0.2)";
                            (e.target as HTMLElement).style.borderColor = "rgba(248, 113, 113, 0.4)";
                        }}
                        onMouseOut={(e) => {
                            (e.target as HTMLElement).style.background = "rgba(248, 113, 113, 0.1)";
                            (e.target as HTMLElement).style.borderColor = "var(--border-glass)";
                        }}
                    >
                        Logout
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main style={{ flex: 1, padding: "24px 16px" }}>
                {/* Actions Bar */}
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "24px",
                        padding: "0 8px",
                    }}
                >
                    <div>
                        <h2
                            style={{
                                fontSize: "22px",
                                fontWeight: 600,
                                color: "var(--text-primary)",
                                marginBottom: "4px",
                            }}
                        >
                            Your Tasks
                        </h2>
                        <p style={{ fontSize: "14px", color: "var(--text-muted)" }}>
                            {tasks.length} {tasks.length === 1 ? "task" : "tasks"} total
                        </p>
                    </div>
                    <button
                        onClick={() => setShowCreateForm(true)}
                        className="btn-primary"
                        style={{
                            width: "auto",
                            padding: "10px 20px",
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                        }}
                    >
                        <span style={{ fontSize: "18px", lineHeight: 1 }}>+</span>
                        <span>New Task</span>
                    </button>
                </div>

                {/* Create Task Modal */}
                {showCreateForm && (
                    <div
                        style={{
                            position: "fixed",
                            inset: 0,
                            zIndex: 50,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            background: "rgba(0, 0, 0, 0.6)",
                            backdropFilter: "blur(4px)",
                            padding: "20px",
                        }}
                        onClick={(e) => {
                            if (e.target === e.currentTarget) setShowCreateForm(false);
                        }}
                    >
                        <div
                            className="glass-card fade-in"
                            style={{
                                width: "100%",
                                maxWidth: "480px",
                                padding: "32px",
                            }}
                        >
                            <h3
                                style={{
                                    fontSize: "20px",
                                    fontWeight: 600,
                                    marginBottom: "20px",
                                    color: "var(--text-primary)",
                                }}
                            >
                                Create New Task
                            </h3>
                            <form onSubmit={handleCreateTask}>
                                <div style={{ marginBottom: "20px" }}>
                                    <label
                                        style={{
                                            display: "block",
                                            fontSize: "13px",
                                            fontWeight: 500,
                                            color: "var(--text-secondary)",
                                            marginBottom: "6px",
                                        }}
                                    >
                                        Task Title
                                    </label>
                                    <input
                                        type="text"
                                        className="input-field"
                                        placeholder="What needs to be done?"
                                        value={newTaskTitle}
                                        onChange={(e) => setNewTaskTitle(e.target.value)}
                                        required
                                        maxLength={200}
                                        autoFocus
                                    />
                                </div>
                                <div style={{ display: "flex", gap: "12px" }}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowCreateForm(false);
                                            setNewTaskTitle("");
                                        }}
                                        style={{
                                            flex: 1,
                                            padding: "10px",
                                            borderRadius: "10px",
                                            border: "1px solid var(--border-glass)",
                                            background: "transparent",
                                            color: "var(--text-secondary)",
                                            fontSize: "14px",
                                            cursor: "pointer",
                                            transition: "all 0.2s ease",
                                        }}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn-primary"
                                        disabled={creating || !newTaskTitle.trim()}
                                        style={{ flex: 1 }}
                                    >
                                        <span>{creating ? "Creating..." : "Create Task"}</span>
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Task Columns */}
                {tasks.length === 0 ? (
                    /* Empty State */
                    <div
                        className="glass-card fade-in"
                        style={{
                            padding: "60px 40px",
                            textAlign: "center",
                            maxWidth: "500px",
                            margin: "40px auto",
                        }}
                    >
                        <div
                            style={{
                                fontSize: "48px",
                                marginBottom: "16px",
                                opacity: 0.6,
                            }}
                        >
                            📋
                        </div>
                        <h3
                            style={{
                                fontSize: "20px",
                                fontWeight: 600,
                                color: "var(--text-primary)",
                                marginBottom: "8px",
                            }}
                        >
                            No tasks yet
                        </h3>
                        <p
                            style={{
                                fontSize: "15px",
                                color: "var(--text-muted)",
                                marginBottom: "24px",
                                lineHeight: 1.5,
                            }}
                        >
                            Create your first task to get started with your task board.
                        </p>
                        <button
                            onClick={() => setShowCreateForm(true)}
                            className="btn-primary"
                            style={{ width: "auto", padding: "10px 24px", margin: "0 auto" }}
                        >
                            <span>+ Create Your First Task</span>
                        </button>
                    </div>
                ) : (
                    /* Kanban Columns */
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                            gap: "16px",
                        }}
                    >
                        {(Object.keys(STATUS_CONFIG) as StatusKey[]).map((status) => {
                            const config = STATUS_CONFIG[status];
                            const columnTasks = getTasksByStatus(status);

                            return (
                                <div
                                    key={status}
                                    style={{
                                        background: config.columnColor,
                                        borderRadius: "16px",
                                        border: `1px solid ${config.borderColor}`,
                                        padding: "16px",
                                        minHeight: "200px",
                                    }}
                                >
                                    {/* Column Header */}
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                            marginBottom: "16px",
                                            paddingBottom: "12px",
                                            borderBottom: `1px solid ${config.borderColor}`,
                                        }}
                                    >
                                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                            <span style={{ color: config.accentColor, fontSize: "16px" }}>
                                                {config.icon}
                                            </span>
                                            <h3
                                                style={{
                                                    fontSize: "15px",
                                                    fontWeight: 600,
                                                    color: "var(--text-primary)",
                                                }}
                                            >
                                                {config.label}
                                            </h3>
                                        </div>
                                        <span
                                            style={{
                                                fontSize: "12px",
                                                fontWeight: 600,
                                                color: config.accentColor,
                                                background: `${config.columnColor}`,
                                                border: `1px solid ${config.borderColor}`,
                                                padding: "2px 10px",
                                                borderRadius: "12px",
                                            }}
                                        >
                                            {columnTasks.length}
                                        </span>
                                    </div>

                                    {/* Task Cards */}
                                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                                        {columnTasks.length === 0 ? (
                                            <div
                                                style={{
                                                    padding: "24px",
                                                    textAlign: "center",
                                                    color: "var(--text-muted)",
                                                    fontSize: "13px",
                                                    borderRadius: "10px",
                                                    border: `1px dashed ${config.borderColor}`,
                                                }}
                                            >
                                                No tasks
                                            </div>
                                        ) : (
                                            columnTasks.map((task, index) => (
                                                <div
                                                    key={task.id}
                                                    className="glass-card"
                                                    style={{
                                                        padding: "14px 16px",
                                                        borderRadius: "12px",
                                                        animation: `slideUp 0.3s ease forwards`,
                                                        animationDelay: `${index * 50}ms`,
                                                        opacity: 0,
                                                    }}
                                                >
                                                    <p
                                                        style={{
                                                            fontSize: "14px",
                                                            fontWeight: 500,
                                                            color: "var(--text-primary)",
                                                            marginBottom: "12px",
                                                            lineHeight: 1.4,
                                                            wordBreak: "break-word",
                                                        }}
                                                    >
                                                        {task.title}
                                                    </p>

                                                    {/* Status Switcher */}
                                                    <div
                                                        style={{
                                                            display: "flex",
                                                            alignItems: "center",
                                                            gap: "6px",
                                                        }}
                                                    >
                                                        {(Object.keys(STATUS_CONFIG) as StatusKey[]).map((s) => {
                                                            const isActive = task.status === s;
                                                            const sConfig = STATUS_CONFIG[s];
                                                            const isUpdating = updatingTaskId === task.id;

                                                            return (
                                                                <button
                                                                    key={s}
                                                                    onClick={() => {
                                                                        if (!isActive) handleUpdateStatus(task.id, s);
                                                                    }}
                                                                    disabled={isActive || isUpdating}
                                                                    title={sConfig.label}
                                                                    style={{
                                                                        padding: "4px 10px",
                                                                        borderRadius: "8px",
                                                                        border: isActive
                                                                            ? `1px solid ${sConfig.accentColor}`
                                                                            : "1px solid transparent",
                                                                        background: isActive
                                                                            ? `${config.columnColor}`
                                                                            : "transparent",
                                                                        color: isActive
                                                                            ? sConfig.accentColor
                                                                            : "var(--text-muted)",
                                                                        fontSize: "11px",
                                                                        fontWeight: 600,
                                                                        cursor: isActive || isUpdating ? "default" : "pointer",
                                                                        transition: "all 0.2s ease",
                                                                        opacity: isUpdating && !isActive ? 0.5 : 1,
                                                                        textTransform: "uppercase",
                                                                        letterSpacing: "0.3px",
                                                                    }}
                                                                    onMouseOver={(e) => {
                                                                        if (!isActive && !isUpdating) {
                                                                            (e.target as HTMLElement).style.color =
                                                                                sConfig.accentColor;
                                                                            (e.target as HTMLElement).style.borderColor =
                                                                                sConfig.accentColor;
                                                                        }
                                                                    }}
                                                                    onMouseOut={(e) => {
                                                                        if (!isActive && !isUpdating) {
                                                                            (e.target as HTMLElement).style.color =
                                                                                "var(--text-muted)";
                                                                            (e.target as HTMLElement).style.borderColor =
                                                                                "transparent";
                                                                        }
                                                                    }}
                                                                >
                                                                    {sConfig.icon} {sConfig.label}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}
