import { query } from "../config/db.js";

export async function listAdminUsers() {
  return query(
    `SELECT
        u.user_id,
        u.username,
        u.email,
        u.role_id,
        r.role_name,
        u.created_at,
        d.specialization,
        d.department_id,
        p.age,
        p.gender
     FROM User u
     INNER JOIN Role r ON r.role_id = u.role_id
     LEFT JOIN Doctor d ON d.user_id = u.user_id
     LEFT JOIN Patient p ON p.user_id = u.user_id
     ORDER BY u.created_at DESC`
  );
}

export async function listRoles() {
  return query(
    `SELECT role_id, role_name
     FROM Role
     ORDER BY role_id ASC`
  );
}

export async function updateUserRole(userId, roleId) {
  const result = await query(
    `UPDATE User
     SET role_id = ?
     WHERE user_id = ?`,
    [roleId, userId]
  );

  return result.affectedRows;
}

export async function updateUserPasswordHash(userId, pwdHash) {
  const result = await query(
    `UPDATE User
     SET pwd_hash = ?
     WHERE user_id = ?`,
    [pwdHash, userId]
  );

  return result.affectedRows;
}

export async function listDepartments() {
  return query(
    `SELECT department_id, department_name
     FROM Department
     ORDER BY department_name ASC`
  );
}

export async function createDepartment(departmentName) {
  const result = await query(
    `INSERT INTO Department (department_name)
     VALUES (?)`,
    [departmentName]
  );

  return result.insertId;
}

export async function updateDepartmentName(departmentId, departmentName) {
  const result = await query(
    `UPDATE Department
     SET department_name = ?
     WHERE department_id = ?`,
    [departmentName, departmentId]
  );

  return result.affectedRows;
}

export async function getRevenueByPaymentStatus() {
  return query(
    `SELECT payment_status, COUNT(*) AS bill_count, COALESCE(SUM(total_amt), 0) AS total_amount
     FROM Billing
     GROUP BY payment_status
     ORDER BY payment_status ASC`
  );
}

export async function getAppointmentVolumeByDepartment() {
  return query(
    `SELECT
        dep.department_name,
        COUNT(a.appointment_id) AS appointment_count
     FROM Department dep
     LEFT JOIN Doctor d ON d.department_id = dep.department_id
     LEFT JOIN Appointment a ON a.doctor_id = d.doctor_id
     GROUP BY dep.department_id, dep.department_name
     ORDER BY appointment_count DESC, dep.department_name ASC`
  );
}

export async function getAppointmentVolumeByDoctor() {
  return query(
    `SELECT
        u.username AS doctor_name,
        d.specialization,
        COUNT(a.appointment_id) AS appointment_count
     FROM Doctor d
     INNER JOIN User u ON u.user_id = d.user_id
     LEFT JOIN Appointment a ON a.doctor_id = d.doctor_id
     GROUP BY d.doctor_id, u.username, d.specialization
     ORDER BY appointment_count DESC, u.username ASC`
  );
}
