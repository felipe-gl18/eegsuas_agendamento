import { useCallback, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { AnnouncementContext } from "./AnnouncementContext";

import type {
  Announcement,
  AnnouncementDetails,
  AnnouncementsQuery,
  AnnouncementsResponse,
  CreateAnnouncementDto,
  CreatedAnnouncement,
  PaginationMeta,
} from "./types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3333";

/* -------------------------------------------------------------------------- */
/*  API Request                                                                */
/* -------------------------------------------------------------------------- */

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
        body !== undefined
          ? {
              "Content-Type": "application/json",
            }
          : undefined,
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

    throw new Error(message || "Ocorreu um erro. Tente novamente.");
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                    */
/* -------------------------------------------------------------------------- */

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

/* -------------------------------------------------------------------------- */
/*  Provider                                                                   */
/* -------------------------------------------------------------------------- */

interface AnnouncementProviderProps {
  children: ReactNode;
}

export function AnnouncementProvider({ children }: AnnouncementProviderProps) {
  // State
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);

  const [currentAnnouncement, setCurrentAnnouncement] =
    useState<AnnouncementDetails | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lastRequestId = useRef(0);

  // GET /training-tracks/:trackId/announcements?page=&limit=&search=
  const fetchAnnouncements = useCallback(
    async (trackId: string, query: AnnouncementsQuery = {}): Promise<void> => {
      const requestId = ++lastRequestId.current;

      setIsLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();

        if (query.page) params.set("page", String(query.page));
        if (query.limit) params.set("limit", String(query.limit));
        if (query.search) params.set("search", query.search);

        const qs = params.toString();

        const data = await request<AnnouncementsResponse>(
          `/training-tracks/${encodeURIComponent(trackId)}/announcements${
            qs ? `?${qs}` : ""
          }`,
        );

        if (requestId !== lastRequestId.current) return;

        setAnnouncements(data.data);
        setMeta(data.meta);
      } catch (err) {
        if (requestId !== lastRequestId.current) return;

        const message = handleApiError(
          err,
          "Não foi possível carregar os comunicados.",
          "Erro ao carregar comunicados",
        );

        setError(message);
        throw err;
      } finally {
        if (requestId === lastRequestId.current) {
          setIsLoading(false);
        }
      }
    },
    [],
  );

  // GET /announcements/:id
  const fetchAnnouncementById = useCallback(
    async (id: string): Promise<AnnouncementDetails> => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await request<AnnouncementDetails>(
          `/announcements/${encodeURIComponent(id)}`,
        );

        setCurrentAnnouncement(data);

        return data;
      } catch (err) {
        const message = handleApiError(
          err,
          "Não foi possível carregar o comunicado.",
          "Erro ao carregar comunicado",
        );

        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  // POST /training-tracks/:trackId/announcements
  const createAnnouncement = useCallback(
    async (
      trackId: string,
      dto: CreateAnnouncementDto,
    ): Promise<CreatedAnnouncement> => {
      setIsSubmitting(true);
      setError(null);

      try {
        return await request<CreatedAnnouncement>(
          `/training-tracks/${encodeURIComponent(trackId)}/announcements`,
          {
            method: "POST",
            body: dto,
          },
        );
      } catch (err) {
        const message = handleApiError(
          err,
          "Não foi possível criar o comunicado.",
          "Erro ao criar comunicado",
        );

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  // POST /announcements/:id/resend
  const resendFailed = useCallback(async (id: string): Promise<number> => {
    setIsSubmitting(true);
    setError(null);

    try {
      const data = await request<{ resending: number }>(
        `/announcements/${encodeURIComponent(id)}/resend`,
        { method: "POST" },
      );

      return data.resending;
    } catch (err) {
      const message = handleApiError(
        err,
        "Não foi possível reenviar os emails com falha.",
        "Erro ao reenviar emails",
      );

      setError(message);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  // ------------------------------------------------------------------------
  // Utilities
  // ------------------------------------------------------------------------

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const clearAnnouncements = useCallback(() => {
    setAnnouncements([]);
    setMeta(null);
    setCurrentAnnouncement(null);
    setError(null);
  }, []);

  // ------------------------------------------------------------------------
  // Context
  // ------------------------------------------------------------------------

  return (
    <AnnouncementContext.Provider
      value={{
        announcements,
        meta,
        currentAnnouncement,

        isLoading,
        isSubmitting,
        error,

        fetchAnnouncements,
        fetchAnnouncementById,
        createAnnouncement,
        resendFailed,

        setCurrentAnnouncement,
        clearError,
        clearAnnouncements,
      }}
    >
      {children}
    </AnnouncementContext.Provider>
  );
}
