export interface DashboardPeriod {
  startDate?: string;
  endDate?: string;
}

export interface DashboardOverview {
  users: number;
  universities: number;
  trainingTracks: number;
  enrollments: number;
  pendingUniversities: number;
  pendingUploadRequests: number;
  reports: number;
}

export interface DashboardGroup<T extends string = string> {
  [key: string]: T | number;
}

export interface UsersMetrics {
  total: number;

  byRole: {
    role: "ADMIN" | "USER";
    _count: {
      id: number;
    };
  }[];

  byOccupation: {
    occupation: string;
    total: number;
  }[];

  byUnity: {
    unity: string;
    acronym: string | null;
    total: number;
  }[];
}

export interface UniversitiesMetrics {
  total: number;
  byStatus: {
    status: string;
    total: number;
  }[];
  byType: {
    type: string;
    total: number;
  }[];
}

export interface TrainingTracksMetrics {
  total: number;
  byStatus: {
    status: string;
    total: number;
  }[];
}

export interface EnrollmentsMetrics {
  total: number;
  byTrainingTrack: {
    trainingTrackId: string;
    _count: {
      id: number;
    };
  }[];
}

export interface AttendanceMetrics {
  total: number;
  present: number;
  absent: number;
  attendanceRate: number;
}

export interface UploadRequestsMetrics {
  total: number;
  byStatus: {
    status: string;
    _count: {
      id: number;
    };
  }[];
  byValidation: {
    validationStatus: string;
    _count: {
      id: number;
    };
  }[];
}

export interface AnnouncementsMetrics {
  totalAnnouncements: number;
  totalRecipients: number;
  byEmailStatus: {
    emailStatus: string;
    _count: {
      id: number;
    };
  }[];
}

export interface DashboardContextData {
  overview: DashboardOverview | null;
  usersMetrics: UsersMetrics | null;
  universitiesMetrics: UniversitiesMetrics | null;
  trainingTracksMetrics: TrainingTracksMetrics | null;
  enrollmentsMetrics: EnrollmentsMetrics | null;
  attendanceMetrics: AttendanceMetrics | null;
  uploadRequestsMetrics: UploadRequestsMetrics | null;
  announcementsMetrics: AnnouncementsMetrics | null;

  period: DashboardPeriod;
  setPeriod: (period: DashboardPeriod) => void;

  isLoading: boolean;
  error: string | null;

  fetchOverview: () => Promise<void>;
  fetchUsersMetrics: () => Promise<void>;
  fetchUniversitiesMetrics: () => Promise<void>;
  fetchTrainingTracksMetrics: () => Promise<void>;
  fetchEnrollmentsMetrics: () => Promise<void>;
  fetchAttendanceMetrics: () => Promise<void>;
  fetchUploadRequestsMetrics: () => Promise<void>;
  fetchAnnouncementsMetrics: () => Promise<void>;

  fetchAllMetrics: () => Promise<void>;
  clearError: () => void;
}
