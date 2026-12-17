import { useCallback, useRef, useState, type ReactNode } from "react";

import { UniversityContext } from "./UniversityContext";

import type {
  AddUniversityRepresentativeDTO,
  CreatedUniversityInvitation,
  CreateUniversityInvitationDTO,
  InvitationValidation,
  RegisterUniversityDTO,
  RegisterUniversityResult,
  UniversityDetails,
  UniversityInvitation,
  UniversityListItem,
  UniversityRepresentative,
  UpdateUniversityStatusDTO,
} from "./types";
import { toast } from "sonner";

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
      // Em FormData o browser define o Content-Type (com o boundary).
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

    // O cadastro devolve `reasons` quando o termo é rejeitado.
    const reasons: string[] = Array.isArray(data?.reasons) ? data.reasons : [];

    const fullMessage = [message, ...reasons].filter(Boolean).join(" ");

    throw new Error(fullMessage || "Ocorreu um erro. Tente novamente.");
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

function sortRepresentatives(list: UniversityRepresentative[]) {
  return [...list].sort((a, b) =>
    a.user.name.localeCompare(b.user.name, "pt-BR"),
  );
}

// --------------------------------------------------------------------------
// Provider
// --------------------------------------------------------------------------

interface UniversityProviderProps {
  children: ReactNode;
}

