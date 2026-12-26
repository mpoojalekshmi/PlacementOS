import {
  BriefcaseBusiness,
  Activity,
  CalendarCheck,
  Trophy,
} from "lucide-react";

export default function ApplicationStats({
  applications = [],
}) {
  const activeStatuses = [
    "Applied",
    "Shortlisted",
    "Assessment",
    "Interview",
  ];

  const stats = [
    {
      title: "Total Applications",
      value: applications.length,
      icon: BriefcaseBusiness,
      color: "indigo",
    },
    {
      title: "Active Applications",
      value: applications.filter((app) =>
        activeStatuses.includes(app.status)
      ).length,
      icon: Activity,
      color: "blue",
    },
    {
      title: "Interviews",
      value: applications.filter(
        (app) => app.status === "Interview"
      ).length,
      icon: CalendarCheck,
      color: "purple",
    },
    {
      title: "Offers Received",
      value: applications.filter(
        (app) => app.status === "Offered"
      ).length,
      icon: Trophy,
      color: "green",
    },
  ];

  return (
    <div className="app-stats-grid">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <article
            key={stat.title}
            className="app-stat-card"
          >
            <div
              className={`app-stat-icon app-icon-${stat.color}`}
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