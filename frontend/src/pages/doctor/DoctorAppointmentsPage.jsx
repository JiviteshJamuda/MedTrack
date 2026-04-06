import { useEffect, useMemo, useState } from "react";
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

function formatDateTime(value) {
  return new Date(value).toLocaleString();
}

export default function DoctorAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusBanner, setStatusBanner] = useState({ type: "", message: "" });
  const [statusDrafts, setStatusDrafts] = useState({});
  const [activeAppointmentId, setActiveAppointmentId] = useState(null);

  async function loadAppointments() {
    try {
      setError("");
      const result = await apiRequest("/api/appointments/doctor");
      setAppointments(result);
      setStatusDrafts(Object.fromEntries(result.map((appointment) => [appointment.appointment_id, appointment.status])));
    } catch (loadError) {
      setError(loadError.message || "Unable to load appointments.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadAppointments();
  }, []);

  const metrics = useMemo(() => {
    const total = appointments.length;
    const scheduled = appointments.filter((item) => item.status === "Scheduled").length;
    const completed = appointments.filter((item) => item.status === "Completed").length;
    return { total, scheduled, completed };
  }, [appointments]);

  async function handleAppointmentStatusUpdate(appointmentId) {
    setActiveAppointmentId(appointmentId);
    setStatusBanner({ type: "", message: "" });

    try {
      const result = await apiRequest(`/api/appointments/${appointmentId}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status: statusDrafts[appointmentId]
        })
      });
      setStatusBanner({ type: "success", message: result.message || "Appointment status updated." });
      await loadAppointments();
    } catch (actionError) {
      setStatusBanner({ type: "error", message: actionError.message || "Unable to update appointment status." });
    } finally {
      setActiveAppointmentId(null);
    }
  }

  return (
    <DashboardLayout role="Doctor" title="Appointments">
      <section className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { label: "Total appointments", value: metrics.total },
            { label: "Scheduled", value: metrics.scheduled },
            { label: "Completed", value: metrics.completed }
          ].map((card) => (
            <div key={card.label} className="rounded-3xl bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">{card.label}</p>
              <h3 className="mt-3 text-3xl font-semibold text-slate-900">{card.value}</h3>
            </div>
          ))}
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <h3 className="text-xl font-semibold text-slate-900">All assigned appointments</h3>
          <div className="mt-5 space-y-3">
            {error ? <EmptyState message={error} /> : null}
            <Banner status={statusBanner} />
            {!error && isLoading ? <EmptyState message="Loading appointments..." /> : null}
            {!error && !isLoading && appointments.length === 0 ? (
              <EmptyState message="No appointments are assigned to this doctor in the database." />
            ) : null}
            {!error &&
              !isLoading &&
              appointments.map((item) => (
                <div key={item.appointment_id} className="rounded-2xl bg-slate-50 px-4 py-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-slate-900">{item.patient_name}</p>
                      <p className="mt-1 text-sm text-slate-600">Appointment #{item.appointment_id}</p>
                    </div>
                    <span className="text-sm text-brand-700">{formatDateTime(item.appointment_time)}</span>
                  </div>
                  <div className="mt-3 grid gap-3 md:grid-cols-[1fr_auto]">
                    <select
                      className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
                      value={statusDrafts[item.appointment_id] || item.status}
                      onChange={(event) =>
                        setStatusDrafts((current) => ({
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
                      disabled={activeAppointmentId === item.appointment_id}
                      onClick={() => handleAppointmentStatusUpdate(item.appointment_id)}
                    >
                      {activeAppointmentId === item.appointment_id ? "Saving..." : "Update Status"}
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </section>
    </DashboardLayout>
  );
}
