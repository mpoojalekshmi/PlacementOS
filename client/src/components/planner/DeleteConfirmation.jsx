
import { Trash2, X } from "lucide-react";

export default function DeleteConfirmation({
    task,
    onConfirm,
    onClose,
    saving,
    error
}) {
    return (
        <div className="tp-modal-overlay">
            <section
                className="tp-modal tp-small-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="tp-delete-title"
            >
                <header className="tp-modal-header">
                    <h2 id="tp-delete-title">Delete Task</h2>

                    <button
                        className="tp-icon-btn"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close"
                    >
                        <X size={20} />
                    </button>
                </header>

                <div className="tp-form-body">
                    <div className="tp-modal-symbol tp-red">
                        <Trash2 size={28} />
                    </div>

                    <p>
                        Are you sure you want to delete
                        {" "}<strong>{task.title}</strong>?
                    </p>

                    <p>This action cannot be undone.</p>

                    {error && (
                        <div className="tp-error">{error}</div>
                    )}
                </div>

                <footer className="tp-modal-footer">
                    <button
                        className="tp-btn tp-btn-secondary"
                        onClick={onClose}
                        disabled={saving}
                    >
                        Cancel
                    </button>

                    <button
                        className="tp-btn tp-btn-danger"
                        onClick={onConfirm}
                        disabled={saving}
                    >
                        <Trash2 size={17} />
                        {saving ? "Deleting..." : "Delete Task"}
                    </button>
                </footer>
            </section>
        </div>
    );
}
