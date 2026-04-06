import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import { apiRequest } from "../../utils/api";

const PREVIEW_LIMIT = 4;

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

export default function PatientDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [bills, setBills] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [bookingStatus, setBookingStatus] = useState({ type: "", message: "" });
  const [actionStatus, setActionStatus] = useState({ type: "", message: "" });
  const [isBooking, setIsBooking] = useState(false);
  const [activeAppointmentId, setActiveAppointmentId] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    doctorId: "",
    appointmentTime: ""
  });
  async function loadDashboard() {
    try {
      setError("");
      const [appointmentResult, recordResult, billResult, doctorResult] = await Promise.all([
        apiRequest("/api/appointments/patient"),
        apiRequest("/api/patients/me/records"),
        apiRequest("/api/patients/me/bills"),
        apiRequest("/api/lookups/doctors")
      ]);

      setAppointments(appointmentResult);
      setRecords(recordResult);
      setBills(billResult);
      setDoctors(doctorResult);
    } catch (loadError) {
      setError(loadError.message || "Unable to load patient dashboard data.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const metrics = useMemo(
    () => ({
      appointments: appointments.length,
      records: records.length,
      bills: bills.length
    }),
    [appointments, records, bills]
  );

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
          doctorId: Number(bookingForm.doctorId),
          appointmentTime: bookingForm.appointmentTime
        })
      });

      setBookingStatus({ type: "success", message: result.message || "Booking request sent for approval." });
      setBookingForm({ doctorId: "", appointmentTime: "" });
      await loadDashboard();
    } catch (submitError) {
      setBookingStatus({ type: "error", message: submitError.message || "Unable to book appointment." });
    } finally {
      setIsBooking(false);
    }
  }

  async function handleCancel(appointmentId) {
    setActiveAppointmentId(appointmentId);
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
      setActiveAppointmentId(null);
    }
  }

  return (
    <DashboardLayout role="Patient" title="Patient Dashboard">
      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <section className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { label: "Appointments", value: metrics.appointments },
              { label: "Medical records", value: metrics.records },
              { label: "Bills", value: metrics.bills }
            ].map((card) => (
              <div key={card.label} className="rounded-3xl bg-white p-6 shadow-sm">
                <p className="text-sm text-slate-500">{card.label}</p>
                <h3 className="mt-3 text-3xl font-semibold text-slate-900">{card.value}</h3>
              </div>
            ))}
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm" id="patient-booking">
            <h3 className="text-xl font-semibold text-slate-900">Book an appointment</h3>
            <form className="mt-5 grid gap-4 md:grid-cols-2" onSubmit={handleBookingSubmit}>
              <label className="text-sm text-slate-600">
                <span className="mb-2 block font-medium">Doctor</span>
                <select
                  className="w-full rounded-xl border border-slate-200 px-4 py-3"
                  name="doctorId"
                  value={bookingForm.doctorId}
                  onChange={handleBookingChange}
                  required
                >
                  <option value="">Select a doctor</option>
                  {doctors.map((doctor) => (
                    <option key={doctor.doctor_id} value={doctor.doctor_id}>
                      {doctor.username} ({doctor.specialization})
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-sm text-slate-600">
                <span className="mb-2 block font-medium">Appointment time</span>
                <input
                  className="w-full rounded-xl border border-slate-200 px-4 py-3"
                  name="appointmentTime"
                  type="datetime-local"
                  value={bookingForm.appointmentTime}
                  onChange={handleBookingChange}
                  required
                />
              </label>

              <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700 md:col-span-2">
                Patient bookings are sent as approval requests. A doctor, admin, or receptionist must approve them.
              </p>

              <StatusBanner status={bookingStatus} />

              <button
                className="rounded-xl bg-brand-700 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70 md:col-span-2"
                type="submit"
                disabled={isBooking || doctors.length === 0}
              >
                {isBooking ? "Booking..." : "Book Appointment"}
              </button>
            </form>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm" id="patient-records">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-xl font-semibold text-slate-900">Recent appointments</h3>
              <Link className="text-sm font-semibold text-brand-700" to="/patient/appointments">
                View all
              </Link>
            </div>
            <div className="mt-5 space-y-3">
              {error ? <EmptyState message={error} /> : null}
              <StatusBanner status={actionStatus} />
              {!error && isLoading ? <EmptyState message="Loading appointments..." /> : null}
              {!error && !isLoading && appointments.length === 0 ? (
                <EmptyState message="No appointments or bookings were found for this patient in the database." />
              ) : null}
              {!error &&
                !isLoading &&
                appointments.slice(0, PREVIEW_LIMIT).map((item) => (
                  <div key={item.appointment_id} className="rounded-2xl bg-slate-50 px-4 py-4">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-semibold text-slate-900">{item.doctor_name}</p>
                      <span className="text-sm text-brand-700">{formatDateTime(item.appointment_time)}</span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">
                      {item.specialization} | Status: {item.status}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        className="rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-70"
                        type="button"
                        disabled={activeAppointmentId === item.appointment_id || item.status === "Cancelled"}
                        onClick={() => handleCancel(item.appointment_id)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <div className="rounded-3xl bg-white p-6 shadow-sm" id="patient-bills">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-xl font-semibold text-slate-900">Medical records</h3>
              <Link className="text-sm font-semibold text-brand-700" to="/patient/records">
                View all
              </Link>
            </div>
            <div className="mt-5 space-y-3">
              {error ? <EmptyState message={error} /> : null}
              {!error && isLoading ? <EmptyState message="Loading medical records..." /> : null}
              {!error && !isLoading && records.length === 0 ? (
                <EmptyState message="No medical records are available for this patient in the database." />
              ) : null}
              {!error &&
                !isLoading &&
                records.slice(0, PREVIEW_LIMIT).map((record, index) => (
                  <div key={`${record.appointment_id}-${record.test_id || index}`} className="rounded-2xl bg-slate-50 px-4 py-4">
                    <p className="font-semibold text-slate-900">Appointment #{record.appointment_id}</p>
                    <p className="mt-1 text-sm text-slate-600">Diagnosis: {record.medical_record?.diagnosis || "Not recorded"}</p>
                    <p className="mt-1 text-sm text-slate-600">Treatment: {record.medical_record?.treatment || "Not recorded"}</p>
                    <p className="mt-1 text-sm text-slate-600">
                      Chronic illness history: {record.medical_record?.chronicIllnesses || "Not recorded"}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      Disability record: {record.medical_record?.disabilityNotes || "Not recorded"}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      Notes: {record.medical_record?.generalNotes || "Not recorded"}
                    </p>
                    <p className="mt-2 text-sm text-slate-500">
                      Lab test: {record.test_type || "None"} | Result: {record.result || "Pending"}
                    </p>
                  </div>
                ))}
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-xl font-semibold text-slate-900">Billing records</h3>
              <Link className="text-sm font-semibold text-brand-700" to="/patient/bills">
                View all
              </Link>
            </div>
            <div className="mt-5 space-y-3">
              {error ? <EmptyState message={error} /> : null}
              {!error && isLoading ? <EmptyState message="Loading bills..." /> : null}
              {!error && !isLoading && bills.length === 0 ? (
                <EmptyState message="No bills were found for this patient in the database." />
              ) : null}
              {!error &&
                !isLoading &&
                bills.slice(0, PREVIEW_LIMIT).map((bill) => (
                  <div key={bill.bill_id} className="rounded-2xl bg-slate-50 px-4 py-4">
                    <p className="font-semibold text-slate-900">Bill #{bill.bill_id}</p>
                    <p className="mt-1 text-sm text-slate-600">
                      Rs {Number(bill.total_amt).toFixed(2)} | {bill.payment_status}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
