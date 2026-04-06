import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { generateBillForAppointment } from "../services/billingService.js";

const router = Router();

router.post("/appointments/:appointmentId/generate", requireAuth, requireRole("Admin", "Receptionist"), async (req, res, next) => {
  try {
    const bill = await generateBillForAppointment(req.params.appointmentId);
    return res.status(201).json({ message: "Bill generated.", ...bill });
  } catch (error) {
    return next(error);
  }
});

export default router;
