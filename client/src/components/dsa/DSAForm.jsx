import { useState } from "react";

import {
  X,
  Save,
} from "lucide-react";

import {
  TOPICS,
  DIFFICULTIES,
  STATUSES,
  PLATFORMS,
} from "./DifficultyBadge";

function dateInputValue(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const localDate = new Date(
    date.getTime() -
      date.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 16);
}

export default function DSAForm({
  problem,
  onClose,
  onSubmit,
  saving,
  error,
}) {
  const [form, setForm] = useState({
    title: problem?.title || "",
    topic: problem?.topic || "Arrays",
    difficulty: problem?.difficulty || "Easy",
    platform: problem?.platform || "LeetCode",
    status: problem?.status || "Pending",
    problemLink: problem?.problemLink || "",
    notes: problem?.notes || "",
    timeComplexity: problem?.timeComplexity || "",
    spaceComplexity: problem?.spaceComplexity || "",
    revisionRequired:
      problem?.revisionRequired ?? false,
    nextRevisionAt:
      dateInputValue(problem?.nextRevisionAt),
  });

  const [validationError, setValidationError] =
    useState("");

  const handleChange = (event) => {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setForm((previous) => {
      const next = {
        ...previous,
        [name]:
          type === "checkbox" ? checked : value,
      };

      if (
        name === "status" &&
        value !== "Solved"
      ) {
        next.revisionRequired = false;
        next.nextRevisionAt = "";
      }

      if (
        name === "revisionRequired" &&
        !checked
      ) {
        next.nextRevisionAt = "";
      }

      return next;
    });

    setValidationError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.title.trim()) {
      setValidationError(
        "Problem title is required."
      );

      return;
    }

    if (form.problemLink.trim()) {
      try {
        const url = new URL(
          form.problemLink.trim()
        );

        if (
          !["http:", "https:"].includes(
            url.protocol
          )
        ) {
          throw new Error("Invalid URL");
        }
      } catch {
        setValidationError(
          "Enter a valid HTTP or HTTPS problem link."
        );

        return;
      }
    }

    const revisionRequired =
      form.status === "Solved" &&
      form.revisionRequired;

    const payload = {
      title: form.title.trim(),
      topic: form.topic,
      difficulty: form.difficulty,
      platform: form.platform,
      status: form.status,
      problemLink: form.problemLink.trim(),
      notes: form.notes.trim(),
      timeComplexity:
        form.timeComplexity.trim(),
      spaceComplexity:
        form.spaceComplexity.trim(),
      revisionRequired,
      nextRevisionAt:
        revisionRequired && form.nextRevisionAt
          ? new Date(
              form.nextRevisionAt
            ).toISOString()
          : null,
    };

    await onSubmit(payload);
  };

  const selectFields = [
    {
      name: "topic",
      label: "Topic",
      options: TOPICS,
    },
    {
      name: "difficulty",
      label: "Difficulty",
      options: DIFFICULTIES,
    },
    {
      name: "platform",
      label: "Platform",
      options: PLATFORMS,
    },
    {
      name: "status",
      label: "Status",
      options: STATUSES,
    },
  ];

  return (
    <div className="dsa-modal-overlay">

      <section
        className="dsa-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dsa-form-title"
      >

        <div className="dsa-modal-header">

          <div>
            <h2 id="dsa-form-title">
              {problem
                ? "Edit Problem"
                : "Add DSA Problem"}
            </h2>

            <p>
              Track your coding preparation.
            </p>
          </div>

          <button
            type="button"
            className="dsa-action-button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close form"
          >
            <X size={23} />
          </button>

        </div>

        <form
          className="dsa-form"
          onSubmit={handleSubmit}
        >

          {(error || validationError) && (
            <div
              className="dsa-error"
              role="alert"
            >
              {validationError || error}
            </div>
          )}

          <div className="dsa-form-grid">

            <label className="dsa-full-width">
              Problem Title *

              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Two Sum"
                maxLength={200}
                required
                autoFocus
              />
            </label>

            {selectFields.map((field) => (
              <label key={field.name}>

                {field.label}

                <select
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleChange}
                >
                  {field.options.map((option) => (
                    <option
                      key={option}
                      value={option}
                    >
                      {option}
                    </option>
                  ))}
                </select>

              </label>
            ))}

            <label>
              Time Complexity

              <input
                name="timeComplexity"
                value={form.timeComplexity}
                onChange={handleChange}
                placeholder="O(n)"
                maxLength={100}
              />
            </label>

            <label>
              Space Complexity

              <input
                name="spaceComplexity"
                value={form.spaceComplexity}
                onChange={handleChange}
                placeholder="O(1)"
                maxLength={100}
              />
            </label>

            <label className="dsa-full-width">
              Problem Link

              <input
                type="url"
                name="problemLink"
                value={form.problemLink}
                onChange={handleChange}
                placeholder="https://leetcode.com/..."
                maxLength={2048}
              />
            </label>

            <label className="dsa-full-width">
              Solution Notes

              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                rows={5}
                maxLength={5000}
                placeholder="Approach, mistakes, edge cases..."
              />

              <small>
                {form.notes.length}/5000 characters
              </small>
            </label>

            <label className="dsa-checkbox-label dsa-full-width">

              <input
                type="checkbox"
                name="revisionRequired"
                checked={form.revisionRequired}
                disabled={form.status !== "Solved"}
                onChange={handleChange}
              />

              Revision Required

            </label>

            {form.status !== "Solved" && (
              <p className="dsa-muted dsa-full-width">
                Solve the problem before scheduling
                a revision.
              </p>
            )}

            {form.revisionRequired &&
              form.status === "Solved" && (
                <label className="dsa-full-width">
                  Next Revision Date

                  <input
                    type="datetime-local"
                    name="nextRevisionAt"
                    value={form.nextRevisionAt}
                    onChange={handleChange}
                  />

                  <small>
                    Leave empty if revision is due now.
                  </small>
                </label>
              )}

          </div>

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
              <Save size={17} />

              {saving
                ? "Saving..."
                : problem
                  ? "Update Problem"
                  : "Save Problem"}
            </button>

          </div>

        </form>

      </section>

    </div>
  );
}