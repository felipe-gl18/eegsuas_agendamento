import { useCallback, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { DashboardContext } from "./DashboardContext";

import type {
  DashboardContextData,
  DashboardPeriod,
  DashboardOverview,
  UsersMetrics,
  UniversitiesMetrics,
  TrainingTracksMetrics,
  EnrollmentsMetrics,
  AttendanceMetrics,
  UploadRequestsMetrics,
  AnnouncementsMetrics,
} from "./types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3333";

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
// API Request
// --------------------------------------------------------------------------

async function request<T>(path: string): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method: "GET",
      credentials: "include",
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

    throw new Error(message || "Não foi possível carregar os indicadores.");
  }

  return (await response.json()) as T;
}

// --------------------------------------------------------------------------
// Provider
// --------------------------------------------------------------------------

interface DashboardProviderProps {
  children: ReactNode;
}

export function DashboardProvider({ children }: DashboardProviderProps) {
  const [overview, setOverview] = useState<DashboardOverview | null>(null);

  const [usersMetrics, setUsersMetrics] = useState<UsersMetrics | null>(null);

  const [universitiesMetrics, setUniversitiesMetrics] =
    useState<UniversitiesMetrics | null>(null);

  const [trainingTracksMetrics, setTrainingTracksMetrics] =
    useState<TrainingTracksMetrics | null>(null);

  const [enrollmentsMetrics, setEnrollmentsMetrics] =
    useState<EnrollmentsMetrics | null>(null);

  const [attendanceMetrics, setAttendanceMetrics] =
    useState<AttendanceMetrics | null>(null);

  const [uploadRequestsMetrics, setUploadRequestsMetrics] =
    useState<UploadRequestsMetrics | null>(null);

  const [announcementsMetrics, setAnnouncementsMetrics] =
    useState<AnnouncementsMetrics | null>(null);

  const [period, setPeriodState] = useState<DashboardPeriod>({});

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setPeriod = useCallback((newPeriod: DashboardPeriod) => {
    setPeriodState(newPeriod);
  }, []);

  const buildQuery = useCallback(() => {
    const params = new URLSearchParams();

    if (period.startDate) {
      params.set("startDate", period.startDate);
    }

    if (period.endDate) {
      params.set("endDate", period.endDate);
    }

    const query = params.toString();

    return query ? `?${query}` : "";
  }, [period]);

  const fetchMetric = useCallback(
    async <T,>(endpoint: string): Promise<T> => {
      return request<T>(`/dashboard/${endpoint}${buildQuery()}`);
    },
    [buildQuery],
  );

  const fetchOverview = useCallback(async () => {
    setOverview(await fetchMetric<DashboardOverview>("overview"));
  }, [fetchMetric]);

  const fetchUsersMetrics = useCallback(async () => {
    setUsersMetrics(await fetchMetric<UsersMetrics>("users"));
  }, [fetchMetric]);

  const fetchUniversitiesMetrics = useCallback(async () => {
    setUniversitiesMetrics(
      await fetchMetric<UniversitiesMetrics>("universities"),
    );
  }, [fetchMetric]);

  const fetchTrainingTracksMetrics = useCallback(async () => {
    setTrainingTracksMetrics(
      await fetchMetric<TrainingTracksMetrics>("training-tracks"),
    );
  }, [fetchMetric]);

  const fetchEnrollmentsMetrics = useCallback(async () => {
    setEnrollmentsMetrics(await fetchMetric<EnrollmentsMetrics>("enrollments"));
  }, [fetchMetric]);

  const fetchAttendanceMetrics = useCallback(async () => {
    setAttendanceMetrics(await fetchMetric<AttendanceMetrics>("attendance"));
  }, [fetchMetric]);

  const fetchUploadRequestsMetrics = useCallback(async () => {
    setUploadRequestsMetrics(
      await fetchMetric<UploadRequestsMetrics>("upload-requests"),
    );
  }, [fetchMetric]);

  const fetchAnnouncementsMetrics = useCallback(async () => {
    setAnnouncementsMetrics(
      await fetchMetric<AnnouncementsMetrics>("announcements"),
    );
  }, [fetchMetric]);

  const fetchAllMetrics = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const results = await Promise.all([
        fetchMetric<DashboardOverview>("overview"),
        fetchMetric<UsersMetrics>("users"),
        fetchMetric<UniversitiesMetrics>("universities"),
        fetchMetric<TrainingTracksMetrics>("training-tracks"),
        fetchMetric<EnrollmentsMetrics>("enrollments"),
        fetchMetric<AttendanceMetrics>("attendance"),
        fetchMetric<UploadRequestsMetrics>("upload-requests"),
        fetchMetric<AnnouncementsMetrics>("announcements"),
      ]);

      setOverview(results[0]);
      setUsersMetrics(results[1]);
      setUniversitiesMetrics(results[2]);
      setTrainingTracksMetrics(results[3]);
      setEnrollmentsMetrics(results[4]);
      setAttendanceMetrics(results[5]);
      setUploadRequestsMetrics(results[6]);
      setAnnouncementsMetrics(results[7]);
    } catch (err) {
      const message = handleApiError(
        err,
        "Erro ao carregar os indicadores.",
        "Erro ao carregar dashboard",
      );

      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [fetchMetric]);

  // ------------------------------------------------------------------------
  // Utilities
  // ------------------------------------------------------------------------

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // ------------------------------------------------------------------------
  // Context value
  // ------------------------------------------------------------------------

  const value = useMemo<DashboardContextData>(
    () => ({
      overview,
      usersMetrics,
      universitiesMetrics,
      trainingTracksMetrics,
      enrollmentsMetrics,
      attendanceMetrics,
      uploadRequestsMetrics,
      announcementsMetrics,

      period,
      setPeriod,

      isLoading,
      error,

      fetchOverview,
      fetchUsersMetrics,
      fetchUniversitiesMetrics,
      fetchTrainingTracksMetrics,
      fetchEnrollmentsMetrics,
      fetchAttendanceMetrics,
      fetchUploadRequestsMetrics,
      fetchAnnouncementsMetrics,

      fetchAllMetrics,
      clearError,
    }),
    [
      overview,
      usersMetrics,
      universitiesMetrics,
      trainingTracksMetrics,
      enrollmentsMetrics,
      attendanceMetrics,
      uploadRequestsMetrics,
      announcementsMetrics,
      period,
      setPeriod,
      isLoading,
      error,
      fetchOverview,
      fetchUsersMetrics,
      fetchUniversitiesMetrics,
      fetchTrainingTracksMetrics,
      fetchEnrollmentsMetrics,
      fetchAttendanceMetrics,
      fetchUploadRequestsMetrics,
      fetchAnnouncementsMetrics,
      fetchAllMetrics,
      clearError,
    ],
  );

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}
