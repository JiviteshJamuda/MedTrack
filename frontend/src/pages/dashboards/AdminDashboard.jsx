import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { apiRequest } from "../../utils/api";

function EmptyState({ message }) {
  return <p className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-500">{message}</p>;
}

export default function AdminDashboard() {
  const [data, setData] = useState({
    counts: { total_users: 0, total_appointments: 0, total_bills: 0, low_stock_count: 0 },
    recentAppointments: [],
    lowStockMedicines: [],
    recentBills: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        setError("");
        const result = await apiRequest("/api/dashboard/admin");
        setData(result);
      } catch (loadError) {
        setError(loadError.message || "Unable to load dashboard data.");
      } finally {
        setIsLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const summaryCards = [
    { label: "Registered users", value: data.counts.total_users },
    { label: "Appointments", value: data.counts.total_appointments },
    { label: "Generated bills", value: data.counts.total_bills },
    { label: "Low-stock medicines", value: data.counts.low_stock_count }
  ];

  return (
    <DashboardLayout role="Admin" title="Admin Dashboard">
      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <section className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {summaryCards.map((card) => (
              <div key={card.label} className="rounded-3xl bg-white p-6 shadow-sm">
                <p className="text-sm text-slate-500">{card.label}</p>
                <h3 className="mt-3 text-3xl font-semibold text-slate-900">{card.value}</h3>
              </div>
            ))}
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm" id="admin-appointments">
            <h3 className="text-xl font-semibold text-slate-900">Recent appointments</h3>
            <div className="mt-5 space-y-3">
              {error ? <EmptyState message={error} /> : null}
              {!error && isLoading ? <EmptyState message="Loading appointments..." /> : null}
              {!error && !isLoading && data.recentAppointments.length === 0 ? (
                <EmptyState message="No appointments are present in the database yet." />
              ) : null}
              {!error &&
                !isLoading &&
                data.recentAppointments.map((item) => (
                  <div key={item.appointment_id} className="rounded-2xl bg-slate-50 px-4 py-4">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-slate-900">{item.patient_name}</p>
                      <span className="text-sm text-brand-700">{new Date(item.appointment_time).toLocaleString()}</span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">
                      Doctor: {item.doctor_name} • Status: {item.status}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <div className="rounded-3xl bg-white p-6 shadow-sm" id="admin-inventory">
            <h3 className="text-xl font-semibold text-slate-900">Low-stock medicines</h3>
            <div className="mt-5 space-y-3">
              {error ? <EmptyState message={error} /> : null}
              {!error && isLoading ? <EmptyState message="Loading inventory..." /> : null}
              {!error && !isLoading && data.lowStockMedicines.length === 0 ? (
                <EmptyState message="No low-stock medicines were found in the database." />
              ) : null}
              {!error &&
                !isLoading &&
                data.lowStockMedicines.map((medicine) => (
                  <div key={medicine.medicine_id} className="rounded-2xl bg-slate-50 px-4 py-4">
                    <p className="font-semibold text-slate-900">{medicine.medicine_name}</p>
                    <p className="mt-1 text-sm text-slate-600">
                      Stock: {medicine.stock_qty} • Price: Rs {Number(medicine.price).toFixed(2)}
                    </p>
                  </div>
                ))}
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm" id="admin-billing">
            <h3 className="text-xl font-semibold text-slate-900">Recent bills</h3>
            <div className="mt-5 space-y-3">
              {error ? <EmptyState message={error} /> : null}
              {!error && isLoading ? <EmptyState message="Loading billing..." /> : null}
              {!error && !isLoading && data.recentBills.length === 0 ? (
                <EmptyState message="No billing entries are present in the database yet." />
              ) : null}
              {!error &&
                !isLoading &&
                data.recentBills.map((bill) => (
                  <div key={bill.bill_id} className="rounded-2xl bg-slate-50 px-4 py-4">
                    <p className="font-semibold text-slate-900">{bill.patient_name}</p>
                    <p className="mt-1 text-sm text-slate-600">
                      Rs {Number(bill.total_amt).toFixed(2)} • {bill.payment_status}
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
