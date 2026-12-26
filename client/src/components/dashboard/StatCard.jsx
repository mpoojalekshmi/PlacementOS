export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = "indigo",
}) {
  return (
    <article className="db-stat-card">

      <div className="db-stat-header">
        <span>{title}</span>

        <div className={`db-stat-icon db-icon-${color}`}>
          {Icon && <Icon size={21} />}
        </div>
      </div>

      <h2>{value}</h2>

      <p>{subtitle}</p>

    </article>
  );
}