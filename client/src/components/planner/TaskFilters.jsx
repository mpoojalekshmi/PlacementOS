
import { RotateCcw, SlidersHorizontal } from "lucide-react";

export const CATEGORIES = [
    "DSA",
    "Aptitude",
    "Development",
    "Core CS",
    "Interview",
    "Communication",
    "Job Application",
    "Revision",
    "Other"
];

export const PRIORITIES = ["Low", "Medium", "High"];

export const STATUSES = [
    "Pending",
    "In Progress",
    "Completed"
];

export const EMPTY_FILTERS = {
    category: "",
    priority: "",
    status: ""
};

export default function TaskFilters({
    filters,
    onChange,
    onReset
}) {
    const fields = [
        {
            name: "category",
            label: "Category",
            options: CATEGORIES
        },
        {
            name: "priority",
            label: "Priority",
            options: PRIORITIES
        },
        {
            name: "status",
            label: "Status",
            options: STATUSES
        }
    ];

    return (
        <div className="tp-card tp-filters">
            <div className="tp-section-heading">
                <SlidersHorizontal size={18} />
                <h3>Filter Tasks</h3>
            </div>

            <div className="tp-filter-grid">
                {fields.map(({ name, label, options }) => (
                    <label className="tp-field" key={name}>
                        <span>{label}</span>

                        <select
                            value={filters[name]}
                            onChange={(e) =>
                                onChange(name, e.target.value)
                            }
                        >
                            <option value="">All {label}</option>

                            {options.map((option) => (
                                <option key={option} value={option}>
                                    {option}
                                </option>
                            ))}
                        </select>
                    </label>
                ))}

                <button
                    type="button"
                    className="tp-btn tp-btn-secondary"
                    onClick={onReset}
                >
                    <RotateCcw size={16} />
                    Reset
                </button>
            </div>
        </div>
    );
}
