const labels = {
  dsa: "DSA Preparation",
  aptitude: "Aptitude",
  company: "Company Preparation",
  productivity: "Productivity",
};

export default function ReadinessCard({ readiness }) {
  const score = Number(readiness?.score ?? 0);

  const progress = Math.min(
    100,
    Math.max(0, score)
  );

  const breakdown = Object.entries(
    readiness?.breakdown || {}
  );

  return (
    <section className="db-readiness">

      <div className="db-readiness-left">

        <div
          className="db-score-ring"
          style={{
            background: `conic-gradient(
              #a5b4fc ${progress}%,
              rgba(255,255,255,0.15) 0
            )`,
          }}
        >
          <div className="db-score-inner">
            <strong>{score}</strong>
            <span>OUT OF 100</span>
          </div>
        </div>

      </div>

      <div className="db-readiness-content">

        <h2>Placement Readiness Score</h2>

        <p>
          {readiness?.level || "Not evaluated"}
        </p>

        <div className="db-readiness-grid">

          {breakdown.map(([key, item]) => (
            <div key={key} className="db-progress-item">

              <div className="db-progress-label">
                <span>
                  {labels[key] || key}
                  {" "}({item.weight}% weight)
                </span>

                <strong>{item.score}%</strong>
              </div>

              <div className="db-progress-track">
                <div
                  className="db-progress-fill"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, Number(item.score) || 0)
                    )}%`,
                  }}
                />
              </div>

            </div>
          ))}

        </div>

      </div>

    </section>
  );
}