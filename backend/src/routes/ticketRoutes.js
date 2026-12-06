import { Router } from "express";
import {
  createTicket,
  deleteTicket,
  getTicketById,
  getTickets,
  updateTicket,
  updateTicketStatus,
} from "../controllers/ticketController.js";
import { protect, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.use(protect);

router.route("/").get(getTickets).post(createTicket);

router
  .route("/:id")
  .get(getTicketById)
  .patch(updateTicket)
  .delete(deleteTicket);

router.patch("/:id/status", requireAdmin, updateTicketStatus);

export default router;
