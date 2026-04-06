import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { findBillsByPatientUserId } from "../repositories/billingRepository.js";
import { findPatientMedicalRecords } from "../repositories/patientRepository.js";

const router = Router();

router.get("/me/records", requireAuth, requireRole("Patient"), async (req, res, next) => {
  try {
    const records = await findPatientMedicalRecords(req.user.user_id);
    return res.json(records);
  } catch (error) {
    return next(error);
  }
});

router.get("/me/bills", requireAuth, requireRole("Patient"), async (req, res, next) => {
  try {
    const bills = await findBillsByPatientUserId(req.user.user_id);
    return res.json(bills);
  } catch (error) {
    return next(error);
  }
});

export default router;
