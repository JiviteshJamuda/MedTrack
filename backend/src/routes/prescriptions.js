import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { createPrescription } from "../repositories/prescriptionRepository.js";

const router = Router();

router.post("/", requireAuth, requireRole("Doctor"), async (req, res, next) => {
  try {
    const { appointmentId, doctorNotes, medicineIds } = req.body;

    if (!appointmentId || !Array.isArray(medicineIds) || medicineIds.length === 0) {
      return res.status(400).json({ message: "appointmentId and at least one medicineId are required." });
    }

    const prescriptionId = await createPrescription({
      appointmentId,
      doctorNotes: doctorNotes || "",
      medicineIds
    });

    return res.status(201).json({ message: "Prescription created.", prescriptionId });
  } catch (error) {
    return next(error);
  }
});

export default router;
