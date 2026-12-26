
import { useState } from "react";
import { X, Save } from "lucide-react";

import {
    CATEGORIES,
    PRIORITIES,
    STATUSES
} from "./TaskFilters";

function toISTInput(value) {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    return new Date(
        date.getTime() + 330 * 60000
    ).toISOString().slice(0, 16);
}

function toISO(value) {
    return value
        ? new Date(`${value}:00+05:30`).toISOString()
        : null;
}

export default function TaskForm({
    task,
    onSave,
    onClose,
    saving,
    error
}) {
    const [form, setForm] = useState({
        title: task?.title ?? "",
        description: task?.description ?? "",
        category: task?.category ?? "DSA",
        priority: task?.priority ?? "Medium",
        status: task?.status ?? "Pending",
        scheduledStart: toISTInput(task?.scheduledStart),
        scheduledEnd: toISTInput(task?.scheduledEnd),
        dueDate: toISTInput(task?.dueDate),
        estimatedMinutes: task?.estimatedMinutes ?? 0,
        actualMinutes: task?.actualMinutes ?? 0
    });

    const [localError, setLocalError] = useState("");

    function handleChange(e) {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));

        setLocalError("");
    }

    function handleSubmit(e) {
        e.preventDefault();

        const title = form.title.trim();

        if (title.length < 3 || title.length > 200) {
            setLocalError(
                "Title must contain 3 to 200 characters."
            );
            return;
        }

        if (
            Boolean(form.scheduledStart) !==
            Boolean(form.scheduledEnd)
        ) {
            setLocalError(
                "Provide both scheduled start and end."
            );
            return;
        }

        if (
            form.scheduledStart &&
            form.scheduledEnd <= form.scheduledStart
        ) {
            setLocalError(
                "Scheduled end must be after scheduled start."
            );
            return;
        }

        if (
            form.scheduledEnd &&
            form.dueDate &&
            form.scheduledEnd > form.dueDate
        ) {
            setLocalError(
                "Deadline cannot be before scheduled end."
            );
            return;
        }

        const estimatedMinutes = Number(form.estimatedMinutes);
        const actualMinutes = Number(form.actualMinutes);

        if (
            !Number.isInteger(estimatedMinutes) ||
            !Number.isInteger(actualMinutes) ||
            estimatedMinutes < 0 ||
            actualMinutes < 0 ||
            estimatedMinutes > 10080 ||
            actualMinutes > 10080
        ) {
            setLocalError(
                "Study duration must be an integer from 0 to 10080 minutes."
            );
            return;
        }

        onSave({
            ...form,
            title,
            description: form.description.trim(),
            estimatedMinutes,
            actualMinutes,
            scheduledStart: toISO(form.scheduledStart),
            scheduledEnd: toISO(form.scheduledEnd),
            dueDate: toISO(form.dueDate)
        });
    }

    const scheduledMinutes =
        form.scheduledStart &&
        form.scheduledEnd &&
        form.scheduledEnd > form.scheduledStart
            ? (
                new Date(toISO(form.scheduledEnd)) -
                new Date(toISO(form.scheduledStart))
            ) / 60000
            : 0;

    return (
        <div className="tp-modal-overlay">
            <section
                className="tp-modal tp-form-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="tp-form-title"
            >
                <header className="tp-modal-header">
                    <div>
                        <h2 id="tp-form-title">
                            {task ? "Edit Task" : "Create New Task"}
                        </h2>
                        <p>Organize your placement preparation.</p>
                    </div>

                    <button
                        type="button"
                        className="tp-icon-btn"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close"
                    >
                        <X size={22} />
                    </button>
                </header>

                <form onSubmit={handleSubmit}>
                    <div className="tp-form-body">
                        {(localError || error) && (
                            <div className="tp-error" role="alert">
                                {localError || error}
                            </div>
                        )}

                        <label className="tp-field">
                            <span>Task Title *</span>
                            <input
                                name="title"
                                value={form.title}
                                onChange={handleChange}
                                placeholder="e.g. Solve 5 array problems"
                                minLength={3}
                                maxLength={200}
                                required
                                autoFocus
                            />
                        </label>

                        <div className="tp-form-grid">
                            {[
                                ["category", "Category", CATEGORIES],
                                ["priority", "Priority", PRIORITIES],
                                ["status", "Status", STATUSES]
                            ].map(([name, label, options]) => (
                                <label className="tp-field" key={name}>
                                    <span>{label}</span>
                                    <select
                                        name={name}
                                        value={form[name]}
                                        onChange={handleChange}
                                    >
                                        {options.map((option) => (
                                            <option key={option}>
                                                {option}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            ))}
                        </div>

                        <label className="tp-field">
                            <span>Description</span>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                maxLength={3000}
                                rows={3}
                                placeholder="What do you want to accomplish?"
                            />
                        </label>

                        <h3>Study Schedule (IST)</h3>

                        <div className="tp-form-grid">
                            <label className="tp-field">
                                <span>Scheduled Start</span>
                                <input
                                    type="datetime-local"
                                    name="scheduledStart"
                                    value={form.scheduledStart}
                                    onChange={handleChange}
                                />
                            </label>

                            <label className="tp-field">
                                <span>Scheduled End</span>
                                <input
                                    type="datetime-local"
                                    name="scheduledEnd"
                                    value={form.scheduledEnd}
                                    onChange={handleChange}
                                />
                            </label>
                        </div>

                        {scheduledMinutes > 0 && (
                            <div className="tp-info">
                                Scheduled duration: {scheduledMinutes} minutes
                            </div>
                        )}

                        <label className="tp-field">
                            <span>Deadline (Optional)</span>
                            <input
                                type="datetime-local"
                                name="dueDate"
                                value={form.dueDate}
                                onChange={handleChange}
                            />
                        </label>

                        <div className="tp-form-grid">
                            <label className="tp-field">
                                <span>Estimated Minutes</span>
                                <input
                                    type="number"
                                    name="estimatedMinutes"
                                    min="0"
                                    max="10080"
                                    step="1"
                                    value={form.estimatedMinutes}
                                    onChange={handleChange}
                                    required
                                />
                            </label>

                            <label className="tp-field">
                                <span>Actual Minutes</span>
                                <input
                                    type="number"
                                    name="actualMinutes"
                                    min="0"
                                    max="10080"
                                    step="1"
                                    value={form.actualMinutes}
                                    onChange={handleChange}
                                    required
                                />
                            </label>
                        </div>
                    </div>

                    <footer className="tp-modal-footer">
                        <button
                            type="button"
                            className="tp-btn tp-btn-secondary"
                            onClick={onClose}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="tp-btn tp-btn-primary"
                            disabled={saving}
                        >
                            <Save size={17} />
                            {saving ? "Saving..." : "Save Task"}
                        </button>
                    </footer>
                </form>
            </section>
        </div>
    );
}
