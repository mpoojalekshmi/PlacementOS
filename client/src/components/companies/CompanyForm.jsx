
import { useState } from "react";
import { X, Save } from "lucide-react";

export const PRIORITIES = ["Low", "Medium", "High"];

function dateInput(value) {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    return new Date(
        date.getTime() + 330 * 60000
    ).toISOString().slice(0, 10);
}

export default function CompanyForm({
    company,
    onSave,
    onClose,
    saving,
    error
}) {
    const [form, setForm] = useState({
        name: company?.name ?? "",
        role: company?.role ?? "",
        website: company?.website ?? "",
        location: company?.location ?? "",
        description: company?.description ?? "",
        eligibility: company?.eligibility ?? "",
        expectedPackage: company?.expectedPackage ?? "",
        priority: company?.priority ?? "Medium",
        targetDate: dateInput(company?.targetDate),
        notes: company?.notes ?? ""
    });

    const [localError, setLocalError] = useState("");

    function handleChange(e) {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));

        setLocalError("");
    }

    function handleSubmit(e) {
        e.preventDefault();

        const data = Object.fromEntries(
            Object.entries(form).map(([key, value]) => [
                key, value.trim()
            ])
        );

        if (data.name.length < 2 || !data.role) {
            setLocalError(
                "Enter a valid company name and target role."
            );
            return;
        }

        if (data.website) {
            try {
                const url = new URL(data.website);

                if (!["http:", "https:"].includes(url.protocol)) {
                    throw new Error();
                }
            } catch {
                setLocalError(
                    "Enter a valid website starting with http:// or https://."
                );
                return;
            }
        }

        data.targetDate = form.targetDate
            ? form.targetDate === dateInput(company?.targetDate)
                ? company.targetDate
                : new Date(
                    `${form.targetDate}T00:00:00+05:30`
                ).toISOString()
            : null;

        onSave(data);
    }

    const fields = [
        ["name", "Company Name *", 150, "e.g. Zoho"],
        ["role", "Target Role *", 150, "Software Developer"],
        ["location", "Location", 200, "Chennai"],
        ["expectedPackage", "Expected Package", 200, "e.g. 6 LPA"],
        ["website", "Company Website", 500, "https://example.com"]
    ];

    return (
        <div className="cp-modal-overlay">
            <section
                className="cp-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="cp-company-form-title"
            >
                <header className="cp-modal-header">
                    <div>
                        <h2 id="cp-company-form-title">
                            {company ? "Edit Company" : "Add Target Company"}
                        </h2>
                        <p>Manage your placement preparation targets.</p>
                    </div>

                    <button
                        className="cp-icon-btn"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close"
                    >
                        <X size={22} />
                    </button>
                </header>

                <form onSubmit={handleSubmit}>
                    <div className="cp-form-body">
                        {(localError || error) && (
                            <div className="cp-error">
                                {localError || error}
                            </div>
                        )}

                        <div className="cp-form-grid">
                            {fields.map(([name, label, max, placeholder]) => (
                                <label className="cp-field" key={name}>
                                    <span>{label}</span>

                                    <input
                                        name={name}
                                        value={form[name]}
                                        onChange={handleChange}
                                        maxLength={max}
                                        placeholder={placeholder}
                                        required={
                                            name === "name" || name === "role"
                                        }
                                        minLength={name === "name" ? 2 : undefined}
                                        autoFocus={name === "name"}
                                    />
                                </label>
                            ))}

                            <label className="cp-field">
                                <span>Priority</span>

                                <select
                                    name="priority"
                                    value={form.priority}
                                    onChange={handleChange}
                                >
                                    {PRIORITIES.map((priority) => (
                                        <option key={priority}>
                                            {priority}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="cp-field">
                                <span>Target Date (IST)</span>

                                <input
                                    type="date"
                                    name="targetDate"
                                    value={form.targetDate}
                                    onChange={handleChange}
                                />
                            </label>
                        </div>

                        {[
                            ["description", "Company Description", 3000],
                            ["eligibility", "Eligibility Criteria", 2000],
                            ["notes", "Preparation Notes", 5000]
                        ].map(([name, label, max]) => (
                            <label className="cp-field" key={name}>
                                <span>{label}</span>

                                <textarea
                                    name={name}
                                    value={form[name]}
                                    onChange={handleChange}
                                    maxLength={max}
                                    rows={3}
                                />
                            </label>
                        ))}
                    </div>

                    <footer className="cp-modal-footer">
                        <button
                            type="button"
                            className="cp-btn cp-btn-secondary"
                            onClick={onClose}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="cp-btn cp-btn-primary"
                            disabled={saving}
                        >
                            <Save size={17} />
                            {saving ? "Saving..." : "Save Company"}
                        </button>
                    </footer>
                </form>
            </section>
        </div>
    );
}
