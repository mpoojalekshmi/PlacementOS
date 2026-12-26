export const APPLICATION_STATUSES = [
  "Wishlist",
  "Applied",
  "Shortlisted",
  "Assessment",
  "Interview",
  "Offered",
  "Rejected",
  "Withdrawn",
];

export default function StatusBadge({ status }) {
  return (
    <span
      className={`app-status app-status-${
        status?.toLowerCase() || "unknown"
      }`}
    >
      {status || "Unknown"}
    </span>
  );
}