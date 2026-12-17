import { useCallback, useRef, useState, type ReactNode } from "react";

import { UsersContext } from "./UsersContext";

import type {
  UserListItem,
  UserDetails,
  Paginated,
  PaginationMeta,
  PaginationParams,
  UserEnrollment,
  CreateAdminData,
} from "./types";
import { toast } from "sonner";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3333";

interface RequestOptions {
  method?: "GET" | "DELETE" | "POST";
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
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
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

    throw new Error(message ?? "Ocorreu um erro. Tente novamente.");
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

// --------------------------------------------------------------------------
// Helpers
// --------------------------------------------------------------------------

function handleApiError(err: unknown, fallback: string, title: string): string {
  const message = getErrorMessage(err, fallback);

  toast.error(title, {
    description: message,
    position: "top-center",
  });

  return message;
}

function getErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

function buildQueryParams(params?: PaginationParams): string {
  if (!params) return "";

  const searchParams = new URLSearchParams();

  if (params.page !== undefined) {
    searchParams.set("page", String(params.page));
  }

  if (params.limit !== undefined) {
    searchParams.set("limit", String(params.limit));
  }

  if (params.search?.trim()) {
    searchParams.set("search", params.search.trim());
  }

  if (params.role) {
    searchParams.set("role", params.role);
  }

  const query = searchParams.toString();

  return query ? `?${query}` : "";
}

// --------------------------------------------------------------------------
// Provider
// --------------------------------------------------------------------------

interface UsersProviderProps {
  children: ReactNode;
}

export function UsersProvider({ children }: UsersProviderProps) {
  // State
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);

  const [enrollments, setEnrollments] = useState<UserEnrollment[]>([]);
  const [isLoadingEnrollments, setIsLoadingEnrollments] = useState(false);
  const [enrollmentsError, setEnrollmentsError] = useState<string | null>(null);
  const lastEnrollmentsRequest = useRef(0);

  const [currentUser, setCurrentUser] = useState<UserDetails | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // ------------------------------------------------------------------------
  // Users
  // ------------------------------------------------------------------------

  // GET /users?page=&limit=&search=&role=
  const fetchUsers = useCallback(
    async (params?: PaginationParams): Promise<void> => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await request<Paginated<UserListItem>>(
          `/users${buildQueryParams(params)}`,
        );

        setUsers(data.data);
        setMeta(data.meta);
      } catch (err) {
        const message = handleApiError(
          err,
          "Não foi possível carregar os usuários.",
          "Erro ao carregar usuários",
        );

        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  // GET /users/:id/enrollments
  const fetchUserEnrollments = useCallback(
    async (userId: string): Promise<void> => {
      const requestId = ++lastEnrollmentsRequest.current;

      setIsLoadingEnrollments(true);
      setEnrollmentsError(null);
      setEnrollments([]);

      try {
        const data = await request<UserEnrollment[]>(
          `/users/${encodeURIComponent(userId)}/enrollments`,
        );

        // Ignora respostas de um usuário que já não está na tela.
        if (requestId !== lastEnrollmentsRequest.current) return;

        setEnrollments(data);
      } catch (err) {
        if (requestId !== lastEnrollmentsRequest.current) return;

        const message = handleApiError(
          err,
          "Não foi possível carregar as formações.",
          "Erro ao carregar formações",
        );

        setEnrollmentsError(message);
        throw err;
      } finally {
        if (requestId === lastEnrollmentsRequest.current) {
          setIsLoadingEnrollments(false);
        }
      }
    },
    [],
  );

  // GET /users/:id
  const fetchUserById = useCallback(
    async (id: string): Promise<UserDetails> => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await request<UserDetails>(
          `/users/${encodeURIComponent(id)}`,
        );

        console.log(data);

        setCurrentUser(data);

        return data;
      } catch (err) {
        const message = handleApiError(
          err,
          "Não foi possível carregar o usuário.",
          "Erro ao carregar usuário",
        );

        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  // DELETE /users/:id
  const deleteUser = useCallback(
    async (id: string): Promise<void> => {
      setIsSubmitting(true);
      setError(null);

      try {
        await request(`/users/${encodeURIComponent(id)}`, {
          method: "DELETE",
        });

        const currentPage = meta?.page ?? 1;
        const limit = meta?.limit ?? 10;
        const newTotal = Math.max(0, (meta?.total ?? 1) - 1);
        const newTotalPages = Math.ceil(newTotal / limit);

        // If the current page no longer exists, go to the previous page.
        const targetPage = Math.min(currentPage, Math.max(1, newTotalPages));

        setCurrentUser((prev) => (prev?.id === id ? null : prev));

        await fetchUsers({
          page: targetPage,
          limit,
        });
      } catch (err) {
        const message = handleApiError(
          err,
          "Não foi possível excluir o usuário.",
          "Erro ao excluir usuário",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [fetchUsers, meta?.page, meta?.limit, meta?.total],
  );

  // POST /users/admins (somente SUPER_ADMIN)
  const createAdmin = useCallback(
    async (data: CreateAdminData): Promise<UserDetails> => {
      setIsSubmitting(true);
      setError(null);

      try {
        const created = await request<UserDetails>("/users/admins", {
          method: "POST",
          body: data,
        });

        // Recarrega a listagem na página atual para refletir o novo admin.
        await fetchUsers({
          page: meta?.page ?? 1,
          limit: meta?.limit ?? 10,
        });

        return created;
      } catch (err) {
        const message = handleApiError(
          err,
          "Não foi possível criar o administrador.",
          "Erro ao criar administrador",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [fetchUsers, meta?.page, meta?.limit],
  );

  // ------------------------------------------------------------------------
  // Context
  // ------------------------------------------------------------------------

  return (
    <UsersContext.Provider
      value={{
        // State
        users,
        meta,
        currentUser,

        isLoading,
        isSubmitting,
        error,
        enrollments,
        isLoadingEnrollments,
        enrollmentsError,
        fetchUserEnrollments,

        // Users
        fetchUsers,
        fetchUserById,
        createAdmin,
        deleteUser,

        // Utilities
        setCurrentUser,
        clearError,
      }}
    >
      {children}
    </UsersContext.Provider>
  );
}
