import bcrypt from "bcryptjs";
import { Router } from "express";
import { createDoctorProfile, createPatientProfile, createUser, findUserByEmail } from "../repositories/authRepository.js";
import { signToken } from "../utils/jwt.js";

const router = Router();

router.post("/register", async (req, res, next) => {
  try {
    const { username, email, password, roleId, age, gender, specialization, departmentId, adminKey } = req.body;

    if (!username || !email || !password || !roleId) {
      return res.status(400).json({ message: "username, email, password, and roleId are required." });
    }

    if (typeof age === "number" && age < 0) {
      return res.status(400).json({ message: "Age must be greater than or equal to 0." });
    }

    if (Number(roleId) === 1 && adminKey !== "admin123abc") {
      return res.status(403).json({ message: "Invalid admin key." });
    }

    const existingUser = await findUserByEmail(email);

    if (existingUser) {
      return res.status(409).json({ message: "Email is already registered." });
    }

    const pwdHash = await bcrypt.hash(password, 10);
    const userId = await createUser({ username, email, pwdHash, roleId });

    if (Number(roleId) === 3) {
      await createPatientProfile({ userId, age: age ?? 0, gender: gender || "Unspecified" });
    }

    if (Number(roleId) === 2) {
      await createDoctorProfile({
        userId,
        specialization: specialization || "General Medicine",
        departmentId: departmentId || 1
      });
    }

    return res.status(201).json({ message: "Registration successful.", userId });
  } catch (error) {
    return next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "email and password are required." });
    }

    const user = await findUserByEmail(email);

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const isPasswordValid = await bcrypt.compare(password, user.pwd_hash);

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const token = signToken({
      user_id: user.user_id,
      role_id: user.role_id,
      role_name: user.role_name,
      email: user.email
    });

    return res.json({
      token,
      user: {
        user_id: user.user_id,
        username: user.username,
        email: user.email,
        role_id: user.role_id,
        role_name: user.role_name
      },
      redirectTo: `/${user.role_name.toLowerCase().replace(/\s+/g, "-")}`
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
