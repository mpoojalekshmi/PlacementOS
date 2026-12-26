
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend
} from "recharts";

import { BarChart3, Target } from "lucide-react";

function ProgressList({ items, nameKey }) {
    if (!items.length) {
        return <div className="tp-empty">No progress data yet.</div>;
    }

    return (
        <div className="tp-progress-list">
            {items.map((item) => {
                const rate = Math.min(
                    100,
                    Math.max(0, Number(item.completionRate) || 0)
                );

                return (
                    <div className="tp-progress-item" key={item[nameKey]}>
                        <div className="tp-progress-heading">
                            <strong>{item[nameKey]}</strong>

                            <span>
                                {item.completed}/{item.totalTasks} · {rate}%
                            </span>
                        </div>

                        <div
                            className="tp-progress-track"
                            role="progressbar"
                            aria-label={item[nameKey]}
                            aria-valuenow={rate}
                            aria-valuemin={0}
                            aria-valuemax={100}
                        >
                            <div
                                className="tp-progress-fill"
                                style={{ width: `${rate}%` }}
                            />
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

export default function ProductivityChart({ stats }) {
    const history = stats?.completionHistory ?? [];

    return (
        <div className="tp-analytics">
            <section className="tp-card">
                <div className="tp-card-heading">
                    <div>
                        <h2>
                            <BarChart3 size={20} />
                            Completion History
                        </h2>
                        <p>Up to 30 dates with completed tasks</p>
                    </div>
                </div>

                {history.length === 0 ? (
                    <div className="tp-empty">
                        <BarChart3 size={38} />
                        <p>Complete tasks to see your productivity.</p>
                    </div>
                ) : (
                    <div className="tp-chart">
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={history}>
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    vertical={false}
                                    stroke="#e2e8f0"
                                />

                                <XAxis
                                    dataKey="date"
                                    tickFormatter={(date) => date.slice(5)}
                                    fontSize={11}
                                />

                                <YAxis
                                    yAxisId="tasks"
                                    allowDecimals={false}
                                    fontSize={11}
                                />

                                <YAxis
                                    yAxisId="minutes"
                                    orientation="right"
                                    fontSize={11}
                                />

                                <Tooltip />
                                <Legend />

                                <Bar
                                    yAxisId="tasks"
                                    dataKey="completedTasks"
                                    name="Completed Tasks"
                                    fill="#6366f1"
                                    radius={[4, 4, 0, 0]}
                                />

                                <Bar
                                    yAxisId="minutes"
                                    dataKey="actualMinutes"
                                    name="Study Minutes"
                                    fill="#10b981"
                                    radius={[4, 4, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </section>

            <div className="tp-two-columns">
                <section className="tp-card">
                    <div className="tp-card-heading">
                        <h2>
                            <Target size={20} />
                            Category Progress
                        </h2>
                    </div>

                    <ProgressList
                        items={stats?.categoryWise ?? []}
                        nameKey="category"
                    />
                </section>

                <section className="tp-card">
                    <div className="tp-card-heading">
                        <h2>Priority Progress</h2>
                    </div>

                    <ProgressList
                        items={stats?.priorityWise ?? []}
                        nameKey="priority"
                    />
                </section>
            </div>
        </div>
    );
}
