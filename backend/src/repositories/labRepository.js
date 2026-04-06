import { query } from "../config/db.js";

export async function createLabTest({ appointmentId, technicianId, testType }) {
  const result = await query(
    `INSERT INTO Lab_Test (appointment_id, technician_id, test_type, result, status)
     VALUES (?, ?, ?, NULL, 'Pending')`,
    [appointmentId, technicianId, testType]
  );

  return result.insertId;
}

export async function updateLabTestResult({ testId, technicianId, resultText, status }) {
  const result = await query(
    `UPDATE Lab_Test
     SET result = ?, status = ?
     WHERE test_id = ? AND technician_id = ?`,
    [resultText, status, testId, technicianId]
  );

  return result.affectedRows;
}

export async function findAssignedLabTests(technicianId) {
  return query(
    `SELECT test_id, appointment_id, test_type, result, status
     FROM Lab_Test
     WHERE technician_id = ?
     ORDER BY test_id DESC`,
    [technicianId]
  );
}
