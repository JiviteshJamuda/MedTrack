import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { getStoredUser, updateStoredUser } from "../utils/auth";
import { apiRequest } from "../utils/api";

function buildFormFromUser(user) {
  return {
    username: user?.username || "",
    email: user?.email || "",
    age: user?.age ?? "",
    gender: user?.gender || "",
    specialization: user?.specialization || "",
    departmentId: user?.department_id ?? 1
  };
}

export default function ProfilePage() {
  const [user, setUser] = useState(getStoredUser());
  const [formData, setFormData] = useState(() => buildFormFromUser(getStoredUser()));
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const isPatient = user?.role_name === "Patient";
  const isDoctor = user?.role_name === "Doctor";

  useEffect(() => {
    async function loadProfile() {
      try {
        const result = await apiRequest("/api/users/me");

        setUser(result.user);
        setFormData(buildFormFromUser(result.user));
        updateStoredUser(result.user);
      } catch (error) {
        setStatus({
          type: "error",
          message: error.message || "Unable to load profile."
        });
      } finally {
        setIsLoading(false);
      }
    }

    loadProfile();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setStatus({ type: "", message: "" });

    const payload = {
      username: formData.username.trim(),
      email: formData.email.trim()
    };

    if (isPatient) {
      payload.age = formData.age === "" ? 0 : Number(formData.age);
      payload.gender = formData.gender.trim();
    }

    if (isDoctor) {
      payload.specialization = formData.specialization.trim();
      payload.departmentId = Number(formData.departmentId) || 1;
    }

    try {
      const result = await apiRequest("/api/users/me", {
        method: "PUT",
        body: JSON.stringify(payload)
      });

      setUser(result.user);
      setFormData(buildFormFromUser(result.user));
      updateStoredUser(result.user);
      setStatus({
        type: "success",
        message: result.message || "Profile updated successfully."
      });
    } catch (error) {
      setStatus({
        type: "error",
        message: error.message || "Unable to update profile."
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <DashboardLayout role={user?.role_name || "Patient"} title="Profile">
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <form className="rounded-3xl bg-white p-6 shadow-sm" onSubmit={handleSubmit}>
          <div className="mb-6">
            <h3 className="text-xl font-semibold text-slate-900">Personal details</h3>
            <p className="mt-1 text-sm text-slate-500">Keep your MedTrack profile up to date.</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm text-slate-600">
              <span className="mb-2 block font-medium">Username</span>
              <input
                className="w-full rounded-xl border border-slate-200 px-4 py-3"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </label>

            <label className="text-sm text-slate-600">
              <span className="mb-2 block font-medium">Email</span>
              <input
                className="w-full rounded-xl border border-slate-200 px-4 py-3"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </label>

            {isPatient ? (
              <>
                <label className="text-sm text-slate-600">
                  <span className="mb-2 block font-medium">Age</span>
                  <input
                    className="w-full rounded-xl border border-slate-200 px-4 py-3"
                    name="age"
                    type="number"
                    min="0"
                    value={formData.age}
                    onChange={handleChange}
                  />
                </label>

                <label className="text-sm text-slate-600">
                  <span className="mb-2 block font-medium">Gender</span>
                  <input
                    className="w-full rounded-xl border border-slate-200 px-4 py-3"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                  />
                </label>
              </>
            ) : null}

            {isDoctor ? (
              <>
                <label className="text-sm text-slate-600">
                  <span className="mb-2 block font-medium">Specialization</span>
                  <input
                    className="w-full rounded-xl border border-slate-200 px-4 py-3"
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleChange}
                  />
                </label>

                <label className="text-sm text-slate-600">
                  <span className="mb-2 block font-medium">Department ID</span>
                  <input
                    className="w-full rounded-xl border border-slate-200 px-4 py-3"
                    name="departmentId"
                    type="number"
                    min="1"
                    value={formData.departmentId}
                    onChange={handleChange}
                  />
                </label>
              </>
            ) : null}
          </div>

          {status.message ? (
            <p
              className={`mt-5 rounded-xl px-4 py-3 text-sm ${
                status.type === "error" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"
              }`}
            >
              {status.message}
            </p>
          ) : null}

          <button
            className="mt-6 rounded-xl bg-brand-700 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
            type="submit"
            disabled={isSaving || isLoading}
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </form>

        <section className="space-y-6">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h3 className="text-xl font-semibold text-slate-900">Account summary</h3>
            <div className="mt-5 space-y-3 text-sm text-slate-600">
              <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                <span>Role</span>
                <span className="font-semibold text-slate-900">{user?.role_name || "Unknown"}</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                <span>Status</span>
                <span className="font-semibold text-emerald-600">Active</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                <span>Profile state</span>
                <span className="font-semibold text-slate-900">{isLoading ? "Syncing" : "Synced"}</span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h3 className="text-xl font-semibold text-slate-900">Helpful reminders</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li className="rounded-2xl bg-slate-50 px-4 py-3">Use the same email here that you log in with.</li>
              <li className="rounded-2xl bg-slate-50 px-4 py-3">Doctor and patient profile fields are saved separately.</li>
              <li className="rounded-2xl bg-slate-50 px-4 py-3">Changes update your active session immediately.</li>
            </ul>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
