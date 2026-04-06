import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { dispensePrescription } from "../services/pharmacyService.js";

const router = Router();

router.post("/prescriptions/:prescriptionId/dispense", requireAuth, requireRole("Admin", "Receptionist"), async (req, res, next) => {
  try {
    const result = await dispensePrescription(req.params.prescriptionId);
    return res.json({ message: "Prescription dispensed.", ...result });
  } catch (error) {
    return next(error);
  }
});

export default router;
