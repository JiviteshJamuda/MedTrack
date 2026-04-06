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
    const { result, reportUrl, status } = req.body;

    if (!result || !reportUrl || !status) {
      return res.status(400).json({ message: "result, reportUrl, and status are required." });
    }

    try {
      new URL(reportUrl);
    } catch (error) {
      return res.status(400).json({ message: "reportUrl must be a valid URL." });
    }

    const affectedRows = await updateLabTestResult({
      testId: req.params.testId,
      technicianId: req.user.user_id,
      resultText: `${String(result).trim()}\n\nReport URL: ${String(reportUrl).trim()}`,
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
