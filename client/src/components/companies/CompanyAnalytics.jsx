
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from "recharts";

import { BarChart3, BookOpen } from "lucide-react";

import { ProgressBar } from "./CompanyCard";

export default function CompanyAnalytics({ stats }) {
    const companies = stats?.companyWise ?? [];
    const categories = stats?.questionCategoryWise ?? [];

    return (
        <div className="cp-analytics-grid">
            <section className="cp-card">
                <div className="cp-section-header">
                    <div>
                        <h2>
                            <BarChart3 size={20} />
                            Company-wise Progress
                        </h2>
                        <p>Compare preparation across target companies.</p>
                    </div>
                </div>

                {companies.length === 0 ? (
                    <div className="cp-empty">
                        <BarChart3 size={36} />
                        <p>No company preparation data yet.</p>
                    </div>
                ) : (
                    <div className="cp-chart">
                        <ResponsiveContainer
                            width="100%"
                            height={Math.max(260, companies.length * 45)}
                        >
                            <BarChart
                                data={companies}
                                layout="vertical"
                                margin={{
                                    top: 10,
                                    right: 25,
                                    left: 10,
                                    bottom: 10
                                }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    horizontal={false}
                                    stroke="#e2e8f0"
                                />

                                <XAxis
                                    type="number"
                                    domain={[0, 100]}
                                    tickFormatter={(value) => `${value}%`}
                                    fontSize={11}
                                />

                                <YAxis
                                    type="category"
                                    dataKey="name"
                                    width={90}
                                    fontSize={12}
                                />

                                <Tooltip
                                    formatter={(value) => [
                                        `${value}%`,
                                        "Preparation"
                                    ]}
                                />

                                <Bar
                                    dataKey="overallProgress"
                                    fill="#6366f1"
                                    radius={[0, 5, 5, 0]}
                                    maxBarSize={25}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </section>

            <section className="cp-card">
                <div className="cp-section-header">
                    <div>
                        <h2>
                            <BookOpen size={20} />
                            Question Practice
                        </h2>
                        <p>Practice progress by interview category.</p>
                    </div>
                </div>

                {categories.length === 0 ? (
                    <div className="cp-empty">
                        <BookOpen size={36} />
                        <p>Add interview questions to see analytics.</p>
                    </div>
                ) : (
                    <div className="cp-progress-list">
                        {categories.map((item) => (
                            <div key={item.category}>
                                <div className="cp-progress-heading">
                                    <strong>{item.category}</strong>

                                    <span>
                                        {item.practisedQuestions}/
                                        {item.totalQuestions}
                                        {" · "}{item.practiceRate}%
                                    </span>
                                </div>

                                <ProgressBar
                                    value={item.practiceRate}
                                    label={item.category}
                                />
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
