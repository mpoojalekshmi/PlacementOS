import { useEffect, useState } from "react";

import {
  BriefcaseBusiness,
  Code2,
  Calculator,
  ListTodo,
  Building2,
  Clock3,
  RefreshCw,
  AlertCircle,
  Trophy,
  CheckCircle2,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import { getDashboard } from "../services/dashboardService";

import StatCard from "../components/dashboard/StatCard";
import ReadinessCard from "../components/dashboard/ReadinessCard";
import ApplicationChart from "../components/dashboard/ApplicationChart";
import WeeklyActivityChart from "../components/dashboard/WeeklyActivityChart";
import RecentActivities from "../components/dashboard/RecentActivities";
import DashboardLoader from "../components/dashboard/DashboardLoader";

import "../styles/dashboard.css";

export default function Dashboard() {
  const { user } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const fetchDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await getDashboard();

        if (!response?.success || !response?.overview) {
          throw new Error("Invalid dashboard response.");
        }

        if (!cancelled) {
          setDashboard(response);
        }

      } catch (err) {
        if (!cancelled) {
          setError(
            err.userMessage ||
            err.response?.data?.message ||
            err.message ||
            "Unable to load dashboard."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  const handleRefresh = () => {
    setRefreshKey((previous) => previous + 1);
  };

  if (loading) {
    return <DashboardLoader />;
  }

  if (error || !dashboard) {
    return (
      <div className="db-error-state">

        <AlertCircle size={40} />

        <h2>Unable to load dashboard</h2>

        <p>{error || "No dashboard data received."}</p>

        <button
          type="button"
          className="db-refresh-button"
          onClick={handleRefresh}
        >
          <RefreshCw size={17} />
          Try Again
        </button>

      </div>
    );
  }

  const overview = dashboard.overview;

  const stats = [
    {
      title: "Total Applications",
      value: overview.applications,
      subtitle: `${overview.activeApplications} active applications`,
      icon: BriefcaseBusiness,
      color: "indigo",
    },
    {
      title: "DSA Problems Solved",
      value: `${overview.dsaSolved} / ${overview.dsaTotal}`,
      subtitle: `${dashboard.dsa?.completionRate ?? 0}% completion`,
      icon: Code2,
      color: "green",
    },
    {
      title: "Aptitude Accuracy",
      value: `${overview.aptitudeAccuracy}%`,
      subtitle: `${overview.aptitudeSessions} practice sessions`,
      icon: Calculator,
      color: "orange",
    },
    {
      title: "Pending Tasks",
      value: overview.pendingTasks,
      subtitle: `${overview.overdueTasks} overdue tasks`,
      icon: ListTodo,
      color: "blue",
    },
    {
      title: "Target Companies",
      value: overview.targetCompanies,
      subtitle: `${overview.companyProgress}% preparation progress`,
      icon: Building2,
      color: "purple",
    },
    {
      title: "Weekly Study Hours",
      value: `${overview.weeklyStudyHours} hrs`,
      subtitle: "Study time this week",
      icon: Clock3,
      color: "teal",
    },
    {
      title: "Job Offers",
      value: overview.offers,
      subtitle: "Offers received",
      icon: Trophy,
      color: "orange",
    },
    {
      title: "Completed Tasks",
      value: overview.tasksCompleted,
      subtitle: "Preparation tasks completed",
      icon: CheckCircle2,
      color: "green",
    },
  ];

  return (
    <div className="db-page">

      <div className="db-page-header">

        <div>
          <h1>
            Welcome back,{" "}
            {user?.name || dashboard.user?.name || "Student"}!
          </h1>

          <p>
            Track your progress and get placement ready.
          </p>
        </div>

        <button
          type="button"
          className="db-refresh-button"
          onClick={handleRefresh}
        >
          <RefreshCw size={17} />
          Refresh
        </button>

      </div>

      <ReadinessCard
        readiness={dashboard.readiness}
      />

      <div className="db-stats-grid">

        {stats.map((stat) => (
          <StatCard
            key={stat.title}
            {...stat}
          />
        ))}

      </div>

      <div className="db-charts-grid">

        <WeeklyActivityChart
          weeklyActivity={dashboard.weeklyActivity}
        />

        <ApplicationChart
          applications={dashboard.applications}
        />

      </div>

      <RecentActivities
        activities={dashboard.recentActivities || []}
      />

      <p className="db-last-updated">
        Last updated:{" "}
        {dashboard.generatedAt
          ? new Date(dashboard.generatedAt).toLocaleString()
          : "Not available"}
      </p>

    </div>
  );
}