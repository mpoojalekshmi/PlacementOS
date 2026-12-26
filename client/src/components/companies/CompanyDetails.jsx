
import { useState } from "react";

import {
    ArrowLeft,
    Building2,
    ExternalLink,
    Pencil,
    Layers,
    BookOpen,
    ListChecks
} from "lucide-react";

import {
    PriorityBadge,
    ProgressBar,
    formatDate
} from "./CompanyCard";

import PreparationItems from "./PreparationItems";

export default function CompanyDetails({
    company,
    onBack,
    onEdit,
    onAddItem,
    onEditItem,
    onDeleteItem,
    onUpdateItem,
    busy
}) {
    const [tab, setTab] = useState("rounds");

    const progress = company.progress ?? {};

    const tabs = [
        ["rounds", "Recruitment Rounds", Layers],
        ["questions", "Interview Questions", BookOpen],
        ["checklist", "Preparation Checklist", ListChecks]
    ];

    const website = /^https?:\/\//i.test(company.website || "")
        ? company.website
        : "";

    return (
        <div className="cp-details">
            <button
                className="cp-btn cp-btn-secondary cp-back"
                onClick={onBack}
                disabled={busy}
            >
                <ArrowLeft size={18} />
                All Companies
            </button>

            <section className="cp-card cp-detail-hero">
                <div className="cp-detail-header">
                    <div className="cp-company-icon">
                        <Building2 size={30} />
                    </div>

                    <div className="cp-company-name">
                        <h1>{company.name}</h1>
                        <p>{company.role}</p>
                    </div>

                    <PriorityBadge value={company.priority} />

                    <button
                        className="cp-btn cp-btn-secondary"
                        onClick={() => onEdit(company)}
                        disabled={busy}
                    >
                        <Pencil size={16} />
                        Edit Profile
                    </button>
                </div>

                <div className="cp-detail-meta">
                    <div>
                        <span>Location</span>
                        <strong>{company.location || "Not specified"}</strong>
                    </div>

                    <div>
                        <span>Expected Package</span>
                        <strong>
                            {company.expectedPackage || "Not specified"}
                        </strong>
                    </div>

                    <div>
                        <span>Target Date</span>
                        <strong>{formatDate(company.targetDate)}</strong>
                    </div>

                    {website && (
                        <div>
                            <span>Website</span>

                            <a
                                href={website}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Visit Website
                                <ExternalLink size={14} />
                            </a>
                        </div>
                    )}
                </div>

                {[
                    ["Description", company.description],
                    ["Eligibility", company.eligibility],
                    ["Notes", company.notes]
                ].map(([label, value]) => value && (
                    <div className="cp-profile-text" key={label}>
                        <h3>{label}</h3>
                        <p>{value}</p>
                    </div>
                ))}

                <div className="cp-overall-progress">
                    <div className="cp-progress-heading">
                        <strong>Overall Preparation</strong>
                        <h2>{progress.overallProgress ?? 0}%</h2>
                    </div>

                    <ProgressBar value={progress.overallProgress} />

                    <p>
                        {progress.completedItems ?? 0} of
                        {" "}{progress.totalItems ?? 0} items completed
                    </p>
                </div>

                <div className="cp-detail-progress-grid">
                    {[
                        ["Rounds", progress.roundProgress],
                        ["Questions", progress.questionProgress],
                        ["Checklist", progress.checklistProgress]
                    ].map(([label, value]) => (
                        <div key={label}>
                            <div className="cp-progress-heading">
                                <span>{label}</span>
                                <strong>{value ?? 0}%</strong>
                            </div>

                            <ProgressBar value={value} label={label} />
                        </div>
                    ))}
                </div>
            </section>

            <div className="cp-tabs">
                {tabs.map(([key, label, Icon]) => (
                    <button
                        key={key}
                        className={tab === key ? "cp-tab active" : "cp-tab"}
                        onClick={() => setTab(key)}
                        aria-pressed={tab === key}
                    >
                        <Icon size={18} />
                        {label}
                        <span>{company[key]?.length ?? 0}</span>
                    </button>
                ))}
            </div>

            <PreparationItems
                key={tab}
                type={tab}
                items={company[tab] ?? []}
                onAdd={() => onAddItem(tab)}
                onEdit={(item) => onEditItem(tab, item)}
                onDelete={(item) => onDeleteItem(tab, item)}
                onUpdate={(item, data) =>
                    onUpdateItem(tab, item, data)
                }
                busy={busy}
            />
        </div>
    );
}
