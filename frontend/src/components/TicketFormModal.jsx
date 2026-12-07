import { useEffect, useState } from "react";

const PRIORITIES = ["Low", "Medium", "High"];

export default function TicketFormModal({
  isOpen,
  initialTicket = null,
  onClose,
  onSave,
}) {
  const isEditing = Boolean(initialTicket);

  const [form, setForm] = useState({
    title: "",
    priority: "Medium",
    description: "",
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    if (initialTicket) {
      setForm({
        title: initialTicket.title || "",
        priority: initialTicket.priority || "Medium",
        description: initialTicket.description || "",
      });
    } else {
      setForm({ title: "", priority: "Medium", description: "" });
    }
    setErrors({});
    setApiError("");
  }, [isOpen, initialTicket]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !submitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setApiError("");
  };

  const validate = () => {
    const nextErrors = {};
    const title = form.title.trim();
    const description = form.description.trim();

    if (!title || title.length < 3) {
      nextErrors.title = "Title must be at least 3 characters";
    } else if (title.length > 120) {
      nextErrors.title = "Title cannot exceed 120 characters";
    }

    if (!PRIORITIES.includes(form.priority)) {
      nextErrors.priority = "Select Low, Medium, or High";
    }

    if (!description || description.length < 10) {
      nextErrors.description = "Description must be at least 10 characters";
    } else if (description.length > 2000) {
      nextErrors.description = "Description cannot exceed 2000 characters";
    }

    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setApiError("");

    try {
      await onSave({
        title: form.title.trim(),
        priority: form.priority,
        description: form.description.trim(),
      });
      onClose();
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) {
        setErrors(data.errors);
      }
      setApiError(
        data?.message || "Could not save ticket. Please check your input."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ticket-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2 id="ticket-modal-title">
              {isEditing ? "Edit Support Ticket" : "Create New Ticket"}
            </h2>
            <p className="modal-subtitle">
              {isEditing
                ? "Update details for your open ticket."
                : "Describe the issue so our team can assist you."}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {apiError && (
          <div className="alert alert-error" role="alert">
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="stack-form">
          <div className="form-group">
            <label htmlFor="ticket-title">Title</label>
            <input
              id="ticket-title"
              name="title"
              type="text"
              value={form.title}
              onChange={handleChange}
              placeholder="Brief summary of the issue"
              maxLength={120}
            />
            {errors.title && <span className="field-error">{errors.title}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="ticket-priority">Priority</label>
            <select
              id="ticket-priority"
              name="priority"
              value={form.priority}
              onChange={handleChange}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            {errors.priority && (
              <span className="field-error">{errors.priority}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="ticket-description">Description</label>
            <textarea
              id="ticket-description"
              name="description"
              rows={5}
              value={form.description}
              onChange={handleChange}
              placeholder="Include steps to reproduce, expected behavior, or error details..."
              maxLength={2000}
            />
            {errors.description && (
              <span className="field-error">{errors.description}</span>
            )}
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting
                ? isEditing
                  ? "Saving..."
                  : "Submitting..."
                : isEditing
                ? "Save Changes"
                : "Submit Ticket"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
