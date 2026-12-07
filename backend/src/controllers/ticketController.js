import mongoose from "mongoose";
import Ticket, {
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} from "../models/Ticket.js";

const validateTicketInput = ({ title, description, priority }, isPartial = false) => {
  const errors = {};

  if (!isPartial || title !== undefined) {
    const cleanTitle = typeof title === "string" ? title.trim() : "";
    if (!cleanTitle || cleanTitle.length < 3) {
      errors.title = "Title must be at least 3 characters";
    } else if (cleanTitle.length > 120) {
      errors.title = "Title cannot exceed 120 characters";
    }
  }

  if (!isPartial || description !== undefined) {
    const cleanDesc = typeof description === "string" ? description.trim() : "";
    if (!cleanDesc || cleanDesc.length < 10) {
      errors.description = "Description must be at least 10 characters";
    } else if (cleanDesc.length > 2000) {
      errors.description = "Description cannot exceed 2000 characters";
    }
  }

  if (priority !== undefined && !TICKET_PRIORITIES.includes(priority)) {
    errors.priority = "Priority must be Low, Medium, or High";
  }

  return errors;
};

const getStatusCounts = async (baseFilter) => {
  const rows = await Ticket.aggregate([
    { $match: baseFilter },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  const counts = {
    total: 0,
    Open: 0,
    "In Progress": 0,
    Resolved: 0,
  };

  for (const row of rows) {
    counts[row._id] = row.count;
    counts.total += row.count;
  }

  return counts;
};

const findTicketOrFail = async (id, res) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ message: "Invalid ticket ID" });
    return null;
  }

  const ticket = await Ticket.findById(id).populate("createdBy", "name email role");
  if (!ticket) {
    res.status(404).json({ message: "Ticket not found" });
    return null;
  }

  return ticket;
};

const isOwner = (ticket, userId) => {
  const creatorId = ticket.createdBy?._id || ticket.createdBy;
  return creatorId.toString() === userId.toString();
};

export const createTicket = async (req, res, next) => {
  try {
    const { title, description, priority } = req.body;
    const errors = validateTicketInput({ title, description, priority });

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: "Validation failed", errors });
    }

    const ticket = await Ticket.create({
      title: title.trim(),
      description: description.trim(),
      priority: priority || "Medium",
      status: "Open",
      createdBy: req.user._id,
    });

    await ticket.populate("createdBy", "name email role");

    res.status(201).json({
      message: "Ticket created successfully",
      ticket,
    });
  } catch (error) {
    next(error);
  }
};

export const getTickets = async (req, res, next) => {
  try {
    const { status, priority, search, scope } = req.query;
    const baseFilter =
      req.user.role === "admin" && scope !== "mine"
        ? {}
        : { createdBy: req.user._id };
    const filter = { ...baseFilter };

    if (status) {
      if (!TICKET_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Invalid status filter" });
      }
      filter.status = status;
    }

    if (priority) {
      if (!TICKET_PRIORITIES.includes(priority)) {
        return res.status(400).json({ message: "Invalid priority filter" });
      }
      filter.priority = priority;
    }

    if (search && typeof search === "string" && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: escaped, $options: "i" };
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 5));

    const [tickets, total, counts] = await Promise.all([
      Ticket.find(filter)
        .populate("createdBy", "name email role")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Ticket.countDocuments(filter),
      getStatusCounts(baseFilter),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    res.json({
      tickets,
      counts,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getTicketById = async (req, res, next) => {
  try {
    const ticket = await findTicketOrFail(req.params.id, res);
    if (!ticket) return;

    if (req.user.role !== "admin" && !isOwner(ticket, req.user._id)) {
      return res
        .status(403)
        .json({ message: "You do not have permission to view this ticket" });
    }

    res.json({ ticket });
  } catch (error) {
    next(error);
  }
};

export const updateTicket = async (req, res, next) => {
  try {
    const ticket = await findTicketOrFail(req.params.id, res);
    if (!ticket) return;

    if (!isOwner(ticket, req.user._id)) {
      return res
        .status(403)
        .json({ message: "You do not have permission to edit this ticket" });
    }

    if (req.body.status !== undefined) {
      return res
        .status(403)
        .json({ message: "Only administrators can update ticket status" });
    }

    if (ticket.status !== "Open") {
      return res
        .status(400)
        .json({ message: "Only open tickets can be edited" });
    }

    const { title, description, priority } = req.body;
    const errors = validateTicketInput({ title, description, priority }, true);

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: "Validation failed", errors });
    }

    if (title !== undefined) ticket.title = title.trim();
    if (description !== undefined) ticket.description = description.trim();
    if (priority !== undefined) ticket.priority = priority;

    await ticket.save();

    res.json({
      message: "Ticket updated successfully",
      ticket,
    });
  } catch (error) {
    next(error);
  }
};

export const updateTicketStatus = async (req, res, next) => {
  try {
    const ticket = await findTicketOrFail(req.params.id, res);
    if (!ticket) return;

    const { status } = req.body;
    if (!status || !TICKET_STATUSES.includes(status)) {
      return res.status(400).json({
        message: "Validation failed",
        errors: { status: "Status must be Open, In Progress, or Resolved" },
      });
    }

    ticket.status = status;
    await ticket.save();

    res.json({
      message: "Ticket status updated",
      ticket,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTicket = async (req, res, next) => {
  try {
    const ticket = await findTicketOrFail(req.params.id, res);
    if (!ticket) return;

    if (!isOwner(ticket, req.user._id)) {
      return res
        .status(403)
        .json({ message: "You do not have permission to delete this ticket" });
    }

    if (ticket.status !== "Open") {
      return res
        .status(400)
        .json({ message: "Only open tickets can be deleted" });
    }

    await ticket.deleteOne();

    res.json({ message: "Ticket deleted successfully" });
  } catch (error) {
    next(error);
  }
};
