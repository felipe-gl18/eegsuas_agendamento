import { useCallback, useRef, useState, type ReactNode } from "react";

import { UnityContext } from "./UnityContext";

import type {
  AddUnityConsultantDTO,
  Paginated,
  PaginationMeta,
  PaginationParams,
  UnityConsultant,
  UnityDetails,
  UnityListItem,
  UnityMember,
} from "./types";
import { toast } from "sonner";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3333";

interface RequestOptions {
  method?: "GET" | "POST" | "DELETE";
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

  if (params.search) {
    searchParams.set("search", params.search);
  }

  const query = searchParams.toString();

  return query ? `?${query}` : "";
}

function sortConsultants(list: UnityConsultant[]) {
  return [...list].sort((a, b) =>
    a.user.name.localeCompare(b.user.name, "pt-BR"),
  );
}

// --------------------------------------------------------------------------
// Provider
// --------------------------------------------------------------------------

interface UnityProviderProps {
  children: ReactNode;
}

export function UnityProvider({ children }: UnityProviderProps) {
  // ------------------------------------------------------------------------
  // State
  // ------------------------------------------------------------------------

  const [unities, setUnities] = useState<UnityListItem[]>([]);
  const [currentUnity, setCurrentUnity] = useState<UnityDetails | null>(null);

  const [members, setMembers] = useState<UnityMember[]>([]);
  const [membersMeta, setMembersMeta] = useState<PaginationMeta | null>(null);

  const [consultants, setConsultants] = useState<UnityConsultant[]>([]);

  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMembers, setIsLoadingMembers] = useState(false);
  const [isLoadingConsultants, setIsLoadingConsultants] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [error, setError] = useState<string | null>(null);

  // Controle de requisições concorrentes.
  const lastUnitiesRequest = useRef(0);
  const lastUnityRequest = useRef(0);
  const lastMembersRequest = useRef(0);
  const lastConsultantsRequest = useRef(0);

  // Identifica a unidade dos dados atualmente exibidos.
  const membersUnityId = useRef<string | null>(null);
  const consultantsUnityId = useRef<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // ------------------------------------------------------------------------
  // Unities
  // ------------------------------------------------------------------------

  // GET /unities
  const fetchUnities = useCallback(async (): Promise<void> => {
    const requestId = ++lastUnitiesRequest.current;

    setIsLoading(true);
    setError(null);

    try {
      const data = await request<UnityListItem[]>("/unities");

      if (requestId !== lastUnitiesRequest.current) return;

      setUnities(data);
    } catch (err) {
      if (requestId !== lastUnitiesRequest.current) return;

      const message = handleApiError(
        err,
        "Não foi possível carregar as unidades.",
        "Erro ao carregar unidades",
      );

      setError(message);
      throw err;
    } finally {
      if (requestId === lastUnitiesRequest.current) {
        setIsLoading(false);
      }
    }
  }, []);

  // GET /unities/:id
  const fetchUnityById = useCallback(
    async (id: string): Promise<UnityDetails> => {
      const requestId = ++lastUnityRequest.current;

      setIsLoading(true);
      setError(null);

      try {
        const data = await request<UnityDetails>(
          `/unities/${encodeURIComponent(id)}`,
        );

        if (requestId === lastUnityRequest.current) {
          setCurrentUnity(data);
        }

        return data;
      } catch (err) {
        if (requestId === lastUnityRequest.current) {
          const message = handleApiError(
            err,
            "Não foi possível carregar a unidade.",
            "Erro ao carregar unidade",
          );

          setError(message);
        }

        throw err;
      } finally {
        if (requestId === lastUnityRequest.current) {
          setIsLoading(false);
        }
      }
    },
    [],
  );

  // ------------------------------------------------------------------------
  // Members
  // ------------------------------------------------------------------------

  // GET /unities/:id/members?page=&limit=&search=
  const fetchMembers = useCallback(
    async (unityId: string, params?: PaginationParams): Promise<void> => {
      const requestId = ++lastMembersRequest.current;

      // Limpa os dados quando muda de unidade.
      if (membersUnityId.current !== unityId) {
        membersUnityId.current = unityId;
        setMembers([]);
        setMembersMeta(null);
      }

      setIsLoadingMembers(true);
      setError(null);

      try {
        const data = await request<Paginated<UnityMember>>(
          `/unities/${encodeURIComponent(unityId)}/members${buildQueryParams(params)}`,
        );

        if (requestId !== lastMembersRequest.current) return;

        setMembers(data.data);
        setMembersMeta(data.meta);
      } catch (err) {
        if (requestId !== lastMembersRequest.current) return;

        const message = handleApiError(
          err,
          "Não foi possível carregar as pessoas da unidade.",
          "Erro ao carregar pessoas",
        );

        setError(message);
        throw err;
      } finally {
        if (requestId === lastMembersRequest.current) {
          setIsLoadingMembers(false);
        }
      }
    },
    [],
  );

  // ------------------------------------------------------------------------
  // Consultants
  // ------------------------------------------------------------------------

  // GET /unities/:id/consultants
  const fetchConsultants = useCallback(
    async (unityId: string): Promise<void> => {
      const requestId = ++lastConsultantsRequest.current;

      // Limpa os dados quando muda de unidade.
      if (consultantsUnityId.current !== unityId) {
        consultantsUnityId.current = unityId;
        setConsultants([]);
      }

      setIsLoadingConsultants(true);
      setError(null);

      try {
        const data = await request<UnityConsultant[]>(
          `/unities/${encodeURIComponent(unityId)}/consultants`,
        );

        if (requestId !== lastConsultantsRequest.current) return;

        setConsultants(data);
      } catch (err) {
        if (requestId !== lastConsultantsRequest.current) return;

        const message = handleApiError(
          err,
          "Não foi possível carregar os consultores.",
          "Erro ao carregar consultores",
        );

        setError(message);
        throw err;
      } finally {
        if (requestId === lastConsultantsRequest.current) {
          setIsLoadingConsultants(false);
        }
      }
    },
    [],
  );

  // POST /unities/:id/consultants
  const addConsultant = useCallback(
    async (
      unityId: string,
      data: AddUnityConsultantDTO,
    ): Promise<UnityConsultant> => {
      setIsSubmitting(true);
      setError(null);

      try {
        const created = await request<UnityConsultant>(
          `/unities/${encodeURIComponent(unityId)}/consultants`,
          {
            method: "POST",
            body: data,
          },
        );

        // Atualiza a lista somente se ela pertence à unidade atual.
        if (consultantsUnityId.current === unityId) {
          setConsultants((prev) => sortConsultants([...prev, created]));
        }

        // Atualiza a quantidade de consultores da unidade.
        setCurrentUnity((prev) =>
          prev?.id === unityId
            ? {
                ...prev,
                _count: {
                  ...prev._count,
                  consultants: prev._count.consultants + 1,
                },
              }
            : prev,
        );

        return created;
      } catch (err) {
        const message = handleApiError(
          err,
          "Não foi possível adicionar o consultor.",
          "Erro ao adicionar consultor",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  // DELETE /unities/:id/consultants/:userId
  const removeConsultant = useCallback(
    async (unityId: string, userId: string): Promise<void> => {
      setIsSubmitting(true);
      setError(null);

      try {
        await request<void>(
          `/unities/${encodeURIComponent(unityId)}/consultants/${encodeURIComponent(userId)}`,
          {
            method: "DELETE",
          },
        );

        // Atualiza a lista somente se ela pertence à unidade atual.
        if (consultantsUnityId.current === unityId) {
          setConsultants((prev) =>
            prev.filter((consultant) => consultant.userId !== userId),
          );
        }

        // Atualiza a quantidade de consultores da unidade.
        setCurrentUnity((prev) =>
          prev?.id === unityId
            ? {
                ...prev,
                _count: {
                  ...prev._count,
                  consultants: Math.max(0, prev._count.consultants - 1),
                },
              }
            : prev,
        );
      } catch (err) {
        const message = handleApiError(
          err,
          "Não foi possível remover o consultor.",
          "Erro ao remover consultor",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  // ------------------------------------------------------------------------
  // Context
  // ------------------------------------------------------------------------

  return (
    <UnityContext.Provider
      value={{
        // State
        unities,
        currentUnity,

        members,
        membersMeta,

        consultants,

        isLoading,
        isLoadingMembers,
        isLoadingConsultants,
        isSubmitting,

        error,

        // Unities
        fetchUnities,
        fetchUnityById,

        // Members
        fetchMembers,

        // Consultants
        fetchConsultants,
        addConsultant,
        removeConsultant,

        // Utilities
        setCurrentUnity,
        clearError,
      }}
    >
      {children}
    </UnityContext.Provider>
  );
}
