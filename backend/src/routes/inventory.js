import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { createMedicine, listMedicines, updateMedicine } from "../repositories/inventoryRepository.js";

const router = Router();

router.get("/medicines", requireAuth, requireRole("Admin", "Receptionist"), async (req, res, next) => {
  try {
    const medicines = await listMedicines();
    return res.json(medicines);
  } catch (error) {
    return next(error);
  }
});

router.post("/medicines", requireAuth, requireRole("Admin", "Receptionist"), async (req, res, next) => {
  try {
    const { medicineName, stockQty, price } = req.body;

    if (!medicineName || stockQty === undefined || price === undefined) {
      return res.status(400).json({ message: "medicineName, stockQty, and price are required." });
    }

    if (Number(stockQty) < 0 || Number(price) < 0) {
      return res.status(400).json({ message: "stockQty and price must be greater than or equal to 0." });
    }

    const medicineId = await createMedicine({
      medicineName,
      stockQty: Number(stockQty),
      price: Number(price)
    });

    return res.status(201).json({ message: "Medicine created.", medicineId });
  } catch (error) {
    return next(error);
  }
});

router.patch("/medicines/:medicineId", requireAuth, requireRole("Admin", "Receptionist"), async (req, res, next) => {
  try {
    const { stockQty, price } = req.body;

    if (stockQty === undefined && price === undefined) {
      return res.status(400).json({ message: "stockQty or price is required." });
    }

    const nextStockQty = Number(stockQty);
    const nextPrice = Number(price);

    if (Number.isNaN(nextStockQty) || Number.isNaN(nextPrice) || nextStockQty < 0 || nextPrice < 0) {
      return res.status(400).json({ message: "stockQty and price must be greater than or equal to 0." });
    }

    const affectedRows = await updateMedicine({
      medicineId: req.params.medicineId,
      stockQty: nextStockQty,
      price: nextPrice
    });

    if (!affectedRows) {
      return res.status(404).json({ message: "Medicine not found." });
    }

    return res.json({ message: "Medicine updated." });
  } catch (error) {
    return next(error);
  }
});

export default router;
