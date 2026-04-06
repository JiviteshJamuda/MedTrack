import { query } from "../config/db.js";

export async function createAppointment({ patientId, doctorId, appointmentTime, status = "Scheduled" }) {
  const result = await query(
    `INSERT INTO Appointment (patient_id, doctor_id, appointment_time, status)
     VALUES (?, ?, ?, ?)`,
    [patientId, doctorId, appointmentTime, status]
  );

  return result.insertId;
}

export async function findAppointmentsByDoctorUserId(userId) {
  return query(
    `SELECT a.appointment_id, a.appointment_time, a.status,
            p.patient_id, p.user_id AS patient_user_id, u.username AS patient_name
     FROM Appointment a
     INNER JOIN Doctor d ON d.doctor_id = a.doctor_id
     INNER JOIN Patient p ON p.patient_id = a.patient_id
     INNER JOIN User u ON u.user_id = p.user_id
     WHERE d.user_id = ?
     ORDER BY a.appointment_time ASC`,
    [userId]
  );
}

export async function findAppointmentsByPatientUserId(userId) {
  return query(
    `SELECT a.appointment_id, a.appointment_time, a.status,
            d.doctor_id, du.user_id AS doctor_user_id, du.username AS doctor_name, d.specialization
     FROM Appointment a
     INNER JOIN Patient p ON p.patient_id = a.patient_id
     INNER JOIN Doctor d ON d.doctor_id = a.doctor_id
     INNER JOIN User du ON du.user_id = d.user_id
     WHERE p.user_id = ?
     ORDER BY a.appointment_time DESC`,
    [userId]
  );
}

export async function findAppointmentById(appointmentId) {
  const rows = await query(
    `SELECT
        a.appointment_id,
        a.patient_id,
        a.doctor_id,
        a.appointment_time,
        a.status,
        p.user_id AS patient_user_id,
        d.user_id AS doctor_user_id
     FROM Appointment a
     INNER JOIN Patient p ON p.patient_id = a.patient_id
     INNER JOIN Doctor d ON d.doctor_id = a.doctor_id
     WHERE a.appointment_id = ?`,
    [appointmentId]
  );

  return rows[0] || null;
}

export async function updateAppointmentDetails({ appointmentId, appointmentTime, status }) {
  const result = await query(
    `UPDATE Appointment
     SET appointment_time = ?, status = ?
     WHERE appointment_id = ?`,
    [appointmentTime, status, appointmentId]
  );

  return result.affectedRows;
}

export async function updateAppointmentStatus({ appointmentId, status }) {
  const result = await query(
    `UPDATE Appointment
     SET status = ?
     WHERE appointment_id = ?`,
    [status, appointmentId]
  );

  return result.affectedRows;
}
