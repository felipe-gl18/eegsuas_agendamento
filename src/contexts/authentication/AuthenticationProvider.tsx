import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";

import { AuthenticationContext } from "./AuthenticationContext";

import type {
  AuthUser,
  LoginCredentials,
  RegisterData,
  ForgotPasswordData,
  ResetPasswordData,
  ChangePasswordData,
  UpdateProfileData,
  Unity,
  Occupation,
} from "./types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3333";

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH";
  body?: unknown;
}

// --------------------------------------------------------------------------
// API Request
// --------------------------------------------------------------------------

async function request<T = void>(
  path: string,
  { method = "GET", body }: RequestOptions = {},
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      credentials: "include",
      headers:
        body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Could not reach the server. Check your connection.");
  }

  if (!response.ok) {
    const data = await response.json().catch(() => null);

    const message = Array.isArray(data?.message)
      ? data.message.join(" ")
      : data?.message;

    throw new Error(message || "Something went wrong. Please try again.");
  }

  if (response.status === 204) return undefined as T;

  return (await response.json()) as T;
}

// --------------------------------------------------------------------------
// Helpers
// --------------------------------------------------------------------------

function handleApiError(err: unknown, fallback: string, title: string): string {
  const message = err instanceof Error ? err.message : fallback;

  toast.error(title, {
    description: message,
    position: "top-center",
  });

  return message;
}

// --------------------------------------------------------------------------
// Provider
// --------------------------------------------------------------------------

interface AuthenticationProviderProps {
  children: ReactNode;
}

export function AuthenticationProvider({
  children,
}: AuthenticationProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [unities, setUnities] = useState<Unity[]>([]);
  const [occupations, setOccupations] = useState<Occupation[]>([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isAuthenticated = !!user;
  const isSuperAdmin = user?.role === "SUPER_ADMIN";
  const isAdmin = isSuperAdmin || user?.role === "ADMIN";

  // Checks the current authentication session.
  const refreshSession = useCallback(async () => {
    try {
      const currentUser = await request<AuthUser>("/auth/me");
      setUser(currentUser);
    } catch {
      setUser(null);
    } finally {
      setIsInitializing(false);
    }
  }, []);

  // Login
  const login = useCallback(async (credentials: LoginCredentials) => {
    setIsLoading(true);
    setError(null);

    try {
      const loggedUser = await request<AuthUser>("/auth/login", {
        method: "POST",
        body: {
          email: credentials.email,
          password: credentials.password,
        },
      });

      setUser(loggedUser);
    } catch (err) {
      const message = handleApiError(
        err,
        "Unable to authenticate.",
        "Login failed",
      );

      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Register
  const register = useCallback(async (data: RegisterData) => {
    setIsLoading(true);
    setError(null);

    try {
      await request("/auth/register", {
        method: "POST",
        body: {
          name: data.name,
          email: data.email,
          cpf: data.cpf,
          password: data.password,
          unityId: data.unityId,
          occupationId: data.occupationId,
        },
      });
    } catch (err) {
      const message = handleApiError(
        err,
        "Unable to create your account.",
        "Registration failed",
      );

      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Logout
  const logout = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      await request("/auth/logout", { method: "POST" });

      setUser(null);
    } catch (err) {
      const message = handleApiError(err, "Unable to logout.", "Logout failed");

      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Forgot password
  const forgotPassword = useCallback(async (data: ForgotPasswordData) => {
    setIsLoading(true);
    setError(null);

    try {
      await request("/auth/forgot-password", {
        method: "POST",
        body: { email: data.email },
      });
    } catch (err) {
      const message = handleApiError(
        err,
        "Unable to request password recovery.",
        "Password recovery failed",
      );

      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Reset password
  const resetPassword = useCallback(async (data: ResetPasswordData) => {
    setIsLoading(true);
    setError(null);

    try {
      await request("/auth/reset-password", {
        method: "POST",
        body: { token: data.token, password: data.password },
      });
    } catch (err) {
      const message = handleApiError(
        err,
        "Unable to reset password.",
        "Password reset failed",
      );

      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Change password
  const changePassword = useCallback(async (data: ChangePasswordData) => {
    setIsLoading(true);
    setError(null);

    try {
      await request("/auth/change-password", {
        method: "PATCH",
        body: data,
      });
    } catch (err) {
      const message = handleApiError(
        err,
        "Unable to change password.",
        "Password change failed",
      );

      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Update profile
  const updateProfile = useCallback(async (data: UpdateProfileData) => {
    setIsLoading(true);
    setError(null);

    try {
      await request("/users/me", {
        method: "PATCH",
        body: data,
      });

      setUser((currentUser) => {
        if (!currentUser) {
          throw new Error("User is not authenticated.");
        }

        return {
          ...currentUser,
          ...data,
        };
      });
    } catch (err) {
      const message = handleApiError(
        err,
        "Unable to update profile.",
        "Profile update failed",
      );

      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Loads registration options.
  const fetchRegistrationOptions = useCallback(async () => {
    setIsLoadingOptions(true);
    setError(null);

    try {
      const [unitiesData, occupationsData] = await Promise.all([
        request<Unity[]>("/unities"),
        request<Occupation[]>("/occupations"),
      ]);

      setUnities(unitiesData);
      setOccupations(occupationsData);
    } catch (err) {
      const message = handleApiError(
        err,
        "Unable to load the registration options.",
        "Error loading registration options",
      );

      setError(message);
      throw err;
    } finally {
      setIsLoadingOptions(false);
    }
  }, []);

  // ------------------------------------------------------------------------
  // Utilities
  // ------------------------------------------------------------------------

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Initial session check
  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  // ------------------------------------------------------------------------
  // Context value
  // ------------------------------------------------------------------------

  const value = useMemo(
    () => ({
      user,
      unities,
      occupations,
      isAuthenticated,
      isAdmin,
      isSuperAdmin,
      isLoading,
      isInitializing,
      error,
      isLoadingOptions,
      login,
      register,
      logout,
      forgotPassword,
      resetPassword,
      changePassword,
      updateProfile,
      refreshSession,
      fetchRegistrationOptions,
      clearError,
    }),
    [
      user,
      unities,
      occupations,
      isAuthenticated,
      isAdmin,
      isSuperAdmin,
      isLoading,
      isInitializing,
      error,
      isLoadingOptions,
      login,
      register,
      logout,
      forgotPassword,
      resetPassword,
      changePassword,
      updateProfile,
      refreshSession,
      fetchRegistrationOptions,
      clearError,
    ],
  );

  return (
    <AuthenticationContext.Provider value={value}>
      {children}
    </AuthenticationContext.Provider>
  );
}
