import { BarChart3 } from "lucide-react";

function ProgressItem({ label, item }) {
  const accuracy = item.accuracy ?? 0;

  const color =
    item.attemptedQuestions === 0
      ? "#94a3b8"
      : accuracy >= 80
        ? "#16a34a"
        : accuracy >= 60
          ? "#6366f1"
          : "#f59e0b";

  return (
    <div className="apt-progress-item">

      <div className="apt-progress-label">

        <strong>{label}</strong>

        <span>
          {item.attemptedQuestions > 0
            ? `${accuracy}%`
            : "Not attempted"}
        </span>

      </div>

      <div
        className="apt-progress-track"
        role="progressbar"
        aria-label={`${label} accuracy`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={accuracy}
      >
        <div
          className="apt-progress-fill"
          style={{
            width: `${accuracy}%`,
            background: color,
          }}
        />
      </div>

      <small>
        {item.correctAnswers} correct out of{" "}
        {item.attemptedQuestions} attempted
      </small>

    </div>
  );
}

export default function TopicProgress({
  categoryWise = [],
  topicWise = [],
  difficultyWise = [],
}) {
  return (
    <div className="apt-progress-grid">

      <section className="apt-panel">

        <h3>
          <BarChart3 size={19} />
          Category-wise Performance
        </h3>

        {categoryWise.length === 0 ? (
          <p className="apt-muted">
            No category data available.
          </p>
        ) : (
          categoryWise.map((item) => (
            <ProgressItem
              key={item.group}
              label={item.group}
              item={item}
            />
          ))
        )}

      </section>

      <section className="apt-panel">

        <h3>
          <BarChart3 size={19} />
          Topic-wise Performance
        </h3>

        {topicWise.length === 0 ? (
          <p className="apt-muted">
            Add sessions to track topic progress.
          </p>
        ) : (
          <div className="apt-scroll-list">

            {topicWise.map((item) => (
              <ProgressItem
                key={`${item.group.category}-${item.group.topic}`}
                label={`${item.group.topic} (${item.group.category})`}
                item={item}
              />
            ))}

          </div>
        )}

      </section>

      <section className="apt-panel">

        <h3>
          <BarChart3 size={19} />
          Difficulty-wise Performance
        </h3>

        {difficultyWise.length === 0 ? (
          <p className="apt-muted">
            No difficulty data available.
          </p>
        ) : (
          difficultyWise.map((item) => (
            <ProgressItem
              key={item.group}
              label={item.group}
              item={item}
            />
          ))
        )}

      </section>

    </div>
  );
}