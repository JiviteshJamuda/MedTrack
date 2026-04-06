import { Router } from "express";
import adminRoutes from "./admin.js";
import appointmentsRoutes from "./appointments.js";
import authRoutes from "./auth.js";
import billingRoutes from "./billing.js";
import dashboardRoutes from "./dashboard.js";
import inventoryRoutes from "./inventory.js";
import labTestsRoutes from "./labTests.js";
import lookupRoutes from "./lookups.js";
import patientsRoutes from "./patients.js";
import pharmacyRoutes from "./pharmacy.js";
import prescriptionsRoutes from "./prescriptions.js";
import usersRoutes from "./users.js";

const router = Router();

router.get("/health", (req, res) => {
  res.json({ status: "ok", service: "MedTrack API" });
});

router.use("/auth", authRoutes);
router.use("/admin", adminRoutes);
router.use("/appointments", appointmentsRoutes);
router.use("/patients", patientsRoutes);
router.use("/prescriptions", prescriptionsRoutes);
router.use("/lab-tests", labTestsRoutes);
router.use("/pharmacy", pharmacyRoutes);
router.use("/inventory", inventoryRoutes);
router.use("/billing", billingRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/lookups", lookupRoutes);
router.use("/users", usersRoutes);

export default router;
