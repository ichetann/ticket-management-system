import { useCallback, useEffect, useState } from "react";
import api from "../api/client";
import StatusStatsStrip from "../components/StatusStatsStrip";
import AdminTicketDrawer from "../components/AdminTicketDrawer";
import PaginationBar from "../components/PaginationBar";
import {
  PriorityBadge,
  StatusBadge,
  formatDateTime,
  formatTicketCode,
} from "../components/TicketBadges";

const STATUS_OPTIONS = ["Open", "In Progress", "Resolved"];
const PRIORITY_OPTIONS = ["High", "Medium", "Low"];

export default function AdminDashboardPage() {
  const [tickets, setTickets] = useState([]);
  const [counts, setCounts] = useState({
    total: 0,
    Open: 0,
    "In Progress": 0,
    Resolved: 0,
  });

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 5,
    total: 0,
    totalPages: 1,
  });

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [selectedTicketId, setSelectedTicketId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchAllTickets = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 5 };
      if (statusFilter !== "All") params.status = statusFilter;
      if (priorityFilter !== "All") params.priority = priorityFilter;
      if (debouncedSearch) params.search = debouncedSearch;

      const { data } = await api.get("/tickets", { params });
      const fetched = data.tickets || [];

      if (fetched.length === 0 && page > 1) {
        setPage(page - 1);
        return;
      }

      setTickets(fetched);
      if (data.counts) {
        setCounts(data.counts);
      }
      if (data.pagination) {
        setPagination(data.pagination);
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.message || "Failed to load tickets.",
      });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter, debouncedSearch, page]);

  useEffect(() => {
    fetchAllTickets();
  }, [fetchAllTickets]);

  const handleStatusChange = async (ticketId, nextStatus) => {
    setUpdatingId(ticketId);
    try {
      const { data } = await api.patch(`/tickets/${ticketId}/status`, {
        status: nextStatus,
      });
      setFeedback({
        type: "success",
        text: `${formatTicketCode(ticketId)} marked as ${data.ticket.status}.`,
      });
      await fetchAllTickets();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.message || "Could not update ticket status.",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const clearFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setStatusFilter("All");
    setPriorityFilter("All");
    setPage(1);
  };

  const hasActiveFilters =
    Boolean(searchInput.trim()) ||
    statusFilter !== "All" ||
    priorityFilter !== "All";

  const selectedTicket =
    tickets.find((t) => t._id === selectedTicketId) || null;

  return (
    <div className="dashboard-stack">
      <header className="page-header">
        <div>
          <h1>All Support Tickets</h1>
          <p className="page-subtitle">
            Review incoming requests, filter by priority or status, and update ticket progress.
          </p>
        </div>
        <div className="queue-pill">
          <span className="queue-dot" />
          <span>Queue:</span>
          <strong className="mono-text">{counts.total} total</strong>
        </div>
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

      <section className="filter-bar-card" aria-label="Filter and search tickets">
        <div className="filter-bar-row">
          <div className="search-input-wrap">
            <svg
              className="search-icon"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search tickets by title..."
              aria-label="Search tickets by title"
            />
          </div>

          <div className="filter-selects">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="All">Status: All</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  Status: {status}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => {
                setPriorityFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="All">Priority: All</option>
              {PRIORITY_OPTIONS.map((priority) => (
                <option key={priority} value={priority}>
                  Priority: {priority}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="btn btn-secondary btn-sm filter-clear-btn"
              onClick={clearFilters}
              disabled={!hasActiveFilters}
            >
              Clear
            </button>
          </div>
        </div>
      </section>

      <section className="admin-table-card">
        {loading ? (
          <div className="skeleton-list admin-skeleton-pad" aria-busy="true">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="skeleton-row">
                <div className="skeleton-line skeleton-short" />
                <div className="skeleton-line skeleton-title" />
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
            <h3>No matching tickets found</h3>
            <p>
              {hasActiveFilters
                ? "Try adjusting your search query or clearing active filters."
                : "There are no support tickets in the queue yet."}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={clearFilters}
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Ticket</th>
                    <th>Requester</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Updated</th>
                    <th className="th-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {tickets.map((ticket) => {
                    const isUpdating = updatingId === ticket._id;
                    return (
                      <tr key={ticket._id}>
                        <td>
                          <div className="table-ticket-cell">
                            <span className="ticket-code">
                              {formatTicketCode(ticket._id)}
                            </span>
                            <button
                              type="button"
                              className="table-title-btn"
                              onClick={() => setSelectedTicketId(ticket._id)}
                            >
                              {ticket.title}
                            </button>
                          </div>
                        </td>
                        <td>
                          <div className="requester-cell">
                            <span className="requester-name">
                              {ticket.createdBy?.name || "Unknown"}
                            </span>
                            <span className="requester-email">
                              {ticket.createdBy?.email || "—"}
                            </span>
                          </div>
                        </td>
                        <td>
                          <PriorityBadge priority={ticket.priority} />
                        </td>
                        <td>
                          <select
                            aria-label={`Status for ${ticket.title}`}
                            className="status-select"
                            value={ticket.status}
                            disabled={isUpdating}
                            onChange={(e) =>
                              handleStatusChange(ticket._id, e.target.value)
                            }
                          >
                            {STATUS_OPTIONS.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="mono-text muted-cell">
                          {formatDateTime(ticket.updatedAt)}
                        </td>
                        <td className="td-right">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setSelectedTicketId(ticket._id)}
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="admin-mobile-list">
              {tickets.map((ticket) => {
                const isUpdating = updatingId === ticket._id;
                return (
                  <article key={ticket._id} className="admin-mobile-card">
                    <div className="ticket-row-top">
                      <div className="ticket-row-meta">
                        <span className="ticket-code">
                          {formatTicketCode(ticket._id)}
                        </span>
                        <PriorityBadge priority={ticket.priority} />
                        <StatusBadge status={ticket.status} />
                      </div>
                      <button
                        type="button"
                        className="row-edit-btn"
                        onClick={() => setSelectedTicketId(ticket._id)}
                      >
                        View
                      </button>
                    </div>

                    <h2 className="ticket-row-title">{ticket.title}</h2>
                    <p className="admin-mobile-requester">
                      {ticket.createdBy?.name || "Unknown"} ·{" "}
                      {ticket.createdBy?.email || "—"}
                    </p>

                    <div className="admin-mobile-controls">
                      <span className="mono-text muted-text">
                        {formatDateTime(ticket.updatedAt)}
                      </span>
                      <select
                        aria-label={`Status for ${ticket.title}`}
                        className="status-select"
                        value={ticket.status}
                        disabled={isUpdating}
                        onChange={(e) =>
                          handleStatusChange(ticket._id, e.target.value)
                        }
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>
                  </article>
                );
              })}
            </div>

            <PaginationBar pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </section>

      <AdminTicketDrawer
        ticket={selectedTicket}
        onClose={() => setSelectedTicketId(null)}
        onStatusChange={handleStatusChange}
        updating={updatingId === selectedTicket?._id}
      />
    </div>
  );
}
