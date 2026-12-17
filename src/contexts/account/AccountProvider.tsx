import { useCallback, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { AccountContext } from "./AccountContext";

import type {
  AccountMessage,
  AccountProfile,
  ChangePasswordDTO,
  DeleteAccountDTO,
  UpdateProfileDTO,
} from "./types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3333";

interface RequestOptions {
  method?: "GET" | "POST" | "DELETE" | "PATCH";
  /** Objeto (enviado como JSON) ou FormData (enviado como multipart). */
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

  const isFormData = body instanceof FormData;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      credentials: "include",
      headers:
        body !== undefined && !isFormData
          ? { "Content-Type": "application/json" }
          : undefined,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
    });
  } catch {
    throw new Error(
      "Não foi possível conectar ao servidor. Verifique sua conexão.",
    );
  }

  if (!response.ok) {
    const data = await response.json().catch(() => null);

    const message = Array.isArray(data?.message)
      ? data.message.join(" ")
      : data?.message;

    throw new Error(message || "Ocorreu um erro. Tente novamente.");
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

// --------------------------------------------------------------------------
// Helpers
// --------------------------------------------------------------------------

function getErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

function handleApiError(err: unknown, fallback: string, title: string) {
  const message = getErrorMessage(err, fallback);

  toast.error(title, {
    description: message,
    position: "top-center",
  });

  return message;
}

// --------------------------------------------------------------------------
// Provider
// --------------------------------------------------------------------------

interface AccountProviderProps {
  children: ReactNode;
}

export function AccountProvider({ children }: AccountProviderProps) {
  // ------------------------------------------------------------------------
  // State
  // ------------------------------------------------------------------------

  const [profile, setProfile] = useState<AccountProfile | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const lastProfileRequest = useRef(0);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // ------------------------------------------------------------------------
  // Profile
  // ------------------------------------------------------------------------

  const fetchProfile = useCallback(async () => {
    const requestId = ++lastProfileRequest.current;

    setIsLoading(true);
    setError(null);

    try {
      const data = await request<AccountProfile>("/account");

      if (requestId !== lastProfileRequest.current) return;

      setProfile(data);
    } catch (err) {
      if (requestId !== lastProfileRequest.current) return;

      const message = handleApiError(
        err,
        "Erro ao carregar os dados da conta.",
        "Erro ao carregar perfil",
      );

      setError(message);
    } finally {
      if (requestId === lastProfileRequest.current) {
        setIsLoading(false);
      }
    }
  }, []);

  const updateProfile = useCallback(async (data: UpdateProfileDTO) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const updated = await request<AccountProfile>("/account", {
        method: "PATCH",
        body: data,
      });

      lastProfileRequest.current++;

      setProfile(updated);

      return updated;
    } catch (err) {
      const message = handleApiError(
        err,
        "Erro ao atualizar o perfil.",
        "Erro ao atualizar perfil",
      );

      setError(message);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  // ------------------------------------------------------------------------
  // Password
  // ------------------------------------------------------------------------

  const changePassword = useCallback(async (data: ChangePasswordDTO) => {
    setIsSubmitting(true);
    setError(null);

    try {
      return await request<AccountMessage>("/account/password", {
        method: "PATCH",
        body: data,
      });
    } catch (err) {
      const message = handleApiError(
        err,
        "Erro ao alterar a senha.",
        "Erro ao alterar senha",
      );

      setError(message);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  // ------------------------------------------------------------------------
  // Delete account
  // ------------------------------------------------------------------------

  const deleteAccount = useCallback(async (data: DeleteAccountDTO) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const result = await request<AccountMessage>("/account", {
        method: "DELETE",
        body: data,
      });

      lastProfileRequest.current++;

      setProfile(null);

      return result;
    } catch (err) {
      const message = handleApiError(
        err,
        "Erro ao excluir a conta.",
        "Erro ao excluir conta",
      );

      setError(message);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  // ------------------------------------------------------------------------
  // Provider value
  // ------------------------------------------------------------------------

  return (
    <AccountContext.Provider
      value={{
        profile,

        isLoading,
        isSubmitting,

        error,

        fetchProfile,
        updateProfile,
        changePassword,
        deleteAccount,

        setProfile,
        clearError,
      }}
    >
      {children}
    </AccountContext.Provider>
  );
}
