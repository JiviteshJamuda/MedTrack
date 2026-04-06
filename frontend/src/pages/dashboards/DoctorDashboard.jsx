import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import { apiRequest } from "../../utils/api";

const PREVIEW_LIMIT = 4;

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

export default function DoctorDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [labTechs, setLabTechs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [prescriptionStatus, setPrescriptionStatus] = useState({ type: "", message: "" });
  const [labStatus, setLabStatus] = useState({ type: "", message: "" });
  const [recordStatus, setRecordStatus] = useState({ type: "", message: "" });
  const [appointmentStatusBanner, setAppointmentStatusBanner] = useState({ type: "", message: "" });
  const [isSubmittingPrescription, setIsSubmittingPrescription] = useState(false);
  const [isSubmittingLab, setIsSubmittingLab] = useState(false);
  const [isSavingRecord, setIsSavingRecord] = useState(false);
  const [activeAppointmentId, setActiveAppointmentId] = useState(null);
  const [prescriptionForm, setPrescriptionForm] = useState({
    appointmentId: "",
    doctorNotes: "",
    medicineIds: []
  });
  const [labForm, setLabForm] = useState({
    appointmentId: "",
    technicianId: "",
    testType: ""
  });
  const [recordForm, setRecordForm] = useState({
    appointmentId: "",
    diagnosis: "",
    treatment: "",
    chronicIllnesses: "",
    disabilityNotes: "",
    generalNotes: ""
  });
  const [statusDrafts, setStatusDrafts] = useState({});

  async function loadDashboard() {
    try {
      setError("");
      const [appointmentResult, medicineResult, techResult] = await Promise.all([
        apiRequest("/api/appointments/doctor"),
        apiRequest("/api/lookups/medicines"),
        apiRequest("/api/lookups/lab-techs")
      ]);

      setAppointments(appointmentResult);
      setMedicines(medicineResult);
      setLabTechs(techResult);
      setStatusDrafts(Object.fromEntries(appointmentResult.map((appointment) => [appointment.appointment_id, appointment.status])));
    } catch (loadError) {
      setError(loadError.message || "Unable to load appointments.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const metrics = useMemo(() => {
    const total = appointments.length;
    const scheduled = appointments.filter((item) => item.status === "Scheduled").length;
    const completed = appointments.filter((item) => item.status === "Completed").length;

    return { total, scheduled, completed };
  }, [appointments]);

  function handlePrescriptionChange(event) {
    const { name, value } = event.target;
    setPrescriptionForm((current) => ({ ...current, [name]: value }));
  }

  function handleMedicineToggle(medicineId) {
    setPrescriptionForm((current) => ({
      ...current,
      medicineIds: current.medicineIds.includes(medicineId)
        ? current.medicineIds.filter((id) => id !== medicineId)
        : [...current.medicineIds, medicineId]
    }));
  }

  function handleLabChange(event) {
    const { name, value } = event.target;
    setLabForm((current) => ({ ...current, [name]: value }));
  }

  function handleRecordChange(event) {
    const { name, value } = event.target;
    setRecordForm((current) => ({ ...current, [name]: value }));
  }

  async function handlePrescriptionSubmit(event) {
    event.preventDefault();
    setIsSubmittingPrescription(true);
    setPrescriptionStatus({ type: "", message: "" });

    try {
      const result = await apiRequest("/api/prescriptions", {
        method: "POST",
        body: JSON.stringify({
          appointmentId: Number(prescriptionForm.appointmentId),
          doctorNotes: prescriptionForm.doctorNotes,
          medicineIds: prescriptionForm.medicineIds
        })
      });

      setPrescriptionStatus({
        type: "success",
        message: result.message || "Prescription created successfully."
      });
      setPrescriptionForm({
        appointmentId: "",
        doctorNotes: "",
        medicineIds: []
      });
    } catch (submitError) {
      setPrescriptionStatus({
        type: "error",
        message: submitError.message || "Unable to create prescription."
      });
    } finally {
      setIsSubmittingPrescription(false);
    }
  }

  async function handleLabSubmit(event) {
    event.preventDefault();
    setIsSubmittingLab(true);
    setLabStatus({ type: "", message: "" });

    try {
      const result = await apiRequest("/api/lab-tests", {
        method: "POST",
        body: JSON.stringify({
          appointmentId: Number(labForm.appointmentId),
          technicianId: Number(labForm.technicianId),
          testType: labForm.testType.trim()
        })
      });

      setLabStatus({ type: "success", message: result.message || "Lab test ordered successfully." });
      setLabForm({
        appointmentId: "",
        technicianId: "",
        testType: ""
      });
    } catch (submitError) {
      setLabStatus({ type: "error", message: submitError.message || "Unable to order lab test." });
    } finally {
      setIsSubmittingLab(false);
    }
  }

  async function handleRecordSubmit(event) {
    event.preventDefault();
    setIsSavingRecord(true);
    setRecordStatus({ type: "", message: "" });

    try {
      const result = await apiRequest(`/api/patients/records/${recordForm.appointmentId}`, {
        method: "PUT",
        body: JSON.stringify({
          diagnosis: recordForm.diagnosis,
          treatment: recordForm.treatment,
          chronicIllnesses: recordForm.chronicIllnesses,
          disabilityNotes: recordForm.disabilityNotes,
          generalNotes: recordForm.generalNotes
        })
      });

      setRecordStatus({ type: "success", message: result.message || "Medical record updated." });
    } catch (submitError) {
      setRecordStatus({ type: "error", message: submitError.message || "Unable to save medical record." });
    } finally {
      setIsSavingRecord(false);
    }
  }

  async function handleAppointmentStatusUpdate(appointmentId) {
    setActiveAppointmentId(appointmentId);
    setAppointmentStatusBanner({ type: "", message: "" });

    try {
      const result = await apiRequest(`/api/appointments/${appointmentId}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status: statusDrafts[appointmentId]
        })
      });

      setAppointmentStatusBanner({
        type: "success",
        message: result.message || "Appointment status updated."
      });
      await loadDashboard();
    } catch (actionError) {
      setAppointmentStatusBanner({
        type: "error",
        message: actionError.message || "Unable to update appointment status."
      });
    } finally {
      setActiveAppointmentId(null);
    }
  }

  return (
    <DashboardLayout role="Doctor" title="Doctor Dashboard">
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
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

          <div className="rounded-3xl bg-white p-6 shadow-sm" id="doctor-appointments">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-xl font-semibold text-slate-900">Recent appointments</h3>
              <Link className="text-sm font-semibold text-brand-700" to="/doctor/appointments">
                View all
              </Link>
            </div>
            <div className="mt-5 space-y-3">
              {error ? <EmptyState message={error} /> : null}
              <Banner status={appointmentStatusBanner} />
              {!error && isLoading ? <EmptyState message="Loading appointments..." /> : null}
              {!error && !isLoading && appointments.length === 0 ? (
                <EmptyState message="No appointments are assigned to this doctor in the database." />
              ) : null}
              {!error &&
                !isLoading &&
                appointments.slice(0, PREVIEW_LIMIT).map((item) => (
                  <div key={item.appointment_id} className="rounded-2xl bg-slate-50 px-4 py-4">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-semibold text-slate-900">{item.patient_name}</p>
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

        <section className="space-y-6">
          <form className="rounded-3xl bg-white p-6 shadow-sm" id="doctor-prescriptions" onSubmit={handlePrescriptionSubmit}>
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-xl font-semibold text-slate-900">Create prescription</h3>
              <Link className="text-sm font-semibold text-brand-700" to="/doctor/prescriptions">
                Open page
              </Link>
            </div>
            <div className="mt-5 space-y-4">
              <select
                className="w-full rounded-xl border border-slate-200 px-4 py-3"
                name="appointmentId"
                value={prescriptionForm.appointmentId}
                onChange={handlePrescriptionChange}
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
                value={prescriptionForm.doctorNotes}
                onChange={handlePrescriptionChange}
              />
              <div className="max-h-48 space-y-2 overflow-auto rounded-xl border border-slate-200 p-4">
                {medicines.length === 0 ? (
                  <EmptyState message="No medicines are available in inventory." />
                ) : (
                  medicines.map((medicine) => (
                    <label key={medicine.medicine_id} className="flex items-center gap-3 text-sm text-slate-700">
                      <input
                        type="checkbox"
                        checked={prescriptionForm.medicineIds.includes(medicine.medicine_id)}
                        onChange={() => handleMedicineToggle(medicine.medicine_id)}
                      />
                      <span>
                        {medicine.medicine_name} (stock: {medicine.stock_qty})
                      </span>
                    </label>
                  ))
                )}
              </div>
              <Banner status={prescriptionStatus} />
              <button
                className="w-full rounded-xl bg-brand-700 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
                type="submit"
                disabled={isSubmittingPrescription || appointments.length === 0 || medicines.length === 0}
              >
                {isSubmittingPrescription ? "Saving..." : "Create Prescription"}
              </button>
            </div>
          </form>

          <form className="rounded-3xl bg-white p-6 shadow-sm" id="doctor-lab-orders" onSubmit={handleLabSubmit}>
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-xl font-semibold text-slate-900">Order lab test</h3>
              <Link className="text-sm font-semibold text-brand-700" to="/doctor/lab-orders">
                Open page
              </Link>
            </div>
            <div className="mt-5 space-y-4">
              <select
                className="w-full rounded-xl border border-slate-200 px-4 py-3"
                name="appointmentId"
                value={labForm.appointmentId}
                onChange={handleLabChange}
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
                value={labForm.technicianId}
                onChange={handleLabChange}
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
                value={labForm.testType}
                onChange={handleLabChange}
                required
              />
              <Banner status={labStatus} />
              <button
                className="w-full rounded-xl bg-brand-700 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
                type="submit"
                disabled={isSubmittingLab || appointments.length === 0 || labTechs.length === 0}
              >
                {isSubmittingLab ? "Ordering..." : "Order Lab Test"}
              </button>
            </div>
          </form>

          <form className="rounded-3xl bg-white p-6 shadow-sm" onSubmit={handleRecordSubmit}>
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-xl font-semibold text-slate-900">Medical record details</h3>
              <Link className="text-sm font-semibold text-brand-700" to="/doctor/records">
                Open page
              </Link>
            </div>
            <div className="mt-5 space-y-4">
              <select
                className="w-full rounded-xl border border-slate-200 px-4 py-3"
                name="appointmentId"
                value={recordForm.appointmentId}
                onChange={handleRecordChange}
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
                value={recordForm.diagnosis}
                onChange={handleRecordChange}
              />
              <textarea
                className="min-h-24 w-full rounded-xl border border-slate-200 px-4 py-3"
                name="treatment"
                placeholder="Treatment plan"
                value={recordForm.treatment}
                onChange={handleRecordChange}
              />
              <textarea
                className="min-h-24 w-full rounded-xl border border-slate-200 px-4 py-3"
                name="chronicIllnesses"
                placeholder="Previous chronic illnesses"
                value={recordForm.chronicIllnesses}
                onChange={handleRecordChange}
              />
              <textarea
                className="min-h-24 w-full rounded-xl border border-slate-200 px-4 py-3"
                name="disabilityNotes"
                placeholder="Disability notes"
                value={recordForm.disabilityNotes}
                onChange={handleRecordChange}
              />
              <textarea
                className="min-h-24 w-full rounded-xl border border-slate-200 px-4 py-3"
                name="generalNotes"
                placeholder="Additional notes"
                value={recordForm.generalNotes}
                onChange={handleRecordChange}
              />
              <Banner status={recordStatus} />
              <button
                className="w-full rounded-xl bg-brand-700 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
                type="submit"
                disabled={isSavingRecord || appointments.length === 0}
              >
                {isSavingRecord ? "Saving..." : "Save Medical Record"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </DashboardLayout>
  );
}
