import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2 } from "lucide-react";

export default function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading, llmSettings } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0F] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#6366F1]" />
      </div>
    );
  }

  // Not logged in → go to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Logged in but no LLM provider set up yet → force settings page
  // Skip this guard if already on /settings to avoid redirect loop
  const isSettingsPage = location.pathname === "/settings";
  if (!isSettingsPage && llmSettings !== null && !llmSettings?.provider) {
    return <Navigate to="/settings" replace />;
  }

  return <>{children}</>;
}
