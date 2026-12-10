/* -------------------------------------------------------------------------- */
/*  Paginação                                                                  */
/* -------------------------------------------------------------------------- */

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
}

/* -------------------------------------------------------------------------- */
/*  Entidades                                                                  */
/* -------------------------------------------------------------------------- */

export interface TrainerUser {
  id: string;
  name: string;
  email: string;
  occupation: { name: string };
  unity: { name: string; acronym: string | null };
}

export interface TrainingTrackTrainer {
  id: string;
  userId: string;
  trainingTrackId: string;
  createdAt: string;
  user: TrainerUser;
}

export interface TrainingSession {
  id: string;
  trainingModuleId: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
}

/** Compatível com o model TrainingModule do Prisma. */
export interface TrainingModule {
  id: string;
  trainingTrackId: string;
  name: string;
  order: number;
  workloadHours: number;
  competencies: string[];
  createdAt: string;
  updatedAt: string;
  sessions?: TrainingSession[];
}

/** Campos básicos da formação. */
export interface TrainingTrack {
  id: string;
  axisId: string;
  name: string;
  description: string;
  workloadHours: number;
  status: TrainingTrackStatus;
  createdAt: string;
  updatedAt: string;
  axis?: TrainingAxis;
}

export type TrainingTrackStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";

/** Eixo de formação. */
export interface TrainingAxis {
  id: string;
  name: string;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface TrainingTrackListItem extends TrainingTrack {
  _count: {
    modules: number;
  };
}

export interface TrainingTrackDetails extends TrainingTrack {
  modules: TrainingModule[];
}

export type AttendanceMethod = "QR_CODE" | "MANUAL";

export interface Attendance {
  id: string;
  enrollmentId: string;
  trainingSessionId: string;
  isPresent: boolean;
  checkedInAt: string | null;
  method: AttendanceMethod | null;
  createdAt: string;
  updatedAt: string;
}

/** Retorno de GET /training-sessions/:id/attendances */
export interface SessionAttendance extends Attendance {
  enrollment: {
    id: string;
    user: { id: string; name: string; email: string };
  };
}

/** Retorno de POST /training-sessions/:id/check-in-tokens */
export interface CheckInToken {
  /** Token em texto puro (só vem nessa resposta). */
  token: string;
  /** URL completa que está dentro do QR Code. */
  checkInUrl: string;
  /** Imagem PNG em base64, pronta para <img src=... />. */
  qrCodeDataUrl: string;
  /** ISO string. */
  expiresAt: string;
}

/** Retorno de POST /attendances/check-in */
export interface CheckInResult {
  trainingSessionId: string;
  isPresent: boolean;
  checkedInAt: string | null;
}

/* -------------------------------------------------------------------------- */
/*  DTOs                                                                       */
/* -------------------------------------------------------------------------- */

export interface AddTrainingTrackTrainerDTO {
  userId: string;
}

export interface CreateTrainingTrackDTO {
  axisId: string;
  name: string;
  description: string;
  workloadHours: number;
}

export type UpdateTrainingTrackDTO = Partial<CreateTrainingTrackDTO>;

/**
 * Compatível com CreateTrainingModuleDto do NestJS.
 * A API aceita competencies opcionalmente e assume [] quando omitido.
 */
export interface CreateTrainingModuleDTO {
  name: string;
  workloadHours: number;
  competencies?: string[];
  order?: number;
}

export type UpdateTrainingModuleDTO = Partial<CreateTrainingModuleDTO>;

export interface CreateCheckInTokenDTO {
  /** Validade em segundos (30 a 3600). Padrão da API: 120. */
  ttlSeconds?: number;
}

export interface CreateAttendanceDTO {
  enrollmentId: string;
  trainingSessionId: string;
  isPresent: boolean;
}

export interface UpdateAttendanceDTO {
  isPresent: boolean;
}

/* -------------------------------------------------------------------------- */
/*  Contexto                                                                   */
/* -------------------------------------------------------------------------- */

export interface FetchFormationOptions {
  /**
   * Recarrega os dados sem ativar o loading principal.
   * Útil depois de criar, editar ou excluir módulos.
   */
  silent?: boolean;
}

export interface FormationsContextData {
  // Estado
  formations: TrainingTrackListItem[];
  attendances: SessionAttendance[];
  meta: PaginationMeta | null;
  currentFormation: TrainingTrackDetails | null;
  trainers: TrainingTrackTrainer[];

  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;

  // Formações
  fetchFormations: (params?: PaginationParams) => Promise<void>;

  fetchFormationById: (
    id: string,
    options?: FetchFormationOptions,
  ) => Promise<TrainingTrackDetails>;

  createFormation: (data: CreateTrainingTrackDTO) => Promise<TrainingTrack>;

  updateFormation: (
    id: string,
    data: UpdateTrainingTrackDTO,
  ) => Promise<TrainingTrack>;

  deleteFormation: (id: string) => Promise<void>;

  // Frequência / check-in (admin)
  createCheckInToken: (
    sessionId: string,
    data?: CreateCheckInTokenDTO,
  ) => Promise<CheckInToken>;

  revokeCheckInTokens: (sessionId: string) => Promise<{ revoked: number }>;

  fetchSessionAttendances: (sessionId: string) => Promise<void>;

  createAttendance: (data: CreateAttendanceDTO) => Promise<Attendance>;

  updateAttendance: (
    attendanceId: string,
    data: UpdateAttendanceDTO,
  ) => Promise<Attendance>;

  // Check-in do aluno (via QR Code)
  checkIn: (token: string) => Promise<CheckInResult>;

  // Formadores
  fetchTrainers: (formationId: string) => Promise<void>;

  addTrainer: (
    formationId: string,
    data: AddTrainingTrackTrainerDTO,
  ) => Promise<TrainingTrackTrainer>;

  removeTrainer: (formationId: string, userId: string) => Promise<void>;

  // Módulos
  createModule: (
    formationId: string,
    data: CreateTrainingModuleDTO,
  ) => Promise<TrainingModule>;

  updateModule: (
    formationId: string,
    moduleId: string,
    data: UpdateTrainingModuleDTO,
  ) => Promise<TrainingModule>;

  deleteModule: (formationId: string, moduleId: string) => Promise<void>;

  // Utilitários
  setCurrentFormation: (formation: TrainingTrackDetails | null) => void;

  clearError: () => void;
}
