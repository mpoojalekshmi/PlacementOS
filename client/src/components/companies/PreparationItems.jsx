
import { useState } from "react";

import {
    Plus,
    Pencil,
    Trash2,
    CheckCircle2,
    ClipboardList,
    ChevronDown,
    ChevronUp
} from "lucide-react";

export const ROUND_STATUSES = [
    "Not Started",
    "Preparing",
    "Ready"
];

export const QUESTION_CATEGORIES = [
    "DSA",
    "Aptitude",
    "Technical",
    "HR",
    "System Design",
    "Communication",
    "Other"
];

export const DIFFICULTIES = [
    "Easy",
    "Medium",
    "Hard"
];

const config = {
    rounds: {
        title: "Recruitment Rounds",
        button: "Add Round",
        empty: "No recruitment rounds added",
        max: 30
    },

    questions: {
        title: "Interview Question Bank",
        button: "Add Question",
        empty: "No interview questions added",
        max: 200
    },

    checklist: {
        title: "Preparation Checklist",
        button: "Add Checklist Item",
        empty: "No checklist items added",
        max: 200
    }
};

export default function PreparationItems({
    type,
    items,
    onAdd,
    onEdit,
    onDelete,
    onUpdate,
    busy
}) {
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [difficulty, setDifficulty] = useState("");
    const [practice, setPractice] = useState("");
    const [expanded, setExpanded] = useState([]);

    const settings = config[type];

    const filtered = items.filter((item) => {
        const text =
            item.name ||
            item.question ||
            item.title ||
            "";

        if (
            !text.toLowerCase()
                .includes(search.toLowerCase())
        ) {
            return false;
        }

        if (type === "questions") {
            if (category && item.category !== category) {
                return false;
            }

            if (difficulty && item.difficulty !== difficulty) {
                return false;
            }

            if (practice === "yes" && !item.isPractised) {
                return false;
            }

            if (practice === "no" && item.isPractised) {
                return false;
            }
        }

        return true;
    });

    if (type === "rounds") {
        filtered.sort((a, b) => a.order - b.order);
    }

    function toggleAnswer(id) {
        setExpanded((previous) =>
            previous.includes(id)
                ? previous.filter((value) => value !== id)
                : [...previous, id]
        );
    }

    function renderActions(item) {
        return (
            <div className="cp-actions">

                <button
                    className="cp-icon-btn"
                    onClick={() => onEdit(item)}
                    disabled={busy}
                    title="Edit item"
                    aria-label="Edit item"
                >
                    <Pencil size={17} />
                </button>

                <button
                    className="cp-icon-btn cp-delete"
                    onClick={() => onDelete(item)}
                    disabled={busy}
                    title="Delete item"
                    aria-label="Delete item"
                >
                    <Trash2 size={17} />
                </button>

            </div>
        );
    }

    return (
        <section className="cp-card">

            {/* Section Header */}
            <div className="cp-section-header">
                <div>
                    <h2>{settings.title}</h2>

                    <p>
                        {items.length} / {settings.max} items
                    </p>
                </div>

                <button
                    className="cp-btn cp-btn-primary"
                    onClick={onAdd}
                    disabled={
                        busy || items.length >= settings.max
                    }
                >
                    <Plus size={18} />
                    {settings.button}
                </button>
            </div>

            {/* Search and Filters */}
            <div className="cp-item-filters">

                <input
                    className="cp-search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search preparation items..."
                    aria-label="Search preparation items"
                />

                {type === "questions" && (
                    <>
                        <select
                            value={category}
                            onChange={(e) =>
                                setCategory(e.target.value)
                            }
                            aria-label="Question category"
                        >
                            <option value="">
                                All Categories
                            </option>

                            {QUESTION_CATEGORIES.map((value) => (
                                <option key={value}>
                                    {value}
                                </option>
                            ))}
                        </select>

                        <select
                            value={difficulty}
                            onChange={(e) =>
                                setDifficulty(e.target.value)
                            }
                            aria-label="Question difficulty"
                        >
                            <option value="">
                                All Difficulties
                            </option>

                            {DIFFICULTIES.map((value) => (
                                <option key={value}>
                                    {value}
                                </option>
                            ))}
                        </select>

                        <select
                            value={practice}
                            onChange={(e) =>
                                setPractice(e.target.value)
                            }
                            aria-label="Practice status"
                        >
                            <option value="">
                                All Questions
                            </option>

                            <option value="yes">
                                Practised
                            </option>

                            <option value="no">
                                Not Practised
                            </option>
                        </select>
                    </>
                )}

            </div>

            {/* Empty State */}
            {filtered.length === 0 ? (

                <div className="cp-empty">
                    <ClipboardList size={40} />

                    <h3>
                        {items.length
                            ? "No matching items"
                            : settings.empty}
                    </h3>

                    <p>
                        Add preparation items to track
                        your progress.
                    </p>
                </div>

            ) : (

                <div className="cp-item-list">

                    {filtered.map((item) => (

                        <article
                            className="cp-preparation-item"
                            key={item._id}
                        >

                            {/* Recruitment Rounds */}
                            {type === "rounds" && (
                                <>
                                    <div className="cp-item-row">

                                        <div className="cp-round-number">
                                            {item.order}
                                        </div>

                                        <div className="cp-item-content">

                                            <h3>{item.name}</h3>

                                            {item.description && (
                                                <p>
                                                    {item.description}
                                                </p>
                                            )}

                                        </div>

                                        {renderActions(item)}

                                    </div>

                                    <label className="cp-field">
                                        <span>Round Status</span>

                                        <select
                                            value={item.status}
                                            disabled={busy}
                                            onChange={(e) =>
                                                onUpdate(item, {
                                                    status: e.target.value
                                                })
                                            }
                                        >
                                            {ROUND_STATUSES.map((status) => (
                                                <option key={status}>
                                                    {status}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                </>
                            )}

                            {/* Interview Questions */}
                            {type === "questions" && (
                                <>
                                    <div className="cp-item-row">

                                        <div className="cp-item-content">

                                            <div className="cp-inline">

                                                <span className="cp-badge">
                                                    {item.category}
                                                </span>

                                                <span
                                                    className={
                                                        `cp-badge cp-difficulty-${item.difficulty.toLowerCase()}`
                                                    }
                                                >
                                                    {item.difficulty}
                                                </span>

                                            </div>

                                            <h3>{item.question}</h3>

                                        </div>

                                        {renderActions(item)}

                                    </div>

                                    <div className="cp-question-actions">

                                        <button
                                            className="cp-btn cp-btn-secondary"
                                            onClick={() =>
                                                toggleAnswer(item._id)
                                            }
                                            aria-expanded={
                                                expanded.includes(item._id)
                                            }
                                        >
                                            {expanded.includes(item._id)
                                                ? <ChevronUp size={16} />
                                                : <ChevronDown size={16} />
                                            }

                                            {expanded.includes(item._id)
                                                ? "Hide Answer"
                                                : "Show Answer"
                                            }
                                        </button>

                                        <button
                                            className={
                                                item.isPractised
                                                    ? "cp-btn cp-btn-success"
                                                    : "cp-btn cp-btn-secondary"
                                            }
                                            disabled={busy}
                                            aria-pressed={item.isPractised}
                                            onClick={() =>
                                                onUpdate(item, {
                                                    isPractised: !item.isPractised
                                                })
                                            }
                                        >
                                            <CheckCircle2 size={16} />

                                            {item.isPractised
                                                ? "Practised"
                                                : "Mark Practised"
                                            }
                                        </button>

                                    </div>

                                    {expanded.includes(item._id) && (
                                        <div className="cp-answer">
                                            {item.answer ||
                                                "No answer added yet."}
                                        </div>
                                    )}

                                </>
                            )}

                            {/* Preparation Checklist */}
                            {type === "checklist" && (

                                <div className="cp-item-row">

                                    <input
                                        type="checkbox"
                                        className="cp-check"
                                        checked={item.isCompleted}
                                        disabled={busy}
                                        aria-label={`Complete ${item.title}`}
                                        onChange={(e) =>
                                            onUpdate(item, {
                                                isCompleted: e.target.checked
                                            })
                                        }
                                    />

                                    <div className="cp-item-content">

                                        <h3
                                            className={
                                                item.isCompleted
                                                    ? "cp-completed-text"
                                                    : ""
                                            }
                                        >
                                            {item.title}
                                        </h3>

                                        <p>
                                            {item.isCompleted
                                                ? "Completed"
                                                : "Pending"}
                                        </p>

                                    </div>

                                    {renderActions(item)}

                                </div>

                            )}

                        </article>

                    ))}

                </div>

            )}

        </section>
    );
}
