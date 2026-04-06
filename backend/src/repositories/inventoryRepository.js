import { query } from "../config/db.js";

export async function listMedicines() {
  return query(
    `SELECT medicine_id, medicine_name, stock_qty, price
     FROM Medicine_Inventory
     ORDER BY medicine_name ASC`
  );
}

export async function createMedicine({ medicineName, stockQty, price }) {
  const result = await query(
    `INSERT INTO Medicine_Inventory (medicine_name, stock_qty, price)
     VALUES (?, ?, ?)`,
    [medicineName, stockQty, price]
  );

  return result.insertId;
}

export async function updateMedicine({ medicineId, stockQty, price }) {
  const result = await query(
    `UPDATE Medicine_Inventory
     SET stock_qty = ?, price = ?
     WHERE medicine_id = ?`,
    [stockQty, price, medicineId]
  );

  return result.affectedRows;
}
