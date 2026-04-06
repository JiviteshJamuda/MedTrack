import { query } from "../config/db.js";

export async function createBillingEntry({ patientId, appointmentId, totalAmt }) {
  const result = await query(
    `INSERT INTO Billing (patient_id, appointment_id, total_amt, payment_status)
     VALUES (?, ?, ?, 'Pending')`,
    [patientId, appointmentId, totalAmt]
  );

  return result.insertId;
}

export async function findBillsByPatientUserId(userId) {
  return query(
    `SELECT b.bill_id, b.total_amt, b.payment_status, b.created_at, a.appointment_time
     FROM Billing b
     INNER JOIN Patient p ON p.patient_id = b.patient_id
     INNER JOIN Appointment a ON a.appointment_id = b.appointment_id
     WHERE p.user_id = ?
     ORDER BY b.created_at DESC`,
    [userId]
  );
}

export async function findPatientAndMedicineTotalByAppointment(appointmentId) {
  const rows = await query(
    `SELECT a.patient_id,
            COALESCE(SUM(mi.price), 0) AS medicine_total
     FROM Appointment a
     LEFT JOIN Prescription pr ON pr.appointment_id = a.appointment_id
     LEFT JOIN Prescription_Item pi ON pi.prescription_id = pr.prescription_id
     LEFT JOIN Medicine_Inventory mi ON mi.medicine_id = pi.medicine_id
     WHERE a.appointment_id = ?
     GROUP BY a.patient_id`,
    [appointmentId]
  );

  return rows[0] || null;
}
