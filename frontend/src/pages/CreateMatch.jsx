import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import BackButton from "../components/layout/BackButton";
import { createMatch } from "../services/matchService";

const initialForm = { name: "", team1: "", team2: "", oversPerInnings: "20" };

function CreateMatch() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm(previous => ({ ...previous, [name]: value }));
    setErrors(previous => ({ ...previous, [name]: "" }));
    setError("");
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 3) next.name = "Match name must contain at least 3 characters.";
    if (form.team1.trim().length < 2) next.team1 = "Enter Team 1 (at least 2 characters).";
    if (form.team2.trim().length < 2) next.team2 = "Enter Team 2 (at least 2 characters).";
    if (form.team1.trim() && form.team2.trim() && form.team1.trim().toLowerCase() === form.team2.trim().toLowerCase()) next.team2 = "Team 1 and Team 2 must be different.";
    const overs = Number(form.oversPerInnings);
    if (!Number.isInteger(overs) || overs < 1 || overs > 50) next.oversPerInnings = "Enter a whole number between 1 and 50.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (!validate()) return;

    setLoading(true);
    try {
      const result = await createMatch({
        ...form,
        oversPerInnings: Number(form.oversPerInnings),
      });
      navigate(`/matches/${result.match.slug}`, { replace: true });
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (Array.isArray(apiErrors)) {
        const mapped = {};
        apiErrors.forEach(item => { if (item.field) mapped[item.field] = item.message; });
        setErrors(mapped);
      }
      setError(err.response?.data?.message || "Unable to create match. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = field => `w-full rounded-lg bg-slate-800 border ${errors[field] ? "border-red-500" : "border-slate-700"} px-4 py-3 outline-none focus:border-orange-500`;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-8">
        <BackButton />
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8">
          <p className="text-orange-400 text-sm font-semibold uppercase">Admin panel</p>
          <h1 className="text-3xl font-bold mt-2">Create a Match</h1>
          <p className="text-slate-400 mt-2 mb-7">Add the match details. It will be created as Scheduled.</p>

          {error && <p role="alert" className="bg-red-950 text-red-300 p-3 rounded-lg mb-5">{error}</p>}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {[
              { name: "name", label: "Match name", placeholder: "e.g. India vs Australia Final", type: "text" },
              { name: "team1", label: "Team 1 (Batting first)", placeholder: "e.g. India", type: "text" },
              { name: "team2", label: "Team 2", placeholder: "e.g. Australia", type: "text" },
            ].map(field => (
              <div key={field.name}>
                <label htmlFor={field.name} className="block text-sm text-slate-300 mb-2">{field.label}</label>
                <input id={field.name} name={field.name} type={field.type} value={form[field.name]} onChange={handleChange} placeholder={field.placeholder} className={inputClass(field.name)} />
                {errors[field.name] && <p className="text-red-400 text-sm mt-1">{errors[field.name]}</p>}
              </div>
            ))}

            <div>
              <label htmlFor="oversPerInnings" className="block text-sm text-slate-300 mb-2">Overs per innings</label>
              <input id="oversPerInnings" name="oversPerInnings" type="number" min="1" max="50" step="1" value={form.oversPerInnings} onChange={handleChange} className={inputClass("oversPerInnings")} />
              {errors.oversPerInnings && <p className="text-red-400 text-sm mt-1">{errors.oversPerInnings}</p>}
            </div>

            <button disabled={loading} className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 rounded-lg py-3 font-semibold">
              {loading ? "Creating match..." : "Create Match"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

export default CreateMatch;
