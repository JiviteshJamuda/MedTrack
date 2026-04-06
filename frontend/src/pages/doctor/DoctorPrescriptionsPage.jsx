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

export default function DoctorPrescriptionsPage() {
  const [appointments, setAppointments] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    appointmentId: "",
    doctorNotes: "",
    medicineIds: []
  });

  useEffect(() => {
    async function loadData() {
      try {
        const [appointmentResult, medicineResult] = await Promise.all([
          apiRequest("/api/appointments/doctor"),
          apiRequest("/api/lookups/medicines")
        ]);
        setAppointments(appointmentResult);
        setMedicines(medicineResult);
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

  function handleMedicineToggle(medicineId) {
    setForm((current) => ({
      ...current,
      medicineIds: current.medicineIds.includes(medicineId)
        ? current.medicineIds.filter((id) => id !== medicineId)
        : [...current.medicineIds, medicineId]
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus({ type: "", message: "" });

    try {
      const result = await apiRequest("/api/prescriptions", {
        method: "POST",
        body: JSON.stringify({
          appointmentId: Number(form.appointmentId),
          doctorNotes: form.doctorNotes,
          medicineIds: form.medicineIds
        })
      });
      setStatus({ type: "success", message: result.message || "Prescription created successfully." });
      setForm({
        appointmentId: "",
        doctorNotes: "",
        medicineIds: []
      });
    } catch (submitError) {
      setStatus({ type: "error", message: submitError.message || "Unable to create prescription." });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <DashboardLayout role="Doctor" title="Prescriptions">
      <form className="rounded-3xl bg-white p-6 shadow-sm" onSubmit={handleSubmit}>
        <h3 className="text-xl font-semibold text-slate-900">Create a prescription</h3>
        <div className="mt-5 space-y-4">
          {isLoading ? <EmptyState message="Loading appointments and medicines..." /> : null}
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
          <textarea
            className="min-h-28 w-full rounded-xl border border-slate-200 px-4 py-3"
            name="doctorNotes"
            placeholder="Prescription notes"
            value={form.doctorNotes}
            onChange={handleChange}
          />
          <div className="max-h-72 space-y-2 overflow-auto rounded-xl border border-slate-200 p-4">
            {medicines.length === 0 && !isLoading ? <EmptyState message="No medicines are available in inventory." /> : null}
            {medicines.map((medicine) => (
              <label key={medicine.medicine_id} className="flex items-center gap-3 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.medicineIds.includes(medicine.medicine_id)}
                  onChange={() => handleMedicineToggle(medicine.medicine_id)}
                />
                <span>
                  {medicine.medicine_name} (stock: {medicine.stock_qty})
                </span>
              </label>
            ))}
          </div>
          <Banner status={status} />
          <button
            className="w-full rounded-xl bg-brand-700 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
            type="submit"
            disabled={isSubmitting || appointments.length === 0 || medicines.length === 0}
          >
            {isSubmitting ? "Saving..." : "Create Prescription"}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}
