import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import BackButton from "../components/layout/BackButton";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (!email.trim()) return setError("Enter your email address.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Enter a valid email address.");
    if (!password) return setError("Enter your password.");

    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-8 text-white">
      <form onSubmit={handleSubmit} noValidate className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8">
        <BackButton fallback="/signup" />
        <h1 className="text-3xl font-bold text-orange-500">Welcome Back</h1>
        <p className="text-slate-400 mt-2 mb-7">Login to follow live cricket.</p>
        {error && <p role="alert" className="bg-red-950 text-red-300 p-3 rounded-lg mb-4">{error}</p>}
        <div className="space-y-4">
          <div><label htmlFor="login-email" className="block text-sm text-slate-300 mb-1">Email address</label><input id="login-email" type="email" value={email} onChange={event => setEmail(event.target.value)} className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 outline-none focus:border-orange-500" /></div>
          <div><label htmlFor="login-password" className="block text-sm text-slate-300 mb-1">Password</label><input id="login-password" type="password" value={password} onChange={event => setPassword(event.target.value)} className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 outline-none focus:border-orange-500" /></div>
          <button disabled={loading} className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold p-3 rounded-lg">{loading ? "Logging in..." : "Login"}</button>
        </div>
        <p className="text-slate-400 text-sm mt-6 text-center">New to Krikbuzz? <Link to="/signup" className="text-orange-400">Create account</Link></p>
      </form>
    </div>
  );
}

export default Login;
