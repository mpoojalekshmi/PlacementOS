import { Activity } from "lucide-react";

export default function RecentActivities({
  activities = [],
}) {
  return (
    <section className="db-panel">

      <h3>Recent Activities</h3>

      <p className="db-panel-description">
        Your latest placement preparation updates.
      </p>

      {activities.length === 0 ? (

        <div className="db-empty-state">

          <Activity size={36} />

          <h4>No recent activities</h4>

          <p>
            Start tracking your placement preparation
            to see updates here.
          </p>

        </div>

      ) : (

        <div className="db-activity-list">

          {activities.map((activity, index) => (
            <div
              className="db-activity-item"
              key={activity._id || activity.id || index}
            >

              <div className="db-activity-icon">
                <Activity size={18} />
              </div>

              <div>
                <strong>
                  {activity.title ||
                    activity.message ||
                    activity.type ||
                    "Preparation activity"}
                </strong>

                <p>
                  {activity.description || ""}
                </p>
              </div>

            </div>
          ))}

        </div>

      )}

    </section>
  );
}