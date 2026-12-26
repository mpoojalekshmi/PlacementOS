
import {
    Building2,
    Flag,
    Layers,
    BookOpen,
    ListChecks,
    Target,
    TrendingUp,
    CheckCircle2
} from "lucide-react";

export default function CompanyStats({ overview = {} }) {
    const cards = [
        {
            label: "Target Companies",
            value: overview.totalCompanies ?? 0,
            icon: Building2,
            color: "indigo"
        },
        {
            label: "High Priority",
            value: overview.highPriorityCompanies ?? 0,
            icon: Flag,
            color: "red"
        },
        {
            label: "Ready Rounds",
            value: `${overview.readyRounds ?? 0}/${overview.totalRounds ?? 0}`,
            icon: Layers,
            color: "blue"
        },
        {
            label: "Questions Practised",
            value: `${overview.practisedQuestions ?? 0}/${overview.totalQuestions ?? 0}`,
            icon: BookOpen,
            color: "purple"
        },
        {
            label: "Checklist Completed",
            value: `${overview.completedChecklist ?? 0}/${overview.totalChecklist ?? 0}`,
            icon: ListChecks,
            color: "green"
        },
        {
            label: "Completed Items",
            value: `${overview.completedItems ?? 0}/${overview.totalItems ?? 0}`,
            icon: CheckCircle2,
            color: "green"
        },
        {
            label: "Overall Progress",
            value: `${overview.overallProgress ?? 0}%`,
            icon: Target,
            color: "indigo"
        },
        {
            label: "Average Company Progress",
            value: `${overview.averageCompanyProgress ?? 0}%`,
            icon: TrendingUp,
            color: "blue"
        }
    ];

    return (
        <div className="cp-stats-grid">
            {cards.map(({ label, value, icon: Icon, color }) => (
                <article className="cp-stat-card" key={label}>
                    <div className={`cp-stat-icon cp-${color}`}>
                        <Icon size={22} />
                    </div>

                    <div>
                        <p>{label}</p>
                        <h2>{value}</h2>
                    </div>
                </article>
            ))}
        </div>
    );
}
