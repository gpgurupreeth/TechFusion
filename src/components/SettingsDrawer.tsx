import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import {
  X,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle,
  ExternalLink,
  Key,
  AlertCircle,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Config                                                            */
/* ------------------------------------------------------------------ */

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

/* ------------------------------------------------------------------ */
/*  Props                                                             */
/* ------------------------------------------------------------------ */

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
}

/* ------------------------------------------------------------------ */
/*  Component                                                         */
/* ------------------------------------------------------------------ */

export default function SettingsDrawer({ open, onClose }: SettingsDrawerProps) {
  const { llmSettings, saveLLMSettings, clearLLMSettings } = useAuth();

  const [provider, setProvider] = useState("openrouter");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Sync from existing settings whenever drawer opens
  useEffect(() => {
    if (open && llmSettings?.provider) {
      setProvider(llmSettings.provider);
      setModel(llmSettings.model ?? PROVIDER_DEFAULTS[llmSettings.provider] ?? "");
    }
    if (!open) {
      // Reset transient state when closing
      setApiKey("");
      setError("");
      setSuccess("");
      setShowKey(false);
    }
  }, [open, llmSettings]);

  const handleProviderChange = (p: string) => {
    setProvider(p);
    setError("");
    setSuccess("");
    setApiKey("");
    setModel(p === "mock" ? "" : (PROVIDER_DEFAULTS[p] ?? ""));
  };

  const handleSave = async () => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await saveLLMSettings(provider, apiKey, model || undefined);
      setSuccess(provider === "mock" ? "Mock mode enabled!" : "API key saved!");
      setApiKey("");
    } catch (err: any) {
      setError(err?.response?.data?.error ?? "Failed to save — please try again.");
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
      setSuccess("Settings removed. Add a new key to continue.");
      setProvider("openrouter");
      setModel(PROVIDER_DEFAULTS["openrouter"]);
    } catch (err: any) {
      setError(err?.response?.data?.error ?? "Failed to remove settings.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          />

          {/* Drawer panel */}
          <motion.aside
            key="drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed top-0 right-0 h-full w-full max-w-sm z-50 bg-[#13131F] border-l border-[#2A2A3D] shadow-2xl shadow-black/60 flex flex-col overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#2A2A3D] shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#6366F1]/15 border border-[#6366F1]/25 flex items-center justify-center">
                  <Key className="w-3.5 h-3.5 text-[#6366F1]" />
                </div>
                <h2 className="text-sm font-semibold text-[#E8E8F0] tracking-tight">
                  LLM Settings
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-[#565668] hover:text-[#E8E8F0] hover:bg-[#1C1C2E] transition-colors"
                aria-label="Close settings"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 px-6 py-6 space-y-6">

              {/* Current status banner */}
              {llmSettings?.provider ? (
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-emerald-500/8 border border-emerald-500/15">
                  <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                  <div className="text-xs leading-relaxed">
                    <span className="font-medium text-[#E8E8F0]">{llmSettings.provider}</span>
                    {llmSettings.model && (
                      <span className="text-[#565668]"> · {llmSettings.model}</span>
                    )}
                    <br />
                    <span className="text-[#565668]">Key: </span>
                    <span className={llmSettings.has_key ? "text-emerald-400" : "text-amber-400"}>
                      {llmSettings.has_key ? "Configured ✓" : "Not set"}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-500/8 border border-amber-500/15">
                  <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                  <p className="text-xs text-amber-300 leading-relaxed">
                    No provider configured. Select one below and add your API key to start debating.
                  </p>
                </div>
              )}

              {/* Provider grid */}
              <div className="space-y-2.5">
                <label className="text-[10px] font-semibold uppercase tracking-widest text-[#565668]">
                  Provider
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {PROVIDERS.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => handleProviderChange(p.id)}
                      className={`text-left p-3 rounded-xl border transition-all ${
                        provider === p.id
                          ? "bg-[#6366F1] text-white border-[#6366F1] shadow-[0_0_12px_rgba(99,102,241,0.2)]"
                          : "bg-[#0A0A0F] text-[#8888A0] border-[#2A2A3D] hover:bg-[#1C1C2E] hover:border-[#3A3A50]"
                      }`}
                    >
                      <div className="text-xs font-semibold">{p.label}</div>
                      <div className={`text-[10px] mt-0.5 ${provider === p.id ? "text-white/65" : "text-[#565668]"}`}>
                        {p.desc}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* API key input */}
              {provider !== "mock" && (
                <div className="space-y-2">
                  <label className="text-[10px] font-semibold uppercase tracking-widest text-[#565668]">
                    API Key
                  </label>
                  <div className="relative">
                    <input
                      type={showKey ? "text" : "password"}
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder={
                        llmSettings?.has_key && llmSettings.provider === provider
                          ? "Enter new key to replace current"
                          : `Paste your ${PROVIDERS.find((p2) => p2.id === provider)?.label} key`
                      }
                      className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-[#2A2A3D] bg-[#0A0A0F] text-[#E8E8F0] text-xs placeholder:text-[#565668] focus:outline-none focus:border-[#6366F1]/50 focus:ring-1 focus:ring-[#6366F1]/20 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowKey(!showKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#565668] hover:text-[#8888A0] transition-colors"
                    >
                      {showKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                  <a
                    href={PROVIDER_LINKS[provider]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[10px] text-[#6366F1] hover:underline"
                  >
                    Get a free key from {PROVIDERS.find((p2) => p2.id === provider)?.label}
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                </div>
              )}

              {/* Model override */}
              {provider !== "mock" && (
                <div className="space-y-2">
                  <label className="text-[10px] font-semibold uppercase tracking-widest text-[#565668]">
                    Model <span className="normal-case font-normal">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder={PROVIDER_DEFAULTS[provider]}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#2A2A3D] bg-[#0A0A0F] text-[#E8E8F0] text-xs placeholder:text-[#565668] focus:outline-none focus:border-[#6366F1]/50 focus:ring-1 focus:ring-[#6366F1]/20 transition-colors"
                  />
                </div>
              )}

              {/* Feedback */}
              {error && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-rose-500/8 border border-rose-500/20 text-xs text-rose-400">
                  <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                  {error}
                </div>
              )}
              {success && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-emerald-500/8 border border-emerald-500/20 text-xs text-emerald-400">
                  <CheckCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                  {success}
                </div>
              )}

              {/* Actions */}
              <div className="space-y-2.5">
                <button
                  onClick={handleSave}
                  disabled={loading || (provider !== "mock" && !apiKey.trim() && !llmSettings?.has_key)}
                  className="w-full py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 bg-[#6366F1] text-white hover:bg-[#5558E0] disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-500/15 active:scale-[0.98]"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Key className="h-3.5 w-3.5" />
                      {provider === "mock" ? "Enable Mock Mode" : (llmSettings?.has_key && llmSettings.provider === provider ? "Update Settings" : "Save API Key")}
                    </>
                  )}
                </button>

                {llmSettings?.has_key && (
                  <button
                    onClick={handleRemove}
                    disabled={loading}
                    className="w-full py-2.5 rounded-xl text-xs font-medium text-[#8888A0] border border-[#2A2A3D] hover:bg-[#1C1C2E] hover:text-[#E8E8F0] disabled:opacity-40 transition-all active:scale-[0.98]"
                  >
                    Remove Key
                  </button>
                )}
              </div>
            </div>

            {/* Footer note */}
            <div className="px-6 pb-6 shrink-0">
              <p className="text-[10px] text-[#565668] leading-relaxed">
                Your API key is encrypted before storage and never exposed in responses.
                Mock mode uses pre-scripted debates — useful without a key.
              </p>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
