
import { useState } from "react";
import { CheckCircle2, X } from "lucide-react";

export default function CompleteTaskModal({
    task,
    onConfirm,
    onClose,
    saving,
    error
}) {
    const [minutes, setMinutes] = useState(
        task.actualMinutes ?? 0
    );

    const [localError, setLocalError] = useState("");

    function handleSubmit(e) {
        e.preventDefault();

        const value = Number(minutes);

        if (
            minutes === "" ||
            !Number.isInteger(value) ||
            value < 0 ||
            value > 10080
        ) {
            setLocalError(
                "Enter a whole number between 0 and 10080."
            );
            return;
        }

        onConfirm({ actualMinutes: value });
    }

    return (
        <div className="tp-modal-overlay">
            <section
                className="tp-modal tp-small-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="tp-complete-title"
            >
                <header className="tp-modal-header">
                    <h2 id="tp-complete-title">Complete Task</h2>

                    <button
                        className="tp-icon-btn"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close"
                    >
                        <X size={20} />
                    </button>
                </header>

                <form onSubmit={handleSubmit}>
                    <div className="tp-form-body">
                        <div className="tp-modal-symbol tp-green">
                            <CheckCircle2 size={30} />
                        </div>

                        <h3>{task.title}</h3>

                        <p>
                            Estimated duration: {task.estimatedMinutes} minutes
                        </p>

                        {(localError || error) && (
                            <div className="tp-error">
                                {localError || error}
                            </div>
                        )}

                        <label className="tp-field">
                            <span>Actual Study Minutes</span>

                            <input
                                type="number"
                                min="0"
                                max="10080"
                                step="1"
                                value={minutes}
                                onChange={(e) => {
                                    setMinutes(e.target.value);
                                    setLocalError("");
                                }}
                                required
                                autoFocus
                            />
                        </label>
                    </div>

                    <footer className="tp-modal-footer">
                        <button
                            type="button"
                            className="tp-btn tp-btn-secondary"
                            onClick={onClose}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="tp-btn tp-btn-success"
                            disabled={saving}
                        >
                            <CheckCircle2 size={17} />
                            {saving ? "Completing..." : "Complete Task"}
                        </button>
                    </footer>
                </form>
            </section>
        </div>
    );
}
