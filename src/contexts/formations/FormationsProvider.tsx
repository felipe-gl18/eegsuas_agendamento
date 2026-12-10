import { useCallback, useState, type ReactNode } from "react";

import { FormationsContext } from "./FormationsContext";

import type {
  TrainingTrack,
  TrainingTrackListItem,
  TrainingTrackDetails,
  TrainingModule,
  Paginated,
  PaginationMeta,
  PaginationParams,
  FetchFormationOptions,
  CreateTrainingTrackDTO,
  UpdateTrainingTrackDTO,
  UpdateTrainingModuleDTO,
  TrainingTrackTrainer,
  AddTrainingTrackTrainerDTO,
  SessionAttendance,
  CheckInResult,
  UpdateAttendanceDTO,
  Attendance,
  CheckInToken,
  CreateCheckInTokenDTO,
  CreateAttendanceDTO,
} from "./types";
import type { TrainingModuleFormPropsData } from "../../schemas/training-module.schema";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3333";

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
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

  const query = searchParams.toString();

  return query ? `?${query}` : "";
}

function sortModules(modules: TrainingModule[]): TrainingModule[] {
  return [...modules].sort((a, b) => a.order - b.order);
}

// --------------------------------------------------------------------------
// Provider
// --------------------------------------------------------------------------

interface FormationsProviderProps {
  children: ReactNode;
}

