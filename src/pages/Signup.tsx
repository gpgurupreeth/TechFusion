import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import ModernLoginSignup from "@/components/ui/modern-login-signup";

export default function Signup() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // If already authenticated, redirect to settings (new user needs to set API key)
  if (user) {
    return <Navigate to="/settings" replace />;
  }

  return (
    <ModernLoginSignup
      initialMode="signup"
      // New accounts always go to settings first — no API key exists yet
      onSuccess={() => navigate("/settings", { replace: true })}
    />
  );
}
