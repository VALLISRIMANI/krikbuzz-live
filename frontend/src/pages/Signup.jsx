import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signup(form.name, form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Signup failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 text-white">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8"
      >
        <h1 className="text-3xl font-bold text-orange-500">
          Join Krikbuzz Live
        </h1>

        <p className="text-slate-400 mt-2 mb-7">
          Create your fan account.
        </p>

        {error && (
          <p className="bg-red-950 text-red-300 p-3 rounded-lg mb-4">
            {error}
          </p>
        )}

        <div className="space-y-4">
          <input
            name="name"
            placeholder="Full name"
            value={form.name}
            onChange={handleChange}
            required
            className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 outline-none"
          />

          <input
            name="email"
            type="email"
            placeholder="Email address"
            value={form.email}
            onChange={handleChange}
            required
            className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 outline-none"
          />

          <input
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
            className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 outline-none"
          />

          <button
            disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold p-3 rounded-lg"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </div>

        <p className="text-slate-400 text-sm mt-6 text-center">
          Already registered?{" "}
          <Link to="/login" className="text-orange-400">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Signup;