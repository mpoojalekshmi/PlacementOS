
import {
    Building2,
    MapPin,
    CalendarDays,
    Pencil,
    Trash2,
    ArrowRight
} from "lucide-react";

export function PriorityBadge({ value }) {
    return (
        <span className={`cp-badge cp-priority-${value?.toLowerCase()}`}>
            {value}
        </span>
    );
}

export function ProgressBar({ value = 0, label = "Progress" }) {
    const progress = Math.min(
        100,
        Math.max(0, Number(value) || 0)
    );

    return (
        <div
            className="cp-progress-track"
            role="progressbar"
            aria-label={label}
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
        >
            <div
                className="cp-progress-fill"
                style={{ width: `${progress}%` }}
            />
        </div>
    );
}

export function formatDate(value) {
    if (!value) return "Not specified";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Not specified";
    }

    return date.toLocaleDateString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

export default function CompanyCard({
    company,
    onView,
    onEdit,
    onDelete
}) {
    const progress = company.progress ?? {};

    return (
        <article className="cp-company-card">
            <div className="cp-company-heading">
                <div className="cp-company-icon">
                    <Building2 size={25} />
                </div>

                <div className="cp-company-name">
                    <h2>{company.name}</h2>
                    <p>{company.role}</p>
                </div>

                <PriorityBadge value={company.priority} />
            </div>

            <div className="cp-company-meta">
                {company.location && (
                    <span>
                        <MapPin size={15} />
                        {company.location}
                    </span>
                )}

                {company.targetDate && (
                    <span>
                        <CalendarDays size={15} />
                        {formatDate(company.targetDate)}
                    </span>
                )}
            </div>

            {company.expectedPackage && (
                <p className="cp-package">
                    Expected package: {company.expectedPackage}
                </p>
            )}

            <div className="cp-progress-heading">
                <span>Preparation Progress</span>
                <strong>{progress.overallProgress ?? 0}%</strong>
            </div>

            <ProgressBar value={progress.overallProgress} />

            <div className="cp-company-metrics">
                <div>
                    <span>Rounds</span>
                    <strong>
                        {progress.readyRounds ?? 0}/
                        {progress.totalRounds ?? 0}
                    </strong>
                </div>

                <div>
                    <span>Questions</span>
                    <strong>
                        {progress.practisedQuestions ?? 0}/
                        {progress.totalQuestions ?? 0}
                    </strong>
                </div>

                <div>
                    <span>Checklist</span>
                    <strong>
                        {progress.completedChecklist ?? 0}/
                        {progress.totalChecklist ?? 0}
                    </strong>
                </div>
            </div>

            <div className="cp-company-actions">
                <button
                    className="cp-btn cp-btn-primary"
                    onClick={() => onView(company)}
                >
                    View Preparation
                    <ArrowRight size={16} />
                </button>

                <button
                    className="cp-icon-btn"
                    title="Edit company"
                    aria-label="Edit company"
                    onClick={() => onEdit(company)}
                >
                    <Pencil size={17} />
                </button>

                <button
                    className="cp-icon-btn cp-delete"
                    title="Delete company"
                    aria-label="Delete company"
                    onClick={() => onDelete(company)}
                >
                    <Trash2 size={17} />
                </button>
            </div>
        </article>
    );
}
