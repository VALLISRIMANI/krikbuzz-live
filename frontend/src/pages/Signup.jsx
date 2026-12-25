import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import BackButton from "../components/layout/BackButton";

const validateForm = (form) => {
  const errors = {};
  const name = form.name.trim();
  const email = form.email.trim();

  if (!name) errors.name = "Enter your full name.";
  else if (name.length < 2) errors.name = "Name must contain at least 2 characters.";
  else if (name.length > 100) errors.name = "Name cannot exceed 100 characters.";

  if (!email) errors.email = "Enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter a valid email address.";
  else if (email.length > 255) errors.email = "Email cannot exceed 255 characters.";

  if (!form.password) errors.password = "Enter a password.";
  else if (form.password.length < 8) errors.password = "Password must contain at least 8 characters.";
  else if (form.password.length > 72) errors.password = "Password cannot exceed 72 characters.";

  return errors;
};

function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm(previous => ({ ...previous, [name]: value }));
    setErrors(previous => ({ ...previous, [name]: "" }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const validationErrors = validateForm(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;

    setLoading(true);
    try {
      await signup(form.name.trim(), form.email.trim(), form.password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (Array.isArray(apiErrors)) {
        const mapped = {};
        apiErrors.forEach(item => {
          if (item.field) mapped[item.field] = item.message;
        });
        setErrors(mapped);
      }
      setError(err.response?.data?.message || err.message || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fieldClass = (field) =>
    `w-full p-3 rounded-lg bg-slate-800 border ${errors[field] ? "border-red-500" : "border-slate-700"} outline-none focus:border-orange-500`;

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-8 text-white">
      <form onSubmit={handleSubmit} noValidate className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8">
        <BackButton fallback="/login" label="Back" />
        <h1 className="text-3xl font-bold text-orange-500">Join Krikbuzz Live</h1>
        <p className="text-slate-400 mt-2 mb-7">Create your fan account.</p>

        {error && !Object.keys(errors).length && (
          <p role="alert" className="bg-red-950 text-red-300 p-3 rounded-lg mb-4">{error}</p>
        )}
        {error && Object.keys(errors).length > 0 && (
          <p role="alert" className="bg-red-950 text-red-300 p-3 rounded-lg mb-4">{error}</p>
        )}

        <div className="space-y-4">
          <div>
            <label htmlFor="signup-name" className="block text-sm text-slate-300 mb-1">Full name</label>
            <input id="signup-name" name="name" placeholder="Enter your full name" value={form.name} onChange={handleChange} aria-invalid={!!errors.name} aria-describedby={errors.name ? "signup-name-error" : undefined} className={fieldClass("name")} />
            {errors.name && <p id="signup-name-error" className="text-red-400 text-sm mt-1">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="signup-email" className="block text-sm text-slate-300 mb-1">Email address</label>
            <input id="signup-email" name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handleChange} aria-invalid={!!errors.email} aria-describedby={errors.email ? "signup-email-error" : undefined} className={fieldClass("email")} />
            {errors.email && <p id="signup-email-error" className="text-red-400 text-sm mt-1">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="signup-password" className="block text-sm text-slate-300 mb-1">Password</label>
            <input id="signup-password" name="password" type="password" placeholder="At least 8 characters" value={form.password} onChange={handleChange} aria-invalid={!!errors.password} aria-describedby={errors.password ? "signup-password-error" : "signup-password-help"} className={fieldClass("password")} />
            {errors.password ? <p id="signup-password-error" className="text-red-400 text-sm mt-1">{errors.password}</p> : <p id="signup-password-help" className="text-xs text-slate-500 mt-1">Use 8–72 characters.</p>}
          </div>

          <button disabled={loading} className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold p-3 rounded-lg">
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </div>

        <p className="text-slate-400 text-sm mt-6 text-center">
          Already registered? <Link to="/login" className="text-orange-400 hover:underline">Login</Link>
        </p>
      </form>
    </div>
  );
}

export default Signup;
