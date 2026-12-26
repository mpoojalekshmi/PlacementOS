import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function WeeklyActivityChart({
  weeklyActivity,
}) {
  const chartData = (
    weeklyActivity?.days || []
  ).map((day) => ({
    date: day.date.slice(5),
    Aptitude: day.aptitudeMinutes,
    Tasks: day.taskMinutes,
  }));

  return (
    <section className="db-panel">

      <h3>Weekly Study Activity</h3>

      <p className="db-panel-description">
        Study time recorded over the last seven days.
      </p>

      <div className="db-chart-container">

        <ResponsiveContainer width="100%" height="100%">

          <BarChart data={chartData}>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e2e8f0"
            />

            <XAxis
              dataKey="date"
              tick={{ fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              unit="m"
            />

            <Tooltip
              formatter={(value) => `${value} minutes`}
            />

            <Legend />

            <Bar
              dataKey="Aptitude"
              stackId="study"
              fill="#6366f1"
            />

            <Bar
              dataKey="Tasks"
              stackId="study"
              fill="#14b8a6"
              radius={[4, 4, 0, 0]}
            />

          </BarChart>

        </ResponsiveContainer>

      </div>

    </section>
  );
}