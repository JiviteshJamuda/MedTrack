import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { findBillsByPatientUserId } from "../repositories/billingRepository.js";
import { findPatientMedicalRecords } from "../repositories/patientRepository.js";
import { findAppointmentById } from "../repositories/appointmentRepository.js";
import { upsertPrescriptionNotes } from "../repositories/prescriptionRepository.js";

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

router.put("/records/:appointmentId", requireAuth, requireRole("Doctor"), async (req, res, next) => {
  try {
    const appointment = await findAppointmentById(req.params.appointmentId);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found." });
    }

    if (appointment.doctor_user_id !== req.user.user_id) {
      return res.status(403).json({ message: "Insufficient permissions." });
    }

    const recordPayload = {
      generalNotes: String(req.body.generalNotes || "").trim(),
      diagnosis: String(req.body.diagnosis || "").trim(),
      treatment: String(req.body.treatment || "").trim(),
      chronicIllnesses: String(req.body.chronicIllnesses || "").trim(),
      disabilityNotes: String(req.body.disabilityNotes || "").trim()
    };

    const result = await upsertPrescriptionNotes({
      appointmentId: req.params.appointmentId,
      doctorNotes: JSON.stringify(recordPayload)
    });

    return res.json({
      message: "Medical record updated.",
      prescriptionId: result.prescriptionId
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
