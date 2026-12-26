
import {
    ClipboardList,
    CheckCircle2,
    Clock,
    Activity,
    AlertCircle,
    Target,
    Timer,
    CalendarClock
} from "lucide-react";

export default function TaskStats({ overview = {} }) {
    const cards = [
        {
            label: "Total Tasks",
            value: overview.totalTasks ?? 0,
            icon: ClipboardList,
            color: "indigo"
        },
        {
            label: "Completed",
            value: overview.completed ?? 0,
            icon: CheckCircle2,
            color: "green"
        },
        {
            label: "Pending",
            value: overview.pending ?? 0,
            icon: Clock,
            color: "amber"
        },
        {
            label: "In Progress",
            value: overview.inProgress ?? 0,
            icon: Activity,
            color: "blue"
        },
        {
            label: "Overdue",
            value: overview.overdue ?? 0,
            icon: AlertCircle,
            color: "red"
        },
        {
            label: "Completion Rate",
            value: `${overview.completionRate ?? 0}%`,
            icon: Target,
            color: "indigo"
        },
        {
            label: "Estimated Hours",
            value: `${overview.estimatedHours ?? 0}h`,
            icon: CalendarClock,
            color: "blue"
        },
        {
            label: "Actual Study Hours",
            value: `${overview.actualHours ?? 0}h`,
            icon: Timer,
            color: "green"
        }
    ];

    return (
        <div className="tp-stats-grid">
            {cards.map(({ label, value, icon: Icon, color }) => (
                <article className="tp-stat-card" key={label}>
                    <div className={`tp-stat-icon tp-${color}`}>
                        <Icon size={21} />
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
