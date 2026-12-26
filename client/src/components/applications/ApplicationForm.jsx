import { useState } from "react";
import { X, Save } from "lucide-react";

import {
  APPLICATION_STATUSES,
} from "./StatusBadge";

function todayDate() {
  const date = new Date();

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function dateInputValue(value) {
  return value ? String(value).slice(0, 10) : "";
}

export default function ApplicationForm({
  application,
  onClose,
  onSubmit,
  saving,
  error,
}) {
  const [form, setForm] = useState({
    company: application?.company || "",
    role: application?.role || "",
    location: application?.location || "",
    jobType: application?.jobType || "Full-time",
    status: application?.status || "Applied",

    appliedDate:
      dateInputValue(application?.appliedDate) ||
      todayDate(),

    deadline:
      dateInputValue(application?.deadline),

    interviewDate:
      dateInputValue(application?.interviewDate),

    salary: application?.salary || "",
    jobLink: application?.jobLink || "",
    notes: application?.notes || "",
  });

  const [validationError, setValidationError] =
    useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setValidationError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.company.trim() || !form.role.trim()) {
      setValidationError(
        "Company and job role are required."
      );

      return;
    }

    if (form.jobLink.trim()) {
      try {
        const url = new URL(form.jobLink.trim());

        if (
          !["http:", "https:"].includes(url.protocol)
        ) {
          throw new Error("Invalid URL");
        }
      } catch {
        setValidationError(
          "Enter a valid HTTP or HTTPS job link."
        );

        return;
      }
    }

    const payload = {
      company: form.company.trim(),
      role: form.role.trim(),
      location: form.location.trim(),
      jobType: form.jobType,
      status: form.status,
      appliedDate: form.appliedDate,
      deadline: form.deadline || null,
      interviewDate: form.interviewDate || null,
      salary: form.salary.trim(),
      jobLink: form.jobLink.trim(),
      notes: form.notes.trim(),
    };

    await onSubmit(payload);
  };

  return (
    <div className="app-modal-overlay">

      <section
        className="app-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="application-form-title"
      >

        <div className="app-modal-header">

          <div>
            <h2 id="application-form-title">
              {application
                ? "Edit Application"
                : "Add Job Application"}
            </h2>

            <p>
              Manage your placement opportunities.
            </p>
          </div>

          <button
            type="button"
            className="app-action-button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close form"
          >
            <X size={23} />
          </button>

        </div>

        <form
          className="app-form"
          onSubmit={handleSubmit}
        >

          {(validationError || error) && (
            <div className="app-error-message" role="alert">
              {validationError || error}
            </div>
          )}

          <div className="app-form-grid">

            <label>
              Company *
              <input
                name="company"
                value={form.company}
                onChange={handleChange}
                placeholder="e.g. Zoho"
                maxLength={100}
                required
                autoFocus
              />
            </label>

            <label>
              Job Role *
              <input
                name="role"
                value={form.role}
                onChange={handleChange}
                placeholder="Software Developer"
                maxLength={100}
                required
              />
            </label>

            <label>
              Location
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="Chennai"
                maxLength={100}
              />
            </label>

            <label>
              Job Type
              <select
                name="jobType"
                value={form.jobType}
                onChange={handleChange}
              >
                <option>Full-time</option>
                <option>Internship</option>
                <option>Part-time</option>
                <option>Contract</option>
              </select>
            </label>

            <label>
              Application Status
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option
                    key={status}
                    value={status}
                  >
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Salary / Stipend
              <input
                name="salary"
                value={form.salary}
                onChange={handleChange}
                placeholder="e.g. 6 LPA"
                maxLength={100}
              />
            </label>

            <label>
              Applied Date
              <input
                type="date"
                name="appliedDate"
                value={form.appliedDate}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Application Deadline
              <input
                type="date"
                name="deadline"
                value={form.deadline}
                onChange={handleChange}
              />
            </label>

            <label>
              Interview Date
              <input
                type="date"
                name="interviewDate"
                value={form.interviewDate}
                onChange={handleChange}
              />
            </label>

            <label>
              Job Link
              <input
                type="url"
                name="jobLink"
                value={form.jobLink}
                onChange={handleChange}
                placeholder="https://..."
                maxLength={2048}
              />
            </label>

            <label className="app-full-width">
              Notes
              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                placeholder="Requirements, interview preparation..."
                rows={4}
                maxLength={2000}
              />

              <small>
                {form.notes.length}/2000 characters
              </small>
            </label>

          </div>

          <div className="app-modal-footer">

            <button
              type="button"
              className="app-secondary-button"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="app-primary-button"
              disabled={saving}
            >
              <Save size={17} />

              {saving
                ? "Saving..."
                : application
                ? "Update Application"
                : "Save Application"}
            </button>

          </div>

        </form>

      </section>

    </div>
  );
}