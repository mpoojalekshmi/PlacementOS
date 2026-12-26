
import { Trash2, X } from "lucide-react";

export default function DeleteConfirmation({
    title,
    isCompany,
    onConfirm,
    onClose,
    saving,
    error
}) {
    return (
        <div className="cp-modal-overlay">
            <section
                className="cp-modal cp-small-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="cp-delete-title"
            >
                <header className="cp-modal-header">
                    <h2 id="cp-delete-title">
                        {isCompany ? "Delete Company" : "Delete Item"}
                    </h2>

                    <button
                        className="cp-icon-btn"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close"
                    >
                        <X size={20} />
                    </button>
                </header>

                <div className="cp-form-body">
                    <div className="cp-delete-symbol">
                        <Trash2 size={28} />
                    </div>

                    <p>
                        Are you sure you want to delete
                        {" "}<strong>{title}</strong>?
                    </p>

                    {isCompany && (
                        <div className="cp-error">
                            All recruitment rounds, interview questions
                            and checklist items for this company will
                            also be permanently deleted.
                        </div>
                    )}

                    <p>This action cannot be undone.</p>

                    {error && (
                        <div className="cp-error">{error}</div>
                    )}
                </div>

                <footer className="cp-modal-footer">
                    <button
                        className="cp-btn cp-btn-secondary"
                        onClick={onClose}
                        disabled={saving}
                    >
                        Cancel
                    </button>

                    <button
                        className="cp-btn cp-btn-danger"
                        onClick={onConfirm}
                        disabled={saving}
                    >
                        <Trash2 size={17} />
                        {saving ? "Deleting..." : "Delete"}
                    </button>
                </footer>
            </section>
        </div>
    );
}
