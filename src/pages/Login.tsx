import { useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import ModernLoginSignup from "@/components/ui/modern-login-signup";

export default function Login() {
  const { user, llmSettings, loading } = useAuth();
  const navigate = useNavigate();

  // If already authenticated, go to settings if no key, otherwise home
  useEffect(() => {
    if (!loading && user) {
      if (llmSettings === null) {
        // Settings still loading — wait for the useEffect in AuthContext to fetch
        return;
      }
      if (!llmSettings?.provider) {
        navigate("/settings", { replace: true });
      } else {
        navigate("/?tab=1", { replace: true });
      }
    }
  }, [user, llmSettings, loading, navigate]);

  if (loading) return null;

  if (user) {
    // Fallback while llmSettings is being fetched
    return <Navigate to="/" replace />;
  }

  const handleSuccess = () => {
    // After login, llmSettings will load via AuthContext useEffect.
    // The useEffect above will handle the redirect once llmSettings arrives.
    // We navigate to "/" as a placeholder — the effect fires immediately after.
    navigate("/", { replace: true });
  };

  return (
    <ModernLoginSignup
      initialMode="login"
      onSuccess={handleSuccess}
    />
  );
}
