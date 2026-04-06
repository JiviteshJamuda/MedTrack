import { query, withTransaction } from "../config/db.js";

export async function findCurrentUserProfile(userId) {
  const rows = await query(
    `SELECT
        u.user_id,
        u.username,
        u.email,
        u.role_id,
        r.role_name,
        p.age,
        p.gender,
        d.specialization,
        d.department_id
     FROM User u
     INNER JOIN Role r ON r.role_id = u.role_id
     LEFT JOIN Patient p ON p.user_id = u.user_id
     LEFT JOIN Doctor d ON d.user_id = u.user_id
     WHERE u.user_id = ?`,
    [userId]
  );

  return rows[0] || null;
}

export async function updateCurrentUserProfile(userId, profile) {
  return withTransaction(async (connection) => {
    await connection.execute(
      `UPDATE User
       SET username = ?, email = ?
       WHERE user_id = ?`,
      [profile.username, profile.email, userId]
    );

    if (profile.roleId === 3) {
      await connection.execute(
        `UPDATE Patient
         SET age = ?, gender = ?
         WHERE user_id = ?`,
        [profile.age, profile.gender, userId]
      );
    }

    if (profile.roleId === 2) {
      await connection.execute(
        `UPDATE Doctor
         SET specialization = ?, department_id = ?
         WHERE user_id = ?`,
        [profile.specialization, profile.departmentId, userId]
      );
    }

    const [rows] = await connection.execute(
      `SELECT
          u.user_id,
          u.username,
          u.email,
          u.role_id,
          r.role_name,
          p.age,
          p.gender,
          d.specialization,
          d.department_id
       FROM User u
       INNER JOIN Role r ON r.role_id = u.role_id
       LEFT JOIN Patient p ON p.user_id = u.user_id
       LEFT JOIN Doctor d ON d.user_id = u.user_id
       WHERE u.user_id = ?`,
      [userId]
    );

    return rows[0] || null;
  });
}
