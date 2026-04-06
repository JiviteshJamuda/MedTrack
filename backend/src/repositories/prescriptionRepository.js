import { query, withTransaction } from "../config/db.js";

export async function createPrescription({ appointmentId, doctorNotes, medicineIds = [] }) {
  return withTransaction(async (connection) => {
    const [prescriptionResult] = await connection.execute(
      `INSERT INTO Prescription (appointment_id, doctor_notes, dispensed)
       VALUES (?, ?, FALSE)`,
      [appointmentId, doctorNotes]
    );

    const prescriptionId = prescriptionResult.insertId;

    for (const medicineId of medicineIds) {
      await connection.execute(
        `INSERT INTO Prescription_Item (prescription_id, medicine_id)
         VALUES (?, ?)`,
        [prescriptionId, medicineId]
      );
    }

    return prescriptionId;
  });
}

export async function findPrescriptionItems(prescriptionId) {
  return query(
    `SELECT pi.item_id, pi.medicine_id, mi.medicine_name, mi.stock_qty, mi.price
     FROM Prescription_Item pi
     INNER JOIN Medicine_Inventory mi ON mi.medicine_id = pi.medicine_id
     WHERE pi.prescription_id = ?`,
    [prescriptionId]
  );
}

export async function markPrescriptionDispensed(connection, prescriptionId) {
  await connection.execute(
    `UPDATE Prescription
     SET dispensed = TRUE
     WHERE prescription_id = ?`,
    [prescriptionId]
  );
}
