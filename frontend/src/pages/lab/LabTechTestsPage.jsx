import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { apiRequest } from "../../utils/api";

function EmptyState({ message }) {
  return <p className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-500">{message}</p>;
}

export default function LabTechTestsPage() {
  const [tests, setTests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadTests() {
      try {
        setError("");
        const result = await apiRequest("/api/lab-tests/assigned");
        setTests(result);
      } catch (loadError) {
        setError(loadError.message || "Unable to load assigned lab tests.");
      } finally {
        setIsLoading(false);
      }
    }

    loadTests();
  }, []);

  const metrics = useMemo(() => {
    const total = tests.length;
    const pending = tests.filter((item) => item.status === "Pending").length;
    const completed = tests.filter((item) => item.status === "Completed").length;
    return { total, pending, completed };
  }, [tests]);

  return (
    <DashboardLayout role="Lab Tech" title="Assigned Tests">
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { label: "Assigned tests", value: metrics.total },
            { label: "Pending", value: metrics.pending },
            { label: "Completed", value: metrics.completed }
          ].map((card) => (
            <div key={card.label} className="rounded-3xl bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">{card.label}</p>
              <h3 className="mt-3 text-3xl font-semibold text-slate-900">{card.value}</h3>
            </div>
          ))}
        </div>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <h3 className="text-xl font-semibold text-slate-900">All assigned lab tests</h3>
          <div className="mt-5 space-y-3">
            {error ? <EmptyState message={error} /> : null}
            {!error && isLoading ? <EmptyState message="Loading lab tests..." /> : null}
            {!error && !isLoading && tests.length === 0 ? (
              <EmptyState message="No assigned lab tests were found for this technician in the database." />
            ) : null}
            {!error &&
              !isLoading &&
              tests.map((test) => (
                <div key={test.test_id} className="rounded-2xl bg-slate-50 px-4 py-4">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-slate-900">{test.test_type}</p>
                    <span className="text-sm text-brand-700">{test.status}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">Appointment #{test.appointment_id}</p>
                  <p className="mt-2 text-sm text-slate-500">{test.result || "No result uploaded yet."}</p>
                </div>
              ))}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
