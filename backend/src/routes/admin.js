import bcrypt from "bcryptjs";
import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  createDepartment,
  getAppointmentVolumeByDepartment,
  getAppointmentVolumeByDoctor,
  getRevenueByPaymentStatus,
  listAdminUsers,
  listDepartments,
  listRoles,
  updateDepartmentName,
  updateUserPasswordHash,
  updateUserRole
} from "../repositories/adminRepository.js";

const router = Router();

router.use(requireAuth, requireRole("Admin"));

router.get("/users", async (req, res, next) => {
  try {
    const users = await listAdminUsers();
    return res.json(users);
  } catch (error) {
    return next(error);
  }
});

router.get("/roles", async (req, res, next) => {
  try {
    const roles = await listRoles();
    return res.json(roles);
  } catch (error) {
    return next(error);
  }
});

router.patch("/users/:userId/role", async (req, res, next) => {
  try {
    const roleId = Number(req.body.roleId);

    if (!roleId) {
      return res.status(400).json({ message: "roleId is required." });
    }

    const affectedRows = await updateUserRole(req.params.userId, roleId);

    if (!affectedRows) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.json({ message: "User role updated." });
  } catch (error) {
    return next(error);
  }
});

router.post("/users/:userId/reset-password", async (req, res, next) => {
  try {
    const newPassword = String(req.body.newPassword || "");

    if (!newPassword) {
      return res.status(400).json({ message: "newPassword is required." });
    }

    const pwdHash = await bcrypt.hash(newPassword, 10);
    const affectedRows = await updateUserPasswordHash(req.params.userId, pwdHash);

    if (!affectedRows) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.json({ message: "Password reset successfully." });
  } catch (error) {
    return next(error);
  }
});

router.get("/departments", async (req, res, next) => {
  try {
    const departments = await listDepartments();
    return res.json(departments);
  } catch (error) {
    return next(error);
  }
});

router.post("/departments", async (req, res, next) => {
  try {
    const departmentName = String(req.body.departmentName || "").trim();

    if (!departmentName) {
      return res.status(400).json({ message: "departmentName is required." });
    }

    const departmentId = await createDepartment(departmentName);
    return res.status(201).json({ message: "Department created.", departmentId });
  } catch (error) {
    return next(error);
  }
});

router.patch("/departments/:departmentId", async (req, res, next) => {
  try {
    const departmentName = String(req.body.departmentName || "").trim();

    if (!departmentName) {
      return res.status(400).json({ message: "departmentName is required." });
    }

    const affectedRows = await updateDepartmentName(req.params.departmentId, departmentName);

    if (!affectedRows) {
      return res.status(404).json({ message: "Department not found." });
    }

    return res.json({ message: "Department updated." });
  } catch (error) {
    return next(error);
  }
});

router.get("/reports/overview", async (req, res, next) => {
  try {
    const [revenueByPaymentStatus, appointmentVolumeByDepartment, appointmentVolumeByDoctor] = await Promise.all([
      getRevenueByPaymentStatus(),
      getAppointmentVolumeByDepartment(),
      getAppointmentVolumeByDoctor()
    ]);

    return res.json({
      revenueByPaymentStatus,
      appointmentVolumeByDepartment,
      appointmentVolumeByDoctor
    });
  } catch (error) {
    return next(error);
  }
});

router.get("/system/health", async (req, res, next) => {
  try {
    return res.json({
      status: "ok",
      checkedAt: new Date().toISOString(),
      modules: ["Auth", "Appointments", "Billing", "Inventory", "Lab Tests", "Users"]
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
