import {
  AlertTriangle,
  Trash2,
} from "lucide-react";

export default function DeleteConfirmation({
  session,
  onClose,
  onConfirm,
  deleting,
  error,
}) {
  return (
    <div className="apt-modal-overlay">

      <section
        className="apt-small-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="apt-delete-title"
      >

        <div className="apt-delete-icon">
          <AlertTriangle size={30} />
        </div>

        <h2 id="apt-delete-title">
          Delete Practice Session?
        </h2>

        <p>
          Are you sure you want to delete your
          {" "}<strong>{session.topic}</strong>
          {" "}practice session?
        </p>

        <p>
          This will also affect your accuracy,
          practice history and performance statistics.
        </p>

        {error && (
          <div className="apt-error" role="alert">
            {error}
          </div>
        )}

        <div className="apt-modal-footer">

          <button
            type="button"
            className="apt-secondary-button"
            disabled={deleting}
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="button"
            className="apt-danger-button"
            disabled={deleting}
            onClick={onConfirm}
          >
            <Trash2 size={17} />

            {deleting ? "Deleting..." : "Delete"}
          </button>

        </div>

      </section>

    </div>
  );
}