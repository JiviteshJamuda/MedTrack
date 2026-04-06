import { Router } from "express";
import { createAppointment, findAppointmentsByDoctorUserId, findAppointmentsByPatientUserId } from "../repositories/appointmentRepository.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { findPatientById, findPatientByUserId } from "../repositories/patientRepository.js";

const router = Router();

router.get("/doctor", requireAuth, requireRole("Doctor"), async (req, res, next) => {
  try {
    const appointments = await findAppointmentsByDoctorUserId(req.user.user_id);
    return res.json(appointments);
  } catch (error) {
    return next(error);
  }
});

router.get("/patient", requireAuth, requireRole("Patient"), async (req, res, next) => {
  try {
    const appointments = await findAppointmentsByPatientUserId(req.user.user_id);
    return res.json(appointments);
  } catch (error) {
    return next(error);
  }
});

router.post("/", requireAuth, requireRole("Patient", "Receptionist"), async (req, res, next) => {
  try {
    const { doctorId, appointmentTime, patientId } = req.body;

    if (!doctorId || !appointmentTime) {
      return res.status(400).json({ message: "doctorId and appointmentTime are required." });
    }

    const patient =
      req.user.role_name === "Receptionist"
        ? await findPatientById(patientId)
        : await findPatientByUserId(req.user.user_id);

    if (!patient) {
      return res.status(404).json({ message: "Patient profile not found." });
    }

    const appointmentId = await createAppointment({
      patientId: patient.patient_id,
      doctorId,
      appointmentTime
    });

    return res.status(201).json({ message: "Appointment booked.", appointmentId });
  } catch (error) {
    return next(error);
  }
});

export default router;
