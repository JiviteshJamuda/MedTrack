import { withTransaction } from "../config/db.js";
import { findPrescriptionItems, markPrescriptionDispensed } from "../repositories/prescriptionRepository.js";

export async function dispensePrescription(prescriptionId) {
  const items = await findPrescriptionItems(prescriptionId);

  if (!items.length) {
    const error = new Error("Prescription items not found.");
    error.statusCode = 404;
    throw error;
  }

  const outOfStock = items.find((item) => item.stock_qty <= 0);

  if (outOfStock) {
    const error = new Error(`Medicine out of stock: ${outOfStock.medicine_name}`);
    error.statusCode = 409;
    throw error;
  }

  await withTransaction(async (connection) => {
    for (const item of items) {
      await connection.execute(
        `UPDATE Medicine_Inventory
         SET stock_qty = stock_qty - 1
         WHERE medicine_id = ? AND stock_qty > 0`,
        [item.medicine_id]
      );
    }

    await markPrescriptionDispensed(connection, prescriptionId);
  });

  return {
    prescriptionId,
    dispensedItems: items.length
  };
}
