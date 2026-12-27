export default function StatusPill({ status }) {
  const map = {
    "New": "amber",
    "Pending": "amber",
    "In Review": "blue",
    "Approved": "emerald",
    "Replied": "emerald",
    "Rejected": "red",
    "Overdue": "red",
  };
  const tone = map[status] || "blue";
  return <span className={`status-pill ${tone}`}>{status}</span>;
}
