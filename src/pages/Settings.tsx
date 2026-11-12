import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Eye, EyeOff, Loader2, CheckCircle, ExternalLink, Key, LogOut } from "lucide-react";

const PROVIDER_DEFAULTS: Record<string, string> = {
  openrouter: "nvidia/nemotron-3.5-content-safety:free",
  groq: "llama-3.3-70b-versatile",
  gemini: "gemini-2.0-flash",
};

const PROVIDER_LINKS: Record<string, string> = {
  openrouter: "https://openrouter.ai/keys",
  groq: "https://console.groq.com/keys",
  gemini: "https://aistudio.google.com/apikey",
};

const PROVIDERS = [
  { id: "openrouter", label: "OpenRouter", desc: "Multiple models, free tier" },
  { id: "groq", label: "Groq", desc: "Fast inference, free tier" },
  { id: "gemini", label: "Google Gemini", desc: "Google AI models" },
  { id: "mock", label: "Mock Mode", desc: "Pre-scripted, no key needed" },
];

export default function Settings() {
  const { llmSettings, saveLLMSettings, clearLLMSettings, logout } = useAuth();
  const navigate = useNavigate();

  const [provider, setProvider] = useState("openrouter");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Initialize from existing settings
  useEffect(() => {
    if (llmSettings?.provider) {
      setProvider(llmSettings.provider);
      setModel(llmSettings.model || PROVIDER_DEFAULTS[llmSettings.provider] || "");
    }
  }, [llmSettings]);

  const handleProviderChange = (newProvider: string) => {
    setProvider(newProvider);
    setError("");
    setSuccess("");
    if (newProvider === "mock") {
      setApiKey("");
      setModel("");
    } else {
      setModel(PROVIDER_DEFAULTS[newProvider] || "");
    }
  };

  const handleSave = async () => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await saveLLMSettings(provider, apiKey, model || undefined);
      setSuccess(provider === "mock" ? "Mock mode enabled!" : "API key saved and verified!");
      setApiKey("");
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to save settings");
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async () => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await clearLLMSettings();
      setSuccess("LLM settings removed. Set up a new key to use real providers.");
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to remove settings");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div
      className="min-h-screen bg-[#0A0A0F] text-[#E8E8F0] flex flex-col font-sans selection:bg-[#6366F1] selection:text-white"
    >
      {/* Header */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-[#2A2A3D] max-w-3xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <Link to="/">
            <Button variant="outline" size="sm" className="text-xs text-[#E8E8F0] border-[#2A2A3D] hover:bg-[#13131F]/50">
              <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
              Home
            </Button>
          </Link>
          <div className="h-4 w-px bg-black/15" />
          <h2 className="font-display text-xl font-medium tracking-wide">LLM Settings</h2>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="text-xs text-[#8888A0] border-[#2A2A3D] hover:bg-[#13131F]/50"
          onClick={handleLogout}
        >
          <LogOut className="mr-1 h-3 w-3" />
          Logout
        </Button>
      </header>

      <main className="flex-1 px-4 py-8 md:py-12 max-w-2xl mx-auto w-full space-y-6">
        {/* Current status */}
        {llmSettings?.provider && (
          <div className="bg-[#13131F]/50 backdrop-blur-md rounded-xl border border-[#2A2A3D] p-4 flex items-center gap-3">
            <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" />
            <div className="text-xs">
              <span className="text-[#565668]">Current: </span>
              <span className="font-medium text-[#E8E8F0]">{llmSettings.provider}</span>
              {llmSettings.model && (
                <>
                  <span className="text-[#565668]"> · </span>
                  <span className="font-medium text-[#E8E8F0]">{llmSettings.model}</span>
                </>
              )}
              <span className="text-[#565668]"> · Key: </span>
              <span className={`font-medium ${llmSettings.has_key ? "text-emerald-400" : "text-amber-400"}`}>
                {llmSettings.has_key ? "Set" : "Not set"}
              </span>
            </div>
          </div>
        )}

        {/* Settings card */}
        <div className="bg-[#13131F]/60 backdrop-blur-md rounded-xl border border-[#2A2A3D] p-6 space-y-6">
          {/* Provider selection */}
          <div className="space-y-3">
            <label className="text-xs font-medium uppercase tracking-wider text-[#565668]">
              Select Provider
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {PROVIDERS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleProviderChange(p.id)}
                  className={`text-left p-3.5 rounded-xl border transition-all ${
                    provider === p.id
                      ? "bg-[#6366F1] text-white border-[#6366F1] shadow-[0_0_12px_rgba(82,102,235,0.2)]"
                      : "bg-[#13131F]/60 text-[#8888A0] border-[#2A2A3D] hover:bg-[#1C1C2E] hover:border-[#3A3A50]"
                  }`}
                >
                  <div className="text-sm font-medium">{p.label}</div>
                  <div className={`text-[10px] mt-0.5 ${provider === p.id ? "text-white/70" : "text-[#565668]"}`}>
                    {p.desc}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* API key input */}
          {provider !== "mock" && (
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wider text-[#565668]">
                API Key
              </label>
              <div className="relative">
                <input
                  type={showKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={`Enter your ${PROVIDERS.find((p) => p.id === provider)?.label} API key`}
                  className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-[#2A2A3D] bg-[#0A0A0F] text-[#E8E8F0] text-sm focus:outline-none focus:border-[#6366F1]/50 focus:ring-1 focus:ring-[#6366F1]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#565668] hover:text-[#8888A0]"
                >
                  {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <a
                href={PROVIDER_LINKS[provider]}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-[#6366F1] hover:underline"
              >
                Get an API key from {PROVIDERS.find((p) => p.id === provider)?.label}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}

          {/* Model input */}
          {provider !== "mock" && (
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wider text-[#565668]">
                Model <span className="text-[#565668] normal-case">(optional — defaults are pre-filled)</span>
              </label>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder={PROVIDER_DEFAULTS[provider]}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#2A2A3D] bg-[#0A0A0F] text-[#E8E8F0] text-sm focus:outline-none focus:border-[#6366F1]/50 focus:ring-1 focus:ring-[#6366F1]/20"
              />
            </div>
          )}

          {/* Error / Success messages */}
          {error && (
            <div className="rounded-lg border border-rose-300 bg-rose-50 p-3 text-xs text-rose-600 font-medium">
              {error}
            </div>
          )}
          {success && (
            <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-400 font-medium flex items-center gap-2">
              <CheckCircle className="h-4 w-4 shrink-0" />
              {success}
            </div>
          )}

          {/* Action buttons */}
          <div className="flex items-center gap-3 pt-2">
            <Button
              onClick={handleSave}
              disabled={loading || (provider !== "mock" && !apiKey.trim())}
              className="rounded-full px-6 py-2.5 text-sm font-semibold bg-[#6366F1] text-white hover:bg-[#5558E0] disabled:bg-black/10 disabled:text-[#565668] transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                  Validating...
                </>
              ) : (
                <>
                  <Key className="h-4 w-4 mr-1.5" />
                  Save Settings
                </>
              )}
            </Button>
            {llmSettings?.has_key && (
              <Button
                onClick={handleRemove}
                disabled={loading}
                variant="outline"
                className="rounded-full px-5 py-2.5 text-xs font-medium text-[#8888A0] border-[#2A2A3D] hover:bg-[#13131F]/50"
              >
                Remove Key
              </Button>
            )}
          </div>
        </div>

        {/* Info card */}
        <div className="bg-[#13131F]/40 backdrop-blur-sm rounded-xl border border-black/5 p-4 text-xs text-[#565668] leading-relaxed">
          <p>
            Your API key is encrypted before being stored in the database and is never
            exposed in API responses. You can update or remove it at any time. Mock mode
            uses pre-scripted responses and requires no key — useful for trying the app
            without an API key.
          </p>
        </div>
      </main>
    </div>
  );
}
