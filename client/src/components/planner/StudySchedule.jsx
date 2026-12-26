
import { CalendarDays, Clock, CheckCircle2 } from "lucide-react";
import { TaskBadge, formatDate } from "./TaskTable";

export default function StudySchedule({
    date,
    onDateChange,
    schedule,
    loading,
    error,
    onComplete
}) {
    const tasks = schedule?.tasks ?? [];

    return (
        <section className="tp-card">
            <div className="tp-card-heading">
                <div>
                    <h2>
                        <CalendarDays size={20} />
                        Daily Study Schedule
                    </h2>
                    <p>Plan your day in Indian Standard Time.</p>
                </div>

                <input
                    className="tp-date-input"
                    type="date"
                    aria-label="Schedule date"
                    value={date}
                    onChange={(e) => {
                        if (e.target.value) {
                            onDateChange(e.target.value);
                        }
                    }}
                />
            </div>

            <div className="tp-schedule-summary">
                <div>
                    <span>Scheduled Tasks</span>
                    <strong>{schedule?.count ?? 0}</strong>
                </div>

                <div>
                    <span>Planned Study Time</span>
                    <strong>{schedule?.plannedHours ?? 0}h</strong>
                </div>
            </div>

            {error ? (
                <div className="tp-error">{error}</div>
            ) : loading ? (
                <div className="tp-empty">
                    <div className="tp-spinner" />
                    Loading schedule...
                </div>
            ) : tasks.length === 0 ? (
                <div className="tp-empty">
                    <CalendarDays size={36} />
                    <h3>No scheduled tasks</h3>
                    <p>Choose another date or schedule a new task.</p>
                </div>
            ) : (
                <div className="tp-timeline">
                    {tasks.map((task) => (
                        <article
                            className="tp-timeline-item"
                            key={task._id}
                        >
                            <div className="tp-timeline-dot" />

                            <div className="tp-timeline-content">
                                <small className="tp-schedule-time">
                                    <Clock size={14} />
                                    {formatDate(task.scheduledStart)}
                                    {" — "}
                                    {formatDate(task.scheduledEnd)}
                                </small>

                                <h4>{task.title}</h4>

                                <div className="tp-inline">
                                    <span>{task.category}</span>
                                    <TaskBadge value={task.status} />
                                </div>
                            </div>

                            {task.status !== "Completed" && (
                                <button
                                    className="tp-icon-btn tp-complete-btn"
                                    title="Complete task"
                                    aria-label="Complete task"
                                    onClick={() => onComplete(task)}
                                >
                                    <CheckCircle2 size={22} />
                                </button>
                            )}
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
