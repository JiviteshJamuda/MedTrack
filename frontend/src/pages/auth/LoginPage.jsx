import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { isAuthenticated, setAuthSession, getStoredUser } from "../../utils/auth";
import { API_BASE_URL } from "../../utils/api";
import { rolePaths } from "../../utils/roleMap";

const initialForm = {
  email: "",
  password: ""
};

export default function LoginPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialForm);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated()) {
      const user = getStoredUser();
      navigate(rolePaths[user?.role_name] || "/", { replace: true });
    }
  }, [navigate]);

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

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: formData.email.trim(),
          password: formData.password
        })
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "Login failed. Please try again.");
      }

      setAuthSession({ token: result.token, user: result.user });

      const redirectPath = result.redirectTo || rolePaths[result.user?.role_name] || "/login";

      setStatus({
        type: "success",
        message: "Login successful. Redirecting..."
      });
      setFormData(initialForm);
      window.setTimeout(() => navigate(redirectPath), 800);
    } catch (error) {
      setStatus({
        type: "error",
        message: error.message || "Unable to sign in right now."
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-50 to-slate-200 p-6">
      <form className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl" onSubmit={handleSubmit}>
        <h1 className="mb-6 text-3xl font-bold text-slate-900">Login to MedTrack</h1>
        <div className="space-y-4">
          <input
            className="w-full rounded-lg border p-3"
            name="email"
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <input
            className="w-full rounded-lg border p-3"
            name="password"
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
          />
          {status.message ? (
            <p
              className={`rounded-lg px-4 py-3 text-sm ${
                status.type === "error" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"
              }`}
            >
              {status.message}
            </p>
          ) : null}
          <button
            className="w-full rounded-lg bg-brand-700 p-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Signing In..." : "Sign In"}
          </button>
        </div>
        <p className="mt-6 text-center text-sm text-slate-600">
          New to MedTrack?{" "}
          <Link className="font-semibold text-brand-700 hover:text-brand-900" to="/register">
            Create an account
          </Link>
        </p>
      </form>
    </div>
  );
}
