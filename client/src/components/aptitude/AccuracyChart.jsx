import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

export default function AccuracyChart({
  overview = {},
  history = [],
}) {
  const answerData = [
    {
      name: "Correct",
      value: overview.correctAnswers ?? 0,
      color: "#16a34a",
    },
    {
      name: "Incorrect",
      value: overview.wrongAnswers ?? 0,
      color: "#ef4444",
    },
    {
      name: "Skipped",
      value: overview.skippedQuestions ?? 0,
      color: "#94a3b8",
    },
  ].filter((item) => item.value > 0);

  const historyData = history.map((item) => ({
    ...item,
    label: item.date.slice(5),
    chartAccuracy:
      item.attemptedQuestions > 0
        ? item.accuracy
        : null,
  }));

  return (
    <div className="apt-chart-grid">

      <section className="apt-panel">

        <h3>Daily Accuracy Trend</h3>

        <p className="apt-muted">
          Performance across your practice days.
        </p>

        {historyData.length === 0 ? (
          <div className="apt-empty">
            No practice history available.
          </div>
        ) : (
          <div className="apt-chart">

            <ResponsiveContainer
              width="100%"
              height={260}
            >

              <LineChart data={historyData}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e2e8f0"
                />

                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11 }}
                />

                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(value) => `${value}%`}
                  tick={{ fontSize: 11 }}
                />

                <Tooltip
                  labelFormatter={(label, payload) =>
                    payload?.[0]?.payload?.date || label
                  }
                  formatter={(value) => [
                    `${value}%`,
                    "Accuracy",
                  ]}
                />

                <Line
                  type="monotone"
                  dataKey="chartAccuracy"
                  stroke="#6366f1"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                  connectNulls={false}
                />

              </LineChart>

            </ResponsiveContainer>

          </div>
        )}

      </section>

      <section className="apt-panel">

        <h3>Answer Distribution</h3>

        <p className="apt-muted">
          Correct, incorrect and skipped questions.
        </p>

        {answerData.length === 0 ? (
          <div className="apt-empty">
            Add a session to see answer distribution.
          </div>
        ) : (
          <div className="apt-chart">

            <ResponsiveContainer
              width="100%"
              height={260}
            >

              <PieChart>

                <Pie
                  data={answerData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                >
                  {answerData.map((item) => (
                    <Cell
                      key={item.name}
                      fill={item.color}
                    />
                  ))}
                </Pie>

                <Tooltip />
                <Legend />

              </PieChart>

            </ResponsiveContainer>

          </div>
        )}

      </section>

    </div>
  );
}