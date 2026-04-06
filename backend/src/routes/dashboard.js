import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { findAdminDashboardSummary, findReceptionistDashboardSummary } from "../repositories/dashboardRepository.js";

const router = Router();

router.get("/admin", requireAuth, requireRole("Admin"), async (req, res, next) => {
  try {
    const summary = await findAdminDashboardSummary();
    return res.json(summary);
  } catch (error) {
    return next(error);
  }
});

router.get("/receptionist", requireAuth, requireRole("Receptionist"), async (req, res, next) => {
  try {
    const summary = await findReceptionistDashboardSummary();
    return res.json(summary);
  } catch (error) {
    return next(error);
  }
});

export default router;
