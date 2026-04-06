import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { findUserByEmail } from "../repositories/authRepository.js";
import { findCurrentUserProfile, updateCurrentUserProfile } from "../repositories/userRepository.js";

const router = Router();

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await findCurrentUserProfile(req.user.user_id);

    if (!user) {
      return res.status(404).json({ message: "User profile not found." });
    }

    return res.json({
      user: {
        user_id: user.user_id,
        username: user.username,
        email: user.email,
        role_id: user.role_id,
        role_name: user.role_name,
        age: user.age,
        gender: user.gender,
        specialization: user.specialization,
        department_id: user.department_id
      }
    });
  } catch (error) {
    return next(error);
  }
});

router.put("/me", requireAuth, async (req, res, next) => {
  try {
    const existingUser = await findCurrentUserProfile(req.user.user_id);

    if (!existingUser) {
      return res.status(404).json({ message: "User profile not found." });
    }

    const username = String(req.body.username || "").trim();
    const email = String(req.body.email || "").trim();

    if (!username || !email) {
      return res.status(400).json({ message: "username and email are required." });
    }

    const userWithEmail = await findUserByEmail(email);

    if (userWithEmail && userWithEmail.user_id !== req.user.user_id) {
      return res.status(409).json({ message: "Email is already registered." });
    }

    const profile = {
      username,
      email,
      roleId: existingUser.role_id,
      age: existingUser.age ?? 0,
      gender: existingUser.gender || "Unspecified",
      specialization: existingUser.specialization || "General Medicine",
      departmentId: existingUser.department_id || 1
    };

    if (existingUser.role_id === 3) {
      const age = req.body.age === undefined || req.body.age === "" ? 0 : Number(req.body.age);

      if (Number.isNaN(age) || age < 0) {
        return res.status(400).json({ message: "Age must be greater than or equal to 0." });
      }

      profile.age = age;
      profile.gender = String(req.body.gender || "").trim() || "Unspecified";
    }

    if (existingUser.role_id === 2) {
      const departmentId =
        req.body.departmentId === undefined || req.body.departmentId === ""
          ? 1
          : Number(req.body.departmentId);

      if (Number.isNaN(departmentId) || departmentId < 1) {
        return res.status(400).json({ message: "Department ID must be greater than or equal to 1." });
      }

      profile.specialization = String(req.body.specialization || "").trim() || "General Medicine";
      profile.departmentId = departmentId;
    }

    const updatedUser = await updateCurrentUserProfile(req.user.user_id, profile);

    return res.json({
      message: "Profile updated successfully.",
      user: {
        user_id: updatedUser.user_id,
        username: updatedUser.username,
        email: updatedUser.email,
        role_id: updatedUser.role_id,
        role_name: updatedUser.role_name,
        age: updatedUser.age,
        gender: updatedUser.gender,
        specialization: updatedUser.specialization,
        department_id: updatedUser.department_id
      }
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
