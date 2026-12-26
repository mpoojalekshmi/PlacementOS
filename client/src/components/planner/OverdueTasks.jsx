
import {
    AlertTriangle,
    CheckCircle2,
    Pencil
} from "lucide-react";

import { formatDate, TaskBadge } from "./TaskTable";

export default function OverdueTasks({
    tasks = [],
    onEdit,
    onComplete
}) {
    return (
        <section className="tp-card">
            <div className="tp-card-heading">
                <div>
                    <h2>
                        <AlertTriangle size={20} />
                        Overdue Tasks
                    </h2>
                    <p>{tasks.length} tasks require attention</p>
                </div>
            </div>

            {tasks.length === 0 ? (
                <div className="tp-empty">
                    <CheckCircle2 size={38} color="#16a34a" />
                    <h3>You're all caught up!</h3>
                    <p>No overdue tasks.</p>
                </div>
            ) : (
                <div className="tp-overdue-list">
                    {tasks.map((task) => (
                        <article
                            className="tp-overdue-item"
                            key={task._id}
                        >
                            <div className="tp-overdue-content">
                                <h4>{task.title}</h4>
                                <p>
                                    Deadline: {formatDate(task.dueDate)}
                                </p>

                                <TaskBadge value={task.priority} />
                            </div>

                            <div className="tp-actions">
                                <button
                                    className="tp-icon-btn"
                                    title="Reschedule"
                                    aria-label="Reschedule task"
                                    onClick={() => onEdit(task)}
                                >
                                    <Pencil size={18} />
                                </button>

                                <button
                                    className="tp-icon-btn tp-complete-btn"
                                    title="Complete"
                                    aria-label="Complete task"
                                    onClick={() => onComplete(task)}
                                >
                                    <CheckCircle2 size={20} />
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
