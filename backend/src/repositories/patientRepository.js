import { query } from "../config/db.js";

export async function findPatientByUserId(userId) {
  const rows = await query(
    `SELECT patient_id, user_id, age, gender
     FROM Patient
     WHERE user_id = ?`,
    [userId]
  );

  return rows[0] || null;
}

export async function findPatientById(patientId) {
  const rows = await query(
    `SELECT patient_id, user_id, age, gender
     FROM Patient
     WHERE patient_id = ?`,
    [patientId]
  );

  return rows[0] || null;
}

export async function findPatientMedicalRecords(userId) {
  return query(
    `SELECT a.appointment_id, a.appointment_time, a.status,
            pr.prescription_id, pr.doctor_notes, pr.dispensed,
            lt.test_id, lt.test_type, lt.result, lt.status AS lab_status
     FROM Patient p
     INNER JOIN Appointment a ON a.patient_id = p.patient_id
     LEFT JOIN Prescription pr ON pr.appointment_id = a.appointment_id
     LEFT JOIN Lab_Test lt ON lt.appointment_id = a.appointment_id
     WHERE p.user_id = ?
     ORDER BY a.appointment_time DESC`,
    [userId]
  );
}
