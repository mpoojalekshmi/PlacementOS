import { AlertTriangle, Trash2 } from "lucide-react";

export default function DeleteConfirmation({
  application,
  onClose,
  onConfirm,
  deleting,
  error,
}) {
  return (
    <div className="app-modal-overlay">

      <section
        className="app-delete-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-title"
      >

        <div className="app-delete-icon">
          <AlertTriangle size={30} />
        </div>

        <h2 id="delete-title">
          Delete Application?
        </h2>

        <p>
          Are you sure you want to delete your
          application for{" "}
          <strong>{application.company}</strong>?
        </p>

        <p>
          This action cannot be undone.
        </p>

        {error && (
          <div className="app-error-message" role="alert">
            {error}
          </div>
        )}

        <div className="app-modal-footer">

          <button
            type="button"
            className="app-secondary-button"
            onClick={onClose}
            disabled={deleting}
          >
            Cancel
          </button>

          <button
            type="button"
            className="app-danger-button"
            onClick={onConfirm}
            disabled={deleting}
          >
            <Trash2 size={17} />

            {deleting ? "Deleting..." : "Delete"}
          </button>

        </div>

      </section>

    </div>
  );
}