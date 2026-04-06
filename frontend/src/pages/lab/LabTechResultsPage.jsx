import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { apiRequest } from "../../utils/api";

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

export default function LabTechResultsPage() {
  const [tests, setTests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [form, setForm] = useState({
    testId: "",
    result: "",
    reportUrl: "",
    status: "Completed"
  });

  async function loadTests() {
    try {
      const result = await apiRequest("/api/lab-tests/assigned");
      setTests(result);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadTests();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus({ type: "", message: "" });

    try {
      const result = await apiRequest(`/api/lab-tests/${form.testId}/result`, {
        method: "PATCH",
        body: JSON.stringify({
          result: form.result.trim(),
          reportUrl: form.reportUrl.trim(),
          status: form.status
        })
      });
      setStatus({ type: "success", message: result.message || "Lab test updated successfully." });
      setForm({
        testId: "",
        result: "",
        reportUrl: "",
        status: "Completed"
      });
      await loadTests();
    } catch (submitError) {
      setStatus({ type: "error", message: submitError.message || "Unable to update lab test." });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <DashboardLayout role="Lab Tech" title="Update Results">
      <form className="rounded-3xl bg-white p-6 shadow-sm" onSubmit={handleSubmit}>
        <h3 className="text-xl font-semibold text-slate-900">Update lab result</h3>
        <div className="mt-5 space-y-4">
          {isLoading ? <EmptyState message="Loading assigned tests..." /> : null}
          <select
            className="w-full rounded-xl border border-slate-200 px-4 py-3"
            name="testId"
            value={form.testId}
            onChange={handleChange}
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
            value={form.status}
            onChange={handleChange}
            required
          >
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
          <textarea
            className="min-h-32 w-full rounded-xl border border-slate-200 px-4 py-3"
            name="result"
            placeholder="Enter lab result"
            value={form.result}
            onChange={handleChange}
            required
          />
          <input
            className="w-full rounded-xl border border-slate-200 px-4 py-3"
            name="reportUrl"
            type="url"
            placeholder="Report URL"
            value={form.reportUrl}
            onChange={handleChange}
            required
          />
          {!isLoading && form.testId ? (
            <button
              className="text-left text-sm font-semibold text-brand-700"
              type="button"
              onClick={() => {
                const selectedTest = tests.find((item) => String(item.test_id) === form.testId);

                if (!selectedTest) {
                  return;
                }

                const parsed = splitStoredLabResult(selectedTest.result || "");
                setForm((current) => ({
                  ...current,
                  result: parsed.result,
                  reportUrl: parsed.reportUrl
                }));
              }}
            >
              Load saved result text and URL
            </button>
          ) : null}
          {status.message ? (
            <p
              className={`rounded-xl px-4 py-3 text-sm ${
                status.type === "error" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"
              }`}
            >
              {status.message}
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
    </DashboardLayout>
  );
}
