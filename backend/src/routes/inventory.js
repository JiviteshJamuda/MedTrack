import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { createMedicine, listMedicines } from "../repositories/inventoryRepository.js";

const router = Router();

router.get("/medicines", requireAuth, async (req, res, next) => {
  try {
    const medicines = await listMedicines();
    return res.json(medicines);
  } catch (error) {
    return next(error);
  }
});

router.post("/medicines", requireAuth, requireRole("Admin"), async (req, res, next) => {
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

export default router;
