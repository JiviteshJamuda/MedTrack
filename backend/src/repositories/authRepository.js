import { query } from "../config/db.js";

export async function findUserByEmail(email) {
  const rows = await query(
    `SELECT u.user_id, u.username, u.email, u.pwd_hash, u.role_id, r.role_name
     FROM User u
     INNER JOIN Role r ON r.role_id = u.role_id
     WHERE u.email = ?`,
    [email]
  );

  return rows[0] || null;
}

export async function createUser({ username, email, pwdHash, roleId }) {
  const result = await query(
    `INSERT INTO User (username, email, pwd_hash, role_id)
     VALUES (?, ?, ?, ?)`,
    [username, email, pwdHash, roleId]
  );

  return result.insertId;
}

export async function createPatientProfile({ userId, age, gender }) {
  const result = await query(
    `INSERT INTO Patient (user_id, age, gender)
     VALUES (?, ?, ?)`,
    [userId, age, gender]
  );

  return result.insertId;
}

export async function createDoctorProfile({ userId, specialization, departmentId }) {
  const result = await query(
    `INSERT INTO Doctor (user_id, specialization, department_id)
     VALUES (?, ?, ?)`,
    [userId, specialization, departmentId]
  );

  return result.insertId;
}
