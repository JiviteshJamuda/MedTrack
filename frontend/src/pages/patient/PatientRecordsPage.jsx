import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { apiRequest } from "../../utils/api";

function EmptyState({ message }) {
  return <p className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-500">{message}</p>;
}

export default function PatientRecordsPage() {
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadRecords() {
      try {
        setError("");
        const result = await apiRequest("/api/patients/me/records");
        setRecords(result);
      } catch (loadError) {
        setError(loadError.message || "Unable to load medical records.");
      } finally {
        setIsLoading(false);
      }
    }

    loadRecords();
  }, []);

  return (
    <DashboardLayout role="Patient" title="Medical Records">
      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <h3 className="text-xl font-semibold text-slate-900">All medical records</h3>
        <div className="mt-5 space-y-3">
          {error ? <EmptyState message={error} /> : null}
          {!error && isLoading ? <EmptyState message="Loading medical records..." /> : null}
          {!error && !isLoading && records.length === 0 ? (
            <EmptyState message="No medical records are available for this patient in the database." />
          ) : null}
          {!error &&
            !isLoading &&
            records.map((record, index) => (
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
      </section>
    </DashboardLayout>
  );
}
