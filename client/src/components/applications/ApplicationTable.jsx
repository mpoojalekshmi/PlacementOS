import {
  Pencil,
  Trash2,
  ExternalLink,
  BriefcaseBusiness,
} from "lucide-react";

import StatusBadge from "./StatusBadge";

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function safeJobLink(value) {
  try {
    const url = new URL(value);

    return ["http:", "https:"].includes(url.protocol)
      ? url.href
      : null;
  } catch {
    return null;
  }
}

export default function ApplicationTable({
  applications = [],
  onEdit,
  onDelete,
}) {
  if (applications.length === 0) {
    return (
      <div className="app-empty-state">
        <BriefcaseBusiness size={44} />

        <h3>No applications found</h3>

        <p>
          Add a job application or change your filters.
        </p>
      </div>
    );
  }

  return (
    <div className="app-table-wrapper">
      <table className="app-table">

        <thead>
          <tr>
            <th>Company</th>
            <th>Job Role</th>
            <th>Job Type</th>
            <th>Status</th>
            <th>Applied Date</th>
            <th>Deadline</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {applications.map((application) => {
            const jobLink = safeJobLink(
              application.jobLink
            );

            return (
              <tr key={application._id}>

                <td>
                  <div className="app-company-cell">
                    <div className="app-company-avatar">
                      {application.company
                        ?.charAt(0)
                        .toUpperCase()}
                    </div>

                    <div>
                      <strong>
                        {application.company}
                      </strong>

                      <small>
                        {application.location ||
                          "Not specified"}
                      </small>
                    </div>
                  </div>
                </td>

                <td>{application.role}</td>

                <td>{application.jobType}</td>

                <td>
                  <StatusBadge
                    status={application.status}
                  />
                </td>

                <td>
                  {formatDate(application.appliedDate)}
                </td>

                <td>
                  {formatDate(application.deadline)}
                </td>

                <td>
                  <div className="app-table-actions">

                    {jobLink && (
                      <a
                        href={jobLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="app-action-button"
                        title="Open job link"
                        aria-label="Open job link"
                      >
                        <ExternalLink size={17} />
                      </a>
                    )}

                    <button
                      type="button"
                      className="app-action-button"
                      onClick={() => onEdit(application)}
                      title="Edit application"
                      aria-label="Edit application"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      className="app-action-button app-delete-action"
                      onClick={() => onDelete(application)}
                      title="Delete application"
                      aria-label="Delete application"
                    >
                      <Trash2 size={17} />
                    </button>

                  </div>
                </td>

              </tr>
            );
          })}
        </tbody>

      </table>
    </div>
  );
}