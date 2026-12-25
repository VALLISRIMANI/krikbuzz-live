import { Navigate, Route, Routes } from "react-router-dom";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import MatchCentre from "./pages/MatchCentre";
import MatchAI from "./pages/MatchAI";
import AIHub from "./pages/AIHub";
import CreateMatch from "./pages/CreateMatch";

import ProtectedRoute from "./routes/ProtectedRoute";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/matches/:matchId" element={<MatchCentre />} />
        <Route path="/matches/:matchId/ai" element={<MatchAI />} />
        <Route path="/ai" element={<AIHub />} />
        <Route path="/ai/:matchId/commentary" element={<MatchAI mode="commentary" />} />
        <Route path="/ai/:matchId/chat" element={<MatchAI mode="chat" />} />
        <Route element={<ProtectedRoute requiredRole="admin" />}>
          <Route path="/admin/matches/new" element={<CreateMatch />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
