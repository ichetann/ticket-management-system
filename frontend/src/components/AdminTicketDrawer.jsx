import { useEffect } from "react";
import {
  PriorityBadge,
  StatusBadge,
  formatDateTime,
  formatTicketCode,
} from "./TicketBadges";

const STATUSES = ["Open", "In Progress", "Resolved"];

export default function AdminTicketDrawer({
  ticket,
  onClose,
  onStatusChange,
  updating = false,
}) {
  useEffect(() => {
    if (!ticket) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [ticket, onClose]);

  if (!ticket) return null;

  return (
    <>
      <div
        className="drawer-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="admin-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Ticket details"
      >
        <div className="drawer-header">
          <div className="detail-badges">
            <span className="ticket-code">{formatTicketCode(ticket._id)}</span>
            <PriorityBadge priority={ticket.priority} />
            <StatusBadge status={ticket.status} />
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close drawer"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="drawer-body">
          <div>
            <h2 className="detail-title">{ticket.title}</h2>
            <p className="drawer-updated mono-text">
              Updated {formatDateTime(ticket.updatedAt)}
            </p>
          </div>

          <div className="detail-meta-box">
            <div className="detail-meta-row">
              <span>Requester</span>
              <strong>{ticket.createdBy?.name || "Unknown user"}</strong>
            </div>
            <div className="detail-meta-row">
              <span>Email</span>
              <span className="mono-text">{ticket.createdBy?.email || "—"}</span>
            </div>
            <div className="detail-meta-row">
              <span>Created</span>
              <span className="mono-text">{formatDateTime(ticket.createdAt)}</span>
            </div>
            <div className="detail-meta-row drawer-status-row">
              <label htmlFor="drawer-status-select">Status</label>
              <select
                id="drawer-status-select"
                className="status-select"
                value={ticket.status}
                disabled={updating}
                onChange={(e) => onStatusChange(ticket._id, e.target.value)}
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="detail-section">
            <h3>Description</h3>
            <div className="drawer-description-box">
              <p className="detail-description">{ticket.description}</p>
            </div>
          </div>
        </div>

        <div className="drawer-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </aside>
    </>
  );
}
