import {
  AlertTriangle,
  CheckCircle2,
  Target,
} from "lucide-react";

export default function WeakTopics({
  data,
  threshold,
  minAttempts,
  onThresholdChange,
  onMinAttemptsChange,
  loading,
  error,
}) {
  const weakTopics = data?.weakTopics || [];

  const insufficientData =
    data?.insufficientData || [];

  return (
    <section className="apt-panel">

      <div className="apt-section-header">

        <h3>
          <AlertTriangle size={20} />
          Weak Topic Analysis
        </h3>

        <span className="apt-weak-count">
          {weakTopics.length} weak topics
        </span>

      </div>

      <p className="apt-muted">
        Identify topics that require additional practice.
      </p>

      <div className="apt-weak-controls">

        <label>
          Accuracy Threshold

          <select
            value={threshold}
            onChange={(event) =>
              onThresholdChange(
                Number(event.target.value)
              )
            }
          >
            {[40, 50, 60, 70, 80, 90].map(
              (value) => (
                <option key={value} value={value}>
                  Below {value}%
                </option>
              )
            )}
          </select>
        </label>

        <label>
          Minimum Attempts

          <select
            value={minAttempts}
            onChange={(event) =>
              onMinAttemptsChange(
                Number(event.target.value)
              )
            }
          >
            {[5, 10, 20, 30, 50].map(
              (value) => (
                <option key={value} value={value}>
                  {value} questions
                </option>
              )
            )}
          </select>
        </label>

      </div>

      {error ? (
        <div className="apt-error" role="alert">
          {error}
        </div>
      ) : loading ? (
        <p className="apt-muted">
          Analysing performance...
        </p>
      ) : !data ? (
        <p className="apt-muted">
          Weak topic analysis is unavailable.
        </p>
      ) : (
        <>

          {weakTopics.length === 0 ? (

            <div className="apt-empty">

              <CheckCircle2
                size={32}
                color="#16a34a"
              />

              <strong>No weak topics identified</strong>

              <p>
                No qualifying topics fall below your
                selected accuracy threshold.
              </p>

            </div>

          ) : (

            <div className="apt-weak-list">

              {weakTopics.map((item) => (
                <article
                  className="apt-weak-item"
                  key={`${item.group.category}-${item.group.topic}`}
                >

                  <div>

                    <strong>{item.group.topic}</strong>

                    <p>{item.group.category}</p>

                    <small>
                      {item.attemptedQuestions} attempted ·{" "}
                      {item.wrongAnswers} incorrect
                    </small>

                  </div>

                  <div className="apt-weak-score">

                    <strong>{item.accuracy}%</strong>

                    <span>Needs Practice</span>

                  </div>

                </article>
              ))}

            </div>

          )}

          {insufficientData.length > 0 && (
            <div className="apt-insufficient">

              <h4>
                <Target size={17} />
                More Practice Required
              </h4>

              <p>
                These topics do not have enough attempted
                questions for the selected analysis.
              </p>

              {insufficientData.map((item) => (
                <div
                  className="apt-insufficient-row"
                  key={`${item.group.category}-${item.group.topic}`}
                >
                  <span>
                    {item.group.topic} — {item.group.category}
                  </span>

                  <strong>
                    {item.attemptedQuestions}/
                    {data.minAttempts}
                  </strong>
                </div>
              ))}

            </div>
          )}

        </>
      )}

    </section>
  );
}