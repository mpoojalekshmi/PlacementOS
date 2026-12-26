
import { useState } from "react";
import { X, Save } from "lucide-react";

import {
    ROUND_STATUSES,
    QUESTION_CATEGORIES,
    DIFFICULTIES
} from "./PreparationItems";

const labels = {
    rounds: "Recruitment Round",
    questions: "Interview Question",
    checklist: "Checklist Item"
};

function initialValues(type, item, nextOrder) {
    if (type === "rounds") {
        return {
            name: item?.name ?? "",
            order: item?.order ?? nextOrder ?? 1,
            description: item?.description ?? "",
            status: item?.status ?? "Not Started"
        };
    }

    if (type === "questions") {
        return {
            question: item?.question ?? "",
            answer: item?.answer ?? "",
            category: item?.category ?? "Technical",
            difficulty: item?.difficulty ?? "Medium",
            isPractised: item?.isPractised ?? false
        };
    }

    return {
        title: item?.title ?? "",
        isCompleted: item?.isCompleted ?? false
    };
}

export default function PreparationItemForm({
    type,
    item,
    nextOrder,
    onSave,
    onClose,
    saving,
    error
}) {
    const [form, setForm] = useState(() =>
        initialValues(type, item, nextOrder)
    );

    const [localError, setLocalError] = useState("");

    function handleChange(e) {
        const { name, value, checked, type: inputType } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: inputType === "checkbox" ? checked : value
        }));

        setLocalError("");
    }

    function handleSubmit(e) {
        e.preventDefault();

        const data = Object.fromEntries(
            Object.entries(form).map(([key, value]) => [
                key,
                typeof value === "string" ? value.trim() : value
            ])
        );

        if (type === "rounds") {
            data.order = Number(data.order);

            if (
                !data.name ||
                !Number.isInteger(data.order) ||
                data.order < 1 ||
                data.order > 100
            ) {
                setLocalError(
                    "Enter a round name and order between 1 and 100."
                );
                return;
            }
        }

        if (type === "questions" && !data.question) {
            setLocalError("Interview question is required.");
            return;
        }

        if (type === "checklist" && !data.title) {
            setLocalError("Checklist title is required.");
            return;
        }

        onSave(data);
    }

    function renderSelect(name, label, options) {
        return (
            <label className="cp-field">
                <span>{label}</span>

                <select
                    name={name}
                    value={form[name]}
                    onChange={handleChange}
                >
                    {options.map((value) => (
                        <option key={value}>{value}</option>
                    ))}
                </select>
            </label>
        );
    }

    return (
        <div className="cp-modal-overlay">
            <section
                className="cp-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="cp-item-form-title"
            >
                <header className="cp-modal-header">
                    <h2 id="cp-item-form-title">
                        {item ? "Edit" : "Add"} {labels[type]}
                    </h2>

                    <button
                        className="cp-icon-btn"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close"
                    >
                        <X size={22} />
                    </button>
                </header>

                <form onSubmit={handleSubmit}>
                    <div className="cp-form-body">
                        {(localError || error) && (
                            <div className="cp-error">
                                {localError || error}
                            </div>
                        )}

                        {type === "rounds" && (
                            <>
                                <label className="cp-field">
                                    <span>Round Name *</span>

                                    <input
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        maxLength={150}
                                        placeholder="e.g. Technical Interview"
                                        required
                                        autoFocus
                                    />
                                </label>

                                <div className="cp-form-grid">
                                    <label className="cp-field">
                                        <span>Round Order *</span>

                                        <input
                                            type="number"
                                            name="order"
                                            min="1"
                                            max="100"
                                            step="1"
                                            value={form.order}
                                            onChange={handleChange}
                                            required
                                        />
                                    </label>

                                    {renderSelect(
                                        "status",
                                        "Status",
                                        ROUND_STATUSES
                                    )}
                                </div>

                                <label className="cp-field">
                                    <span>Description</span>

                                    <textarea
                                        name="description"
                                        value={form.description}
                                        onChange={handleChange}
                                        maxLength={2000}
                                        rows={4}
                                    />
                                </label>
                            </>
                        )}

                        {type === "questions" && (
                            <>
                                <label className="cp-field">
                                    <span>Interview Question *</span>

                                    <textarea
                                        name="question"
                                        value={form.question}
                                        onChange={handleChange}
                                        maxLength={2000}
                                        rows={3}
                                        required
                                        autoFocus
                                    />
                                </label>

                                <div className="cp-form-grid">
                                    {renderSelect(
                                        "category",
                                        "Category",
                                        QUESTION_CATEGORIES
                                    )}

                                    {renderSelect(
                                        "difficulty",
                                        "Difficulty",
                                        DIFFICULTIES
                                    )}
                                </div>

                                <label className="cp-field">
                                    <span>Answer</span>

                                    <textarea
                                        name="answer"
                                        value={form.answer}
                                        onChange={handleChange}
                                        maxLength={10000}
                                        rows={7}
                                        placeholder="Write your interview-ready answer..."
                                    />
                                </label>

                                <label className="cp-checkbox-label">
                                    <input
                                        type="checkbox"
                                        name="isPractised"
                                        checked={form.isPractised}
                                        onChange={handleChange}
                                    />
                                    Already practised
                                </label>
                            </>
                        )}

                        {type === "checklist" && (
                            <>
                                <label className="cp-field">
                                    <span>Checklist Title *</span>

                                    <input
                                        name="title"
                                        value={form.title}
                                        onChange={handleChange}
                                        maxLength={200}
                                        placeholder="e.g. Revise Java OOP concepts"
                                        required
                                        autoFocus
                                    />
                                </label>

                                <label className="cp-checkbox-label">
                                    <input
                                        type="checkbox"
                                        name="isCompleted"
                                        checked={form.isCompleted}
                                        onChange={handleChange}
                                    />
                                    Already completed
                                </label>
                            </>
                        )}
                    </div>

                    <footer className="cp-modal-footer">
                        <button
                            type="button"
                            className="cp-btn cp-btn-secondary"
                            onClick={onClose}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="cp-btn cp-btn-primary"
                            disabled={saving}
                        >
                            <Save size={17} />
                            {saving ? "Saving..." : "Save Item"}
                        </button>
                    </footer>
                </form>
            </section>
        </div>
    );
}
