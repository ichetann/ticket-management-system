import { useCallback, useEffect, useState } from "react";
import api from "../api/client";
import StatusStatsStrip from "../components/StatusStatsStrip";
import TicketDetailPanel from "../components/TicketDetailPanel";
import TicketFormModal from "../components/TicketFormModal";
import PaginationBar from "../components/PaginationBar";
import {
  PriorityBadge,
  StatusBadge,
  formatDateTime,
  formatTicketCode,
} from "../components/TicketBadges";

const STATUS_FILTERS = ["All", "Open", "In Progress", "Resolved"];

export default function DashboardPage() {
  const [tickets, setTickets] = useState([]);
  const [counts, setCounts] = useState({
    total: 0,
    Open: 0,
    "In Progress": 0,
    Resolved: 0,
  });
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 5,
    total: 0,
    totalPages: 1,
  });
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);
  const [ticketToDelete, setTicketToDelete] = useState(null);

  const fetchTickets = useCallback(
    async (activeStatus = statusFilter, activePage = page) => {
      setLoading(true);
      try {
        const params = { scope: "mine", page: activePage, limit: 5 };
        if (activeStatus !== "All") {
          params.status = activeStatus;
        }

        const { data } = await api.get("/tickets", { params });
        const fetched = data.tickets || [];

        if (fetched.length === 0 && activePage > 1) {
          setPage(activePage - 1);
          return;
        }

        setTickets(fetched);
        if (data.counts) {
          setCounts(data.counts);
        }
        if (data.pagination) {
          setPagination(data.pagination);
        }

        setSelectedTicketId((prevId) => {
          if (prevId && fetched.some((t) => t._id === prevId)) {
            return prevId;
          }
          return fetched[0]?._id || null;
        });
      } catch (err) {
        setFeedback({
          type: "error",
          text: err.response?.data?.message || "Failed to load your tickets.",
        });
      } finally {
        setLoading(false);
      }
    },
    [statusFilter, page]
  );

  useEffect(() => {
    fetchTickets(statusFilter, page);
  }, [statusFilter, page, fetchTickets]);

  const selectedTicket =
    tickets.find((t) => t._id === selectedTicketId) || null;

  const openCreateModal = () => {
    setEditingTicket(null);
    setModalOpen(true);
  };

  const openEditModal = (ticket) => {
    setEditingTicket(ticket);
    setModalOpen(true);
  };

  const handleSaveTicket = async (payload) => {
    if (editingTicket) {
      const { data } = await api.patch(`/tickets/${editingTicket._id}`, payload);
      setFeedback({
        type: "success",
        text: data.message || "Ticket updated successfully.",
      });
      await fetchTickets(statusFilter);
      setSelectedTicketId(data.ticket._id);
    } else {
      const { data } = await api.post("/tickets", payload);
      setFeedback({
        type: "success",
        text: data.message || "Ticket created successfully.",
      });
      if (statusFilter !== "All" && statusFilter !== "Open") {
        setStatusFilter("All");
        setPage(1);
      } else if (page !== 1) {
        setPage(1);
      } else {
        await fetchTickets(statusFilter, 1);
      }
      setSelectedTicketId(data.ticket._id);
    }
  };

  const handleDeleteTicket = async (ticketId) => {
    setDeleting(true);
    try {
      const { data } = await api.delete(`/tickets/${ticketId}`);
      setFeedback({
        type: "success",
        text: data.message || "Ticket deleted successfully.",
      });
      setMobileDetailOpen(false);
      setTicketToDelete(null);
      await fetchTickets(statusFilter);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.message || "Could not delete ticket.",
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleSelectTicket = (ticket) => {
    setSelectedTicketId(ticket._id);
    setMobileDetailOpen(true);
  };

  return (
    <div className="dashboard-stack">
      <header className="page-header">
        <div>
          <h1>My Support Tickets</h1>
          <p className="page-subtitle">
            Raise support requests, track status updates, and manage open tickets.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={openCreateModal}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>New Ticket</span>
        </button>
      </header>

      {feedback && (
        <div
          className={`alert ${
            feedback.type === "error" ? "alert-error" : "alert-success"
          } alert-dismissible`}
          role="status"
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            className="alert-close"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      )}

      <StatusStatsStrip counts={counts} />

      <section className="dashboard-grid">
        <div className="ticket-list-card">
          <div className="list-toolbar">
            <div className="filter-pills" role="tablist" aria-label="Filter by status">
              {STATUS_FILTERS.map((status) => (
                <button
                  key={status}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === status}
                  className={`filter-pill ${
                    statusFilter === status ? "filter-pill-active" : ""
                  }`}
                  onClick={() => {
                    setStatusFilter(status);
                    setPage(1);
                  }}
                >
                  {status}
                </button>
              ))}
            </div>
            <span className="ticket-count-label">
              {loading
                ? "Loading..."
                : `${pagination.total} ${
                    pagination.total === 1 ? "ticket" : "tickets"
                  }`}
            </span>
          </div>

          {loading ? (
            <div className="skeleton-list" aria-busy="true">
              {[1, 2, 3].map((item) => (
                <div key={item} className="skeleton-row">
                  <div className="skeleton-line skeleton-short" />
                  <div className="skeleton-line skeleton-title" />
                  <div className="skeleton-line skeleton-desc" />
                </div>
              ))}
            </div>
          ) : tickets.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon-wrap" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
                  <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
                </svg>
              </div>
              <h3>
                {counts.total === 0
                  ? "No support tickets yet"
                  : `No ${statusFilter.toLowerCase()} tickets`}
              </h3>
              <p>
                {counts.total === 0
                  ? "Create your first ticket and our support team will look into it."
                  : "Try switching status filters or create a new ticket."}
              </p>
              {counts.total === 0 ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={openCreateModal}
                >
                  Create your first ticket
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setStatusFilter("All");
                    setPage(1);
                  }}
                >
                  Show all tickets
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="ticket-rows">
              {tickets.map((ticket) => {
                const isSelected = selectedTicket?._id === ticket._id;
                return (
                  <article
                    key={ticket._id}
                    className={`ticket-row ${
                      isSelected ? "ticket-row-active" : ""
                    }`}
                    onClick={() => handleSelectTicket(ticket)}
                  >
                    <div className="ticket-row-top">
                      <div className="ticket-row-meta">
                        <span className="ticket-code">
                          {formatTicketCode(ticket._id)}
                        </span>
                        <StatusBadge status={ticket.status} />
                        <PriorityBadge priority={ticket.priority} />
                      </div>
                      {ticket.status === "Open" && (
                        <div className="row-actions">
                          <button
                            type="button"
                            className="row-icon-btn"
                            title="Edit ticket"
                            aria-label={`Edit ${ticket.title}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditModal(ticket);
                            }}
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M12 20h9" />
                              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            className="row-icon-btn row-icon-btn-danger"
                            title="Delete ticket"
                            aria-label={`Delete ${ticket.title}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setTicketToDelete(ticket);
                            }}
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            </svg>
                          </button>
                        </div>
                      )}
                    </div>

                    <h2 className="ticket-row-title">{ticket.title}</h2>
                    <p className="ticket-row-desc">{ticket.description}</p>

                    <div className="ticket-row-footer">
                      <span>Updated {formatDateTime(ticket.updatedAt)}</span>
                      <span className="row-open-hint">View details →</span>
                    </div>
                  </article>
                );
              })}
            </div>

            <PaginationBar pagination={pagination} onPageChange={setPage} />
          </>
          )}
        </div>

        <div className="detail-column">
          {mobileDetailOpen && selectedTicket && (
            <div
              className="detail-mobile-backdrop"
              onClick={() => setMobileDetailOpen(false)}
              aria-hidden="true"
            />
          )}
          <TicketDetailPanel
            ticket={selectedTicket}
            isMobileOpen={mobileDetailOpen}
            onClose={() => setMobileDetailOpen(false)}
            onEdit={openEditModal}
            onDelete={handleDeleteTicket}
            deleting={deleting}
          />
        </div>
      </section>

      <TicketFormModal
        isOpen={modalOpen}
        initialTicket={editingTicket}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveTicket}
      />

      {ticketToDelete && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleting) {
              setTicketToDelete(null);
            }
          }}
        >
          <div className="modal-card modal-card-sm">
            <div className="modal-header">
              <div>
                <h2 id="delete-modal-title">Delete Ticket?</h2>
                <p className="modal-subtitle">
                  Are you sure you want to delete{" "}
                  <strong>{ticketToDelete.title}</strong>? This cannot be undone.
                </p>
              </div>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setTicketToDelete(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => handleDeleteTicket(ticketToDelete._id)}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete Ticket"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
