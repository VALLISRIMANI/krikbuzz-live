import { useLocation, useNavigate } from "react-router-dom";

function BackButton({ fallback = "/dashboard", label = "Back" }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleBack = () => {
    if (location.key && location.key !== "default") {
      navigate(-1);
    } else {
      navigate(fallback, { replace: true });
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-orange-400 mb-5"
    >
      <span aria-hidden="true">←</span> {label}
    </button>
  );
}

export default BackButton;
