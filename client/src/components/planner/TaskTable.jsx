
import {
    Pencil,
    Trash2,
    CheckCircle2,
    ClipboardList,
    ChevronLeft,
    ChevronRight
} from "lucide-react";

export function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

export function TaskBadge({ value }) {
    const className = String(value)
        .toLowerCase()
        .replaceAll(" ", "-");

    return (
        <span className={`tp-badge tp-badge-${className}`}>
            {value}
        </span>
    );
}

export default function TaskTable({
    tasks,
    loading,
    page,
    total,
    totalPages,
    onPageChange,
    onEdit,
    onDelete,
    onComplete
}) {
    return (
        <section className="tp-card">
            <div className="tp-card-heading">
                <div>
                    <h2>All Tasks</h2>
                    <p>{total} matching tasks</p>
                </div>
            </div>

            {loading ? (
                <div className="tp-empty">
                    <div className="tp-spinner" />
                    Loading tasks...
                </div>
            ) : tasks.length === 0 ? (
                <div className="tp-empty">
                    <ClipboardList size={42} />
                    <h3>No tasks found</h3>
                    <p>Create a task or change your filters.</p>
                </div>
            ) : (
                <div className="tp-table-wrapper">
                    <table className="tp-table">
                        <thead>
                            <tr>
                                <th>Task</th>
                                <th>Category</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Deadline (IST)</th>
                                <th>Estimated</th>
                                <th>Actual</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {tasks.map((task) => (
                                <tr key={task._id}>
                                    <td>
                                        <strong>{task.title}</strong>

                                        {task.description && (
                                            <small
                                                className="tp-description"
                                                title={task.description}
                                            >
                                                {task.description}
                                            </small>
                                        )}
                                    </td>

                                    <td>{task.category}</td>

                                    <td>
                                        <TaskBadge value={task.priority} />
                                    </td>

                                    <td>
                                        <TaskBadge value={task.status} />

                                        {task.isOverdue && (
                                            <span className="tp-overdue-label">
                                                Overdue
                                            </span>
                                        )}
                                    </td>

                                    <td>{formatDate(task.dueDate)}</td>

                                    <td>{task.estimatedMinutes} min</td>
                                    <td>{task.actualMinutes} min</td>

                                    <td>
                                        <div className="tp-actions">
                                            {task.status !== "Completed" && (
                                                <button
                                                    className="tp-icon-btn tp-complete-btn"
                                                    title="Complete task"
                                                    aria-label="Complete task"
                                                    onClick={() => onComplete(task)}
                                                >
                                                    <CheckCircle2 size={18} />
                                                </button>
                                            )}

                                            <button
                                                className="tp-icon-btn"
                                                title="Edit task"
                                                aria-label="Edit task"
                                                onClick={() => onEdit(task)}
                                            >
                                                <Pencil size={17} />
                                            </button>

                                            <button
                                                className="tp-icon-btn tp-delete-btn"
                                                title="Delete task"
                                                aria-label="Delete task"
                                                onClick={() => onDelete(task)}
                                            >
                                                <Trash2 size={17} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {totalPages > 1 && (
                <div className="tp-pagination">
                    <button
                        className="tp-btn tp-btn-secondary"
                        disabled={page <= 1 || loading}
                        onClick={() => onPageChange(page - 1)}
                    >
                        <ChevronLeft size={16} />
                        Previous
                    </button>

                    <span>Page {page} of {totalPages}</span>

                    <button
                        className="tp-btn tp-btn-secondary"
                        disabled={page >= totalPages || loading}
                        onClick={() => onPageChange(page + 1)}
                    >
                        Next
                        <ChevronRight size={16} />
                    </button>
                </div>
            )}
        </section>
    );
}