export function FormationsProvider({ children }: FormationsProviderProps) {
  // State
  const [formations, setFormations] = useState<TrainingTrackListItem[]>([]);
  const [attendances, setAttendances] = useState<SessionAttendance[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [trainers, setTrainers] = useState<TrainingTrackTrainer[]>([]);

  const [currentFormation, setCurrentFormation] =
    useState<TrainingTrackDetails | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // ------------------------------------------------------------------------
  // Formations
  // ------------------------------------------------------------------------

  // GET /training-tracks?page=&limit=&search=
  const fetchFormations = useCallback(
    async (params?: PaginationParams): Promise<void> => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await request<Paginated<TrainingTrackListItem>>(
          `/training-tracks${buildQueryParams(params)}`,
        );

        setFormations(data.data);
        setMeta(data.meta);
      } catch (err) {
        const message = getErrorMessage(
          err,
          "Não foi possível carregar as formações.",
        );

        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  // GET /training-tracks/:id
  const fetchFormationById = useCallback(
    async (
      id: string,
      options?: FetchFormationOptions,
    ): Promise<TrainingTrackDetails> => {
      if (!options?.silent) {
        setIsLoading(true);
      }

      setError(null);

      try {
        const data = await request<TrainingTrackDetails>(
          `/training-tracks/${id}`,
        );

        const sortedData: TrainingTrackDetails = {
          ...data,
          modules: sortModules(data.modules),
        };

        setCurrentFormation(sortedData);

        return sortedData;
      } catch (err) {
        const message = getErrorMessage(
          err,
          "Não foi possível carregar a formação.",
        );

        setError(message);
        throw err;
      } finally {
        if (!options?.silent) {
          setIsLoading(false);
        }
      }
    },
    [],
  );

  // POST /training-tracks
  const createFormation = useCallback(
    async (data: CreateTrainingTrackDTO): Promise<TrainingTrack> => {
      setIsSubmitting(true);
      setError(null);

      try {
        const newFormation = await request<TrainingTrack>("/training-tracks", {
          method: "POST",
          body: data,
        });

        // Refetch the current paginated list.
        await fetchFormations({
          page: meta?.page ?? 1,
          limit: meta?.limit ?? 9,
        });

        return newFormation;
      } catch (err) {
        const message = getErrorMessage(
          err,
          "Não foi possível criar a formação.",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [fetchFormations, meta?.page, meta?.limit],
  );

  // PATCH /training-tracks/:id
  const updateFormation = useCallback(
    async (
      id: string,
      data: UpdateTrainingTrackDTO,
    ): Promise<TrainingTrack> => {
      setIsSubmitting(true);
      setError(null);

      try {
        const updatedFormation = await request<TrainingTrack>(
          `/training-tracks/${id}`,
          {
            method: "PATCH",
            body: data,
          },
        );

        setFormations((prev) =>
          prev.map((formation) =>
            formation.id === id
              ? { ...formation, ...updatedFormation }
              : formation,
          ),
        );

        setCurrentFormation((prev) =>
          prev?.id === id ? { ...prev, ...updatedFormation } : prev,
        );

        return updatedFormation;
      } catch (err) {
        const message = getErrorMessage(
          err,
          "Não foi possível atualizar a formação.",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  // DELETE /training-tracks/:id
  const deleteFormation = useCallback(
    async (id: string): Promise<void> => {
      setIsSubmitting(true);
      setError(null);

      try {
        await request(`/training-tracks/${id}`, {
          method: "DELETE",
        });

        const currentPage = meta?.page ?? 1;
        const limit = meta?.limit ?? 9;
        const newTotal = Math.max(0, (meta?.total ?? 1) - 1);
        const newTotalPages = Math.ceil(newTotal / limit);

        // If the current page no longer exists, go to the previous page.
        const targetPage = Math.min(currentPage, Math.max(1, newTotalPages));

        setCurrentFormation((prev) => (prev?.id === id ? null : prev));

        await fetchFormations({
          page: targetPage,
          limit,
        });
      } catch (err) {
        const message = getErrorMessage(
          err,
          "Não foi possível excluir a formação.",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [fetchFormations, meta?.page, meta?.limit, meta?.total],
  );

  // ------------------------------------------------------------------------
  // Modules
  // ------------------------------------------------------------------------

  // POST /training-tracks/:formationId/modules
  const createModule = useCallback(
    async (formationId: string, dto: TrainingModuleFormPropsData) => {
      setIsSubmitting(true);
      setError(null);

      try {
        const payload = {
          name: dto.name.trim(),
          workloadHours: Number(dto.workloadHours),
          competencies: dto.competencies ?? [],
        };

        const createdModule = await request<TrainingModule>(
          `/training-tracks/${formationId}/modules`,
          {
            method: "POST",
            body: payload,
          },
        );

        setCurrentFormation((prev) => {
          if (!prev || prev.id !== formationId) return prev;

          return {
            ...prev,
            modules: [...(prev.modules ?? []), createdModule].sort(
              (a, b) => a.order - b.order,
            ),
          };
        });

        return createdModule;
      } catch (err) {
        setError(getErrorMessage(err, "Não foi possível criar o módulo."));

        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  // PATCH /training-tracks/:formationId/modules/:moduleId
  const updateModule = useCallback(
    async (
      formationId: string,
      moduleId: string,
      data: UpdateTrainingModuleDTO,
    ): Promise<TrainingModule> => {
      setIsSubmitting(true);
      setError(null);

      try {
        const updatedModule = await request<TrainingModule>(
          `/training-tracks/${formationId}/modules/${moduleId}`,
          {
            method: "PATCH",
            body: data,
          },
        );

        await fetchFormationById(formationId, { silent: true });

        return updatedModule;
      } catch (err) {
        const message = getErrorMessage(
          err,
          "Não foi possível atualizar o módulo.",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  // DELETE /training-tracks/:formationId/modules/:moduleId
  const deleteModule = useCallback(
    async (formationId: string, moduleId: string): Promise<void> => {
      setIsSubmitting(true);
      setError(null);

      try {
        await request(`/training-tracks/${formationId}/modules/${moduleId}`, {
          method: "DELETE",
        });

        await fetchFormationById(formationId, { silent: true });
      } catch (err) {
        const message = getErrorMessage(
          err,
          "Não foi possível excluir o módulo.",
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
  // Attendances
  // ------------------------------------------------------------------------
  // POST /training-sessions/:id/check-in-tokens  (ADMIN)
  // Gera token + QR Code. Chame de novo para rotacionar o QR.
  const createCheckInToken = useCallback(
    async (
      sessionId: string,
      data?: CreateCheckInTokenDTO,
    ): Promise<CheckInToken> => {
      setIsSubmitting(true);
      setError(null);

      try {
        return await request<CheckInToken>(
          `/training-sessions/${sessionId}/check-in-tokens`,
          { method: "POST", body: data ?? {} },
        );
      } catch (err) {
        const message = getErrorMessage(
          err,
          "Não foi possível gerar o QR Code da frequência.",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  // DELETE /training-sessions/:id/check-in-tokens  (ADMIN)
  // Encerra a chamada: revoga todos os tokens ativos do encontro.
  const revokeCheckInTokens = useCallback(
    async (sessionId: string): Promise<{ revoked: number }> => {
      setIsSubmitting(true);
      setError(null);

      try {
        return await request<{ revoked: number }>(
          `/training-sessions/${sessionId}/check-in-tokens`,
          { method: "DELETE" },
        );
      } catch (err) {
        const message = getErrorMessage(
          err,
          "Não foi possível encerrar a chamada.",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  // GET /training-sessions/:id/attendances  (ADMIN)
  const fetchSessionAttendances = useCallback(
    async (sessionId: string): Promise<void> => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await request<SessionAttendance[]>(
          `/training-sessions/${sessionId}/attendances`,
        );

        setAttendances(data);
      } catch (err) {
        const message = getErrorMessage(
          err,
          "Não foi possível carregar a lista de presença.",
        );

        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  // POST /attendances  (ADMIN) - registro manual
  const createAttendance = useCallback(
    async (data: CreateAttendanceDTO): Promise<Attendance> => {
      setIsSubmitting(true);
      setError(null);

      try {
        return await request<Attendance>("/attendances", {
          method: "POST",
          body: data,
        });
      } catch (err) {
        const message = getErrorMessage(
          err,
          "Não foi possível registrar a presença.",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  // PATCH /attendances/:id  (ADMIN) - alteração manual
  // Atualiza a lista em memória sem precisar recarregar.
  const updateAttendance = useCallback(
    async (
      attendanceId: string,
      data: UpdateAttendanceDTO,
    ): Promise<Attendance> => {
      setIsSubmitting(true);
      setError(null);

      try {
        const updated = await request<Attendance>(
          `/attendances/${attendanceId}`,
          { method: "PATCH", body: data },
        );

        setAttendances((prev) =>
          prev.map((item) =>
            item.id === attendanceId ? { ...item, ...updated } : item,
          ),
        );

        return updated;
      } catch (err) {
        const message = getErrorMessage(
          err,
          "Não foi possível atualizar a presença.",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  // POST /attendances/check-in  (aluno logado)
  // Não mexe no `error` global: a página /check-in mostra o erro por conta própria
  // (token expirado, não matriculado etc.), então só relança.
  const checkIn = useCallback(async (token: string): Promise<CheckInResult> => {
    setIsSubmitting(true);

    try {
      return await request<CheckInResult>("/attendances/check-in", {
        method: "POST",
        body: { token },
      });
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  // ------------------------------------------------------------------------
  // Trainers
  // ------------------------------------------------------------------------

  // GET /training-tracks/:id/trainers
  const fetchTrainers = useCallback(
    async (formationId: string): Promise<void> => {
      setError(null);

      try {
        const data = await request<TrainingTrackTrainer[]>(
          `/training-tracks/${formationId}/trainers`,
        );

        setTrainers(data);
      } catch (err) {
        const message = getErrorMessage(
          err,
          "Não foi possível carregar os formadores.",
        );

        setError(message);
        throw err;
      }
    },
    [],
  );

  // POST /training-tracks/:id/trainers
  const addTrainer = useCallback(
    async (
      formationId: string,
      data: AddTrainingTrackTrainerDTO,
    ): Promise<TrainingTrackTrainer> => {
      setIsSubmitting(true);
      setError(null);

      try {
        const created = await request<TrainingTrackTrainer>(
          `/training-tracks/${formationId}/trainers`,
          {
            method: "POST",
            body: data,
          },
        );

        setTrainers((prev) =>
          [...prev, created].sort((a, b) =>
            a.user.name.localeCompare(b.user.name, "pt-BR"),
          ),
        );

        return created;
      } catch (err) {
        const message = getErrorMessage(
          err,
          "Não foi possível adicionar o formador.",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  // DELETE /training-tracks/:id/trainers/:userId
  const removeTrainer = useCallback(
    async (formationId: string, userId: string): Promise<void> => {
      setIsSubmitting(true);
      setError(null);

      try {
        await request<void>(
          `/training-tracks/${formationId}/trainers/${userId}`,
          { method: "DELETE" },
        );

        setTrainers((prev) => prev.filter((t) => t.userId !== userId));
      } catch (err) {
        const message = getErrorMessage(
          err,
          "Não foi possível remover o formador.",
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
    <FormationsContext.Provider
      value={{
        // State
        formations,
        meta,
        currentFormation,

        isLoading,
        isSubmitting,
        error,

        // Formations
        fetchFormations,
        fetchFormationById,
        createFormation,
        updateFormation,
        deleteFormation,

        // Modules
        createModule,
        updateModule,
        deleteModule,

        // Attendances
        attendances,
        fetchSessionAttendances,
        createAttendance,
        updateAttendance,
        createCheckInToken,
        revokeCheckInTokens,
        checkIn,

        //trainers
        trainers,
        fetchTrainers,
        addTrainer,
        removeTrainer,

        // Utilities
        setCurrentFormation,
        clearError,
      }}
    >
      {children}
    </FormationsContext.Provider>
  );
}
