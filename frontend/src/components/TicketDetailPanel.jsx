import { useEffect, useState } from "react";
import {
  PriorityBadge,
  StatusBadge,
  formatDateTime,
  formatTicketCode,
} from "./TicketBadges";

export default function TicketDetailPanel({
  ticket,
  onClose,
  onEdit,
  onDelete,
  deleting = false,
  isMobileOpen = false,
}) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    setConfirmingDelete(false);
  }, [ticket?._id]);

  if (!ticket) {
    return (
      <aside className="detail-panel detail-empty">
        <div className="empty-icon-wrap" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
        </div>
        <h3>Select a ticket</h3>
        <p>Click any ticket from the list to inspect its full details and history.</p>
      </aside>
    );
  }

  const isOpenStatus = ticket.status === "Open";

  const handleConfirmDelete = async () => {
    await onDelete(ticket._id);
    setConfirmingDelete(false);
  };

  return (
    <aside
      className={`detail-panel ${isMobileOpen ? "detail-panel-mobile-open" : ""}`}
      aria-label="Ticket details"
    >
      <div className="detail-header">
        <div className="detail-badges">
          <span className="ticket-code">{formatTicketCode(ticket._id)}</span>
          <StatusBadge status={ticket.status} />
          <PriorityBadge priority={ticket.priority} />
        </div>
        <button
          type="button"
          className="icon-btn detail-mobile-close"
          onClick={onClose}
          aria-label="Close ticket details"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <h2 className="detail-title">{ticket.title}</h2>

      <div className="detail-meta-box">
        <div className="detail-meta-row">
          <span>Created by</span>
          <strong>{ticket.createdBy?.name || "You"}</strong>
        </div>
        <div className="detail-meta-row">
          <span>Created</span>
          <span className="mono-text">{formatDateTime(ticket.createdAt)}</span>
        </div>
        <div className="detail-meta-row">
          <span>Last updated</span>
          <span className="mono-text">{formatDateTime(ticket.updatedAt)}</span>
        </div>
      </div>

      <div className="detail-section">
        <h3>Description</h3>
        <p className="detail-description">{ticket.description}</p>
      </div>

      {isOpenStatus ? (
        <div className="detail-actions">
          {confirmingDelete ? (
            <div className="delete-confirm-box">
              <p>Delete this open ticket permanently?</p>
              <div className="delete-confirm-btns">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setConfirmingDelete(false)}
                  disabled={deleting}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={handleConfirmDelete}
                  disabled={deleting}
                >
                  {deleting ? "Deleting..." : "Confirm Delete"}
                </button>
              </div>
            </div>
          ) : (
            <div className="detail-btn-row">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onEdit(ticket)}
              >
                Edit Ticket
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => setConfirmingDelete(true)}
              >
                Delete
              </button>
            </div>
          )}
        </div>
      ) : (
        <p className="detail-lock-note">
          Tickets marked as {ticket.status} can no longer be edited or deleted.
        </p>
      )}
    </aside>
  );
}
