import { useEffect, useState } from "react";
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

export default function ReceptionistDashboard() {
  const [data, setData] = useState({
    counts: { total_appointments: 0, pending_bills: 0, pending_dispensations: 0 },
    upcomingAppointments: [],
    pendingBills: [],
    pendingPrescriptions: [],
    billableAppointments: []
  });
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [bookingStatus, setBookingStatus] = useState({ type: "", message: "" });
  const [actionStatus, setActionStatus] = useState({ type: "", message: "" });
  const [isBooking, setIsBooking] = useState(false);
  const [activeActionKey, setActiveActionKey] = useState("");
  const [bookingForm, setBookingForm] = useState({
    patientId: "",
    doctorId: "",
    appointmentTime: ""
  });
  const [rescheduleDrafts, setRescheduleDrafts] = useState({});
  const [statusDrafts, setStatusDrafts] = useState({});

  async function loadDashboard() {
    try {
      setError("");
      const [dashboardResult, patientResult, doctorResult] = await Promise.all([
        apiRequest("/api/dashboard/receptionist"),
        apiRequest("/api/lookups/patients"),
        apiRequest("/api/lookups/doctors")
      ]);

      setData(dashboardResult);
      setPatients(patientResult);
      setDoctors(doctorResult);
      setRescheduleDrafts(
        Object.fromEntries(
          dashboardResult.upcomingAppointments.map((appointment) => [
            appointment.appointment_id,
            new Date(appointment.appointment_time).toISOString().slice(0, 16)
          ])
        )
      );
      setStatusDrafts(
        Object.fromEntries(
          dashboardResult.upcomingAppointments.map((appointment) => [appointment.appointment_id, appointment.status])
        )
      );
    } catch (loadError) {
      setError(loadError.message || "Unable to load receptionist dashboard data.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  function handleBookingChange(event) {
    const { name, value } = event.target;
    setBookingForm((current) => ({ ...current, [name]: value }));
  }

  async function handleBookingSubmit(event) {
    event.preventDefault();
    setIsBooking(true);
    setBookingStatus({ type: "", message: "" });

    try {
      const result = await apiRequest("/api/appointments", {
        method: "POST",
        body: JSON.stringify({
          patientId: Number(bookingForm.patientId),
          doctorId: Number(bookingForm.doctorId),
          appointmentTime: bookingForm.appointmentTime
        })
      });

      setBookingStatus({ type: "success", message: result.message || "Appointment booked successfully." });
      setBookingForm({
        patientId: "",
        doctorId: "",
        appointmentTime: ""
      });
      await loadDashboard();
    } catch (submitError) {
      setBookingStatus({ type: "error", message: submitError.message || "Unable to book appointment." });
    } finally {
      setIsBooking(false);
    }
  }

  async function handleReschedule(appointmentId) {
    const actionKey = `reschedule-${appointmentId}`;
    setActiveActionKey(actionKey);
    setActionStatus({ type: "", message: "" });

    try {
      const result = await apiRequest(`/api/appointments/${appointmentId}/reschedule`, {
        method: "PATCH",
        body: JSON.stringify({
          appointmentTime: rescheduleDrafts[appointmentId],
          status: "Rescheduled"
        })
      });

      setActionStatus({ type: "success", message: result.message || "Appointment rescheduled." });
      await loadDashboard();
    } catch (actionError) {
      setActionStatus({ type: "error", message: actionError.message || "Unable to reschedule appointment." });
    } finally {
      setActiveActionKey("");
    }
  }

  async function handleCancel(appointmentId) {
    const actionKey = `cancel-${appointmentId}`;
    setActiveActionKey(actionKey);
    setActionStatus({ type: "", message: "" });

    try {
      const result = await apiRequest(`/api/appointments/${appointmentId}/cancel`, {
        method: "PATCH"
      });

      setActionStatus({ type: "success", message: result.message || "Appointment cancelled." });
      await loadDashboard();
    } catch (actionError) {
      setActionStatus({ type: "error", message: actionError.message || "Unable to cancel appointment." });
    } finally {
      setActiveActionKey("");
    }
  }

  async function handleStatusUpdate(appointmentId) {
    const actionKey = `status-${appointmentId}`;
    setActiveActionKey(actionKey);
    setActionStatus({ type: "", message: "" });

    try {
      const result = await apiRequest(`/api/appointments/${appointmentId}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status: statusDrafts[appointmentId]
        })
      });

      setActionStatus({ type: "success", message: result.message || "Appointment status updated." });
      await loadDashboard();
    } catch (actionError) {
      setActionStatus({ type: "error", message: actionError.message || "Unable to update appointment status." });
    } finally {
      setActiveActionKey("");
    }
  }

  async function handleGenerateBill(appointmentId) {
    const actionKey = `bill-${appointmentId}`;
    setActiveActionKey(actionKey);
    setActionStatus({ type: "", message: "" });

    try {
      const result = await apiRequest(`/api/billing/appointments/${appointmentId}/generate`, {
        method: "POST"
      });
      setActionStatus({ type: "success", message: result.message || "Bill generated successfully." });
      await loadDashboard();
    } catch (actionError) {
      setActionStatus({ type: "error", message: actionError.message || "Unable to generate bill." });
    } finally {
      setActiveActionKey("");
    }
  }

  async function handleDispense(prescriptionId) {
    const actionKey = `dispense-${prescriptionId}`;
    setActiveActionKey(actionKey);
    setActionStatus({ type: "", message: "" });

    try {
      const result = await apiRequest(`/api/pharmacy/prescriptions/${prescriptionId}/dispense`, {
        method: "POST"
      });
      setActionStatus({ type: "success", message: result.message || "Prescription dispensed successfully." });
      await loadDashboard();
    } catch (actionError) {
      setActionStatus({ type: "error", message: actionError.message || "Unable to dispense prescription." });
    } finally {
      setActiveActionKey("");
    }
  }

  return (
    <DashboardLayout role="Receptionist" title="Receptionist Dashboard">
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { label: "Appointments", value: data.counts.total_appointments },
              { label: "Pending bills", value: data.counts.pending_bills },
              { label: "Pending dispensation", value: data.counts.pending_dispensations }
            ].map((card) => (
              <div key={card.label} className="rounded-3xl bg-white p-6 shadow-sm">
                <p className="text-sm text-slate-500">{card.label}</p>
                <h3 className="mt-3 text-3xl font-semibold text-slate-900">{card.value}</h3>
              </div>
            ))}
          </div>

          <form className="rounded-3xl bg-white p-6 shadow-sm" id="receptionist-booking" onSubmit={handleBookingSubmit}>
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-xl font-semibold text-slate-900">Book appointment for a patient</h3>
              <Link className="text-sm font-semibold text-brand-700" to="/receptionist/appointments">
                Open page
              </Link>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <select
                className="w-full rounded-xl border border-slate-200 px-4 py-3"
                name="patientId"
                value={bookingForm.patientId}
                onChange={handleBookingChange}
                required
              >
                <option value="">Select patient</option>
                {patients.map((patient) => (
                  <option key={patient.patient_id} value={patient.patient_id}>
                    {patient.username}
                  </option>
                ))}
              </select>

              <select
                className="w-full rounded-xl border border-slate-200 px-4 py-3"
                name="doctorId"
                value={bookingForm.doctorId}
                onChange={handleBookingChange}
                required
              >
                <option value="">Select doctor</option>
                {doctors.map((doctor) => (
                  <option key={doctor.doctor_id} value={doctor.doctor_id}>
                    {doctor.username} ({doctor.specialization})
                  </option>
                ))}
              </select>

              <input
                className="w-full rounded-xl border border-slate-200 px-4 py-3 md:col-span-2"
                name="appointmentTime"
                type="datetime-local"
                value={bookingForm.appointmentTime}
                onChange={handleBookingChange}
                required
              />

              <Banner status={bookingStatus} />
              <Banner status={actionStatus} />

              <button
                className="rounded-xl bg-brand-700 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70 md:col-span-2"
                type="submit"
                disabled={isBooking || patients.length === 0 || doctors.length === 0}
              >
                {isBooking ? "Booking..." : "Create Appointment"}
              </button>
            </div>
          </form>

          <div className="rounded-3xl bg-white p-6 shadow-sm" id="receptionist-billing">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-xl font-semibold text-slate-900">Recent appointments</h3>
              <Link className="text-sm font-semibold text-brand-700" to="/receptionist/appointments">
                View all
              </Link>
            </div>
            <div className="mt-5 space-y-3">
              {error ? <EmptyState message={error} /> : null}
              {!error && isLoading ? <EmptyState message="Loading appointments..." /> : null}
              {!error && !isLoading && data.upcomingAppointments.length === 0 ? (
                <EmptyState message="No appointments or bookings are present in the database." />
              ) : null}
              {!error &&
                !isLoading &&
                data.upcomingAppointments.slice(0, PREVIEW_LIMIT).map((item) => (
                  <div key={item.appointment_id} className="rounded-2xl bg-slate-50 px-4 py-4">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-semibold text-slate-900">{item.patient_name}</p>
                      <span className="text-sm text-brand-700">{formatDateTime(item.appointment_time)}</span>
                    </div>
                    <div className="mt-3 grid gap-3 md:grid-cols-[1fr_1fr_auto]">
                      <input
                        className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
                        type="datetime-local"
                        value={rescheduleDrafts[item.appointment_id] || ""}
                        onChange={(event) =>
                          setRescheduleDrafts((current) => ({
                            ...current,
                            [item.appointment_id]: event.target.value
                          }))
                        }
                      />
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
                        disabled={activeActionKey === `status-${item.appointment_id}`}
                        onClick={() => handleStatusUpdate(item.appointment_id)}
                      >
                        Status
                      </button>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-3">
                      <button
                        className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 disabled:opacity-70"
                        type="button"
                        disabled={activeActionKey === `reschedule-${item.appointment_id}`}
                        onClick={() => handleReschedule(item.appointment_id)}
                      >
                        {activeActionKey === `reschedule-${item.appointment_id}` ? "Working..." : "Reschedule"}
                      </button>
                      <button
                        className="rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-70"
                        type="button"
                        disabled={activeActionKey === `cancel-${item.appointment_id}` || item.status === "Cancelled"}
                        onClick={() => handleCancel(item.appointment_id)}
                      >
                        {activeActionKey === `cancel-${item.appointment_id}` ? "Working..." : "Cancel"}
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <div className="rounded-3xl bg-white p-6 shadow-sm" id="receptionist-dispense">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-xl font-semibold text-slate-900">Generate bills</h3>
              <Link className="text-sm font-semibold text-brand-700" to="/receptionist/billing">
                View all
              </Link>
            </div>
            <div className="mt-5 space-y-3">
              {error ? <EmptyState message={error} /> : null}
              {!error && isLoading ? <EmptyState message="Loading billable appointments..." /> : null}
              {!error && !isLoading && data.billableAppointments.length === 0 ? (
                <EmptyState message="No billable appointments were found in the database." />
              ) : null}
              {!error &&
                !isLoading &&
                data.billableAppointments.slice(0, PREVIEW_LIMIT).map((item) => (
                  <div key={item.appointment_id} className="rounded-2xl bg-slate-50 px-4 py-4">
                    <p className="font-semibold text-slate-900">{item.patient_name}</p>
                    <p className="mt-1 text-sm text-slate-600">
                      Appointment #{item.appointment_id} | Doctor: {item.doctor_name}
                    </p>
                    <button
                      className="mt-3 rounded-xl bg-brand-700 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
                      type="button"
                      disabled={activeActionKey === `bill-${item.appointment_id}`}
                      onClick={() => handleGenerateBill(item.appointment_id)}
                    >
                      {activeActionKey === `bill-${item.appointment_id}` ? "Generating..." : "Generate Bill"}
                    </button>
                  </div>
                ))}
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-xl font-semibold text-slate-900">Pending prescription pickup</h3>
              <Link className="text-sm font-semibold text-brand-700" to="/receptionist/dispense">
                View all
              </Link>
            </div>
            <div className="mt-5 space-y-3">
              {error ? <EmptyState message={error} /> : null}
              {!error && isLoading ? <EmptyState message="Loading prescriptions..." /> : null}
              {!error && !isLoading && data.pendingPrescriptions.length === 0 ? (
                <EmptyState message="No pending prescription pickups were found in the database." />
              ) : null}
              {!error &&
                !isLoading &&
                data.pendingPrescriptions.slice(0, PREVIEW_LIMIT).map((item) => (
                  <div key={item.prescription_id} className="rounded-2xl bg-slate-50 px-4 py-4">
                    <p className="font-semibold text-slate-900">{item.patient_name}</p>
                    <p className="mt-1 text-sm text-slate-600">
                      Prescription #{item.prescription_id} | Doctor: {item.doctor_name}
                    </p>
                    <button
                      className="mt-3 rounded-xl bg-brand-700 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
                      type="button"
                      disabled={activeActionKey === `dispense-${item.prescription_id}`}
                      onClick={() => handleDispense(item.prescription_id)}
                    >
                      {activeActionKey === `dispense-${item.prescription_id}` ? "Dispensing..." : "Dispense"}
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
