import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { createLabTest, findAssignedLabTests, updateLabTestResult } from "../repositories/labRepository.js";

const router = Router();

router.get("/assigned", requireAuth, requireRole("Lab Tech"), async (req, res, next) => {
  try {
    const tests = await findAssignedLabTests(req.user.user_id);
    return res.json(tests);
  } catch (error) {
    return next(error);
  }
});

router.post("/", requireAuth, requireRole("Doctor"), async (req, res, next) => {
  try {
    const { appointmentId, technicianId, testType } = req.body;

    if (!appointmentId || !technicianId || !testType) {
      return res.status(400).json({ message: "appointmentId, technicianId, and testType are required." });
    }

    const testId = await createLabTest({ appointmentId, technicianId, testType });
    return res.status(201).json({ message: "Lab test ordered.", testId });
  } catch (error) {
    return next(error);
  }
});

router.patch("/:testId/result", requireAuth, requireRole("Lab Tech"), async (req, res, next) => {
  try {
    const { result, status } = req.body;

    if (!result || !status) {
      return res.status(400).json({ message: "result and status are required." });
    }

    const affectedRows = await updateLabTestResult({
      testId: req.params.testId,
      technicianId: req.user.user_id,
      resultText: result,
      status
    });

    if (!affectedRows) {
      return res.status(404).json({ message: "Assigned test not found." });
    }

    return res.json({ message: "Lab test updated." });
  } catch (error) {
    return next(error);
  }
});

export default router;
