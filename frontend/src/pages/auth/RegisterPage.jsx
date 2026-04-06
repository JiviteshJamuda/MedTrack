import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getStoredUser, isAuthenticated } from "../../utils/auth";
import { API_BASE_URL } from "../../utils/api";
import { rolePaths } from "../../utils/roleMap";

const roleOptions = [
  { label: "Admin", value: "1" },
  { label: "Patient", value: "3" },
  { label: "Doctor", value: "2" },
  { label: "Lab Tech", value: "4" },
  { label: "Receptionist", value: "5" }
];

const initialForm = {
  username: "",
  email: "",
  password: "",
  age: "",
  roleId: "3",
  adminKey: "",
  gender: "",
  specialization: "",
  departmentId: "1"
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialForm);
  const [departments, setDepartments] = useState([]);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated()) {
      const user = getStoredUser();
      navigate(rolePaths[user?.role_name] || "/", { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    async function loadDepartments() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/lookups/departments`);
        const result = await response.json().catch(() => []);

        if (!response.ok) {
          throw new Error();
        }

        setDepartments(Array.isArray(result) ? result : []);
      } catch {
        setDepartments([]);
      }
    }

    loadDepartments();
  }, []);

  const isDoctor = formData.roleId === "2";
  const isAdmin = formData.roleId === "1";
  const showPatientFields = formData.roleId === "3";

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus({ type: "", message: "" });

    const payload = {
      username: formData.username.trim(),
      email: formData.email.trim(),
      password: formData.password,
      roleId: Number(formData.roleId)
    };

    if (isAdmin) {
      payload.adminKey = formData.adminKey;
    }

    if (showPatientFields) {
      payload.age = formData.age === "" ? 0 : Number(formData.age);
      payload.gender = formData.gender.trim() || "Unspecified";
    }

    if (isDoctor) {
      payload.specialization = formData.specialization.trim() || "General Medicine";
      payload.departmentId = Number(formData.departmentId) || 1;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "Registration failed. Please try again.");
      }

      setStatus({
        type: "success",
        message: "Registration successful. Redirecting to login..."
      });
      setFormData(initialForm);
      window.setTimeout(() => navigate("/login"), 1200);
    } catch (error) {
      setStatus({
        type: "error",
        message: error.message || "Unable to complete registration right now."
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <form
        className="grid w-full max-w-2xl gap-4 rounded-2xl bg-white p-8 shadow-lg md:grid-cols-2"
        onSubmit={handleSubmit}
      >
        <div className="md:col-span-2">
          <h1 className="text-3xl font-bold text-slate-900">Create your MedTrack account</h1>
          <p className="mt-2 text-sm text-slate-600">Fill in your details to register.</p>
        </div>

        <input
          className="rounded-lg border p-3"
          name="username"
          type="text"
          placeholder="Username"
          value={formData.username}
          onChange={handleChange}
          required
        />
        <input
          className="rounded-lg border p-3"
          name="email"
          type="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          required
        />
        <input
          className="rounded-lg border p-3"
          name="password"
          type="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          required
        />
        <select className="rounded-lg border p-3" name="roleId" value={formData.roleId} onChange={handleChange}>
          {roleOptions.map((role) => (
            <option key={role.value} value={role.value}>
              {role.label}
            </option>
          ))}
        </select>

        {isAdmin ? (
          <input
            className="rounded-lg border p-3"
            name="adminKey"
            type="password"
            placeholder="Admin key"
            value={formData.adminKey}
            onChange={handleChange}
            required
          />
        ) : null}

        {showPatientFields ? (
          <>
            <input
              className="rounded-lg border p-3"
              name="age"
              type="number"
              min="0"
              placeholder="Age"
              value={formData.age}
              onChange={handleChange}
            />
            <input
              className="rounded-lg border p-3"
              name="gender"
              type="text"
              placeholder="Gender"
              value={formData.gender}
              onChange={handleChange}
            />
          </>
        ) : null}

        {isDoctor ? (
          <>
            <input
              className="rounded-lg border p-3"
              name="specialization"
              type="text"
              placeholder="Specialization"
              value={formData.specialization}
              onChange={handleChange}
            />
            <select
              className="rounded-lg border p-3"
              name="departmentId"
              value={formData.departmentId}
              onChange={handleChange}
            >
              {departments.length === 0 ? <option value="1">Department 1</option> : null}
              {departments.map((department) => (
                <option key={department.department_id} value={department.department_id}>
                  {department.department_id} - {department.department_name}
                </option>
              ))}
            </select>
          </>
        ) : null}

        {status.message ? (
          <p
            className={`rounded-lg px-4 py-3 text-sm md:col-span-2 ${
              status.type === "error" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"
            }`}
          >
            {status.message}
          </p>
        ) : null}

        <button
          className="rounded-lg bg-brand-700 p-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70 md:col-span-2"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Creating Account..." : "Create Account"}
        </button>

        <p className="text-center text-sm text-slate-600 md:col-span-2">
          Already have an account?{" "}
          <Link className="font-semibold text-brand-700 hover:text-brand-900" to="/login">
            Back to login
          </Link>
        </p>
      </form>
    </div>
  );
}
