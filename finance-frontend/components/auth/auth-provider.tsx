"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  fetchCurrentUser,
  loginRequest,
  logoutRequest,
  registerRequest,
} from "@/lib/api/auth";
import { AUTH_UNAUTHORIZED_EVENT } from "@/lib/api/client";
import { normalizeApiError } from "@/lib/utils/errors";
import type { LoginPayload, RegisterPayload, User } from "@/types/auth";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

interface AuthContextValue {
  user: User | null;
  status: AuthStatus;
  sessionError: string | null;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [sessionError, setSessionError] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    fetchCurrentUser()
      .then((response) => {
        if (isCancelled) {
          return;
        }

        setUser(response.data);
        setStatus("authenticated");
        setSessionError(null);
      })
      .catch((error: unknown) => {
        if (isCancelled) {
          return;
        }

        const normalized = normalizeApiError(error);
        setUser(null);
        setStatus("unauthenticated");
        setSessionError(
          normalized.status === null || normalized.status >= 500 ? normalized.message : null,
        );
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      setStatus("unauthenticated");
      setSessionError(null);
    };

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    setSessionError(null);
    const response = await loginRequest(payload);
    setUser(response.data);
    setStatus("authenticated");
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    setSessionError(null);
    const response = await registerRequest(payload);
    setUser(response.data);
    setStatus("authenticated");
  }, []);

  const logout = useCallback(async () => {
    await logoutRequest().catch(() => undefined);
    setUser(null);
    setStatus("unauthenticated");
    setSessionError(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, status, sessionError, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth harus dipakai di dalam AuthProvider.");
  }

  return context;
}
