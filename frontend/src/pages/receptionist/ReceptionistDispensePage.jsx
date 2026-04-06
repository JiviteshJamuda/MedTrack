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

export default function ReceptionistDispensePage() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState({ type: "", message: "" });
  const [activePrescriptionId, setActivePrescriptionId] = useState(null);

  async function loadPrescriptions() {
    try {
      setError("");
      const result = await apiRequest("/api/dashboard/receptionist");
      setPrescriptions(result.pendingPrescriptions || []);
    } catch (loadError) {
      setError(loadError.message || "Unable to load prescriptions.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadPrescriptions();
  }, []);

  async function handleDispense(prescriptionId) {
    setActivePrescriptionId(prescriptionId);
    setStatus({ type: "", message: "" });

    try {
      const result = await apiRequest(`/api/pharmacy/prescriptions/${prescriptionId}/dispense`, {
        method: "POST"
      });
      setStatus({ type: "success", message: result.message || "Prescription dispensed successfully." });
      await loadPrescriptions();
    } catch (actionError) {
      setStatus({ type: "error", message: actionError.message || "Unable to dispense prescription." });
    } finally {
      setActivePrescriptionId(null);
    }
  }

  return (
    <DashboardLayout role="Receptionist" title="Dispense Queue">
      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <h3 className="text-xl font-semibold text-slate-900">All pending prescription pickups</h3>
        <div className="mt-5 space-y-3">
          <Banner status={status} />
          {error ? <EmptyState message={error} /> : null}
          {!error && isLoading ? <EmptyState message="Loading prescriptions..." /> : null}
          {!error && !isLoading && prescriptions.length === 0 ? (
            <EmptyState message="No pending prescription pickups were found in the database." />
          ) : null}
          {!error &&
            !isLoading &&
            prescriptions.map((item) => (
              <div key={item.prescription_id} className="rounded-2xl bg-slate-50 px-4 py-4">
                <p className="font-semibold text-slate-900">{item.patient_name}</p>
                <p className="mt-1 text-sm text-slate-600">
                  Prescription #{item.prescription_id} | Doctor: {item.doctor_name}
                </p>
                <button
                  className="mt-3 rounded-xl bg-brand-700 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
                  type="button"
                  disabled={activePrescriptionId === item.prescription_id}
                  onClick={() => handleDispense(item.prescription_id)}
                >
                  {activePrescriptionId === item.prescription_id ? "Dispensing..." : "Dispense"}
                </button>
              </div>
            ))}
        </div>
      </section>
    </DashboardLayout>
  );
}
