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

export default function DoctorRecordsPage() {
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [form, setForm] = useState({
    appointmentId: "",
    diagnosis: "",
    treatment: "",
    chronicIllnesses: "",
    disabilityNotes: "",
    generalNotes: ""
  });

  useEffect(() => {
    async function loadAppointments() {
      try {
        const result = await apiRequest("/api/appointments/doctor");
        setAppointments(result);
      } finally {
        setIsLoading(false);
      }
    }

    loadAppointments();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setStatus({ type: "", message: "" });

    try {
      const result = await apiRequest(`/api/patients/records/${form.appointmentId}`, {
        method: "PUT",
        body: JSON.stringify({
          diagnosis: form.diagnosis,
          treatment: form.treatment,
          chronicIllnesses: form.chronicIllnesses,
          disabilityNotes: form.disabilityNotes,
          generalNotes: form.generalNotes
        })
      });
      setStatus({ type: "success", message: result.message || "Medical record updated." });
    } catch (submitError) {
      setStatus({ type: "error", message: submitError.message || "Unable to save medical record." });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <DashboardLayout role="Doctor" title="Medical Records">
      <form className="rounded-3xl bg-white p-6 shadow-sm" onSubmit={handleSubmit}>
        <h3 className="text-xl font-semibold text-slate-900">Update patient record</h3>
        <div className="mt-5 space-y-4">
          {isLoading ? <EmptyState message="Loading appointments..." /> : null}
          <select
            className="w-full rounded-xl border border-slate-200 px-4 py-3"
            name="appointmentId"
            value={form.appointmentId}
            onChange={handleChange}
            required
          >
            <option value="">Select appointment</option>
            {appointments.map((appointment) => (
              <option key={appointment.appointment_id} value={appointment.appointment_id}>
                #{appointment.appointment_id} - {appointment.patient_name}
              </option>
            ))}
          </select>
          <input
            className="w-full rounded-xl border border-slate-200 px-4 py-3"
            name="diagnosis"
            placeholder="Diagnosis"
            value={form.diagnosis}
            onChange={handleChange}
          />
          <textarea
            className="min-h-24 w-full rounded-xl border border-slate-200 px-4 py-3"
            name="treatment"
            placeholder="Treatment plan"
            value={form.treatment}
            onChange={handleChange}
          />
          <textarea
            className="min-h-24 w-full rounded-xl border border-slate-200 px-4 py-3"
            name="chronicIllnesses"
            placeholder="Previous chronic illnesses"
            value={form.chronicIllnesses}
            onChange={handleChange}
          />
          <textarea
            className="min-h-24 w-full rounded-xl border border-slate-200 px-4 py-3"
            name="disabilityNotes"
            placeholder="Disability notes"
            value={form.disabilityNotes}
            onChange={handleChange}
          />
          <textarea
            className="min-h-24 w-full rounded-xl border border-slate-200 px-4 py-3"
            name="generalNotes"
            placeholder="Additional notes"
            value={form.generalNotes}
            onChange={handleChange}
          />
          <Banner status={status} />
          <button
            className="w-full rounded-xl bg-brand-700 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
            type="submit"
            disabled={isSaving || appointments.length === 0}
          >
            {isSaving ? "Saving..." : "Save Medical Record"}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}
