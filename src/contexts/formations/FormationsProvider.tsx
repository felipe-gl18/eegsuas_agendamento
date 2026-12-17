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
  CreateTrainingModuleDTO,
} from "./types";
import type { TrainingModuleFormPropsData } from "../../schemas/training-module.schema";
import { toast } from "sonner";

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
  // Helpers
  // ------------------------------------------------------------------------

  function handleApiError(
    err: unknown,
    fallback: string,
    title: string,
  ): string {
    const message = getErrorMessage(err, fallback);

    toast.error(title, {
      description: message,
      position: "top-center",
    });

    return message;
  }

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
        const message = handleApiError(
          err,
          "Não foi possível carregar as formações.",
          "Erro ao carregar formações",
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
        const message = handleApiError(
          err,
          "Não foi possível carregar a formação.",
          "Erro ao carregar formação",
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

        await fetchFormations({
          page: meta?.page ?? 1,
          limit: meta?.limit ?? 9,
        });

        return newFormation;
      } catch (err) {
        const message = handleApiError(
          err,
          "Não foi possível criar a formação.",
          "Erro ao criar formação",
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
        const message = handleApiError(
          err,
          "Não foi possível atualizar a formação.",
          "Erro ao atualizar formação",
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

        const targetPage = Math.min(currentPage, Math.max(1, newTotalPages));

        setCurrentFormation((prev) => (prev?.id === id ? null : prev));

        await fetchFormations({
          page: targetPage,
          limit,
        });
      } catch (err) {
        const message = handleApiError(
          err,
          "Não foi possível excluir a formação.",
          "Erro ao excluir formação",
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
    async (
      formationId: string,
      data: CreateTrainingModuleDTO,
    ): Promise<TrainingModule> => {
      setIsSubmitting(true);
      setError(null);

      try {
        const payload = {
          name: data.name.trim(),
          workloadHours: Number(data.workloadHours),
          competencies: data.competencies ?? [],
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
        const message = handleApiError(
          err,
          "Não foi possível criar o módulo.",
          "Erro ao criar módulo",
        );

        setError(message);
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
        const message = handleApiError(
          err,
          "Não foi possível atualizar o módulo.",
          "Erro ao atualizar módulo",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [fetchFormationById],
  );

  // DELETE /training-tracks/:formationId/modules/:moduleId
  const deleteModule = useCallback(
    async (formationId: string, moduleId: string): Promise<void> => {
      setIsSubmitting(true);
      setError(null);

      try {
        await request(`/training-tracks/${formationId}/modules/${moduleId}`);

        await fetchFormationById(formationId, { silent: true });
      } catch (err) {
        const message = handleApiError(
          err,
          "Não foi possível excluir o módulo.",
          "Erro ao excluir módulo",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [fetchFormationById],
  );

  // ------------------------------------------------------------------------
  // Attendances
  // ------------------------------------------------------------------------

  // POST /training-sessions/:id/check-in-tokens (ADMIN)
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
        const message = handleApiError(
          err,
          "Não foi possível gerar o QR Code da frequência.",
          "Erro ao gerar QR Code",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  // DELETE /training-sessions/:id/check-in-tokens (ADMIN)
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
        const message = handleApiError(
          err,
          "Não foi possível encerrar a chamada.",
          "Erro ao encerrar chamada",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  // GET /training-sessions/:id/attendances (ADMIN)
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
        const message = handleApiError(
          err,
          "Não foi possível carregar a lista de presença.",
          "Erro ao carregar presenças",
        );

        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  // POST /attendances (ADMIN) - registro manual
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
        const message = handleApiError(
          err,
          "Não foi possível registrar a presença.",
          "Erro ao registrar presença",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  // PATCH /attendances/:id (ADMIN) - alteração manual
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
        const message = handleApiError(
          err,
          "Não foi possível atualizar a presença.",
          "Erro ao atualizar presença",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  // POST /attendances/check-in (aluno logado)
  // Não utiliza o toast global: a página /check-in trata os erros localmente.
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
        const message = handleApiError(
          err,
          "Não foi possível carregar os formadores.",
          "Erro ao carregar formadores",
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
        const message = handleApiError(
          err,
          "Não foi possível adicionar o formador.",
          "Erro ao adicionar formador",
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
        const message = handleApiError(
          err,
          "Não foi possível remover o formador.",
          "Erro ao remover formador",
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
