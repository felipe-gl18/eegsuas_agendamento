import { useCallback, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { TrainingAxisContext } from "./TrainingAxisContext";

import type {
  CreateTrainingAxisDto,
  TrainingAxis,
  TrainingAxisDetails,
  TrainingAxisContextData,
  UpdateTrainingAxisDto,
  TrainingAxisEntity,
} from "./types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3333";

// --------------------------------------------------------------------------
// API Request
// --------------------------------------------------------------------------

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
}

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

function handleApiError(err: unknown, fallback: string, title: string): string {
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

interface TrainingAxisProviderProps {
  children: ReactNode;
}

export function TrainingAxisProvider({ children }: TrainingAxisProviderProps) {
  // ------------------------------------------------------------------------
  // State
  // ------------------------------------------------------------------------

  const [axes, setAxes] = useState<TrainingAxis[]>([]);

  const [currentAxis, setCurrentAxis] = useState<TrainingAxisDetails | null>(
    null,
  );

  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [error, setError] = useState<string | null>(null);

  // Evita que respostas antigas sobrescrevam consultas mais recentes.
  const lastListRequest = useRef(0);
  const lastDetailsRequest = useRef(0);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // ------------------------------------------------------------------------
  // Training Axes
  // ------------------------------------------------------------------------

  // GET /training-axes
  const fetchAxes = useCallback(async (): Promise<void> => {
    const requestId = ++lastListRequest.current;

    setIsLoading(true);
    setError(null);

    try {
      const data = await request<TrainingAxis[]>("/training-axes");

      if (requestId !== lastListRequest.current) return;

      setAxes(data);
    } catch (err) {
      if (requestId !== lastListRequest.current) return;

      const message = handleApiError(
        err,
        "Não foi possível carregar os eixos.",
        "Erro ao carregar eixos",
      );

      setError(message);
      throw err;
    } finally {
      if (requestId === lastListRequest.current) {
        setIsLoading(false);
      }
    }
  }, []);

  // GET /training-axes/:id
  const fetchAxisById = useCallback(
    async (id: string): Promise<TrainingAxisDetails> => {
      const requestId = ++lastDetailsRequest.current;

      setIsLoadingDetails(true);
      setError(null);

      try {
        const data = await request<TrainingAxisDetails>(`/training-axes/${id}`);

        if (requestId !== lastDetailsRequest.current) {
          return data;
        }

        setCurrentAxis(data);

        return data;
      } catch (err) {
        if (requestId !== lastDetailsRequest.current) {
          throw err;
        }

        const message = handleApiError(
          err,
          "Não foi possível carregar o eixo.",
          "Erro ao carregar eixo",
        );

        setError(message);
        throw err;
      } finally {
        if (requestId === lastDetailsRequest.current) {
          setIsLoadingDetails(false);
        }
      }
    },
    [],
  );

  // POST /training-axes
  const createAxis = useCallback(
    async (dto: CreateTrainingAxisDto): Promise<TrainingAxisEntity> => {
      setIsSubmitting(true);
      setError(null);

      try {
        const data = await request<TrainingAxisEntity>("/training-axes", {
          method: "POST",
          body: dto,
        });

        setAxes((prev) =>
          [...prev, { ...data, _count: { trainingTracks: 0 } }].sort(
            (a, b) => a.order - b.order,
          ),
        );

        return data;
      } catch (err) {
        const message = handleApiError(
          err,
          "Não foi possível criar o eixo.",
          "Erro ao criar eixo",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  // PATCH /training-axes/:id
  const updateAxis = useCallback(
    async (
      id: string,
      dto: UpdateTrainingAxisDto,
    ): Promise<TrainingAxisEntity> => {
      setIsSubmitting(true);
      setError(null);

      try {
        const data = await request<TrainingAxisEntity>(`/training-axes/${id}`, {
          method: "PATCH",
          body: dto,
        });

        setAxes((prev) =>
          prev
            .map((axis) => (axis.id === id ? { ...axis, ...data } : axis))
            .sort((a, b) => a.order - b.order),
        );

        setCurrentAxis((prev) =>
          prev?.id === id ? { ...prev, ...data } : prev,
        );

        return data;
      } catch (err) {
        const message = handleApiError(
          err,
          "Não foi possível atualizar o eixo.",
          "Erro ao atualizar eixo",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  // DELETE /training-axes/:id
  const deleteAxis = useCallback(async (id: string): Promise<void> => {
    setIsSubmitting(true);
    setError(null);

    try {
      await request(`/training-axes/${id}`, {
        method: "DELETE",
      });

      setAxes((prev) => prev.filter((axis) => axis.id !== id));

      setCurrentAxis((prev) => (prev?.id === id ? null : prev));
    } catch (err) {
      const message = handleApiError(
        err,
        "Não foi possível excluir o eixo.",
        "Erro ao excluir eixo",
      );

      setError(message);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  // ------------------------------------------------------------------------
  // Context Value
  // ------------------------------------------------------------------------

  const value: TrainingAxisContextData = {
    axes,
    currentAxis,

    isLoading,
    isLoadingDetails,
    isSubmitting,
    error,

    fetchAxes,
    fetchAxisById,
    createAxis,
    updateAxis,
    deleteAxis,

    setCurrentAxis,
    clearError,
  };

  return (
    <TrainingAxisContext.Provider value={value}>
      {children}
    </TrainingAxisContext.Provider>
  );
}
