import { Router } from "express";
import {
  createAppointment,
  findAppointmentById,
  findAppointmentsByDoctorUserId,
  findAppointmentsByPatientUserId,
  updateAppointmentDetails,
  updateAppointmentStatus
} from "../repositories/appointmentRepository.js";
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
      appointmentTime,
      status: req.user.role_name === "Patient" ? "Pending Approval" : "Scheduled"
    });

    return res.status(201).json({
      message: req.user.role_name === "Patient" ? "Booking request sent for approval." : "Appointment booked.",
      appointmentId
    });
  } catch (error) {
    return next(error);
  }
});

router.patch("/:appointmentId/reschedule", requireAuth, requireRole("Receptionist", "Admin"), async (req, res, next) => {
  try {
    const appointment = await findAppointmentById(req.params.appointmentId);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found." });
    }

    const appointmentTime = String(req.body.appointmentTime || "");

    if (!appointmentTime) {
      return res.status(400).json({ message: "appointmentTime is required." });
    }

    const nextStatus = req.body.status ? String(req.body.status) : "Rescheduled";

    await updateAppointmentDetails({
      appointmentId: req.params.appointmentId,
      appointmentTime,
      status: nextStatus
    });

    return res.json({ message: "Appointment rescheduled." });
  } catch (error) {
    return next(error);
  }
});

router.patch("/:appointmentId/cancel", requireAuth, requireRole("Patient", "Receptionist", "Admin"), async (req, res, next) => {
  try {
    const appointment = await findAppointmentById(req.params.appointmentId);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found." });
    }

    if (req.user.role_name === "Patient" && appointment.patient_user_id !== req.user.user_id) {
      return res.status(403).json({ message: "Insufficient permissions." });
    }

    await updateAppointmentStatus({
      appointmentId: req.params.appointmentId,
      status: "Cancelled"
    });

    return res.json({ message: "Appointment cancelled." });
  } catch (error) {
    return next(error);
  }
});

router.patch("/:appointmentId/status", requireAuth, requireRole("Doctor", "Receptionist", "Admin"), async (req, res, next) => {
  try {
    const appointment = await findAppointmentById(req.params.appointmentId);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found." });
    }

    if (req.user.role_name === "Doctor" && appointment.doctor_user_id !== req.user.user_id) {
      return res.status(403).json({ message: "Insufficient permissions." });
    }

    const status = String(req.body.status || "");

    if (!status) {
      return res.status(400).json({ message: "status is required." });
    }

    await updateAppointmentStatus({
      appointmentId: req.params.appointmentId,
      status
    });

    return res.json({ message: "Appointment status updated." });
  } catch (error) {
    return next(error);
  }
});

export default router;
