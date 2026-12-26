import { useState } from "react";
import { X, Save } from "lucide-react";

import {
  CATEGORY_TOPICS,
  CATEGORIES,
  DIFFICULTIES,
} from "./AptitudeFilters";

function localDate(value = new Date()) {
  const date = new Date(value);

  return new Date(
    date.getTime() -
      date.getTimezoneOffset() * 60000
  ).toISOString().slice(0, 10);
}

export default function AptitudeForm({
  session,
  onClose,
  onSubmit,
  saving,
  error,
}) {
  const [form, setForm] = useState({
    category:
      session?.category || "Quantitative Aptitude",

    topic:
      session?.topic || "Number System",

    difficulty:
      session?.difficulty || "Mixed",

    totalQuestions:
      session?.totalQuestions ?? "",

    attemptedQuestions:
      session?.attemptedQuestions ?? "",

    correctAnswers:
      session?.correctAnswers ?? "",

    durationMinutes:
      session?.durationMinutes ?? "",

    practiceDate:
      localDate(session?.practiceDate || new Date()),

    source: session?.source || "",

    notes: session?.notes || "",
  });

  const [validationError, setValidationError] =
    useState("");

  const total = Number(form.totalQuestions);
  const attempted = Number(form.attemptedQuestions);
  const correct = Number(form.correctAnswers);
  const duration = Number(form.durationMinutes);

  const validCounts =
    total >= attempted &&
    attempted >= correct &&
    correct >= 0;

  const accuracy =
    attempted > 0 && validCounts
      ? ((correct / attempted) * 100).toFixed(2)
      : "0.00";

  const averageTime =
    attempted > 0
      ? ((duration * 60) / attempted).toFixed(2)
      : "0.00";

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => {
      const next = {
        ...previous,
        [name]: value,
      };

      if (name === "category") {
        next.topic = CATEGORY_TOPICS[value][0];
      }

      return next;
    });

    setValidationError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const numbers = [
      total,
      attempted,
      correct,
      duration,
    ];

    if (
      !numbers.every(Number.isInteger) ||
      total < 1 ||
      total > 10000 ||
      attempted < 0 ||
      correct < 0 ||
      duration < 1 ||
      duration > 1440
    ) {
      setValidationError(
        "Enter valid whole numbers in all question and duration fields."
      );

      return;
    }

    if (attempted > total) {
      setValidationError(
        "Attempted questions cannot exceed total questions."
      );

      return;
    }

    if (correct > attempted) {
      setValidationError(
        "Correct answers cannot exceed attempted questions."
      );

      return;
    }

    const practiceDate =
      session &&
      form.practiceDate === localDate(session.practiceDate)
        ? new Date(session.practiceDate)
        : new Date(`${form.practiceDate}T00:00:00`);

    if (
      Number.isNaN(practiceDate.getTime()) ||
      practiceDate > new Date()
    ) {
      setValidationError(
        "Choose a valid practice date that is not in the future."
      );

      return;
    }

    await onSubmit({
      category: form.category,
      topic: form.topic,
      difficulty: form.difficulty,
      totalQuestions: total,
      attemptedQuestions: attempted,
      correctAnswers: correct,
      durationMinutes: duration,
      practiceDate: practiceDate.toISOString(),
      source: form.source.trim(),
      notes: form.notes.trim(),
    });
  };

  const numericFields = [
    {
      name: "totalQuestions",
      label: "Total Questions",
      min: 1,
      max: 10000,
    },
    {
      name: "attemptedQuestions",
      label: "Attempted Questions",
      min: 0,
      max: 10000,
    },
    {
      name: "correctAnswers",
      label: "Correct Answers",
      min: 0,
      max: 10000,
    },
    {
      name: "durationMinutes",
      label: "Duration (Minutes)",
      min: 1,
      max: 1440,
    },
  ];

  return (
    <div className="apt-modal-overlay">

      <section
        className="apt-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="apt-form-title"
      >

        <div className="apt-modal-header">

          <div>
            <h2 id="apt-form-title">
              {session
                ? "Edit Practice Session"
                : "Add Practice Session"}
            </h2>

            <p>
              Record your aptitude preparation.
            </p>
          </div>

          <button
            type="button"
            className="apt-action-button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close form"
          >
            <X size={23} />
          </button>

        </div>

        <form
          className="apt-form"
          onSubmit={handleSubmit}
        >

          {(validationError || error) && (
            <div className="apt-error" role="alert">
              {validationError || error}
            </div>
          )}

          <div className="apt-form-grid">

            <label>
              Category *

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                {CATEGORIES.map((category) => (
                  <option
                    key={category}
                    value={category}
                  >
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Topic *

              <select
                name="topic"
                value={form.topic}
                onChange={handleChange}
              >
                {CATEGORY_TOPICS[form.category].map(
                  (topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  )
                )}
              </select>
            </label>

            <label>
              Difficulty

              <select
                name="difficulty"
                value={form.difficulty}
                onChange={handleChange}
              >
                {DIFFICULTIES.map((difficulty) => (
                  <option
                    key={difficulty}
                    value={difficulty}
                  >
                    {difficulty}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Practice Date *

              <input
                type="date"
                name="practiceDate"
                value={form.practiceDate}
                max={localDate()}
                onChange={handleChange}
                required
              />
            </label>

            {numericFields.map((field) => (
              <label key={field.name}>

                {field.label} *

                <input
                  type="number"
                  name={field.name}
                  min={field.min}
                  max={field.max}
                  step="1"
                  value={form[field.name]}
                  onChange={handleChange}
                  required
                />

              </label>
            ))}

            <div className="apt-live-stats apt-full-width">

              <div>
                <span>Accuracy</span>
                <strong>{accuracy}%</strong>
              </div>

              <div>
                <span>Incorrect</span>
                <strong>
                  {validCounts ? attempted - correct : "—"}
                </strong>
              </div>

              <div>
                <span>Skipped</span>
                <strong>
                  {validCounts ? total - attempted : "—"}
                </strong>
              </div>

              <div>
                <span>Avg. Time</span>
                <strong>{averageTime}s</strong>
              </div>

            </div>

            <label className="apt-full-width">
              Practice Source

              <input
                name="source"
                value={form.source}
                onChange={handleChange}
                placeholder="IndiaBix, PrepInsta, book..."
                maxLength={200}
              />
            </label>

            <label className="apt-full-width">
              Notes

              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                rows={5}
                maxLength={5000}
                placeholder="Mistakes, shortcuts, formulas..."
              />

              <small>
                {form.notes.length}/5000 characters
              </small>
            </label>

          </div>

          <div className="apt-modal-footer">

            <button
              type="button"
              className="apt-secondary-button"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="apt-primary-button"
              disabled={saving}
            >
              <Save size={17} />

              {saving
                ? "Saving..."
                : session
                  ? "Update Session"
                  : "Save Session"}
            </button>

          </div>

        </form>

      </section>

    </div>
  );
}