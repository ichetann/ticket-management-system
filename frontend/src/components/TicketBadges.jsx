export function formatTicketCode(id = "") {
  if (!id) return "TCK-0000";
  return `TCK-${id.slice(-4).toUpperCase()}`;
}

export function formatDateTime(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

const STATUS_CLASS = {
  Open: "badge-status-open",
  "In Progress": "badge-status-progress",
  Resolved: "badge-status-resolved",
};

const PRIORITY_CLASS = {
  High: "badge-priority-high",
  Medium: "badge-priority-medium",
  Low: "badge-priority-low",
};

export function StatusBadge({ status }) {
  return (
    <span className={`pill-badge ${STATUS_CLASS[status] || "badge-status-open"}`}>
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  return (
    <span
      className={`pill-badge ${PRIORITY_CLASS[priority] || "badge-priority-medium"}`}
    >
      {priority}
    </span>
  );
}
