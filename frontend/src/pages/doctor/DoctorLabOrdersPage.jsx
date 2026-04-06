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

export default function DoctorLabOrdersPage() {
  const [appointments, setAppointments] = useState([]);
  const [labTechs, setLabTechs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    appointmentId: "",
    technicianId: "",
    testType: ""
  });

  useEffect(() => {
    async function loadData() {
      try {
        const [appointmentResult, techResult] = await Promise.all([
          apiRequest("/api/appointments/doctor"),
          apiRequest("/api/lookups/lab-techs")
        ]);
        setAppointments(appointmentResult);
        setLabTechs(techResult);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus({ type: "", message: "" });

    try {
      const result = await apiRequest("/api/lab-tests", {
        method: "POST",
        body: JSON.stringify({
          appointmentId: Number(form.appointmentId),
          technicianId: Number(form.technicianId),
          testType: form.testType.trim()
        })
      });
      setStatus({ type: "success", message: result.message || "Lab test ordered successfully." });
      setForm({
        appointmentId: "",
        technicianId: "",
        testType: ""
      });
    } catch (submitError) {
      setStatus({ type: "error", message: submitError.message || "Unable to order lab test." });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <DashboardLayout role="Doctor" title="Lab Orders">
      <form className="rounded-3xl bg-white p-6 shadow-sm" onSubmit={handleSubmit}>
        <h3 className="text-xl font-semibold text-slate-900">Order a lab test</h3>
        <div className="mt-5 space-y-4">
          {isLoading ? <EmptyState message="Loading appointments and technicians..." /> : null}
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
          <select
            className="w-full rounded-xl border border-slate-200 px-4 py-3"
            name="technicianId"
            value={form.technicianId}
            onChange={handleChange}
            required
          >
            <option value="">Assign technician</option>
            {labTechs.map((tech) => (
              <option key={tech.user_id} value={tech.user_id}>
                {tech.username}
              </option>
            ))}
          </select>
          <input
            className="w-full rounded-xl border border-slate-200 px-4 py-3"
            name="testType"
            placeholder="Test type"
            value={form.testType}
            onChange={handleChange}
            required
          />
          <Banner status={status} />
          <button
            className="w-full rounded-xl bg-brand-700 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
            type="submit"
            disabled={isSubmitting || appointments.length === 0 || labTechs.length === 0}
          >
            {isSubmitting ? "Ordering..." : "Order Lab Test"}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}
