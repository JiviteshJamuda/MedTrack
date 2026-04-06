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

export default function ReceptionistBillingPage() {
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState({ type: "", message: "" });
  const [activeAppointmentId, setActiveAppointmentId] = useState(null);

  async function loadAppointments() {
    try {
      setError("");
      const result = await apiRequest("/api/dashboard/receptionist");
      setAppointments(result.billableAppointments || []);
    } catch (loadError) {
      setError(loadError.message || "Unable to load billable appointments.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadAppointments();
  }, []);

  async function handleGenerateBill(appointmentId) {
    setActiveAppointmentId(appointmentId);
    setStatus({ type: "", message: "" });

    try {
      const result = await apiRequest(`/api/billing/appointments/${appointmentId}/generate`, {
        method: "POST"
      });
      setStatus({ type: "success", message: result.message || "Bill generated successfully." });
      await loadAppointments();
    } catch (actionError) {
      setStatus({ type: "error", message: actionError.message || "Unable to generate bill." });
    } finally {
      setActiveAppointmentId(null);
    }
  }

  return (
    <DashboardLayout role="Receptionist" title="Billing">
      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <h3 className="text-xl font-semibold text-slate-900">All billable appointments</h3>
        <div className="mt-5 space-y-3">
          <Banner status={status} />
          {error ? <EmptyState message={error} /> : null}
          {!error && isLoading ? <EmptyState message="Loading billable appointments..." /> : null}
          {!error && !isLoading && appointments.length === 0 ? (
            <EmptyState message="No billable appointments were found in the database." />
          ) : null}
          {!error &&
            !isLoading &&
            appointments.map((item) => (
              <div key={item.appointment_id} className="rounded-2xl bg-slate-50 px-4 py-4">
                <p className="font-semibold text-slate-900">{item.patient_name}</p>
                <p className="mt-1 text-sm text-slate-600">
                  Appointment #{item.appointment_id} | Doctor: {item.doctor_name}
                </p>
                <button
                  className="mt-3 rounded-xl bg-brand-700 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
                  type="button"
                  disabled={activeAppointmentId === item.appointment_id}
                  onClick={() => handleGenerateBill(item.appointment_id)}
                >
                  {activeAppointmentId === item.appointment_id ? "Generating..." : "Generate Bill"}
                </button>
              </div>
            ))}
        </div>
      </section>
    </DashboardLayout>
  );
}
