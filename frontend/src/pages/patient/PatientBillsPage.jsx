import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { apiRequest } from "../../utils/api";

function EmptyState({ message }) {
  return <p className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-500">{message}</p>;
}

export default function PatientBillsPage() {
  const [bills, setBills] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBills() {
      try {
        setError("");
        const result = await apiRequest("/api/patients/me/bills");
        setBills(result);
      } catch (loadError) {
        setError(loadError.message || "Unable to load bills.");
      } finally {
        setIsLoading(false);
      }
    }

    loadBills();
  }, []);

  return (
    <DashboardLayout role="Patient" title="Billing Records">
      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <h3 className="text-xl font-semibold text-slate-900">All billing records</h3>
        <div className="mt-5 space-y-3">
          {error ? <EmptyState message={error} /> : null}
          {!error && isLoading ? <EmptyState message="Loading bills..." /> : null}
          {!error && !isLoading && bills.length === 0 ? (
            <EmptyState message="No bills were found for this patient in the database." />
          ) : null}
          {!error &&
            !isLoading &&
            bills.map((bill) => (
              <div key={bill.bill_id} className="rounded-2xl bg-slate-50 px-4 py-4">
                <p className="font-semibold text-slate-900">Bill #{bill.bill_id}</p>
                <p className="mt-1 text-sm text-slate-600">
                  Rs {Number(bill.total_amt).toFixed(2)} | {bill.payment_status}
                </p>
              </div>
            ))}
        </div>
      </section>
    </DashboardLayout>
  );
}
