import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import axios from "axios";

interface User {
  id: string;
  name: string;
  email: string;
}

interface LLMSettings {
  provider: string | null;
  model: string | null;
  has_key: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  llmSettings: LLMSettings | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  fetchLLMSettings: () => Promise<void>;
  saveLLMSettings: (provider: string, apiKey: string, model?: string) => Promise<void>;
  clearLLMSettings: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [llmSettings, setLLMSettings] = useState<LLMSettings | null>(null);

  // Restore session on mount
  useEffect(() => {
    let cancelled = false;
    axios
      .get<{ user: User }>("/api/auth/me")
      .then((res) => {
        if (!cancelled) setUser(res.data.user);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch LLM settings whenever user changes
  const fetchLLMSettings = useCallback(async () => {
    try {
      const res = await axios.get<LLMSettings>("/api/user/llm-settings");
      setLLMSettings(res.data);
    } catch {
      setLLMSettings(null);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchLLMSettings();
    } else {
      setLLMSettings(null);
    }
  }, [user, fetchLLMSettings]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await axios.post<{ user: User }>("/api/auth/login", {
      email,
      password,
    });
    setUser(res.data.user);
  }, []);

  const signup = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await axios.post<{ user: User }>("/api/auth/signup", {
        name,
        email,
        password,
      });
      setUser(res.data.user);
    },
    []
  );

  const logout = useCallback(async () => {
    await axios.post("/api/auth/logout");
    setUser(null);
    setLLMSettings(null);
  }, []);

  const saveLLMSettings = useCallback(
    async (provider: string, apiKey: string, model?: string) => {
      await axios.post("/api/user/llm-settings", {
        provider,
        api_key: apiKey,
        model: model || null,
      });
      await fetchLLMSettings();
    },
    [fetchLLMSettings]
  );

  const clearLLMSettings = useCallback(async () => {
    await axios.delete("/api/user/llm-settings");
    await fetchLLMSettings();
  }, [fetchLLMSettings]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        llmSettings,
        login,
        signup,
        logout,
        fetchLLMSettings,
        saveLLMSettings,
        clearLLMSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
