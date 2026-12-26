import {
  AlertTriangle,
  Trash2,
} from "lucide-react";

export default function DeleteConfirmation({
  problem,
  onClose,
  onConfirm,
  deleting,
  error,
}) {
  return (
    <div className="dsa-modal-overlay">

      <section
        className="dsa-small-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dsa-delete-title"
      >

        <div className="dsa-delete-icon">
          <AlertTriangle size={30} />
        </div>

        <h2 id="dsa-delete-title">
          Delete Problem?
        </h2>

        <p>
          Are you sure you want to delete
          {" "}<strong>{problem.title}</strong>?
        </p>

        <p>
          Its notes and revision history will
          also be removed.
        </p>

        {error && (
          <div className="dsa-error" role="alert">
            {error}
          </div>
        )}

        <div className="dsa-modal-footer">

          <button
            type="button"
            className="dsa-secondary-button"
            onClick={onClose}
            disabled={deleting}
          >
            Cancel
          </button>

          <button
            type="button"
            className="dsa-danger-button"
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