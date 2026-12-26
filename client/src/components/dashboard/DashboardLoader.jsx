export default function DashboardLoader() {
  return (
    <div
      className="db-loading"
      role="status"
      aria-label="Loading dashboard"
    >

      <div className="db-spinner" />

      <h3>Loading your dashboard...</h3>

      <p>Fetching your preparation statistics.</p>

    </div>
  );
}