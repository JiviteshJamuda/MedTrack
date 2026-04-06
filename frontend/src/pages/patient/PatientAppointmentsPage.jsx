import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { apiRequest } from "../../utils/api";

function EmptyState({ message }) {
  return <p className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-500">{message}</p>;
}

function StatusBanner({ status }) {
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

export default function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState({ type: "", message: "" });
  const [activeAppointmentId, setActiveAppointmentId] = useState(null);

  async function loadAppointments() {
    try {
      setError("");
      const result = await apiRequest("/api/appointments/patient");
      setAppointments(result);
    } catch (loadError) {
      setError(loadError.message || "Unable to load appointments.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadAppointments();
  }, []);

  async function handleCancel(appointmentId) {
    setActiveAppointmentId(appointmentId);
    setStatus({ type: "", message: "" });

    try {
      const result = await apiRequest(`/api/appointments/${appointmentId}/cancel`, {
        method: "PATCH"
      });
      setStatus({ type: "success", message: result.message || "Appointment cancelled." });
      await loadAppointments();
    } catch (actionError) {
      setStatus({ type: "error", message: actionError.message || "Unable to cancel appointment." });
    } finally {
      setActiveAppointmentId(null);
    }
  }

  return (
    <DashboardLayout role="Patient" title="All Appointments">
      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <h3 className="text-xl font-semibold text-slate-900">Your complete appointment history</h3>
        <div className="mt-5 space-y-3">
          {error ? <EmptyState message={error} /> : null}
          <StatusBanner status={status} />
          {!error && isLoading ? <EmptyState message="Loading appointments..." /> : null}
          {!error && !isLoading && appointments.length === 0 ? (
            <EmptyState message="No appointments or bookings were found for this patient in the database." />
          ) : null}
          {!error &&
            !isLoading &&
            appointments.map((item) => (
              <div key={item.appointment_id} className="rounded-2xl bg-slate-50 px-4 py-4">
                <div className="flex items-center justify-between gap-4">
                  <p className="font-semibold text-slate-900">{item.doctor_name}</p>
                  <span className="text-sm text-brand-700">{formatDateTime(item.appointment_time)}</span>
                </div>
                <p className="mt-2 text-sm text-slate-600">
                  {item.specialization} | Status: {item.status}
                </p>
                <button
                  className="mt-4 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-70"
                  type="button"
                  disabled={activeAppointmentId === item.appointment_id || item.status === "Cancelled"}
                  onClick={() => handleCancel(item.appointment_id)}
                >
                  {activeAppointmentId === item.appointment_id ? "Cancelling..." : "Cancel"}
                </button>
              </div>
            ))}
        </div>
      </section>
    </DashboardLayout>
  );
}
