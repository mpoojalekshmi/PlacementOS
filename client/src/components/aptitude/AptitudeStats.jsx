import {
  BookOpen,
  Target,
  CheckCircle2,
  XCircle,
  Percent,
  Clock3,
  SkipForward,
  Timer,
} from "lucide-react";

export default function AptitudeStats({
  overview = {},
}) {
  const stats = [
    {
      title: "Practice Sessions",
      value: overview.sessions ?? 0,
      icon: BookOpen,
      color: "indigo",
    },
    {
      title: "Attempted Questions",
      value: overview.attemptedQuestions ?? 0,
      icon: Target,
      color: "blue",
    },
    {
      title: "Correct Answers",
      value: overview.correctAnswers ?? 0,
      icon: CheckCircle2,
      color: "green",
    },
    {
      title: "Incorrect Answers",
      value: overview.wrongAnswers ?? 0,
      icon: XCircle,
      color: "red",
    },
    {
      title: "Overall Accuracy",
      value: `${overview.accuracy ?? 0}%`,
      icon: Percent,
      color: "purple",
    },
    {
      title: "Practice Hours",
      value: `${overview.durationHours ?? 0}h`,
      icon: Clock3,
      color: "orange",
    },
    {
      title: "Skipped Questions",
      value: overview.skippedQuestions ?? 0,
      icon: SkipForward,
      color: "orange",
    },
    {
      title: "Avg. Time / Question",
      value: `${overview.averageTimeSeconds ?? 0}s`,
      icon: Timer,
      color: "blue",
    },
  ];

  return (
    <div className="apt-stats-grid">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <article
            className="apt-stat-card"
            key={stat.title}
          >
            <div
              className={`apt-stat-icon apt-icon-${stat.color}`}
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