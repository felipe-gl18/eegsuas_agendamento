import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";

import { TrainingTracksImportContext } from "./TrainingTracksImportContext";

import type {
  FetchImportsParams,
  PaginatedResponse,
  TrainingTracksImport,
  TrainingTracksImportContextData,
  TrainingTracksImportListItem,
} from "./types";
import { toast } from "sonner";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3333";

const BASE_PATH = "/training-plan-imports";

const TEMPLATE_FILE_NAME = "modelo-plano-de-formacoes.xlsx";

// --------------------------------------------------------------------------
// API Request
// --------------------------------------------------------------------------

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
}

async function readErrorMessage(response: Response): Promise<string> {
  const data = await response.json().catch(() => null);

  const message = Array.isArray(data?.message)
    ? data.message.join(" ")
    : data?.message;

  return message ?? "Ocorreu um erro. Tente novamente.";
}

async function request<T = void>(
  path: string,
  { method = "GET", body }: RequestOptions = {},
): Promise<T> {
  const isFormData = body instanceof FormData;

  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      credentials: "include",
      // Em FormData o navegador define o Content-Type (com o boundary).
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
    throw new Error(await readErrorMessage(response));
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

function toListItem(
  record: TrainingTracksImport,
): TrainingTracksImportListItem {
  return {
    id: record.id,
    fileName: record.fileName,
    status: record.status,
    summary: record.summary,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

// --------------------------------------------------------------------------
// Provider
// --------------------------------------------------------------------------

interface TrainingTracksImportProviderProps {
  children: ReactNode;
}

export function TrainingTracksImportProvider({
  children,
}: TrainingTracksImportProviderProps) {
  // ------------------------------------------------------------------------
  // State
  // ------------------------------------------------------------------------

  const [imports, setImports] = useState<TrainingTracksImportListItem[]>([]);

  const [meta, setMeta] =
    useState<TrainingTracksImportContextData["meta"]>(null);

  const [currentImport, setCurrentImport] =
    useState<TrainingTracksImport | null>(null);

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
  // Importações
  // ------------------------------------------------------------------------

  // GET /training-plan-imports
  const fetchImports = useCallback(
    async (params: FetchImportsParams = {}): Promise<void> => {
      const requestId = ++lastListRequest.current;

      setIsLoading(true);
      setError(null);

      try {
        const search = new URLSearchParams();

        if (params.page !== undefined) search.set("page", String(params.page));
        if (params.limit !== undefined) {
          search.set("limit", String(params.limit));
        }

        const query = search.toString();

        const response = await request<
          PaginatedResponse<TrainingTracksImportListItem>
        >(`${BASE_PATH}${query ? `?${query}` : ""}`);

        if (requestId !== lastListRequest.current) return;

        setImports(response.data);
        setMeta(response.meta);
      } catch (err) {
        if (requestId !== lastListRequest.current) return;

        const message = handleApiError(
          err,
          "Não foi possível carregar as importações.",
          "Erro ao carregar importações",
        );

        setError(message);
        throw err;
      } finally {
        if (requestId === lastListRequest.current) {
          setIsLoading(false);
        }
      }
    },
    [],
  );

  // GET /training-plan-imports/:id
  const fetchImportById = useCallback(
    async (id: string): Promise<TrainingTracksImport> => {
      const requestId = ++lastDetailsRequest.current;

      setIsLoadingDetails(true);
      setError(null);

      try {
        const data = await request<TrainingTracksImport>(`${BASE_PATH}/${id}`);

        if (requestId === lastDetailsRequest.current) {
          setCurrentImport(data);
        }

        return data;
      } catch (err) {
        if (requestId === lastDetailsRequest.current) {
          const message = handleApiError(
            err,
            "Não foi possível carregar a importação.",
            "Erro ao carregar importação",
          );

          setError(message);
        }

        throw err;
      } finally {
        if (requestId === lastDetailsRequest.current) {
          setIsLoadingDetails(false);
        }
      }
    },
    [],
  );

  // POST /training-plan-imports (multipart, campo "file")
  const uploadPlan = useCallback(
    async (file: File): Promise<TrainingTracksImport> => {
      setIsSubmitting(true);
      setError(null);

      try {
        const formData = new FormData();
        formData.append("file", file);

        const created = await request<TrainingTracksImport>(BASE_PATH, {
          method: "POST",
          body: formData,
        });

        setCurrentImport(created);
        setImports((prev) => [toListItem(created), ...prev]);

        return created;
      } catch (err) {
        const message = handleApiError(
          err,
          "Não foi possível enviar a planilha.",
          "Erro ao enviar planilha",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  // POST /training-plan-imports/:id/confirm
  const confirmImport = useCallback(
    async (id: string): Promise<TrainingTracksImport> => {
      setIsSubmitting(true);
      setError(null);

      try {
        const confirmed = await request<TrainingTracksImport>(
          `${BASE_PATH}/${id}/confirm`,
          { method: "POST" },
        );

        setCurrentImport(confirmed);
        setImports((prev) =>
          prev.map((item) => (item.id === id ? toListItem(confirmed) : item)),
        );

        return confirmed;
      } catch (err) {
        const message = handleApiError(
          err,
          "Não foi possível confirmar a importação.",
          "Erro ao confirmar importação",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  // DELETE /training-plan-imports/:id
  const deleteImport = useCallback(async (id: string): Promise<void> => {
    setIsSubmitting(true);
    setError(null);

    try {
      await request(`${BASE_PATH}/${id}`, { method: "DELETE" });

      setImports((prev) => prev.filter((item) => item.id !== id));
      setCurrentImport((prev) => (prev?.id === id ? null : prev));
    } catch (err) {
      const message = handleApiError(
        err,
        "Não foi possível excluir a importação.",
        "Erro ao excluir importação",
      );

      setError(message);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  // GET /training-plan-imports/template
  const downloadTemplate = useCallback(async (): Promise<void> => {
    setError(null);

    try {
      let response: Response;

      try {
        response = await fetch(`${API_URL}${BASE_PATH}/template`, {
          credentials: "include",
        });
      } catch {
        throw new Error(
          "Não foi possível conectar ao servidor. Verifique sua conexão.",
        );
      }

      if (!response.ok) {
        throw new Error(await readErrorMessage(response));
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = TEMPLATE_FILE_NAME;
      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch (err) {
      const message = handleApiError(
        err,
        "Não foi possível baixar o modelo.",
        "Erro ao baixar modelo",
      );

      setError(message);
      throw err;
    }
  }, []);

  // ------------------------------------------------------------------------
  // Context value
  // ------------------------------------------------------------------------

  const value = useMemo<TrainingTracksImportContextData>(
    () => ({
      imports,
      meta,
      currentImport,

      isLoading,
      isLoadingDetails,
      isSubmitting,
      error,

      fetchImports,
      fetchImportById,
      uploadPlan,
      confirmImport,
      deleteImport,
      downloadTemplate,

      setCurrentImport,
      clearError,
    }),
    [
      imports,
      meta,
      currentImport,
      isLoading,
      isLoadingDetails,
      isSubmitting,
      error,
      fetchImports,
      fetchImportById,
      uploadPlan,
      confirmImport,
      deleteImport,
      downloadTemplate,
      clearError,
    ],
  );

  return (
    <TrainingTracksImportContext.Provider value={value}>
      {children}
    </TrainingTracksImportContext.Provider>
  );
}
