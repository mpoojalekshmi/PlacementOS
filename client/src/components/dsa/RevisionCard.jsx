import { useState } from "react";

import {
  CalendarClock,
  RotateCcw,
  CheckCircle2,
  X,
} from "lucide-react";

export default function RevisionCard({
  problems = [],
  total = 0,
  onRevise,
  busy,
}) {
  return (
    <section className="dsa-panel">

      <div className="dsa-revision-header">

        <h3 className="dsa-panel-title">
          <CalendarClock size={21} />
          Due Revisions
        </h3>

        <span className="dsa-revision-count">
          {total} due
        </span>

      </div>

      {problems.length === 0 ? (

        <div className="dsa-revision-empty">

          <CheckCircle2 size={32} />

          <h4>No revisions due</h4>

          <p>
            You are up to date with your revisions.
          </p>

        </div>

      ) : (

        <div className="dsa-revision-list">

          {problems.map((problem) => (
            <div
              className="dsa-revision-item"
              key={problem._id}
            >

              <div>
                <strong>{problem.title}</strong>

                <p>
                  {problem.topic} · {problem.difficulty}
                </p>
              </div>

              <button
                type="button"
                className="dsa-secondary-button"
                disabled={busy}
                onClick={() =>
                  onRevise(problem)
                }
              >
                <RotateCcw size={15} />
                Revise
              </button>

            </div>
          ))}

          {total > problems.length && (
            <p className="dsa-muted">
              Showing {problems.length} of {total}
              {" "}due revisions.
            </p>
          )}

        </div>

      )}

    </section>
  );
}

export function RevisionModal({
  problem,
  onClose,
  onConfirm,
  saving,
  error,
}) {
  const [interval, setIntervalValue] =
    useState("7");

  const [customDate, setCustomDate] =
    useState("");

  const [validationError, setValidationError] =
    useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    let nextRevisionAt = null;

    if (interval === "custom") {
      const date = new Date(customDate);

      if (
        !customDate ||
        Number.isNaN(date.getTime()) ||
        date.getTime() <= Date.now()
      ) {
        setValidationError(
          "Choose a future revision date."
        );

        return;
      }

      nextRevisionAt = date.toISOString();

    } else if (interval !== "none") {

      const date = new Date();

      date.setDate(
        date.getDate() + Number(interval)
      );

      nextRevisionAt = date.toISOString();
    }

    await onConfirm({
      nextRevisionAt,
    });
  };

  return (
    <div className="dsa-modal-overlay">

      <section
        className="dsa-small-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="revision-title"
      >

        <div className="dsa-revision-header">

          <h2 id="revision-title">
            Complete Revision
          </h2>

          <button
            type="button"
            className="dsa-action-button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close revision"
          >
            <X size={22} />
          </button>

        </div>

        <p>
          Confirm that you have revised
          {" "}<strong>{problem.title}</strong>.
        </p>

        <p className="dsa-muted">
          Current revision count:
          {" "}{problem.revisionCount ?? 0}
        </p>

        <form onSubmit={handleSubmit}>

          {(error || validationError) && (
            <div className="dsa-error" role="alert">
              {validationError || error}
            </div>
          )}

          <label className="dsa-revision-label">
            Schedule next revision

            <select
              value={interval}
              onChange={(event) => {
                setIntervalValue(
                  event.target.value
                );

                setValidationError("");
              }}
            >
              <option value="1">Tomorrow</option>
              <option value="3">After 3 days</option>
              <option value="7">After 7 days</option>
              <option value="14">After 14 days</option>
              <option value="30">After 30 days</option>
              <option value="custom">Custom date</option>
              <option value="none">
                No further revision
              </option>
            </select>

          </label>

          {interval === "custom" && (
            <label className="dsa-revision-label">
              Revision Date

              <input
                type="datetime-local"
                value={customDate}
                onChange={(event) =>
                  setCustomDate(event.target.value)
                }
                required
              />
            </label>
          )}

          <div className="dsa-modal-footer">

            <button
              type="button"
              className="dsa-secondary-button"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="dsa-primary-button"
              disabled={saving}
            >
              <CheckCircle2 size={17} />

              {saving
                ? "Saving..."
                : "Complete Revision"}
            </button>

          </div>

        </form>

      </section>

    </div>
  );
}