export function UniversityProvider({ children }: UniversityProviderProps) {
  // ------------------------------------------------------------------------
  // State
  // ------------------------------------------------------------------------

  const [universities, setUniversities] = useState<UniversityListItem[]>([]);

  const [currentUniversity, setCurrentUniversity] =
    useState<UniversityDetails | null>(null);

  const [representatives, setRepresentatives] = useState<
    UniversityRepresentative[]
  >([]);

  const [invitations, setInvitations] = useState<UniversityInvitation[]>([]);

  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingRepresentatives, setIsLoadingRepresentatives] =
    useState(false);
  const [isLoadingInvitations, setIsLoadingInvitations] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [error, setError] = useState<string | null>(null);

  // Controle de requisições concorrentes.
  const lastUniversitiesRequest = useRef(0);
  const lastUniversityRequest = useRef(0);
  const lastRepresentativesRequest = useRef(0);
  const lastInvitationsRequest = useRef(0);

  // Identifica a universidade dos representantes atualmente exibidos.
  const representativesUniversityId = useRef<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // ------------------------------------------------------------------------
  // Universities
  // ------------------------------------------------------------------------

  // GET /universities
  const fetchUniversities = useCallback(async (): Promise<void> => {
    const requestId = ++lastUniversitiesRequest.current;

    setIsLoading(true);
    setError(null);

    try {
      const data = await request<UniversityListItem[]>("/universities");

      if (requestId !== lastUniversitiesRequest.current) return;

      setUniversities(data);
    } catch (err) {
      if (requestId !== lastUniversitiesRequest.current) return;

      const message = handleApiError(
        err,
        "Não foi possível carregar as universidades.",
        "Erro ao carregar universidades",
      );

      setError(message);
      throw err;
    } finally {
      if (requestId === lastUniversitiesRequest.current) {
        setIsLoading(false);
      }
    }
  }, []);

  // GET /universities/:id
  const fetchUniversityById = useCallback(
    async (id: string): Promise<UniversityDetails> => {
      const requestId = ++lastUniversityRequest.current;

      setIsLoading(true);
      setError(null);

      try {
        const data = await request<UniversityDetails>(
          `/universities/${encodeURIComponent(id)}`,
        );

        if (requestId === lastUniversityRequest.current) {
          setCurrentUniversity(data);
        }

        return data;
      } catch (err) {
        if (requestId === lastUniversityRequest.current) {
          const message = handleApiError(
            err,
            "Não foi possível carregar a universidade.",
            "Erro ao carregar universidade",
          );

          setError(message);
        }

        throw err;
      } finally {
        if (requestId === lastUniversityRequest.current) {
          setIsLoading(false);
        }
      }
    },
    [],
  );

  // ------------------------------------------------------------------------
  // Invitations (admin)
  // ------------------------------------------------------------------------

  // GET /universities/invitations
  const fetchInvitations = useCallback(async (): Promise<void> => {
    const requestId = ++lastInvitationsRequest.current;

    setIsLoadingInvitations(true);
    setError(null);

    try {
      const data = await request<UniversityInvitation[]>(
        "/universities/invitations",
      );

      if (requestId !== lastInvitationsRequest.current) return;

      setInvitations(data);
    } catch (err) {
      if (requestId !== lastInvitationsRequest.current) return;

      const message = handleApiError(
        err,
        "Não foi possível carregar os convites.",
        "Erro ao carregar convites",
      );

      setError(message);
      throw err;
    } finally {
      if (requestId === lastInvitationsRequest.current) {
        setIsLoadingInvitations(false);
      }
    }
  }, []);

  // POST /universities/invitations
  const createInvitation = useCallback(
    async (
      data: CreateUniversityInvitationDTO,
    ): Promise<CreatedUniversityInvitation> => {
      setIsSubmitting(true);
      setError(null);

      try {
        const created = await request<CreatedUniversityInvitation>(
          "/universities/invitations",
          {
            method: "POST",
            body: data,
          },
        );

        // O backend revoga convites ativos anteriores do mesmo e-mail;
        // refletimos isso na lista e inserimos o novo no topo.
        const now = new Date().toISOString();

        setInvitations((prev) => [
          {
            id: created.id,
            email: created.email,
            universityName: created.universityName,
            expiresAt: created.expiresAt,
            usedAt: null,
            revokedAt: null,
            createdAt: now,
            universityId: null,
            status: "PENDING",
          },
          ...prev.map((invitation) =>
            invitation.email === created.email &&
            invitation.status === "PENDING"
              ? { ...invitation, revokedAt: now, status: "REVOKED" as const }
              : invitation,
          ),
        ]);

        // `created.link` deve ser exibido/copiar agora:
        // não é possível recuperá-lo depois.
        return created;
      } catch (err) {
        const message = handleApiError(
          err,
          "Não foi possível gerar o convite.",
          "Erro ao gerar convite",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  // DELETE /universities/invitations/:id
  const revokeInvitation = useCallback(
    async (invitationId: string): Promise<void> => {
      setIsSubmitting(true);
      setError(null);

      try {
        await request<void>(
          `/universities/invitations/${encodeURIComponent(invitationId)}`,
          { method: "DELETE" },
        );

        const now = new Date().toISOString();

        setInvitations((prev) =>
          prev.map((invitation) =>
            invitation.id === invitationId
              ? { ...invitation, revokedAt: now, status: "REVOKED" as const }
              : invitation,
          ),
        );
      } catch (err) {
        const message = handleApiError(
          err,
          "Não foi possível revogar o convite.",
          "Erro ao revogar convite",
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
  // Invitations (público)
  // ------------------------------------------------------------------------

  // GET /universities/invitations/validate?token=...
  // Não mexe no estado global: a página pública controla o próprio loading.
  const validateInvitation = useCallback(
    async (token: string): Promise<InvitationValidation> => {
      try {
        return await request<InvitationValidation>(
          `/universities/invitations/validate?token=${encodeURIComponent(token)}`,
        );
      } catch (err) {
        handleApiError(
          err,
          "Não foi possível validar o convite.",
          "Erro ao validar convite",
        );

        throw err;
      }
    },
    [],
  );

  // POST /universities (multipart)
  const registerUniversity = useCallback(
    async (data: RegisterUniversityDTO): Promise<RegisterUniversityResult> => {
      setIsSubmitting(true);
      setError(null);

      try {
        const formData = new FormData();

        formData.append("token", data.token);
        formData.append("name", data.name);
        formData.append("acronym", data.acronym);
        formData.append("cnpj", data.cnpj);
        formData.append("type", data.type);
        // O nome do campo precisa bater com FileInterceptor('document').
        formData.append("document", data.document);

        return await request<RegisterUniversityResult>("/universities", {
          method: "POST",
          body: formData,
        });
      } catch (err) {
        const message = handleApiError(
          err,
          "Não foi possível concluir o cadastro.",
          "Erro ao cadastrar universidade",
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
  // Representatives
  // ------------------------------------------------------------------------

  // GET /universities/:id/representatives
  const fetchRepresentatives = useCallback(
    async (universityId: string): Promise<void> => {
      const requestId = ++lastRepresentativesRequest.current;

      // Limpa os dados quando muda de universidade.
      if (representativesUniversityId.current !== universityId) {
        representativesUniversityId.current = universityId;
        setRepresentatives([]);
      }

      setIsLoadingRepresentatives(true);
      setError(null);

      try {
        const data = await request<UniversityRepresentative[]>(
          `/universities/${encodeURIComponent(universityId)}/representatives`,
        );

        if (requestId !== lastRepresentativesRequest.current) return;

        setRepresentatives(data);
      } catch (err) {
        if (requestId !== lastRepresentativesRequest.current) return;

        const message = handleApiError(
          err,
          "Não foi possível carregar os representantes.",
          "Erro ao carregar representantes",
        );

        setError(message);
        throw err;
      } finally {
        if (requestId === lastRepresentativesRequest.current) {
          setIsLoadingRepresentatives(false);
        }
      }
    },
    [],
  );

  // POST /universities/:id/representatives
  const addRepresentative = useCallback(
    async (
      universityId: string,
      data: AddUniversityRepresentativeDTO,
    ): Promise<UniversityRepresentative> => {
      setIsSubmitting(true);
      setError(null);

      try {
        const created = await request<UniversityRepresentative>(
          `/universities/${encodeURIComponent(universityId)}/representatives`,
          {
            method: "POST",
            body: data,
          },
        );

        // Atualiza a lista somente se pertence à universidade atual.
        if (representativesUniversityId.current === universityId) {
          setRepresentatives((prev) => sortRepresentatives([...prev, created]));
        }

        return created;
      } catch (err) {
        const message = handleApiError(
          err,
          "Não foi possível adicionar o representante.",
          "Erro ao adicionar representante",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  // DELETE /universities/:id/representatives/:userId
  const removeRepresentative = useCallback(
    async (universityId: string, userId: string): Promise<void> => {
      setIsSubmitting(true);
      setError(null);

      try {
        await request<void>(
          `/universities/${encodeURIComponent(universityId)}/representatives/${encodeURIComponent(userId)}`,
          {
            method: "DELETE",
          },
        );

        // Atualiza a lista somente se pertence à universidade atual.
        if (representativesUniversityId.current === universityId) {
          setRepresentatives((prev) =>
            prev.filter((representative) => representative.userId !== userId),
          );
        }
      } catch (err) {
        const message = handleApiError(
          err,
          "Não foi possível remover o representante.",
          "Erro ao remover representante",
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
  // Status
  // ------------------------------------------------------------------------

  // PATCH /universities/:id/status
  const updateStatus = useCallback(
    async (
      universityId: string,
      data: UpdateUniversityStatusDTO,
    ): Promise<UniversityDetails> => {
      setIsSubmitting(true);
      setError(null);

      try {
        const updated = await request<UniversityDetails>(
          `/universities/${encodeURIComponent(universityId)}/status`,
          {
            method: "PATCH",
            body: data,
          },
        );

        // Atualiza os detalhes da universidade atual.
        setCurrentUniversity((prev) =>
          prev?.id === universityId ? { ...prev, ...updated } : prev,
        );

        // Atualiza a universidade na listagem.
        setUniversities((prev) =>
          prev.map((university) =>
            university.id === universityId
              ? { ...university, ...updated }
              : university,
          ),
        );

        return updated;
      } catch (err) {
        const message = handleApiError(
          err,
          "Não foi possível atualizar o status da universidade.",
          "Erro ao atualizar status",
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
    <UniversityContext.Provider
      value={{
        // State
        universities,
        currentUniversity,

        representatives,
        invitations,

        isLoading,
        isLoadingRepresentatives,
        isLoadingInvitations,
        isSubmitting,

        error,

        // Universities
        fetchUniversities,
        fetchUniversityById,

        // Representatives
        fetchRepresentatives,
        addRepresentative,
        removeRepresentative,

        // Status
        updateStatus,

        // Invitations
        fetchInvitations,
        createInvitation,
        revokeInvitation,
        validateInvitation,
        registerUniversity,

        // Utilities
        setCurrentUniversity,
        clearError,
      }}
    >
      {children}
    </UniversityContext.Provider>
  );
}
