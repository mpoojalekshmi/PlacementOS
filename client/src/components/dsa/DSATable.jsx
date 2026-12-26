import {
  Pencil,
  Trash2,
  ExternalLink,
  RotateCcw,
  Code2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import DifficultyBadge, {
  StatusBadge,
} from "./DifficultyBadge";

function safeLink(value) {
  try {
    const url = new URL(value);

    return ["http:", "https:"].includes(
      url.protocol
    )
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function DSATable({
  problems = [],
  page,
  totalPages,
  total,
  onPageChange,
  onEdit,
  onDelete,
  onRevise,
  busy,
}) {
  return (
    <section className="dsa-table-panel">

      <div className="dsa-table-heading">
        <h3>All Problems</h3>

        <span>{total} problems found</span>
      </div>

      {problems.length === 0 ? (

        <div className="dsa-empty">
          <Code2 size={42} />

          <h3>No problems found</h3>

          <p>
            Add a DSA problem or change your filters.
          </p>
        </div>

      ) : (

        <div className="dsa-table-wrapper">

          <table className="dsa-table">

            <thead>
              <tr>
                <th>Problem</th>
                <th>Topic</th>
                <th>Difficulty</th>
                <th>Status</th>
                <th>Revisions</th>
                <th>Next Revision</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {problems.map((problem) => {
                const link = safeLink(
                  problem.problemLink
                );

                return (
                  <tr key={problem._id}>

                    <td>
                      <strong>{problem.title}</strong>

                      <small>{problem.platform}</small>
                    </td>

                    <td>{problem.topic}</td>

                    <td>
                      <DifficultyBadge
                        difficulty={problem.difficulty}
                      />
                    </td>

                    <td>
                      <StatusBadge
                        status={problem.status}
                      />
                    </td>

                    <td>
                      {problem.revisionCount ?? 0}
                    </td>

                    <td>
                      {problem.revisionRequired
                        ? problem.nextRevisionAt
                          ? formatDate(
                              problem.nextRevisionAt
                            )
                          : "Due now"
                        : "—"}
                    </td>

                    <td>
                      <div className="dsa-actions">

                        {link && (
                          <a
                            href={link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="dsa-action-button"
                            title="Open problem"
                            aria-label="Open problem"
                          >
                            <ExternalLink size={17} />
                          </a>
                        )}

                        {problem.status === "Solved" && (
                          <button
                            type="button"
                            className="dsa-action-button"
                            title="Complete revision"
                            aria-label="Complete revision"
                            disabled={busy}
                            onClick={() =>
                              onRevise(problem)
                            }
                          >
                            <RotateCcw size={17} />
                          </button>
                        )}

                        <button
                          type="button"
                          className="dsa-action-button"
                          title="Edit problem"
                          aria-label="Edit problem"
                          disabled={busy}
                          onClick={() =>
                            onEdit(problem)
                          }
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          className="dsa-action-button dsa-delete-action"
                          title="Delete problem"
                          aria-label="Delete problem"
                          disabled={busy}
                          onClick={() =>
                            onDelete(problem)
                          }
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
      )}

      <div className="dsa-pagination">

        <button
          type="button"
          className="dsa-secondary-button"
          disabled={page <= 1 || busy}
          onClick={() =>
            onPageChange(page - 1)
          }
        >
          <ChevronLeft size={17} />
          Previous
        </button>

        <span>
          Page {page} of {Math.max(totalPages, 1)}
        </span>

        <button
          type="button"
          className="dsa-secondary-button"
          disabled={page >= totalPages || busy}
          onClick={() =>
            onPageChange(page + 1)
          }
        >
          Next
          <ChevronRight size={17} />
        </button>

      </div>

    </section>
  );
}