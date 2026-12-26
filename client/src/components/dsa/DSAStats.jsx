import {
  Code2,
  CheckCircle2,
  Clock3,
  Target,
  RotateCcw,
  CalendarClock,
} from "lucide-react";

export default function DSAStats({
  overview = {},
}) {
  const stats = [
    {
      title: "Total Problems",
      value: overview.total ?? 0,
      icon: Code2,
      color: "indigo",
    },
    {
      title: "Solved",
      value: overview.solved ?? 0,
      icon: CheckCircle2,
      color: "green",
    },
    {
      title: "Remaining",
      value:
        (overview.total ?? 0) -
        (overview.solved ?? 0),
      icon: Clock3,
      color: "orange",
    },
    {
      title: "Completion Rate",
      value: `${overview.completionPercentage ?? 0}%`,
      icon: Target,
      color: "purple",
    },
    {
      title: "Revision Required",
      value: overview.revisionPending ?? 0,
      icon: CalendarClock,
      color: "blue",
    },
    {
      title: "Total Revisions",
      value: overview.totalRevisions ?? 0,
      icon: RotateCcw,
      color: "indigo",
    },
  ];

  return (
    <div className="dsa-stats-grid">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <article
            className="dsa-stat-card"
            key={stat.title}
          >
            <div
              className={`dsa-stat-icon dsa-icon-${stat.color}`}
            >
              <Icon size={22} />
            </div>

            <p>{stat.title}</p>

            <h2>{stat.value}</h2>
          </article>
        );
      })}
    </div>
  );
}