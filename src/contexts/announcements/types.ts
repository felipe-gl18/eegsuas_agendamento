export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AnnouncementAuthor {
  id: string;
  name: string;
}

// item da listagem: GET /training-tracks/:trackId/announcements
export interface Announcement {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  createdBy: AnnouncementAuthor;
}

export interface DeliverySummary {
  PENDING: number;
  SENT: number;
  FAILED: number;
}

// GET /announcements/:id
export interface AnnouncementDetails extends Announcement {
  trainingTrackId: string;
  updatedAt: string;
  trainingTrack: { id: string; name: string };
  // só vem preenchido para ADMIN
  delivery?: DeliverySummary;
}

// resposta do POST /training-tracks/:trackId/announcements
export interface CreatedAnnouncement {
  id: string;
  trainingTrackId: string;
  createdById: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  _count: { recipients: number };
}

export interface CreateAnnouncementDto {
  title: string;
  content: string;
}

export interface AnnouncementsQuery {
  page?: number;
  limit?: number;
  search?: string;
}

interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export type AnnouncementsResponse = PaginatedResponse<Announcement>;

export interface AnnouncementContextValue {
  // State
  announcements: Announcement[];
  meta: PaginationMeta | null;
  currentAnnouncement: AnnouncementDetails | null;

  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;

  // Announcements
  fetchAnnouncements: (
    trackId: string,
    query?: AnnouncementsQuery,
  ) => Promise<void>;
  fetchAnnouncementById: (id: string) => Promise<AnnouncementDetails>;
  createAnnouncement: (
    trackId: string,
    dto: CreateAnnouncementDto,
  ) => Promise<CreatedAnnouncement>;
  resendFailed: (id: string) => Promise<number>;

  // Utilities
  setCurrentAnnouncement: (announcement: AnnouncementDetails | null) => void;
  clearError: () => void;
  clearAnnouncements: () => void;
}
