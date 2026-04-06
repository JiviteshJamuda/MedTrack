import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { listDepartments } from "../repositories/adminRepository.js";
import { listDoctors, listLabTechs, listPatients } from "../repositories/lookupRepository.js";
import { listMedicines } from "../repositories/inventoryRepository.js";

const router = Router();

router.get("/departments", async (req, res, next) => {
  try {
    const departments = await listDepartments();
    return res.json(departments);
  } catch (error) {
    return next(error);
  }
});

router.get("/doctors", requireAuth, async (req, res, next) => {
  try {
    const doctors = await listDoctors();
    return res.json(doctors);
  } catch (error) {
    return next(error);
  }
});

router.get("/patients", requireAuth, async (req, res, next) => {
  try {
    const patients = await listPatients();
    return res.json(patients);
  } catch (error) {
    return next(error);
  }
});

router.get("/lab-techs", requireAuth, async (req, res, next) => {
  try {
    const technicians = await listLabTechs();
    return res.json(technicians);
  } catch (error) {
    return next(error);
  }
});

router.get("/medicines", requireAuth, async (req, res, next) => {
  try {
    const medicines = await listMedicines();
    return res.json(medicines);
  } catch (error) {
    return next(error);
  }
});

export default router;
