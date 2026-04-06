import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { apiRequest } from "../../utils/api";

function EmptyState({ message }) {
  return <p className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-500">{message}</p>;
}

function Banner({ status }) {
  if (!status.message) {
    return null;
  }

  return (
    <p
      className={`rounded-xl px-4 py-3 text-sm ${
        status.type === "error" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"
      }`}
    >
      {status.message}
    </p>
  );
}

export default function AdminDashboard() {
  const [summary, setSummary] = useState({
    counts: { total_users: 0, total_appointments: 0, total_bills: 0, low_stock_count: 0 },
    recentAppointments: [],
    lowStockMedicines: [],
    recentBills: []
  });
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [reports, setReports] = useState({
    revenueByPaymentStatus: [],
    appointmentVolumeByDepartment: [],
    appointmentVolumeByDoctor: []
  });
  const [systemHealth, setSystemHealth] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState({ type: "", message: "" });
  const [roleDrafts, setRoleDrafts] = useState({});
  const [passwordDrafts, setPasswordDrafts] = useState({});
  const [departmentDrafts, setDepartmentDrafts] = useState({});
  const [appointmentStatusDrafts, setAppointmentStatusDrafts] = useState({});
  const [newDepartmentName, setNewDepartmentName] = useState("");
  const [activeActionKey, setActiveActionKey] = useState("");

  async function loadDashboard() {
    try {
      setError("");
      const [summaryResult, usersResult, rolesResult, departmentsResult, reportsResult, healthResult] = await Promise.all([
        apiRequest("/api/dashboard/admin"),
        apiRequest("/api/admin/users"),
        apiRequest("/api/admin/roles"),
        apiRequest("/api/admin/departments"),
        apiRequest("/api/admin/reports/overview"),
        apiRequest("/api/admin/system/health")
      ]);

      setSummary(summaryResult);
      setUsers(usersResult);
      setRoles(rolesResult);
      setDepartments(departmentsResult);
      setReports(reportsResult);
      setSystemHealth(healthResult);
      setRoleDrafts(Object.fromEntries(usersResult.map((user) => [user.user_id, String(user.role_id)])));
      setDepartmentDrafts(Object.fromEntries(departmentsResult.map((department) => [department.department_id, department.department_name])));
      setAppointmentStatusDrafts(
        Object.fromEntries(summaryResult.recentAppointments.map((appointment) => [appointment.appointment_id, appointment.status]))
      );
    } catch (loadError) {
      setError(loadError.message || "Unable to load admin dashboard data.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function handleRoleUpdate(userId) {
    setActiveActionKey(`role-${userId}`);
    setStatus({ type: "", message: "" });

    try {
      const result = await apiRequest(`/api/admin/users/${userId}/role`, {
        method: "PATCH",
        body: JSON.stringify({
          roleId: Number(roleDrafts[userId])
        })
      });

      setStatus({ type: "success", message: result.message || "User role updated." });
      await loadDashboard();
    } catch (actionError) {
      setStatus({ type: "error", message: actionError.message || "Unable to update role." });
    } finally {
      setActiveActionKey("");
    }
  }

  async function handlePasswordReset(userId) {
    setActiveActionKey(`password-${userId}`);
    setStatus({ type: "", message: "" });

    try {
      const result = await apiRequest(`/api/admin/users/${userId}/reset-password`, {
        method: "POST",
        body: JSON.stringify({
          newPassword: passwordDrafts[userId] || ""
        })
      });

      setStatus({ type: "success", message: result.message || "Password reset successfully." });
      setPasswordDrafts((current) => ({ ...current, [userId]: "" }));
    } catch (actionError) {
      setStatus({ type: "error", message: actionError.message || "Unable to reset password." });
    } finally {
      setActiveActionKey("");
    }
  }

  async function handleDepartmentCreate(event) {
    event.preventDefault();
    setActiveActionKey("department-create");
    setStatus({ type: "", message: "" });

    try {
      const result = await apiRequest("/api/admin/departments", {
        method: "POST",
        body: JSON.stringify({
          departmentName: newDepartmentName.trim()
        })
      });

      setStatus({ type: "success", message: result.message || "Department created." });
      setNewDepartmentName("");
      await loadDashboard();
    } catch (actionError) {
      setStatus({ type: "error", message: actionError.message || "Unable to create department." });
    } finally {
      setActiveActionKey("");
    }
  }

  async function handleDepartmentRename(departmentId) {
    setActiveActionKey(`department-${departmentId}`);
    setStatus({ type: "", message: "" });

    try {
      const result = await apiRequest(`/api/admin/departments/${departmentId}`, {
        method: "PATCH",
        body: JSON.stringify({
          departmentName: departmentDrafts[departmentId] || ""
        })
      });

      setStatus({ type: "success", message: result.message || "Department updated." });
      await loadDashboard();
    } catch (actionError) {
      setStatus({ type: "error", message: actionError.message || "Unable to update department." });
    } finally {
      setActiveActionKey("");
    }
  }

  async function handleAppointmentStatusUpdate(appointmentId) {
    setActiveActionKey(`appointment-${appointmentId}`);
    setStatus({ type: "", message: "" });

    try {
      const result = await apiRequest(`/api/appointments/${appointmentId}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status: appointmentStatusDrafts[appointmentId]
        })
      });

      setStatus({ type: "success", message: result.message || "Appointment status updated." });
      await loadDashboard();
    } catch (actionError) {
      setStatus({ type: "error", message: actionError.message || "Unable to update appointment status." });
    } finally {
      setActiveActionKey("");
    }
  }

  const summaryCards = [
    { label: "Registered users", value: summary.counts.total_users },
    { label: "Appointments", value: summary.counts.total_appointments },
    { label: "Generated bills", value: summary.counts.total_bills },
    { label: "Low-stock medicines", value: summary.counts.low_stock_count }
  ];

  return (
    <DashboardLayout role="Admin" title="Admin Dashboard">
      <div className="space-y-6">
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => (
            <div key={card.label} className="rounded-3xl bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">{card.label}</p>
              <h3 className="mt-3 text-3xl font-semibold text-slate-900">{card.value}</h3>
            </div>
          ))}
        </section>

        <Banner status={status} />
        {error ? <Banner status={{ type: "error", message: error }} /> : null}

        <section className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
          <div className="rounded-3xl bg-white p-6 shadow-sm" id="admin-users">
            <h3 className="text-xl font-semibold text-slate-900">User and role management</h3>
            <p className="mt-1 text-sm text-slate-500">
              Change role assignments and reset locked-out user passwords from the admin workspace.
            </p>

            <div className="mt-5 space-y-4">
              {isLoading ? <EmptyState message="Loading users..." /> : null}
              {!isLoading && users.length === 0 ? <EmptyState message="No users were found in the system." /> : null}
              {!isLoading &&
                users.map((user) => (
                  <div key={user.user_id} className="rounded-2xl bg-slate-50 p-4">
                    <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                      <div>
                        <p className="font-semibold text-slate-900">{user.username}</p>
                        <p className="mt-1 text-sm text-slate-600">
                          {user.email} | Current role: {user.role_name}
                        </p>
                      </div>

                      <div className="grid gap-3 md:grid-cols-[180px_120px]">
                        <select
                          className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
                          value={roleDrafts[user.user_id] || ""}
                          onChange={(event) =>
                            setRoleDrafts((current) => ({ ...current, [user.user_id]: event.target.value }))
                          }
                        >
                          {roles.map((role) => (
                            <option key={role.role_id} value={role.role_id}>
                              {role.role_name}
                            </option>
                          ))}
                        </select>
                        <button
                          className="rounded-xl bg-brand-700 px-4 py-3 text-sm font-semibold text-white disabled:opacity-70"
                          type="button"
                          disabled={activeActionKey === `role-${user.user_id}`}
                          onClick={() => handleRoleUpdate(user.user_id)}
                        >
                          {activeActionKey === `role-${user.user_id}` ? "Saving..." : "Update Role"}
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 grid gap-3 md:grid-cols-[1fr_180px]">
                      <input
                        className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
                        placeholder="New password"
                        type="password"
                        value={passwordDrafts[user.user_id] || ""}
                        onChange={(event) =>
                          setPasswordDrafts((current) => ({ ...current, [user.user_id]: event.target.value }))
                        }
                      />
                      <button
                        className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 disabled:opacity-70"
                        type="button"
                        disabled={activeActionKey === `password-${user.user_id}` || !(passwordDrafts[user.user_id] || "").trim()}
                        onClick={() => handlePasswordReset(user.user_id)}
                      >
                        {activeActionKey === `password-${user.user_id}` ? "Resetting..." : "Reset Password"}
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <h3 className="text-xl font-semibold text-slate-900">Appointment approvals</h3>
              <div className="mt-5 space-y-3">
                {isLoading ? <EmptyState message="Loading appointment requests..." /> : null}
                {!isLoading && summary.recentAppointments.length === 0 ? (
                  <EmptyState message="No recent appointments were found in the database." />
                ) : null}
                {!isLoading &&
                  summary.recentAppointments.map((item) => (
                    <div key={item.appointment_id} className="rounded-2xl bg-slate-50 px-4 py-4">
                      <div className="flex items-center justify-between gap-4">
                        <p className="font-semibold text-slate-900">{item.patient_name}</p>
                        <span className="text-sm text-brand-700">{new Date(item.appointment_time).toLocaleString()}</span>
                      </div>
                      <p className="mt-2 text-sm text-slate-600">Doctor: {item.doctor_name}</p>
                      <div className="mt-3 grid gap-3 md:grid-cols-[1fr_auto]">
                        <select
                          className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
                          value={appointmentStatusDrafts[item.appointment_id] || item.status}
                          onChange={(event) =>
                            setAppointmentStatusDrafts((current) => ({
                              ...current,
                              [item.appointment_id]: event.target.value
                            }))
                          }
                        >
                          {["Pending Approval", "Scheduled", "Rescheduled", "Checked In", "In Consultation", "Completed", "Cancelled"].map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                        <button
                          className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 disabled:opacity-70"
                          type="button"
                          disabled={activeActionKey === `appointment-${item.appointment_id}`}
                          onClick={() => handleAppointmentStatusUpdate(item.appointment_id)}
                        >
                          {activeActionKey === `appointment-${item.appointment_id}` ? "Saving..." : "Update Status"}
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <h3 className="text-xl font-semibold text-slate-900">System health</h3>
              {isLoading ? <div className="mt-5"><EmptyState message="Loading system health..." /></div> : null}
              {!isLoading && systemHealth ? (
                <div className="mt-5 space-y-3 text-sm text-slate-600">
                  <div className="rounded-2xl bg-slate-50 px-4 py-4">
                    <p className="font-semibold text-slate-900">Status</p>
                    <p className="mt-1">{systemHealth.status}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 px-4 py-4">
                    <p className="font-semibold text-slate-900">Checked at</p>
                    <p className="mt-1">{new Date(systemHealth.checkedAt).toLocaleString()}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 px-4 py-4">
                    <p className="font-semibold text-slate-900">Monitored modules</p>
                    <p className="mt-1">{systemHealth.modules.join(", ")}</p>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm" id="admin-inventory">
              <h3 className="text-xl font-semibold text-slate-900">Inventory oversight</h3>
              <div className="mt-5 space-y-3">
                {isLoading ? <EmptyState message="Loading low-stock view..." /> : null}
                {!isLoading && summary.lowStockMedicines.length === 0 ? (
                  <EmptyState message="No low-stock medicines were found in the database." />
                ) : null}
                {!isLoading &&
                  summary.lowStockMedicines.map((medicine) => (
                    <div key={medicine.medicine_id} className="rounded-2xl bg-slate-50 px-4 py-4">
                      <p className="font-semibold text-slate-900">{medicine.medicine_name}</p>
                      <p className="mt-1 text-sm text-slate-600">
                        Stock: {medicine.stock_qty} | Price: Rs {Number(medicine.price).toFixed(2)}
                      </p>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-3xl bg-white p-6 shadow-sm" id="admin-departments">
            <h3 className="text-xl font-semibold text-slate-900">Department management</h3>
            <form className="mt-5 flex flex-col gap-3 sm:flex-row" onSubmit={handleDepartmentCreate}>
              <input
                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm"
                placeholder="New department name"
                value={newDepartmentName}
                onChange={(event) => setNewDepartmentName(event.target.value)}
                required
              />
              <button
                className="rounded-xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white disabled:opacity-70"
                type="submit"
                disabled={activeActionKey === "department-create"}
              >
                {activeActionKey === "department-create" ? "Adding..." : "Add Department"}
              </button>
            </form>

            <div className="mt-5 space-y-3">
              {isLoading ? <EmptyState message="Loading departments..." /> : null}
              {!isLoading &&
                departments.map((department) => (
                  <div key={department.department_id} className="grid gap-3 rounded-2xl bg-slate-50 p-4 md:grid-cols-[1fr_150px]">
                    <input
                      className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
                      value={departmentDrafts[department.department_id] || ""}
                      onChange={(event) =>
                        setDepartmentDrafts((current) => ({
                          ...current,
                          [department.department_id]: event.target.value
                        }))
                      }
                    />
                    <button
                      className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 disabled:opacity-70"
                      type="button"
                      disabled={activeActionKey === `department-${department.department_id}`}
                      onClick={() => handleDepartmentRename(department.department_id)}
                    >
                      {activeActionKey === `department-${department.department_id}` ? "Saving..." : "Rename"}
                    </button>
                  </div>
                ))}
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm" id="admin-reports">
            <h3 className="text-xl font-semibold text-slate-900">Financial and analytics reporting</h3>
            <div className="mt-5 grid gap-6 lg:grid-cols-3">
              <div>
                <h4 className="text-sm font-semibold uppercase tracking-[0.15em] text-slate-500">Revenue</h4>
                <div className="mt-3 space-y-3">
                  {isLoading ? <EmptyState message="Loading revenue..." /> : null}
                  {!isLoading &&
                    reports.revenueByPaymentStatus.map((item) => (
                      <div key={item.payment_status} className="rounded-2xl bg-slate-50 px-4 py-4">
                        <p className="font-semibold text-slate-900">{item.payment_status}</p>
                        <p className="mt-1 text-sm text-slate-600">
                          Bills: {item.bill_count} | Total: Rs {Number(item.total_amount).toFixed(2)}
                        </p>
                      </div>
                    ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold uppercase tracking-[0.15em] text-slate-500">By Department</h4>
                <div className="mt-3 space-y-3">
                  {isLoading ? <EmptyState message="Loading department usage..." /> : null}
                  {!isLoading &&
                    reports.appointmentVolumeByDepartment.map((item) => (
                      <div key={item.department_name} className="rounded-2xl bg-slate-50 px-4 py-4">
                        <p className="font-semibold text-slate-900">{item.department_name}</p>
                        <p className="mt-1 text-sm text-slate-600">Appointments: {item.appointment_count}</p>
                      </div>
                    ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold uppercase tracking-[0.15em] text-slate-500">By Doctor</h4>
                <div className="mt-3 space-y-3">
                  {isLoading ? <EmptyState message="Loading doctor usage..." /> : null}
                  {!isLoading &&
                    reports.appointmentVolumeByDoctor.map((item) => (
                      <div key={item.doctor_name} className="rounded-2xl bg-slate-50 px-4 py-4">
                        <p className="font-semibold text-slate-900">{item.doctor_name}</p>
                        <p className="mt-1 text-sm text-slate-600">
                          {item.specialization} | Appointments: {item.appointment_count}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
