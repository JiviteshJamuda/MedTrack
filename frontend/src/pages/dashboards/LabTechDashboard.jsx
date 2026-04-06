import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import { apiRequest } from "../../utils/api";

const PREVIEW_LIMIT = 5;

function splitStoredLabResult(value = "") {
  const match = value.match(/\n\nReport URL:\s*(https?:\/\/\S+)\s*$/i);

  if (!match) {
    return { result: value, reportUrl: "" };
  }

  return {
    result: value.slice(0, match.index).trim(),
    reportUrl: match[1]
  };
}

function EmptyState({ message }) {
  return <p className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-500">{message}</p>;
}

export default function LabTechDashboard() {
  const [tests, setTests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [updateStatus, setUpdateStatus] = useState({ type: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resultForm, setResultForm] = useState({
    testId: "",
    result: "",
    reportUrl: "",
    status: "Completed"
  });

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

  useEffect(() => {
    loadTests();
  }, []);

  const metrics = useMemo(() => {
    const total = tests.length;
    const pending = tests.filter((item) => item.status === "Pending").length;
    const completed = tests.filter((item) => item.status === "Completed").length;

    return { total, pending, completed };
  }, [tests]);

  function handleFormChange(event) {
    const { name, value } = event.target;
    setResultForm((current) => ({ ...current, [name]: value }));
  }

  async function handleResultSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setUpdateStatus({ type: "", message: "" });

    try {
      const result = await apiRequest(`/api/lab-tests/${resultForm.testId}/result`, {
        method: "PATCH",
        body: JSON.stringify({
          result: resultForm.result.trim(),
          reportUrl: resultForm.reportUrl.trim(),
          status: resultForm.status
        })
      });

      setUpdateStatus({ type: "success", message: result.message || "Lab test updated successfully." });
      setResultForm({
        testId: "",
        result: "",
        reportUrl: "",
        status: "Completed"
      });
      await loadTests();
    } catch (submitError) {
      setUpdateStatus({ type: "error", message: submitError.message || "Unable to update lab test." });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <DashboardLayout role="Lab Tech" title="Lab Technician Dashboard">
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="space-y-6">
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

          <div className="rounded-3xl bg-white p-6 shadow-sm" id="lab-assigned-tests">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-xl font-semibold text-slate-900">Assigned lab tests</h3>
              <Link className="text-sm font-semibold text-brand-700" to="/lab-tech/tests">
                View all
              </Link>
            </div>
            <div className="mt-5 space-y-3">
              {error ? <EmptyState message={error} /> : null}
              {!error && isLoading ? <EmptyState message="Loading lab tests..." /> : null}
              {!error && !isLoading && tests.length === 0 ? (
                <EmptyState message="No assigned lab tests were found for this technician in the database." />
              ) : null}
              {!error &&
                !isLoading &&
                tests.slice(0, PREVIEW_LIMIT).map((test) => (
                  <button
                    key={test.test_id}
                    className="w-full rounded-2xl bg-slate-50 px-4 py-4 text-left"
                    type="button"
                    onClick={() =>
                      {
                        const parsed = splitStoredLabResult(test.result || "");

                        setResultForm((current) => ({
                          ...current,
                          testId: String(test.test_id),
                          result: parsed.result,
                          reportUrl: parsed.reportUrl,
                          status: test.status === "Completed" ? "Completed" : "In Progress"
                        }));
                      }
                    }
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-slate-900">{test.test_type}</p>
                      <span className="text-sm text-brand-700">{test.status}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">Appointment #{test.appointment_id}</p>
                    <p className="mt-2 text-sm text-slate-500">{test.result || "No result uploaded yet."}</p>
                  </button>
                ))}
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <form className="rounded-3xl bg-white p-6 shadow-sm" id="lab-update-results" onSubmit={handleResultSubmit}>
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-xl font-semibold text-slate-900">Update lab result</h3>
              <Link className="text-sm font-semibold text-brand-700" to="/lab-tech/results">
                Open page
              </Link>
            </div>
            <div className="mt-5 space-y-4">
              <select
                className="w-full rounded-xl border border-slate-200 px-4 py-3"
                name="testId"
                value={resultForm.testId}
                onChange={handleFormChange}
                required
              >
                <option value="">Select assigned test</option>
                {tests.map((test) => (
                  <option key={test.test_id} value={test.test_id}>
                    #{test.test_id} - {test.test_type}
                  </option>
                ))}
              </select>
              <select
                className="w-full rounded-xl border border-slate-200 px-4 py-3"
                name="status"
                value={resultForm.status}
                onChange={handleFormChange}
                required
              >
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
              <textarea
                className="min-h-32 w-full rounded-xl border border-slate-200 px-4 py-3"
                name="result"
                placeholder="Enter lab result"
                value={resultForm.result}
                onChange={handleFormChange}
                required
              />
              <input
                className="w-full rounded-xl border border-slate-200 px-4 py-3"
                name="reportUrl"
                type="url"
                placeholder="Report URL"
                value={resultForm.reportUrl}
                onChange={handleFormChange}
                required
              />
              {updateStatus.message ? (
                <p
                  className={`rounded-xl px-4 py-3 text-sm ${
                    updateStatus.type === "error" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {updateStatus.message}
                </p>
              ) : null}
              <button
                className="w-full rounded-xl bg-brand-700 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
                type="submit"
                disabled={isSubmitting || tests.length === 0}
              >
                {isSubmitting ? "Updating..." : "Save Result"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </DashboardLayout>
  );
}
