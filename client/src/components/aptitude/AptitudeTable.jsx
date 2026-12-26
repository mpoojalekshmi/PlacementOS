import {
  Pencil,
  Trash2,
  BookOpen,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

function formatDate(value) {
  return new Date(value).toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  );
}

export default function AptitudeTable({
  sessions = [],
  page,
  totalPages,
  total,
  onPageChange,
  onEdit,
  onDelete,
  busy,
}) {
  return (
    <section className="apt-table-panel">

      <div className="apt-table-heading">
        <h3>Practice Sessions</h3>
        <span>{total} sessions found</span>
      </div>

      {sessions.length === 0 ? (

        <div className="apt-empty">

          <BookOpen size={42} />

          <h3>No practice sessions found</h3>

          <p>
            Add a session or change your filters.
          </p>

        </div>

      ) : (

        <div className="apt-table-wrapper">

          <table className="apt-table">

            <thead>
              <tr>
                <th>Topic</th>
                <th>Difficulty</th>
                <th>Total</th>
                <th>Attempted</th>
                <th>Correct</th>
                <th>Incorrect</th>
                <th>Skipped</th>
                <th>Accuracy</th>
                <th>Duration</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {sessions.map((session) => {
                const accuracy = session.accuracy ??
                  (
                    session.attemptedQuestions > 0
                      ? Number(
                          (
                            session.correctAnswers /
                            session.attemptedQuestions *
                            100
                          ).toFixed(2)
                        )
                      : 0
                  );

                const accuracyClass =
                  session.attemptedQuestions === 0
                    ? "mixed"
                    : accuracy >= 80
                      ? "easy"
                      : accuracy >= 60
                        ? "medium"
                        : "hard";

                return (
                  <tr key={session._id}>

                    <td>
                      <strong>{session.topic}</strong>

                      <small>{session.category}</small>

                      {session.source && (
                        <small>{session.source}</small>
                      )}
                    </td>

                    <td>
                      <span
                        className={`apt-badge apt-${session.difficulty.toLowerCase()}`}
                      >
                        {session.difficulty}
                      </span>
                    </td>

                    <td>{session.totalQuestions}</td>

                    <td>{session.attemptedQuestions}</td>

                    <td>{session.correctAnswers}</td>

                    <td>
                      {session.wrongAnswers ??
                        session.attemptedQuestions -
                        session.correctAnswers}
                    </td>

                    <td>
                      {session.skippedQuestions ??
                        session.totalQuestions -
                        session.attemptedQuestions}
                    </td>

                    <td>
                      <span
                        className={`apt-badge apt-${accuracyClass}`}
                      >
                        {accuracy}%
                      </span>
                    </td>

                    <td>{session.durationMinutes} min</td>

                    <td>
                      {formatDate(session.practiceDate)}
                    </td>

                    <td>
                      <div className="apt-actions">

                        <button
                          type="button"
                          className="apt-action-button"
                          title="Edit session"
                          aria-label="Edit session"
                          disabled={busy}
                          onClick={() => onEdit(session)}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          className="apt-action-button apt-delete-action"
                          title="Delete session"
                          aria-label="Delete session"
                          disabled={busy}
                          onClick={() => onDelete(session)}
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

      <div className="apt-pagination">

        <button
          type="button"
          className="apt-secondary-button"
          disabled={page <= 1 || busy}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={17} />
          Previous
        </button>

        <span>
          Page {page} of {Math.max(totalPages, 1)}
        </span>

        <button
          type="button"
          className="apt-secondary-button"
          disabled={page >= totalPages || busy}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight size={17} />
        </button>

      </div>

    </section>
  );
}