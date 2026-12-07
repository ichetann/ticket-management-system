export default function PaginationBar({ pagination, onPageChange }) {
  const { page = 1, limit = 5, total = 0, totalPages = 1 } = pagination || {};

  if (total === 0) return null;

  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className="pagination-bar" aria-label="Pagination">
      <span className="pagination-info mono-text">
        Showing {start}–{end} of {total}
      </span>

      <div className="pagination-controls">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </button>
        <span className="pagination-page mono-text">
          Page {page} / {totalPages}
        </span>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
