import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ModernLoginSignupProps {
  initialMode?: "login" | "signup";
  onSuccess?: () => void;
}

export default function ModernLoginSignup({
  initialMode = "login",
  onSuccess,
}: ModernLoginSignupProps) {
  const [isLogin, setIsLogin] = useState(initialMode === "login");
  const { login, signup } = useAuth();

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Signup form state
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");

  // Shared state
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ─── Validation helpers ──────────────────────────────────────────────────
  function validateEmail(email: string): string | null {
    if (!email.trim()) return "Email is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      return "Please enter a valid email";
    return null;
  }

  function validatePassword(password: string): string | null {
    if (!password) return "Password is required";
    if (password.length < 8)
      return "Password must be at least 8 characters";
    if (!/[a-zA-Z]/.test(password))
      return "Password must contain at least one letter";
    if (!/\d/.test(password))
      return "Password must contain at least one number";
    return null;
  }

  // ─── Handlers ────────────────────────────────────────────────────────────
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const emailErr = validateEmail(loginEmail);
    if (emailErr) { setError(emailErr); return; }
    const passErr = validatePassword(loginPassword);
    if (passErr) { setError(passErr); return; }

    setLoading(true);
    try {
      await login(loginEmail.trim(), loginPassword);
      onSuccess?.();
    } catch (err: any) {
      setError(err?.response?.data?.error || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!signupName.trim() || signupName.trim().length < 1) {
      setError("Name is required");
      return;
    }
    const emailErr = validateEmail(signupEmail);
    if (emailErr) { setError(emailErr); return; }
    const passErr = validatePassword(signupPassword);
    if (passErr) { setError(passErr); return; }

    setLoading(true);
    try {
      await signup(signupName.trim(), signupEmail.trim(), signupPassword);
      onSuccess?.();
    } catch (err: any) {
      setError(err?.response?.data?.error || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full px-3.5 py-2.5 rounded-lg border border-[#2A2A3D] bg-[#0A0A0F] text-[#E8E8F0] text-sm placeholder:text-[#565668] focus:outline-none focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1]/30 transition-colors";

  return (
    <div className="min-h-screen bg-[#0A0A0F] flex items-center justify-center relative overflow-hidden">
      {/* Subtle radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 40% at 50% 30%, rgba(99,102,241,0.07) 0%, transparent 70%)",
        }}
      />

      {/* Grid pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.025]"
        style={{
          backgroundImage:
            "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Card container */}
      <div className="relative z-10 w-full max-w-md mx-4">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#818CF8] flex items-center justify-center font-bold text-white text-sm shadow-lg shadow-indigo-500/20">
            P
          </div>
          <span className="font-semibold text-[#E8E8F0] tracking-tight text-lg">
            AI Parliament
          </span>
        </div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="bg-[#13131F] border border-[#2A2A3D] rounded-2xl p-8 shadow-2xl shadow-black/40"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={isLogin ? "login" : "signup"}
              initial={{ opacity: 0, x: isLogin ? -12 : 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: isLogin ? 12 : -12 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              <h1 className="text-2xl font-bold text-[#E8E8F0] mb-1 tracking-tight">
                {isLogin ? "Welcome back" : "Create your account"}
              </h1>
              <p className="text-sm text-[#8888A0] mb-6">
                {isLogin
                  ? "Sign in to continue to your debates"
                  : "Start debating with AI agents"}
              </p>

              {error && (
                <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium" role="alert">
                  {error}
                </div>
              )}

              <form
                onSubmit={isLogin ? handleLogin : handleSignup}
                className="space-y-3.5"
              >
                {!isLogin && (
                  <input
                    className={inputClass}
                    type="text"
                    placeholder="Full Name"
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    required
                  />
                )}
                <input
                  className={inputClass}
                  type="email"
                  placeholder="name@work-email.com"
                  value={isLogin ? loginEmail : signupEmail}
                  onChange={(e) =>
                    isLogin
                      ? setLoginEmail(e.target.value)
                      : setSignupEmail(e.target.value)
                  }
                  required
                />
                <div className="relative">
                  <input
                    className={inputClass}
                    type={showPassword ? "text" : "password"}
                    placeholder={
                      isLogin
                        ? "Password"
                        : "Password (min 8 chars, 1 letter, 1 number)"
                    }
                    value={isLogin ? loginPassword : signupPassword}
                    onChange={(e) =>
                      isLogin
                        ? setLoginPassword(e.target.value)
                        : setSignupPassword(e.target.value)
                    }
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8888A0] hover:text-[#E8E8F0] transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-lg bg-[#6366F1] text-white text-sm font-semibold hover:bg-[#5558E0] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {isLogin ? "Signing in..." : "Creating account..."}
                    </>
                  ) : (
                    <>
                      {isLogin ? "Continue with Email" : "Sign Up with Email"}
                    </>
                  )}
                </button>
              </form>

              <p className="text-center text-sm text-[#8888A0] mt-6">
                {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
                <button
                  onClick={() => {
                    setIsLogin(!isLogin);
                    setError("");
                  }}
                  className="text-[#818CF8] hover:text-[#6366F1] font-medium transition-colors"
                >
                  {isLogin ? "Sign Up" : "Sign In"}
                </button>
              </p>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
