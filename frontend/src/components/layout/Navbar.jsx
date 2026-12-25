import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <nav className="bg-slate-900 border-b border-slate-800 px-4 sm:px-6 py-4">
      <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-4">
        <Link to="/dashboard" className="text-2xl font-bold text-orange-500">
          Krikbuzz Live
        </Link>

        <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-sm">
          <Link to="/dashboard" className="text-slate-300 hover:text-orange-400">Dashboard</Link>
          <Link to="/ai?mode=commentary" className="text-slate-300 hover:text-orange-400">AI Commentary</Link>
          <Link to="/ai?mode=chat" className="text-slate-300 hover:text-orange-400">Ask AI</Link>
          {user?.role === "admin" && (
            <Link
              to="/admin/matches/new"
              className="bg-slate-800 hover:bg-slate-700 text-orange-300 px-3 py-2 rounded-lg"
            >
              Create Match
            </Link>
          )}
          <span className="text-slate-400 hidden sm:inline">
            {user?.name || user?.email} {user?.role === "admin" ? "(Admin)" : ""}
          </span>
          <button
            onClick={handleLogout}
            className="bg-orange-500 hover:bg-orange-600 px-4 py-2 rounded-lg font-semibold"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
