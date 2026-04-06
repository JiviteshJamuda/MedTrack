import { query } from "../config/db.js";

export async function listDoctors() {
  return query(
    `SELECT d.doctor_id, d.user_id, u.username, u.email, d.specialization, d.department_id
     FROM Doctor d
     INNER JOIN User u ON u.user_id = d.user_id
     ORDER BY u.username ASC`
  );
}

export async function listPatients() {
  return query(
    `SELECT p.patient_id, p.user_id, u.username, u.email, p.age, p.gender
     FROM Patient p
     INNER JOIN User u ON u.user_id = p.user_id
     ORDER BY u.username ASC`
  );
}

export async function listLabTechs() {
  return query(
    `SELECT u.user_id, u.username, u.email
     FROM User u
     INNER JOIN Role r ON r.role_id = u.role_id
     WHERE r.role_name = 'Lab Tech'
     ORDER BY u.username ASC`
  );
}
