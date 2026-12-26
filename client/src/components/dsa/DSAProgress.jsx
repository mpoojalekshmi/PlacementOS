import { BarChart3 } from "lucide-react";

import {
  DIFFICULTIES,
} from "./DifficultyBadge";

function ProgressRow({
  label,
  solved,
  total,
  color,
}) {
  const percentage =
    total > 0
      ? Math.round((solved / total) * 100)
      : 0;

  return (
    <div className="dsa-progress-item">

      <div className="dsa-progress-label">
        <strong>{label}</strong>

        <span>
          {solved}/{total} · {percentage}%
        </span>
      </div>

      <div
        className="dsa-progress-track"
        role="progressbar"
        aria-label={`${label} completion`}
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="dsa-progress-fill"
          style={{
            width: `${percentage}%`,
            background: color,
          }}
        />
      </div>

    </div>
  );
}

export default function DSAProgress({
  difficultyWise = [],
  topicWise = [],
}) {
  const colors = {
    Easy: "#16a34a",
    Medium: "#d97706",
    Hard: "#dc2626",
  };

  return (
    <div className="dsa-progress-grid">

      <section className="dsa-panel">

        <h3 className="dsa-panel-title">
          <BarChart3 size={20} />
          Difficulty-wise Progress
        </h3>

        {DIFFICULTIES.map((difficulty) => {
          const item = difficultyWise.find(
            (record) =>
              record._id === difficulty
          );

          return (
            <ProgressRow
              key={difficulty}
              label={difficulty}
              solved={item?.solved ?? 0}
              total={item?.total ?? 0}
              color={colors[difficulty]}
            />
          );
        })}

      </section>

      <section className="dsa-panel">

        <h3 className="dsa-panel-title">
          <BarChart3 size={20} />
          Topic-wise Progress
        </h3>

        {topicWise.length === 0 ? (
          <p className="dsa-muted">
            Add problems to see topic progress.
          </p>
        ) : (
          <div className="dsa-topic-list">

            {topicWise.map((item) => (
              <ProgressRow
                key={item._id}
                label={item._id}
                solved={item.solved}
                total={item.total}
                color="#6366f1"
              />
            ))}

          </div>
        )}

      </section>

    </div>
  );
}