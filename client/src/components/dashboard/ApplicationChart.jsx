import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { BriefcaseBusiness } from "lucide-react";

const colors = {
  Wishlist: "#94a3b8",
  Applied: "#6366f1",
  Shortlisted: "#0ea5e9",
  Assessment: "#f59e0b",
  Interview: "#8b5cf6",
  Offered: "#10b981",
  Rejected: "#ef4444",
  Withdrawn: "#64748b",
};

export default function ApplicationChart({
  applications,
}) {
  const chartData = Object.entries(
    applications?.byStatus || {}
  )
    .map(([name, value]) => ({
      name,
      value: Number(value),
    }))
    .filter((item) => item.value > 0);

  return (
    <section className="db-panel">

      <h3>Application Status</h3>

      <p className="db-panel-description">
        Track your job application pipeline.
      </p>

      {chartData.length === 0 ? (

        <div className="db-empty-state">

          <BriefcaseBusiness size={36} />

          <h4>No applications yet</h4>

          <p>
            Add applications to view your progress.
          </p>

        </div>

      ) : (

        <div className="db-chart-container">

          <ResponsiveContainer width="100%" height="100%">

            <PieChart>

              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
              >
                {chartData.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={colors[entry.name] || "#64748b"}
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
  );
}