import { query } from "../config/db.js";

export async function findAdminDashboardSummary() {
  const [countsRow] = await query(
    `SELECT
        (SELECT COUNT(*) FROM User) AS total_users,
        (SELECT COUNT(*) FROM Appointment) AS total_appointments,
        (SELECT COUNT(*) FROM Billing) AS total_bills,
        (SELECT COUNT(*) FROM Medicine_Inventory WHERE stock_qty <= 10) AS low_stock_count`
  );

  const recentAppointments = await query(
    `SELECT
        a.appointment_id,
        a.appointment_time,
        a.status,
        pu.username AS patient_name,
        du.username AS doctor_name
     FROM Appointment a
     INNER JOIN Patient p ON p.patient_id = a.patient_id
     INNER JOIN User pu ON pu.user_id = p.user_id
     INNER JOIN Doctor d ON d.doctor_id = a.doctor_id
     INNER JOIN User du ON du.user_id = d.user_id
     ORDER BY a.appointment_time DESC
     LIMIT 5`
  );

  const lowStockMedicines = await query(
    `SELECT medicine_id, medicine_name, stock_qty, price
     FROM Medicine_Inventory
     WHERE stock_qty <= 10
     ORDER BY stock_qty ASC, medicine_name ASC
     LIMIT 5`
  );

  const recentBills = await query(
    `SELECT
        b.bill_id,
        b.total_amt,
        b.payment_status,
        b.created_at,
        pu.username AS patient_name
     FROM Billing b
     INNER JOIN Patient p ON p.patient_id = b.patient_id
     INNER JOIN User pu ON pu.user_id = p.user_id
     ORDER BY b.created_at DESC
     LIMIT 5`
  );

  return {
    counts: countsRow || {
      total_users: 0,
      total_appointments: 0,
      total_bills: 0,
      low_stock_count: 0
    },
    recentAppointments,
    lowStockMedicines,
    recentBills
  };
}

export async function findReceptionistDashboardSummary() {
  const [countsRow] = await query(
    `SELECT
        (SELECT COUNT(*) FROM Appointment) AS total_appointments,
        (SELECT COUNT(*) FROM Billing WHERE payment_status = 'Pending') AS pending_bills,
        (SELECT COUNT(*) FROM Prescription WHERE dispensed = FALSE) AS pending_dispensations`
  );

  const upcomingAppointments = await query(
    `SELECT
        a.appointment_id,
        a.appointment_time,
        a.status,
        pu.username AS patient_name,
        du.username AS doctor_name
     FROM Appointment a
     INNER JOIN Patient p ON p.patient_id = a.patient_id
     INNER JOIN User pu ON pu.user_id = p.user_id
     INNER JOIN Doctor d ON d.doctor_id = a.doctor_id
     INNER JOIN User du ON du.user_id = d.user_id
     ORDER BY a.appointment_time ASC
     LIMIT 8`
  );

  const pendingBills = await query(
    `SELECT
        b.bill_id,
        b.total_amt,
        b.created_at,
        pu.username AS patient_name,
        a.appointment_id
     FROM Billing b
     INNER JOIN Patient p ON p.patient_id = b.patient_id
     INNER JOIN User pu ON pu.user_id = p.user_id
     INNER JOIN Appointment a ON a.appointment_id = b.appointment_id
     WHERE b.payment_status = 'Pending'
     ORDER BY b.created_at DESC
     LIMIT 5`
  );

  const pendingPrescriptions = await query(
    `SELECT
        pr.prescription_id,
        a.appointment_id,
        pu.username AS patient_name,
        du.username AS doctor_name,
        pr.created_at
     FROM Prescription pr
     INNER JOIN Appointment a ON a.appointment_id = pr.appointment_id
     INNER JOIN Patient p ON p.patient_id = a.patient_id
     INNER JOIN User pu ON pu.user_id = p.user_id
     INNER JOIN Doctor d ON d.doctor_id = a.doctor_id
     INNER JOIN User du ON du.user_id = d.user_id
     WHERE pr.dispensed = FALSE
     ORDER BY pr.created_at DESC
     LIMIT 5`
  );

  const billableAppointments = await query(
    `SELECT
        a.appointment_id,
        a.appointment_time,
        a.status,
        pu.username AS patient_name,
        du.username AS doctor_name
     FROM Appointment a
     INNER JOIN Patient p ON p.patient_id = a.patient_id
     INNER JOIN User pu ON pu.user_id = p.user_id
     INNER JOIN Doctor d ON d.doctor_id = a.doctor_id
     INNER JOIN User du ON du.user_id = d.user_id
     LEFT JOIN Billing b ON b.appointment_id = a.appointment_id
     WHERE b.bill_id IS NULL
     ORDER BY a.appointment_time DESC
     LIMIT 5`
  );

  return {
    counts: countsRow || {
      total_appointments: 0,
      pending_bills: 0,
      pending_dispensations: 0
    },
    upcomingAppointments,
    pendingBills,
    pendingPrescriptions,
    billableAppointments
  };
}
